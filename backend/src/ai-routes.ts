import type { FastifyInstance, FastifyRequest } from 'fastify'
import { createHmac, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { db, error, today } from './db.js'
import { owner } from './care.js'
import { draft, goals } from './ai-draft.js'
import { localWriter } from './ai.js'

const date = z.iso.date().refine((d) => d >= '1900-01-01' && d <= today())
const ids = (min: number) =>
  z
    .array(z.int().min(min))
    .max(100)
    .refine((xs) => new Set(xs).size === xs.length)
const base = z.strictObject({
  goal: z.enum(goals),
  revision: z.int().nonnegative(),
  start: date,
  end: date,
  eventIds: ids(1),
  examPositions: ids(0),
  fields: z.array(z.enum(['pain', 'duration', 'impact'])).max(3),
})
const valid = (x: z.infer<typeof base>) => x.start <= x.end && x.examPositions.length + x.eventIds.length > 0
export const previewInput = base.refine(valid)
export const generateInput = base
  .extend({ consent: z.literal(true), ticket: z.string().length(64), expires: z.int().positive() })
  .refine(valid)
const key = randomBytes(32)
const noQuery = z.strictObject({})
const iso = (d: Date) => d.toISOString().slice(0, 10)

async function prepare(req: FastifyRequest, generate: boolean) {
  const id = await owner(req)
  noQuery.parse(req.query)
  const confirmed = generate ? generateInput.parse(req.body) : null
  const x = confirmed ? base.strip().parse(confirmed) : previewInput.parse(req.body)
  const date = { gte: new Date(x.start), lte: new Date(x.end) }
  const data = await db.$transaction(
    (tx) =>
      tx.user.findUniqueOrThrow({
        where: { id },
        select: {
          revision: true,
          symptoms: {
            where: { date, id: { in: x.eventIds.map(BigInt) } },
            select: { id: true, date: true, type: true, pain: true, duration: true, impact: true },
            orderBy: [{ date: 'asc' }, { id: 'asc' }],
          },
          results: {
            where: { date, position: { in: x.examPositions } },
            select: { position: true, date: true, name: true, value: true, unit: true },
            orderBy: { position: 'asc' },
          },
        },
      }),
    { isolationLevel: 'RepeatableRead' },
  )
  if (
    data.revision !== x.revision ||
    data.symptoms.length !== x.eventIds.length ||
    data.results.length !== x.examPositions.length
  )
    throw error(409, 'Seleção indisponível. Recarregue e confira os registros.')
  const events = data.symptoms.map((e) => ({
    id: Number(e.id),
    type: e.type,
    date: iso(e.date),
    phase: null,
    pain: x.fields.includes('pain') ? e.pain : null,
    duration: x.fields.includes('duration') ? e.duration : '',
    impact: x.fields.includes('impact') ? e.impact : '',
  }))
  const readings = data.results.map((r) => ({
    ...r,
    date: iso(r.date),
    origin: null,
    readValue: null,
    readUnit: null,
    ref: '',
  }))
  const plan = draft(x.goal, events, readings)
  const expires = confirmed?.expires ?? Date.now() + 600000
  const ticket = createHmac('sha256', key)
    .update(JSON.stringify({ id, x, expires, facts: plan.facts, records: plan.detail }))
    .digest('hex')
  if (confirmed && (confirmed.ticket !== ticket || expires < Date.now()))
    throw error(409, 'Refaça a prévia e confirme a seleção.')
  return { id, plan, ticket, expires }
}

export function aiRoutes(app: FastifyInstance, writer = localWriter()) {
  app.get('/api/ai/health', async (req) => {
    await owner(req)
    noQuery.parse(req.query)
    return { available: await writer.ready() }
  })
  app.post('/api/ai/preview', async (req) => {
    const { plan, ticket, expires } = await prepare(req, false)
    return { facts: plan.facts, records: plan.detail, ticket, expires, insufficient: plan.insufficient }
  })
  app.post(
    '/api/ai/generate',
    { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const controller = new AbortController()
      const abort = () => controller.abort()
      reply.raw.once('close', abort)
      try {
        const { id, plan } = await prepare(req, true)
        if (reply.raw.destroyed) abort()
        const result = plan.insufficient
          ? { reason: 'insufficient' }
          : await writer.generate(id, plan.prompt, controller.signal, plan.validate)
        if (controller.signal.aborted) return reply.code(499).send()
        if ('text' in result && result.text) return { source: 'ollama', text: result.text }
        return { source: 'care', reason: result.reason, text: plan.fallback }
      } finally {
        reply.raw.off('close', abort)
      }
    },
  )
}
