import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

/**
 * Type Prisma client utilisable aussi bien hors transaction (`prisma`)
 * qu'à l'intérieur d'un `prisma.$transaction(async (tx) => ...)`.
 */
type PrismaTransactionClient = Prisma.TransactionClient | typeof prisma

/**
 * Enregistre un événement outbox. À appeler DANS la même transaction
 * Prisma que l'opération métier qui le déclenche, pour garantir que
 * l'événement n'existe que si (et seulement si) l'opération a bien
 * été committée — et inversement, qu'aucune commande "sans événement"
 * ne peut exister silencieusement.
 */
export async function enqueueOutboxEvent(
  tx: PrismaTransactionClient,
  type: string,
  payload: unknown
) {
  return tx.outboxEvent.create({
    data: {
      type,
      payload: payload as any,
      status: 'PENDING',
    },
  })
}

/**
 * Backoff exponentiel avec plafond, pour espacer les retries après échec.
 * attempt 0 -> 30s, 1 -> 1min, 2 -> 2min, ... plafonné à 30min.
 */
export function computeNextAvailableAt(attempts: number): Date {
  const baseSeconds = 30
  const capSeconds = 30 * 60
  const delaySeconds = Math.min(baseSeconds * 2 ** attempts, capSeconds)
  return new Date(Date.now() + delaySeconds * 1000)
}
