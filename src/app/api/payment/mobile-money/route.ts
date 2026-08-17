import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { initiateNotchPayPayment, isNotchPayConfigured, rollbackPendingMobileOrder, syncNotchPayPayment } from '@/lib/notchpay'
import { prisma } from '@/lib/prisma'
import { parseStoredPhone, validatePhoneForCountry } from '@/lib/phone'

// POST /api/payment/mobile-money  - Initier un paiement
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { orderId, provider, phone } = await req.json()

  if (!orderId || !provider || !phone) {
    return NextResponse.json({ error: 'orderId, provider et phone requis' }, { status: 400 })
  }

  const parsed = parseStoredPhone(phone)
  const validation = validatePhoneForCountry(parsed.country, parsed.nationalDigits)

  if (!validation.isValid) {
    return NextResponse.json({ error: validation.message }, { status: 400 })
  }

  if (!isNotchPayConfigured()) {
    return NextResponse.json({ error: 'Notch Pay n’est pas configuré.' }, { status: 503 })
  }

  // Vérifier que la commande appartient à l'utilisateur
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id, paymentStatus: { in: ['PENDING', 'FAILED'] } },
  })
  if (!order) {
    return NextResponse.json({ error: 'Commande introuvable ou déjà payée' }, { status: 404 })
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })

  try {
    const result = await initiateNotchPayPayment({
      provider,
      phone: validation.value,
      amount: order.total,
      orderId: order.id,
      customerName: user?.name ?? 'Client',
      customerEmail: user?.email ?? session.user.email ?? '',
      orderNumber: order.orderNumber,
    })

    if (!result.success) {
      await rollbackPendingMobileOrder({ orderId: order.id, reference: order.paymentRef ?? '' }, session.user.id)
      return NextResponse.json(result, { status: 502 })
    }

    return NextResponse.json(result)
  } catch (error) {
    await rollbackPendingMobileOrder({ orderId: order.id, reference: order.paymentRef ?? '' }, session.user.id)

    return NextResponse.json(
      { error: 'Erreur lors de l’initialisation du paiement sécurisé.' },
      { status: 502 }
    )
  }
}

// GET /api/payment/mobile-money?reference=XXX - Vérifier le statut
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const reference = searchParams.get('reference')

  if (!reference) {
    return NextResponse.json({ error: 'reference requis' }, { status: 400 })
  }

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes((session.user as any).role)

  // Vérifier que la référence correspond bien à une commande de l'utilisateur
  // (ou que l'appelant est admin) avant de synchroniser/retourner un statut.
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ paymentRef: reference }, { mobileMoneyRef: reference }],
      ...(isAdmin ? {} : { userId: session.user.id }),
    },
    select: { id: true },
  })

  if (!order) {
    return NextResponse.json({ error: 'Référence introuvable' }, { status: 404 })
  }

  const result = await syncNotchPayPayment(reference)
  return NextResponse.json({ paid: result.paid, status: result.status, found: result.found })
}
