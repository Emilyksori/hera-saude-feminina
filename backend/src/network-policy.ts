import type { Prisma, Support, NetworkItem, NetworkDelivery } from '@prisma/client'
import type { z } from 'zod'
import type { bodyInput } from './network-contract.js'
import { error } from './db.js'

export type Tx = Prisma.TransactionClient
export type Body = z.infer<typeof bodyInput>
export type Shared =
  | Body
  | {
      kind: 'measurement'
      scope: string
      name: string
      source: string
      date: string
      time: string
      unit: string
      value: string
    }
  | { kind: 'historical'; name: string; source: string; date: string; value: string; unit: string }
export const trainingOn = () =>
  process.env.NODE_ENV !== 'production' && process.env.HERA_TRAINING === '1' && process.env.HERA_DEMO === '1'
export function requireAccess(ok: unknown): asserts ok {
  if (!ok) throw error(403, 'Acesso indisponível. Atualize a rede.')
}
export function available(l: Support) {
  return l.status === 'ACCEPTED' && l.confirmed && !l.paused && (!l.expires || +l.expires > Date.now())
}
export function notice(
  tx: Tx,
  userId: string,
  category: string,
  action: string,
  linkId?: string,
  itemId?: string,
) {
  return tx.networkNotice.create({ data: { userId, category, action, linkId, itemId } })
}
export async function both(tx: Tx, l: Support, category: string, action: string, itemId?: string) {
  for (const user of [l.ownerId, l.partnerId]) await notice(tx, user, category, action, l.id, itemId)
}
export function metric(name: string) {
  switch (name) {
    case 'Sono':
      return 'sleep'
    case 'Batimentos':
      return 'heart'
    case 'Glicose':
      return 'glucose'
    case 'Energia':
      return 'energy'
    case 'Pressão sistólica':
    case 'Pressão diastólica':
      return 'pressure'
    default:
      return 'other'
  }
}
export async function resolveBody(tx: Tx, ownerId: string, b: Body): Promise<Shared> {
  if (b.kind === 'reading') {
    const user = await tx.user.findUniqueOrThrow({ where: { id: ownerId }, select: { revision: true } })
    if (user.revision !== b.revision) throw error(409, 'Atualize as medições.')
    const row = await tx.journal.findUniqueOrThrow({
      where: { userId_kind_position: { userId: ownerId, kind: 'measurements', position: b.position } },
    })
    const { name, value, unit, date, time, source } = row.payload as Record<string, string>
    if (
      !unit.trim() ||
      !Number.isFinite(Number(value.replace(',', '.'))) ||
      Date.parse(date + 'T' + time + ':00-03:00') > Date.now()
    )
      throw error(400, 'Confira a unidade e o horário.')
    return {
      kind: 'measurement',
      scope: metric(name),
      name,
      value,
      unit,
      date,
      time,
      source: 'Registro manual · ' + source,
    }
  }
  if (b.kind === 'exam') {
    const result = await tx.result.findFirstOrThrow({ where: { userId: ownerId, stableId: b.result } })
    return {
      kind: 'historical',
      source: 'Exame histórico · ' + (result.origin || 'Manual'),
      name: result.name,
      value: result.value,
      unit: result.unit,
      date: result.date.toISOString().slice(0, 10),
    }
  }
  if ('step' in b && b.step) {
    const step = await tx.susStep.findFirstOrThrow({
      where: { id: b.step, journey: { userId: ownerId, status: 'Ativa' } },
      select: { scheduled: true, closed: true, attended: true },
    })
    if (b.kind === 'appointment') {
      if (step.closed || step.attended) throw error(409, 'A etapa foi encerrada.')
      if (step.scheduled && step.scheduled.toISOString().slice(0, 10) !== b.date)
        throw error(409, 'Confira a data atual na jornada SUS.')
    }
  }
  if (b.kind === 'check' && !b.mood.length && !b.needs.length && !b.want && !b.feeling)
    throw error(400, 'Escolha ao menos uma opção.')
  return b
}
export function allowed(b: Shared, scopes: string[]) {
  const has = (k: string) => scopes.includes(k)
  switch (b.kind) {
    case 'check':
      return (has('mood') && !!(b.mood.length || b.feeling)) || (has('needs') && !!(b.needs.length || b.want))
    case 'measurement':
      return has(b.scope)
    case 'historical':
      return has('results')
    case 'appointment':
      return has('calendar') && (!b.step || has('visits'))
    case 'profile':
      return has('profile') && (Object.keys(b.fields).some((k) => has(k)) || (b.latest && has('latest')))
    case 'task':
      return has('tasks')
    case 'request':
      return has('requests')
    case 'preference':
      return has('preferences')
    case 'wish':
      return has('wishes')
    case 'moment':
      return has('moments')
    case 'exam':
    case 'reading':
      return false
    default:
      return has(b.kind)
  }
}
export type Entry = NetworkItem & { deliveries: NetworkDelivery[] }
export function permitted(l: Support, d: NetworkDelivery, item: NetworkItem) {
  return (
    available(l) &&
    d.cycle === l.cycle &&
    d.linkId === l.id &&
    item.ownerId === l.ownerId &&
    (!item.expires || +item.expires > Date.now()) &&
    item.status !== 'deleted' &&
    allowed(
      item.body as Shared,
      d.scopes.filter((k) => l.scopes.includes(k)),
    )
  )
}
export async function reserved(tx: Tx, item: Entry) {
  const held = item.deliveries.filter((d) => d.state === 'reserved' && d.scopes.includes('wishes'))
  if (!held.length) return false
  const links = await tx.support.findMany({ where: { id: { in: held.map((d) => d.linkId) } } })
  return held.some((d) => links.some((l) => permitted(l, d, item)))
}
export async function projection(tx: Tx, l: Support, d: NetworkDelivery, item: Entry, preview = false) {
  if (!permitted(l, d, item)) return null
  const scopes = d.scopes.filter((k) => l.scopes.includes(k))
  const b = item.body as Shared
  const base = {
    id: item.id,
    link: l.id,
    version: d.version,
    created: item.created,
    changed: item.changed,
    expires: item.expires,
    status: item.status,
    received: d.received,
    seen: d.seen,
    state: d.state,
    answer: d.answer,
  }
  if (item.status === 'cancelled') return { ...base, body: { kind: b.kind }, answer: null }
  if (b.kind === 'check')
    return {
      ...base,
      body: {
        kind: b.kind,
        ...(scopes.includes('mood') ? { mood: b.mood, feeling: b.feeling } : {}),
        ...(scopes.includes('needs') ? { needs: b.needs, want: b.want } : {}),
      },
    }
  if (b.kind === 'profile') {
    const fields = Object.fromEntries(Object.entries(b.fields).filter(([k]) => scopes.includes(k)))
    const latest: Record<string, unknown>[] = []
    if (b.latest && scopes.includes('latest')) {
      const rows = await tx.journal.findMany({
        where: { userId: l.ownerId, kind: 'measurements' },
        orderBy: [{ date: 'desc' }, { position: 'desc' }],
      })
      const readings = rows
        .map((r) => r.payload as Record<string, string>)
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
      for (const { name, date, time, value, unit, source } of readings) {
        if (
          !scopes.includes(metric(name)) ||
          latest.some((r) => r.name === name) ||
          !unit.trim() ||
          Date.parse(date + 'T' + time + ':00-03:00') > Date.now()
        )
          continue
        latest.push({ name, date, time, value, unit, source: 'Registro manual · ' + source })
      }
    }
    return { ...base, body: { kind: b.kind, fields, latest } }
  }
  if (b.kind === 'moment') {
    const author = 'fromPartner' in b && b.fromPartner
    if (Date.parse(b.opens) > Date.now() && (!author || preview)) return null
    if (author) return { ...base, version: item.version, body: b }
    return { ...base, favorite: d.favorite, body: b }
  }
  if (b.kind === 'wish')
    return {
      ...base,
      body: b,
      ...(preview ? { state: 'sent', version: 1 } : { reserved: await reserved(tx, item) }),
    }
  if ('step' in b) {
    const { step, ...clean } = b
    if (b.kind === 'appointment' && step) {
      const row = await tx.susStep.findFirst({
        where: { id: step, journey: { userId: l.ownerId } },
        select: {
          scheduled: true,
          closed: true,
          attended: true,
          journey: { select: { status: true } },
        },
      })
      if (!row || row.closed || row.journey.status !== 'Ativa')
        return { ...base, status: 'cancelled', body: { kind: b.kind } }
      return {
        ...base,
        status: row.attended ? 'done' : base.status,
        body: {
          ...clean,
          date: row.scheduled?.toISOString().slice(0, 10) ?? b.date,
        },
      }
    }
    return { ...base, body: clean }
  }
  return { ...base, body: b }
}
export function expires(minutes: number | null, kind: string) {
  if (['help', 'check'].includes(kind)) return new Date(Date.now() + 60000 * Math.min(minutes ?? 1440, 1440))
  return minutes ? new Date(Date.now() + 60000 * minutes) : null
}
