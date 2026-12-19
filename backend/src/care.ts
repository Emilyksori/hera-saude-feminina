import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { account } from './auth.js'
import { db, error, today } from './db.js'
import { sectionOrder } from './ai.js'
import { cycles, examSeries, metrics, symptoms, trends, windows } from './care-engine.js'

const day = z.iso.date().refine((d) => d >= '1900-01-01' && d <= today())
export const ranges = ['7d', '30d', '90d', '6m', '12m'] as const
const query = z
  .strictObject({ range: z.enum(ranges).optional(), start: day.optional(), end: day.optional() })
  .refine((x) => (!x.start && !x.end) || (!!x.start && !!x.end && !x.range && x.start <= x.end))
const list = (min = 0) =>
  z
    .array(z.int().min(min))
    .max(5000)
    .refine((xs) => new Set(xs).size === xs.length)
    .default([])
export const selection = z
  .strictObject({
    revision: z.int().nonnegative(),
    start: day.optional(),
    end: day,
    eventIds: list(1),
    examPositions: list(),
    docPositions: list(),
    medicationPositions: list(),
    fields: z
      .array(z.enum(['pain', 'duration', 'impact', 'flow', 'mood', 'note', 'description']))
      .max(7)
      .default([]),
    frequency: z.boolean().default(false),
    allergies: z.string().max(400).default(''),
    info: z.string().max(800).default(''),
    meds: z.string().max(400).default(''),
    question: z.string().max(800).default(''),
  })
  .refine((x) => !x.start || x.start <= x.end)
const iso = (d: Date) => d.toISOString().slice(0, 10)
const br = (d: string) => d.split('-').reverse().join('/')
const display = (n: number) => String(n).replace('.', ',')
const interval = (end: string, start?: string) => ({
  gte: start ? new Date(start) : undefined,
  lte: new Date(end),
})
export async function owner(req: FastifyRequest) {
  const u = await account(req)
  if (u.role !== 'USER') throw error(403, 'Acesso reservado à titular.')
  return u.id
}
async function summary(req: FastifyRequest) {
  const id = await owner(req)
  const date = today(),
    window = windows(date, query.parse(req.query))
  const { current, previous } = window
  const selected = { date: interval(current.end, current.start) }
  const u = await db.$transaction(
    (tx) =>
      tx.user.findUniqueOrThrow({
        where: { id },
        select: {
          revision: true,
          preferences: { select: { mode: true, settings: true } },
          symptoms: {
            where: { date: interval(current.end, previous.start) },
            orderBy: [{ date: 'asc' }, { id: 'asc' }],
            select: {
              id: true,
              date: true,
              type: true,
              pain: true,
              duration: true,
              impact: true,
              phase: true,
            },
          },
          periods: { where: selected, select: { date: true } },
          results: {
            where: selected,
            select: {
              position: true,
              date: true,
              name: true,
              unit: true,
              value: true,
              ref: true,
              origin: true,
              readUnit: true,
              readValue: true,
            },
          },
        },
      }),
    { isolationLevel: 'RepeatableRead' },
  )
  const all = u.symptoms.map((e) => ({ ...e, id: Number(e.id), date: iso(e.date) }))
  const rows = all.filter((e) => e.date >= current.start)
  const mode = u.preferences?.mode ?? null
  const settings = u.preferences?.settings as { method: string; since: string } | undefined
  return {
    revision: u.revision,
    today: date,
    mode,
    window,
    now: metrics(rows),
    todayMetrics: current.end === date ? metrics(rows.filter((e) => e.date === date)) : null,
    symptoms: symptoms(rows),
    trends: trends(
      rows,
      all.filter((e) => e.date < current.start),
    ),
    cycle: cycles(
      mode ?? -1,
      u.periods.map((p) => iso(p.date)),
      rows,
      settings?.method ?? '',
      settings?.since ?? '',
    ),
    exams: examSeries(u.results.map((r) => ({ ...r, date: iso(r.date) }))),
  }
}
async function consultation(req: FastifyRequest) {
  const id = await owner(req)
  z.strictObject({}).parse(req.query)
  const x = selection.parse(req.body)
  const date = interval(x.end, x.start)
  const u = await db.$transaction(
    (tx) =>
      tx.user.findUniqueOrThrow({
        where: { id },
        select: {
          revision: true,
          symptoms: {
            where: { date, id: { in: x.eventIds.map(BigInt) } },
            orderBy: [{ date: 'asc' }, { id: 'asc' }],
          },
          results: { where: { date, position: { in: x.examPositions } }, orderBy: { date: 'asc' } },
          journal: {
            where: {
              date,
              OR: [
                { kind: 'docs', position: { in: x.docPositions } },
                { kind: 'medications', position: { in: x.medicationPositions } },
              ],
            },
            orderBy: { date: 'asc' },
          },
        },
      }),
    { isolationLevel: 'RepeatableRead' },
  )
  if (
    u.revision !== x.revision ||
    u.symptoms.length !== x.eventIds.length ||
    u.results.length !== x.examPositions.length ||
    u.journal.length !== x.docPositions.length + x.medicationPositions.length
  )
    throw error(409, 'Seleção desatualizada. Recarregue e revise os registros.')
  const events = u.symptoms.map((e) => ({ ...e, id: Number(e.id), date: iso(e.date) }))
  const has = (field: (typeof x.fields)[number]) => x.fields.includes(field)
  const recorded = events.map((e) =>
    [
      br(e.date),
      e.type,
      has('pain') && e.pain !== null && 'Dor ' + e.pain + '/10',
      has('duration') && e.duration && e.duration + ' h',
      has('impact') && e.impact,
      has('flow') && e.flow && 'Fluxo ' + e.flow,
      has('mood') && e.mood && 'Humor ' + e.mood,
      has('description') && e.text,
      has('note') && e.note,
    ]
      .filter(Boolean)
      .join(' | '),
  )
  for (const r of u.results)
    recorded.push(
      [br(iso(r.date)), r.name, r.value + ' ' + r.unit, r.ref && 'Referência informada no laudo: ' + r.ref]
        .filter(Boolean)
        .join(' | '),
    )
  for (const j of u.journal) {
    const p = j.payload as {
      name: string
      date: string
      category?: string
      structured?: boolean
      text?: string
    }
    recorded.push(
      [
        br(p.date),
        j.kind === 'docs' ? p.category : 'Medicamento',
        p.name,
        j.kind === 'docs' && !p.structured && p.text,
      ]
        .filter(Boolean)
        .join(' | '),
    )
  }
  if (x.meds.trim()) recorded.push('Medicamentos relatados: ' + x.meds.trim())
  if (x.allergies.trim()) recorded.push('Alergias informadas: ' + x.allergies.trim())
  if (x.info.trim()) recorded.push('Outras informações: ' + x.info.trim())
  const m = metrics(events)
  const calculated: string[] = []
  if (m.episodes) calculated.push('Episódios: ' + m.episodes + ' | Dias distintos: ' + m.days)
  if (x.frequency)
    for (const f of symptoms(events).frequency)
      calculated.push(f.name + ' | Episódios: ' + f.episodes + ' | Dias: ' + f.days)
  if (has('pain') && m.pain.mean !== null)
    calculated.push(
      'Dor média: ' + display(m.pain.mean) + '/10 em ' + m.pain.n + ' registros | Máxima: ' + m.pain.max,
    )
  if (has('duration') && m.duration.mean !== null)
    calculated.push('Duração média: ' + display(m.duration.mean) + ' h em ' + m.duration.n + ' registros')
  if (has('impact') && m.impact.n)
    calculated.push(
      'Dias com impacto registrado: ' +
        m.impact.days +
        ' | Trabalho interrompido: ' +
        m.impact.work.days +
        ' | Falta à aula: ' +
        m.impact.school.days,
    )
  const blocks = {
    recorded: ['Meus registros', ...recorded],
    calculated: ['Cálculos da HERA sobre a seleção', ...calculated],
    questions: ['Minhas perguntas', x.question.trim()].filter(Boolean),
  }
  const order = await sectionOrder()
  const sections = order.filter((k) => blocks[k].length > 1).map((k) => blocks[k].join('\n'))
  if (!sections.length) throw error(400, 'Selecione registros ou escreva uma pergunta.')
  return {
    text: [
      'HERA | Passaporte de saúde',
      (x.start ? br(x.start) : 'Início do diário') + ' até ' + br(x.end),
      ...sections,
      'Resumo pessoal sem diagnóstico ou vínculo oficial com o SUS.',
    ].join('\n\n'),
  }
}
export function care(app: FastifyInstance) {
  app.get('/api/care/summary', summary)
  for (const key of ['symptoms', 'trends', 'cycle', 'exams'] as const)
    app.get('/api/care/' + key, async (req) => {
      const data = await summary(req)
      return { revision: data.revision, window: data.window, [key]: data[key] }
    })
  app.post(
    '/api/care/consultation-summary',
    { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    consultation,
  )
}
