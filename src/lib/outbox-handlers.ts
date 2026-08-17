import { prisma } from '@/lib/prisma'
import { syncProductsInTypesenseByIds } from '@/lib/typesense/products'
import { notifyOrderRecordedWorkflow, type OrderWorkflowInput } from '@/lib/order-workflow'

export type OrderCreatedEventPayload = {
  order: OrderWorkflowInput['order']
  customer: OrderWorkflowInput['customer']
  address: OrderWorkflowInput['address']
  items: OrderWorkflowInput['items']
  productIdsToSync: string[]
  source?: string
}

export const OUTBOX_EVENT_TYPES = {
  ORDER_CREATED: 'order.created',
} as const

type Handler = (payload: any) => Promise<void>

/**
 * Un handler par type d'événement. Chaque handler est responsable de son
 * propre side effect et NE DOIT PAS faire planter les autres : les erreurs
 * partielles sont catchées individuellement, pas propagées en bloc, pour
 * qu'un incident sur Resend n'empêche pas Typesense (et vice versa).
 *
 * Si le handler entier lève une exception (ex: DB down), l'appelant
 * (le processor) retente l'événement complet plus tard.
 */
const handlers: Record<string, Handler> = {
  [OUTBOX_EVENT_TYPES.ORDER_CREATED]: handleOrderCreated,
}

export function getOutboxHandler(type: string): Handler | undefined {
  return handlers[type]
}

async function handleOrderCreated(payload: OrderCreatedEventPayload) {
  const { order, customer, address, items, productIdsToSync, source } = payload
  const isMobilePayment = ['ORANGE_MONEY', 'MTN_MONEY'].includes(order.paymentMethod)

  // 1. Typesense : ne doit pas bloquer/annuler le reste si ça échoue.
  if (productIdsToSync.length > 0) {
    try {
      await syncProductsInTypesenseByIds(productIdsToSync)
    } catch (error) {
      console.error('[OUTBOX_ORDER_CREATED_TYPESENSE]', error)
    }
  }

  // 2. Workflow n8n (source de vérité pour les automatisations métier).
  try {
    await notifyOrderRecordedWorkflow({ source: source ?? 'outbox-order-created', order, customer, address, items })
  } catch (error) {
    console.error('[OUTBOX_ORDER_CREATED_N8N]', error)
  }

  if (isMobilePayment) return

  // 3. Notifications + emails, chacun indépendamment tolérant à l'échec.
  const { sendNotificationToAdmins, sendNotificationToUser } = await import('@/lib/notifications')
  const emailModule = await import('@/lib/transactional-email')
  const orderTotalLabel = order.total.toLocaleString()

  const sideEffects: Promise<unknown>[] = [
    sendNotificationToAdmins(
      'Nouvelle commande',
      `Commande #${order.orderNumber} d'un montant de ${orderTotalLabel} FCFA.`,
      { orderId: order.id, orderNumber: order.orderNumber },
      { type: 'ORDER', url: `/admin/orders/${order.id}` }
    ),
    sendNotificationToUser(
      customer.id,
      'Commande enregistree',
      `Votre commande #${order.orderNumber} a bien ete creee.`,
      { orderId: order.id, orderNumber: order.orderNumber },
      { type: 'ORDER', url: `/shop/orders/${order.id}` }
    ),
    emailModule.sendOrderAlertToAdminsEmail(order, customer),
  ]

  if (customer.email) {
    sideEffects.push(
      emailModule.sendOrderConfirmationEmail(customer.email, customer.name || 'Client', order)
    )
  }

  const results = await Promise.allSettled(sideEffects)
  const rejected = results.filter(
    (result): result is PromiseRejectedResult => result.status === 'rejected'
  )
  if (rejected.length > 0) {
    console.error(
      '[OUTBOX_ORDER_CREATED_NOTIFICATIONS]',
      rejected.map((result) => result.reason)
    )
  }
}

// Ré-exporté pour usage éventuel par le processor sans import circulaire.
export { prisma }
