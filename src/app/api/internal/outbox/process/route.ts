import { NextRequest, NextResponse } from 'next/server'
import { processPendingOutboxEvents } from '@/lib/outbox-processor'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Traite les événements outbox en attente (retry/backoff inclus).
 *
 * Appelé par un Cron Vercel (voir vercel.json). Vercel ajoute
 * automatiquement `Authorization: Bearer $CRON_SECRET` sur les requêtes
 * cron dès que la variable d'env CRON_SECRET est définie côté projet —
 * on vérifie donc simplement cette valeur ici, sans logique supplémentaire.
 * https://vercel.com/docs/cron-jobs/manage-cron-jobs#securing-cron-jobs
 *
 * Peut aussi être déclenché manuellement (ex: depuis n8n ou un admin) avec
 * le même header Authorization, en cas de besoin de rattrapage ponctuel.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error('[OUTBOX_PROCESS] CRON_SECRET non configuré — endpoint désactivé par sécurité.')
    return NextResponse.json({ error: 'Non configuré' }, { status: 503 })
  }

  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const result = await processPendingOutboxEvents(20)
  return NextResponse.json(result)
}
