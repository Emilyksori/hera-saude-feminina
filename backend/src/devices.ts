import type { FastifyInstance } from 'fastify'
import type { Prisma, DeviceReading, Support } from '@prisma/client'
import { createHash } from 'node:crypto'
import { db, error, today } from './db.js'
import { owner } from './care.js'
import { windows } from './care-engine.js'
import {
  codes,
  deviceInput,
  readingQuery,
  panelDefault,
  normalized,
  type Panel,
  type DeviceValue,
} from './device-contract.js'
type Tx = Prisma.TransactionClient
const state = (p: Prisma.JsonValue): Panel =>
  p ? (p as unknown as Panel) : { devices: [], order: panelDefault, keys: [] }
const json = (v: unknown) => JSON.parse(JSON.stringify(v)) as Prisma.InputJsonValue
const time = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Sao_Paulo',
})
const clock = (measured: Date) => ({ date: today(measured), time: time.format(measured) })
const obj = (r: DeviceReading) => r.data as unknown as DeviceValue
const view = (r: DeviceReading) => ({
  id: r.id,
  group: r.id,
  ...obj(r),
  ...clock(r.measured),
  received: r.received,
  normalized: normalized(obj(r)),
  reviewed: true,
  simulated: false,
  history: (r.history as Prisma.JsonObject[]).map(({ prior, at, op }) => ({ prior, at, op })),
})
const conflict = () => error(409, 'A central mudou. Reabra Dispositivos antes de continuar.')
const invalid = () => error(400, 'Confira a medição e o aparelho escolhido.')
export function identity(d: DeviceValue) {
  const key = [
    d.origin,
    d.indicator,
    d.source || '',
    d.device || '',
    ...(d.external
      ? [d.external]
      : [
          Date.parse(d.measured),
          d.ended ? Date.parse(d.ended) : null,
          Number(d.value.replace(',', '.')),
          d.unit,
          d.second?.replace(',', '.'),
          d.pulse,
          d.stage,
        ]),
  ]
  return createHash('sha256').update(JSON.stringify(key)).digest('hex')
}
function columns(d: DeviceValue) {
  return {
    fingerprint: identity(d),
    device: d.device || null,
    indicator: d.indicator,
    measured: new Date(d.measured),
    origin: d.origin,
    data: json(d),
  }
}
async function duplicates(tx: Tx, userId: string, rows: DeviceValue[]) {
  const found = await tx.deviceReading.findMany({
    where: { userId, fingerprint: { in: rows.map(identity) } },
    select: { fingerprint: true },
  })
  const seen = new Set(found.map((r) => r.fingerprint))
  // An earlier version of an imported row must not reappear after a correction.
  const prior = await tx.$queryRaw<{ fingerprint: string }[]>`SELECT change->>'fingerprint' AS fingerprint
    FROM "DeviceReading" d CROSS JOIN LATERAL jsonb_array_elements(d.history) change
    WHERE d."userId"=${userId}::uuid AND d.history<>'[]'::jsonb AND change->>'fingerprint'=ANY(${rows.map(identity)}::text[])`
  for (const r of prior) seen.add(r.fingerprint)
  return rows.map((r) => {
    const k = identity(r),
      dup = seen.has(k)
    seen.add(k)
    return dup
  })
}
export async function sharedDevices(tx: Tx, l: Support) {
  const visible = []
  for (const indicator of codes) {
    const last = l.scopes.includes('last_' + indicator),
      past = l.scopes.includes('past_' + indicator)
    if (!last && !past) continue
    const records = await tx.deviceReading.findMany({
      where: { userId: l.ownerId, indicator, removed: false },
      orderBy: [{ measured: 'desc' }, { id: 'desc' }],
      skip: last ? 0 : 1,
      take: past ? 20 : 1,
    })
    for (const r of records) {
      const { value, second, unit, stage } = obj(r)
      visible.push({
        indicator,
        value,
        second,
        unit,
        ...clock(r.measured),
        source: r.origin,
        ...(stage && { stage }),
      })
    }
  }
  return visible
}
const sort: Prisma.DeviceReadingOrderByWithRelationInput[] = [{ measured: 'desc' }, { id: 'desc' }]
export function devicesRoutes(app: FastifyInstance) {
  app.get('/api/devices', async (req) => {
    const userId = await owner(req),
      q = readingQuery.parse(req.query)
    const now = today()
    if (q.from && q.to && q.to < q.from) throw invalid()
    const window = windows(now, { start: q.from, end: q.to || now })
    const where: Prisma.DeviceReadingWhereInput = {
      userId,
      removed: false,
      indicator: q.indicator,
      origin: q.origin,
      device: q.device,
      measured: {
        ...(q.from && { gte: new Date(q.from + 'T00:00:00-03:00') }),
        ...(q.to && { lte: new Date(q.to + 'T23:59:59.999-03:00') }),
      },
    }
    return db.$transaction(
      async (tx) => {
        const u = await tx.user.findUniqueOrThrow({
          where: { id: userId },
          select: { devicePanel: true, deviceRevision: true },
        })
        const { devices, order } = state(u.devicePanel)
        const base = {
          devices,
          order,
          version: u.deviceRevision,
          today: now,
          lab:
            process.env.NODE_ENV !== 'production' &&
            process.env.HERA_TEST === '1' &&
            process.env.HERA_DEVICES_LAB === '1' &&
            process.env.APP_ORIGIN === 'http://localhost:3500',
        }
        if (q.summary) {
          const latest = []
          for (const indicator of codes.filter((c) => order.includes(c))) {
            const rows = await tx.deviceReading.findMany({
              where: { userId, indicator, removed: false },
              orderBy: sort,
              take: 8,
            })
            for (const r of rows) {
              const { value, second, unit, stage, context, source, device, measured } = obj(r)
              latest.push({
                id: r.id,
                indicator,
                value,
                second,
                unit,
                stage,
                ...(indicator === 'glucose' && context && { context }),
                source,
                device,
                measured,
                origin: r.origin,
                ...clock(r.measured),
              })
            }
          }
          return { ...base, rows: latest }
        }
        const rows = await tx.deviceReading.findMany({
          where,
          orderBy: sort,
          take: 501,
          skip: (q.page - 1) * 500,
        })
        const prior =
          q.from && q.indicator
            ? await tx.deviceReading.count({
                where: {
                  ...where,
                  measured: {
                    gte: new Date(window.previous.start + 'T00:00:00-03:00'),
                    lt: new Date(q.from + 'T00:00:00-03:00'),
                  },
                },
              })
            : null
        return { ...base, rows: rows.slice(0, 500).map(view), more: rows.length > 500, prior }
      },
      { isolationLevel: 'RepeatableRead' },
    )
  })
  app.post('/api/devices', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (req) => {
    const userId = await owner(req),
      { action: a, version, key } = deviceInput.parse(req.body)
    return db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${userId}::uuid FOR UPDATE`
      const u = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { devicePanel: true, deviceRevision: true },
      })
      const p = state(u.devicePanel)
      if (p.keys.includes(key)) return { version: u.deviceRevision, repeated: true }
      if (version !== u.deviceRevision) throw conflict()
      const check = (d: DeviceValue, old?: DeviceValue) => {
        if (
          d.device &&
          !p.devices.some(
            (v) =>
              v.id === d.device && (!v.archived || old?.device === v.id) && v.metrics.includes(d.indicator),
          )
        )
          throw invalid()
      }
      let imported = 0,
        skipped = 0
      if (a.op === 'device') {
        const v = a.device,
          i = p.devices.findIndex((d) => d.id === v.id)
        if (i < 0 && p.devices.length >= 100) throw invalid()
        p.devices[i < 0 ? p.devices.length : i] = { ...v, created: p.devices[i]?.created || today() }
      } else if (a.op === 'panel') p.order = a.order
      else if (a.op === 'preview' || a.op === 'record') {
        for (const r of a.rows) check(r)
        const dup = await duplicates(tx, userId, a.rows)
        if (a.op === 'preview') return { duplicate: dup }
        const data = a.rows.filter((_, i) => !dup[i]).map((d) => ({ userId, ...columns(d) }))
        if (data.length) imported = (await tx.deviceReading.createMany({ data })).count
        skipped = a.rows.length - imported
      } else {
        const old = await tx.deviceReading.findFirstOrThrow({ where: { id: a.id, userId, removed: false } })
        const history = json([
          ...(old.history as Prisma.JsonArray),
          { prior: old.data, fingerprint: old.fingerprint, at: new Date(), op: a.op },
        ])
        if (a.op === 'remove')
          await tx.deviceReading.update({ where: { id: old.id }, data: { removed: true, history } })
        else {
          const d = obj(old)
          if (d.origin !== a.row.origin || d.external !== a.row.external || d.indicator !== a.row.indicator)
            throw invalid()
          check(a.row, d)
          if (
            identity(a.row) !== old.fingerprint &&
            (await tx.deviceReading.findFirst({ where: { userId, fingerprint: identity(a.row) } }))
          )
            throw error(409, 'Já existe uma leitura igual.')
          await tx.deviceReading.update({
            where: { id: old.id },
            data: { ...columns({ ...a.row, corrected: true }), history },
          })
        }
      }
      p.keys = [...p.keys.slice(-99), key]
      await tx.user.update({
        where: { id: userId },
        data: { devicePanel: json(p), deviceRevision: { increment: 1 } },
      })
      await tx.access.create({ data: { userId, action: 'devices.' + a.op } })
      return { version: version + 1, imported, skipped }
    })
  })
}
