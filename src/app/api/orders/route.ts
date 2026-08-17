import { NextRequest, NextResponse, unstable_after } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { syncProductsInTypesenseByIds } from '@/lib/typesense/products'
import { generateOrderNumber } from '@/lib/utils'
import { parseStoredPhone, validatePhoneForCountry } from '@/lib/phone'
import { notifyOrderRecordedWorkflow } from '@/lib/order-workflow'

class InsufficientStockError extends Error {
  constructor(productName: string) {
    super(`Stock insuffisant pour ${productName}`)
    this.name = 'InsufficientStockError'
  }
}

// GET /api/orders (mes commandes)
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifie' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = Number(searchParams.get('page') ?? 1)
  const pageSize = Number(searchParams.get('pageSize') ?? 10)
  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes((session.user as any).role)

  const where = isAdmin ? {} : { userId: session.user.id }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        items: {
          include: {
            product: { include: { images: { orderBy: { position: 'asc' }, take: 1 } } },
            variant: true,
          },
        },
        address: true,
      },
    }),
  ])

  return NextResponse.json({
    data: orders,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  })
}

// POST /api/orders (creer une commande depuis le panier)
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json({ error: 'Non authentifie' }, { status: 401 })
    }

    const { addressId, paymentMethod, notes, newAddress } = await req.json()

    let normalizedNewAddress = null
    if (newAddress) {
      const phone = typeof newAddress.phone === 'string' ? newAddress.phone.trim() : ''

      if (!phone) {
        return NextResponse.json(
          { error: 'Le numero de telephone de livraison est requis.' },
          { status: 400 }
        )
      }

      const parsed = parseStoredPhone(phone)
      const validation = validatePhoneForCountry(parsed.country, parsed.nationalDigits)

      if (!validation.isValid) {
        return NextResponse.json({ error: validation.message }, { status: 400 })
      }

      normalizedNewAddress = {
        ...newAddress,
        phone: validation.value,
      }
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            variants: true,
            images: { orderBy: { position: 'asc' }, take: 1 },
            brand: { select: { name: true } },
            category: { select: { name: true, slug: true } },
          },
        },
        variant: true,
      },
    })

    if (!cartItems.length) {
      return NextResponse.json({ error: 'Panier vide' }, { status: 400 })
    }

    for (const item of cartItems) {
      const stock = item.variant?.stock ?? item.product.stock
      if (item.quantity > stock) {
        return NextResponse.json(
          { error: `Stock insuffisant pour ${item.product.name}` },
          { status: 400 }
        )
      }
    }

    let finalAddressId = addressId
    if (addressId) {
      // Contrôle d'accès objet : l'adresse fournie doit appartenir à l'utilisateur.
      const ownedAddress = await prisma.address.findFirst({
        where: { id: addressId, userId },
        select: { id: true },
      })
      if (!ownedAddress) {
        return NextResponse.json({ error: 'Adresse invalide' }, { status: 403 })
      }
    } else if (normalizedNewAddress) {
      const addr = await prisma.address.create({
        data: { userId, ...normalizedNewAddress },
      })
      finalAddressId = addr.id
    }

    const subtotal = cartItems.reduce((sum, item) => {
      const price = item.variant?.price ?? item.product.price
      return sum + price * item.quantity
    }, 0)

    const shippingCost = 0
    const total = subtotal
    const selectedPaymentMethod = paymentMethod || 'CASH_ON_DELIVERY'
    const isMobilePayment = ['ORANGE_MONEY', 'MTN_MONEY'].includes(selectedPaymentMethod)

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          status: isMobilePayment ? 'PENDING' : 'PROCESSING',
          subtotal,
          shippingCost,
          total,
          notes: notes || null,
          addressId: finalAddressId || null,
          paymentMethod: selectedPaymentMethod,
          paymentStatus: 'PENDING',
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              variantId: item.variantId || null,
              name: item.product.name,
              price: item.variant?.price ?? item.product.price,
              quantity: item.quantity,
              image: item.product.images?.[0]?.url || null,
            })),
          },
        },
        include: {
          items: true,
          address: true,
        },
      })

      // Décrémentation atomique et conditionnelle : la mise à jour n'affecte
      // une ligne que si le stock disponible est encore suffisant au moment
      // de l'écriture. Ça ferme la race condition entre deux commandes
      // concurrentes sur le même produit/variant.
      for (const item of cartItems) {
        if (item.variantId) {
          const result = await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          })
          if (result.count === 0) {
            throw new InsufficientStockError(item.product.name)
          }
        } else {
          const result = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          })
          if (result.count === 0) {
            throw new InsufficientStockError(item.product.name)
          }
        }
      }

      await tx.cartItem.deleteMany({ where: { userId } })

      return newOrder
    })

    const productIdsToSync = [...new Set(cartItems.map((item) => item.productId))]
    const orderTotalLabel = order.total.toLocaleString()

    unstable_after(async () => {
      // 1. Sync Typesense (toujours faire ça en premier)
      if (productIdsToSync.length > 0) {
        try {
          await syncProductsInTypesenseByIds(productIdsToSync)
        } catch (error) {
          console.error('[ORDER_TYPESENSE_SYNC]', error)
        }
      }

      // 2. Notifications et Emails
      try {
        const [{ sendNotificationToAdmins, sendNotificationToUser }, emailModule, dbUser] =
          await Promise.all([
            import('@/lib/notifications'),
            import('@/lib/transactional-email'),
            prisma.user.findUnique({
              where: { id: userId },
              select: { email: true, name: true, phone: true },
            }),
          ])

        await notifyOrderRecordedWorkflow({
          source: 'api-orders-post',
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            userId,
            addressId: order.addressId,
            status: order.status,
            paymentStatus: order.paymentStatus,
            paymentMethod: order.paymentMethod,
            subtotal: order.subtotal,
            shippingCost: order.shippingCost,
            total: order.total,
            notes: order.notes,
            paymentRef: order.paymentRef,
            mobileMoneyRef: order.mobileMoneyRef,
            mobileMoneyPhone: order.mobileMoneyPhone,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
          },
          customer: {
            id: userId,
            email: dbUser?.email ?? null,
            name: dbUser?.name ?? null,
            phone: dbUser?.phone ?? null,
          },
          address: order.address
            ? {
                id: order.address.id,
                label: order.address.label,
                fullName: order.address.fullName,
                phone: order.address.phone,
                street: order.address.street,
                district: order.address.district,
                city: order.address.city,
                country: order.address.country,
                isDefault: order.address.isDefault,
              }
            : null,
          items: cartItems.map((item) => {
            const unitPrice = item.variant?.price ?? item.product.price

            return {
              productId: item.productId,
              variantId: item.variantId ?? null,
              productSlug: item.product.slug,
              name: item.product.name,
              quantity: item.quantity,
              unitPrice,
              lineTotal: unitPrice * item.quantity,
              image: item.product.images?.[0]?.url ?? null,
              brand: item.product.brand?.name ?? null,
              category: item.product.category?.name ?? null,
              variantName: item.variant?.name ?? null,
              variantValue: item.variant?.value ?? null,
            }
          }),
        })

        if (isMobilePayment) return

        const sideEffects: Promise<unknown>[] = [
          sendNotificationToAdmins(
            'Nouvelle commande',
            `Commande #${order.orderNumber} d'un montant de ${orderTotalLabel} FCFA.`,
            { orderId: order.id, orderNumber: order.orderNumber },
            { type: 'ORDER', url: `/admin/orders/${order.id}` }
          ),
          sendNotificationToUser(
            userId,
            'Commande enregistree',
            `Votre commande #${order.orderNumber} a bien ete creee.`,
            { orderId: order.id, orderNumber: order.orderNumber },
            { type: 'ORDER', url: `/shop/orders/${order.id}` }
          ),
          emailModule.sendOrderAlertToAdminsEmail(order, dbUser),
        ]

        if (dbUser?.email) {
          sideEffects.push(
            emailModule.sendOrderConfirmationEmail(
              dbUser.email,
              dbUser.name || 'Client',
              order
            )
          )
        }

        const results = await Promise.allSettled(sideEffects)
        const rejected = results.filter(
          (result): result is PromiseRejectedResult => result.status === 'rejected'
        )

        if (rejected.length > 0) {
          console.error(
            '[ORDER_BACKGROUND_SIDE_EFFECTS]',
            rejected.map((result) => result.reason)
          )
        }
      } catch (error) {
        console.error('[ORDER_BACKGROUND_NOTIFY]', error)
      }
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error: any) {
    if (error instanceof InsufficientStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }

    console.error('Unhandled JSON/Server error inside /api/orders POST:', error)
    return NextResponse.json(
      { error: 'Erreur système interne. Le serveur a rencontré un problème inattendu.' },
      { status: 500 }
    )
  }
}
