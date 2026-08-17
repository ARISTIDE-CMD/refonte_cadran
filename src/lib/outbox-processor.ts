import { prisma } from '@/lib/prisma'
import { computeNextAvailableAt } from '@/lib/outbox'
import { getOutboxHandler } from '@/lib/outbox-handlers'

export type ProcessOutboxResult = {
  claimed: number
  succeeded: number
  failed: number
  retried: number
}

/**
 * Traite jusqu'à `limit` événements outbox dus (status PENDING,
 * availableAt <= now). Conçu pour être appelé :
 *  - en best-effort juste après l'écriture (faible latence) ;
 *  - et/ou périodiquement par un cron (filet de sécurité + retries).
 *
 * Le "claim" (passage en PROCESSING) utilise `updateMany` avec le statut
 * attendu dans le WHERE : si deux exécutions se chevauchent (ex: le
 * traitement immédiat ET le cron arrivent en même temps), une seule des
 * deux gagne la course sur chaque ligne — pas de double envoi d'email.
 */
export async function processPendingOutboxEvents(limit = 20): Promise<ProcessOutboxResult> {
  const due = await prisma.outboxEvent.findMany({
    where: { status: 'PENDING', availableAt: { lte: new Date() } },
    orderBy: { availableAt: 'asc' },
    take: limit,
    select: { id: true },
  })

  const result: ProcessOutboxResult = { claimed: 0, succeeded: 0, failed: 0, retried: 0 }

  for (const { id } of due) {
    const claim = await prisma.outboxEvent.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'PROCESSING' },
    })
    if (claim.count === 0) continue // une autre exécution a déjà pris cet événement
    result.claimed += 1

    const event = await prisma.outboxEvent.findUnique({ where: { id } })
    if (!event) continue

    const handler = getOutboxHandler(event.type)
    if (!handler) {
      console.error(`[OUTBOX] Aucun handler enregistré pour le type "${event.type}"`, { id })
      await prisma.outboxEvent.update({
        where: { id },
        data: { status: 'FAILED', lastError: `Aucun handler pour "${event.type}"` },
      })
      result.failed += 1
      continue
    }

    try {
      await handler(event.payload)
      await prisma.outboxEvent.update({
        where: { id },
        data: { status: 'DONE', processedAt: new Date() },
      })
      result.succeeded += 1
    } catch (error: any) {
      const attempts = event.attempts + 1
      const hasAttemptsLeft = attempts < event.maxAttempts
      await prisma.outboxEvent.update({
        where: { id },
        data: {
          status: hasAttemptsLeft ? 'PENDING' : 'FAILED',
          attempts,
          lastError: String(error?.message ?? error).slice(0, 2000),
          availableAt: hasAttemptsLeft ? computeNextAvailableAt(attempts) : event.availableAt,
        },
      })
      console.error(`[OUTBOX] Échec traitement événement ${event.type} (${id}), tentative ${attempts}/${event.maxAttempts}`, error)
      if (hasAttemptsLeft) {
        result.retried += 1
      } else {
        result.failed += 1
      }
    }
  }

  return result
}

/**
 * Tente de traiter UN événement précis immédiatement (best-effort, faible
 * latence). N'échoue jamais bruyamment : en cas de problème, l'événement
 * reste (ou repasse) PENDING et sera repris par le cron. Ne pas attendre
 * (`await`) le résultat côté appelant si on veut vraiment du fire-and-forget
 * — l'appel lui-même reste sûr dans les deux cas.
 */
export async function tryProcessOutboxEventNow(eventId: string): Promise<void> {
  const claim = await prisma.outboxEvent.updateMany({
    where: { id: eventId, status: 'PENDING' },
    data: { status: 'PROCESSING' },
  })
  if (claim.count === 0) return

  const event = await prisma.outboxEvent.findUnique({ where: { id: eventId } })
  if (!event) return

  const handler = getOutboxHandler(event.type)
  if (!handler) {
    await prisma.outboxEvent.update({
      where: { id: eventId },
      data: { status: 'FAILED', lastError: `Aucun handler pour "${event.type}"` },
    })
    return
  }

  try {
    await handler(event.payload)
    await prisma.outboxEvent.update({
      where: { id: eventId },
      data: { status: 'DONE', processedAt: new Date() },
    })
  } catch (error: any) {
    const attempts = event.attempts + 1
    const hasAttemptsLeft = attempts < event.maxAttempts
    await prisma.outboxEvent.update({
      where: { id: eventId },
      data: {
        status: hasAttemptsLeft ? 'PENDING' : 'FAILED',
        attempts,
        lastError: String(error?.message ?? error).slice(0, 2000),
        availableAt: hasAttemptsLeft ? computeNextAvailableAt(attempts) : event.availableAt,
      },
    })
    console.error(`[OUTBOX] Échec traitement immédiat ${event.type} (${eventId}), tentative ${attempts}/${event.maxAttempts} — repris par le cron`, error)
  }
}
