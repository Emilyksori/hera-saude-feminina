import { z } from 'zod'
import type { FastifyInstance } from 'fastify'
import { db, error, today } from './db.js'
import { owner } from './care.js'
import { catalog } from './localiza.js'

const version = z.int().nonnegative()
export const purposes = ['symptoms', 'waits', 'barriers', 'phase', 'age', 'place', 'dignity'] as const
export const consentInput = z
  .strictObject({
    version,
    purposes: z
      .array(z.enum(purposes))
      .max(7)
      .refine((a) => new Set(a).size === a.length),
    municipality: z
      .string()
      .regex(/^\d{6}$/)
      .nullable(),
  })
  .refine((v) => v.purposes.includes('place') === !!v.municipality)
const conflict = () => error(409, 'Alterado em outra aba. Reabra e confira.')
const index = catalog()
const answers = z.array(z.enum(['Sim', 'Não', 'Prefiro não responder', ''])).length(5)
export const dignityInput = z.strictObject({ version, answers })
export const barrierInput = z
  .strictObject({
    stepId: z.uuid(),
    version,
    removed: z.boolean(),
    choices: z.array(z.int().min(0).max(13)).max(14),
    answers,
  })
  .refine((x) =>
    x.removed
      ? !x.choices.length && !x.answers.some(Boolean)
      : x.choices.length > 0 &&
        new Set(x.choices).size === x.choices.length &&
        (x.choices.length === 1 || x.choices.every((i) => i < 12)) &&
        (!x.choices.includes(13) || !x.answers.some(Boolean)),
  )
export function contributions(app: FastifyInstance) {
  app.get('/api/dignity', async (req) => {
    const userId = await owner(req),
      month = today().slice(0, 7)
    return (
      (await db.dignity.findUnique({
        where: { userId_month: { userId, month } },
        select: { answers: true, version: true, month: true },
      })) ?? { month, version: 0, answers: [] }
    )
  })
  app.post('/api/dignity', async (req) => {
    const userId = await owner(req),
      month = today().slice(0, 7),
      { version, answers } = dignityInput.parse(req.body)
    if (!version) await db.dignity.create({ data: { userId, month, answers } })
    else if (
      !(
        await db.dignity.updateMany({
          where: { userId, month, version },
          data: { answers, version: { increment: 1 } },
        })
      ).count
    )
      throw conflict()
    return { version: version + 1 }
  })
  app.get('/api/sus/barrier', async (req) => {
    const userId = await owner(req),
      { stepId } = z.strictObject({ stepId: z.uuid() }).parse(req.query)
    const step = await db.susStep.findFirstOrThrow({
      where: { id: stepId, journey: { userId } },
      select: { barrier: true },
    })
    return step.barrier ?? { stepId, version: 0, choices: [], answers: [], removed: true }
  })
  app.post('/api/sus/barrier', async (req) => {
    const userId = await owner(req)
    const { stepId, version, ...data } = barrierInput.parse(req.body)
    await db.$transaction(async (tx) => {
      await tx.susStep.findFirstOrThrow({ where: { id: stepId, journey: { userId } }, select: { id: true } })
      const reported = new Date(today())
      if (!version && !data.removed) await tx.susBarrier.create({ data: { stepId, ...data, reported } })
      else if (
        !(
          await tx.susBarrier.updateMany({
            where: { stepId, version },
            data: { ...data, version: { increment: 1 }, reported },
          })
        ).count
      )
        throw conflict()
      await tx.access.create({ data: { userId, action: data.removed ? 'barrier.remove' : 'barrier.write' } })
    })
    return { version: version + 1 }
  })
  app.get('/api/contribution', async (req) => {
    const userId = await owner(req)
    const { page } = z
      .strictObject({ page: z.coerce.number().int().min(1).max(10000).default(1) })
      .parse(req.query)
    const [consent, history] = await db.$transaction([
      db.consent.findUniqueOrThrow({
        where: { userId },
        select: { version: true, purposes: true, municipality: true },
      }),
      db.consentDecision.findMany({
        where: { userId },
        orderBy: { version: 'desc' },
        take: 10,
        skip: (page - 1) * 10,
        select: { version: true, policy: true, at: true, purposes: true },
      }),
    ])
    return { ...consent, history, page }
  })
  app.post('/api/contribution', async (req) => {
    const userId = await owner(req)
    const { version, purposes, municipality } = consentInput.parse(req.body)
    if (municipality && !(await index.cities()).cities.some((c) => c.id === municipality))
      throw error(400, 'Confira o município.')
    await db.$transaction(async (tx) => {
      const changed = await tx.consent.updateMany({
        where: { userId, version },
        data: { version: { increment: 1 }, purposes, municipality },
      })
      if (!changed.count) throw conflict()
      await tx.consentDecision.create({
        data: { userId, version: version + 1, policy: 'observatorio-1', purposes },
      })
      await tx.access.create({ data: { userId, action: 'contribution.change' } })
    })
    return { version: version + 1 }
  })
}
