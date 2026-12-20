import type { Support } from '@prisma/client'
import type { z } from 'zod'
import type { drillInput } from './network-contract.js'
import { available, both, requireAccess, trainingOn, type Tx } from './network-policy.js'
import { scenarioReading, type scenarios } from './training.js'
const ready = (l: Support) =>
  trainingOn() && available(l) && l.scopes.includes('alerts') && l.demoJoined && +l.demoJoined > Date.now()
export async function drill(tx: Tx, u: string, x: z.infer<typeof drillInput>) {
  const links = await tx.support.findMany({ where: { id: { in: x.links } } })
  requireAccess(links.length === x.links.length && links.every(ready))
  if (x.op === 'start') {
    requireAccess(x.scenario && links.every((l) => l.ownerId === u))
    if (x.secondary) requireAccess(links.length > 1 && x.links.includes(x.secondary))
    const existing = await tx.trainingAlert.findFirst({ where: { id: x.id } })
    if (existing) {
      requireAccess(links.some((l) => l.id === existing.linkId))
      return { ok: true, duplicate: true }
    }
    for (const l of links) {
      const delayed = l.id === x.secondary
      await tx.trainingAlert.create({
        data: {
          linkId: l.id,
          id: x.id,
          cycle: l.cycle,
          scenario: x.scenario,
          session: l.demoJoined!,
          showValue: l.scopes.includes('glucose'),
          available: new Date(Date.now() + (delayed ? 30000 : 0)),
        },
      })
      if (!delayed) await both(tx, l, 'simulation', 'sent', x.id)
    }
  } else {
    for (const l of links) {
      const where = { id: x.id, linkId: l.id, session: l.demoJoined!, cycle: l.cycle, closed: null }
      const a = await tx.trainingAlert.findFirst({ where })
      requireAccess(a)
      const now = new Date()
      if (x.op === 'close') {
        requireAccess(l.ownerId === u)
        await tx.trainingAlert.updateMany({
          where: { id: x.id, link: { ownerId: u }, closed: null },
          data: { closed: now },
        })
      } else {
        requireAccess(u === l.partnerId && +a.available <= Date.now())
        if (
          (x.op === 'received' && a.received) ||
          (x.op === 'seen' && a.seen) ||
          (x.op === 'assist' && a.assisted)
        )
          continue
        await tx.trainingAlert.updateMany({
          where,
          data: {
            received: a.received || now,
            seen: x.op === 'received' ? a.seen : a.seen || now,
            assisted: x.op === 'assist' ? now : a.assisted,
          },
        })
        if (x.op === 'assist')
          await tx.trainingAlert.updateMany({
            where: { id: x.id, closed: null, available: { gt: now }, link: { ownerId: l.ownerId } },
            data: { closed: now },
          })
      }
      await both(tx, l, 'simulation', x.op, x.id)
    }
  }
  return { ok: true }
}
export async function trainingFeed(tx: Tx, links: Support[], mine: boolean) {
  const active = links.filter(ready)
  if (!active.length) return []
  const now = Date.now()
  const rows = await tx.trainingAlert.findMany({
    where: {
      OR: active.map((l) => ({ linkId: l.id, cycle: l.cycle, session: l.demoJoined! })),
      ...(mine ? {} : { available: { lte: new Date() } }),
    },
    orderBy: { created: 'desc' },
    take: 30,
  })
  return rows.flatMap((a) => {
    const l = active.find((l) => l.id === a.linkId)!
    if (!mine && a.closed && +a.closed < +a.available) return []
    const show = mine || (a.showValue && l.scopes.includes('glucose'))
    return [
      {
        id: a.id,
        link: l.id,
        closed: a.closed,
        created: a.created,
        waiting: +a.available > now,
        received: a.received,
        seen: a.seen,
        assisted: a.assisted,
        ...(show
          ? {
              scenario: a.scenario,
              reading: scenarioReading(a.id, a.scenario as (typeof scenarios)[number], a.created),
            }
          : {}),
      },
    ]
  })
}
