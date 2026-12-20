import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { Kind, Prisma } from '@prisma/client'
import { account } from './auth.js'
import { db, error, audit, today } from './db.js'
import { change } from './validation.js'
const normalized = new Set<Kind>(['events', 'periods', 'exams', 'follow'])
const day = (d: Date) => d.toISOString().slice(0, 10)
const keyed = (k: Kind) => k === 'intimate' || k === 'phaseLog'
const strings = (k: Kind) => k === 'visits' || k === 'periods'
function rows(userId: string, kind: Kind, data: object) {
  return Object.entries(data).map(([key, v], position) => {
    const payload = keyed(kind) ? { key, value: v } : strings(kind) ? { date: v } : v
    const day = keyed(kind) ? key.slice(-10) : payload.date
    return { userId, kind, position, payload, date: day ? new Date(day) : null }
  })
}
export function journal(app: FastifyInstance) {
  app.get('/api/attachments/:id', async (req, reply) => {
    const { id: userId } = await account(req)
    const { id } = z.object({ id: z.uuid() }).parse(req.params)
    const file = await db.attachment.findUniqueOrThrow({ where: { userId_id: { userId, id } } })
    await audit(userId, 'attachment.read')
    return reply.type('image/jpeg').send(Buffer.from(file.image))
  })
  app.get('/api/state', async (req) => {
    const { id, role } = await account(req)
    if (role === 'MANAGER' || role === 'ADMIN') return { role }
    const u = await db.$transaction(
      async (tx) =>
        tx.user.findUniqueOrThrow({
          where: { id },
          include: {
            profile: true,
            preferences: true,
            consent: true,
            journal: { orderBy: { position: 'asc' } },
            symptoms: { orderBy: { id: 'asc' } },
            periods: { orderBy: { date: 'asc' } },
            results: { orderBy: { position: 'asc' } },
            appointments: { orderBy: { position: 'asc' } },
          },
        }),
      { isolationLevel: 'RepeatableRead' },
    )
    const data: Record<string, unknown> = {
      events: u.symptoms.map(({ userId, id, date, pain, regions, frequency, ...rest }) => ({
        ...rest,
        id: Number(id),
        date: day(date),
        pain: pain === null ? '' : String(pain),
        ...(regions.length ? { regions } : {}),
        ...(frequency ? { frequency } : {}),
      })),
      periods: u.periods.map((p) => day(p.date)),
      examKeys: u.results.map((e) => e.stableId),
      exams: u.results.map(
        ({ userId, stableId, position, date, documentId, origin, readValue, readUnit, ...rest }) => ({
          ...rest,
          date: day(date),
          ...(origin && { origin }),
          ...(readValue && { readValue, readUnit }),
          ...(documentId && { documentId }),
        }),
      ),
      follow: u.appointments.map(({ userId, position, date, ...rest }) => ({ ...rest, date: day(date) })),
    }
    for (const kind of Object.values(Kind)) {
      if (normalized.has(kind)) continue
      const records = u.journal.filter((r) => r.kind === kind).map((r) => r.payload as Prisma.JsonObject)
      data[kind] = keyed(kind)
        ? Object.fromEntries(records.map((p) => [p.key, p.value]))
        : records.map((p) => (strings(kind) ? p.date : p))
    }
    await audit(id, 'state.read')
    return {
      ...data,
      userId: id,
      email: u.email,
      role: u.role,
      profile: u.profile,
      preferences: u.preferences,
      insights: u.consent?.insights ?? false,
      revision: u.revision,
      today: today(),
    }
  })
  app.patch('/api/state', async (req) => {
    const { id } = await account(req),
      x = change.parse(req.body)
    if (x.userId !== id) throw error(403, 'Conta diferente. Entre novamente.')
    return db.$transaction(async (tx) => {
      const r = await tx.user.updateMany({
        where: { id, revision: x.revision },
        data: { revision: { increment: 1 } },
      })
      if (!r.count) throw error(409, 'Alterações em outra aba. Recarregue para conferir.')
      const where = { userId: id }
      if ((x.donations || x.campaigns) && (await tx.garden.findUnique({ where })))
        throw error(409, 'Edite as contribuições pelo Bloom.')
      if (x.exams || x.docs) {
        if (
          x.exams?.some(
            (e) =>
              (e.readValue !== undefined) !== (e.readUnit !== undefined) ||
              (e.readValue && !['OCR', 'PDF'].includes(e.origin || '')),
          )
        )
          throw error(400, 'Leitura inicial inválida.')
        if (x.docs?.some((d) => d.collected && d.released && d.collected > d.released))
          throw error(400, 'Confira as datas de coleta e liberação.')
        if (
          !x.visionReviewed &&
          (x.exams?.some((e) => e.origin || e.documentId) || x.docs?.some((d) => d.id))
        )
          throw error(400, 'Confirme a revisão do documento e dos resultados.')
        const docs =
          x.docs ??
          (
            await tx.journal.findMany({
              where: { ...where, kind: 'docs' },
              select: { payload: true },
            })
          ).map((row) => row.payload as Prisma.JsonObject)
        const ids = docs.flatMap((d) => (typeof d.id === 'string' ? [d.id] : []))
        if (new Set(ids).size !== ids.length) throw error(400, 'Documento repetido.')
        if (x.exams?.some((e) => e.documentId && (!e.origin || !ids.includes(e.documentId))))
          throw error(400, 'Documento de origem indisponível.')
        if (x.docs && !x.exams) {
          await tx.result.updateMany({
            where: { ...where, documentId: { not: null, notIn: ids } },
            data: { documentId: null },
          })
        }
      }
      if (x.docs) {
        if (x.docs.some((d) => !d.text.trim() && !(d.structured && d.id)))
          throw error(400, 'Documento sem texto.')
        const ids = x.docs.flatMap((d) => (d.attachmentId ? [d.attachmentId] : []))
        if (x.upload) {
          if (!ids.includes(x.upload.id)) throw error(400, 'Anexo sem documento.')
          await tx.attachment.create({
            data: { ...where, id: x.upload.id, image: Buffer.from(x.upload.jpeg.split(',')[1], 'base64') },
          })
        }
        await tx.attachment.deleteMany({ where: { ...where, id: { notIn: ids } } })
        if ((await tx.attachment.count({ where })) !== ids.length) throw error(400, 'Anexo inválido.')
      }
      if (x.events) {
        await tx.symptom.deleteMany({ where })
        await tx.symptom.createMany({
          data: x.events.map((e) => ({
            ...e,
            ...where,
            id: BigInt(e.id),
            pain: e.pain === '' ? null : +e.pain,
            date: new Date(e.date),
          })),
        })
      }
      if (x.exams) {
        await tx.result.deleteMany({ where })
        await tx.result.createMany({
          data: x.exams.map((e, position) => ({ ...e, ...where, position, date: new Date(e.date) })),
        })
      }
      if (x.periods) {
        await tx.period.deleteMany({ where })
        await tx.period.createMany({ data: x.periods.map((date) => ({ ...where, date: new Date(date) })) })
      }
      if (x.follow) {
        await tx.appointment.deleteMany({ where })
        await tx.appointment.createMany({
          data: x.follow.map((e, position) => ({ ...e, ...where, position, date: new Date(e.date) })),
        })
      }
      if (x.profile) await tx.profile.update({ where, data: x.profile })
      if (x.preferences) await tx.preferences.update({ where, data: x.preferences })
      if (x.insights !== undefined) await tx.consent.update({ where, data: { insights: x.insights } })
      for (const kind of Object.values(Kind)) {
        if (normalized.has(kind)) continue
        const data = x[kind]
        if (data === undefined) continue
        await tx.journal.deleteMany({ where: { ...where, kind } })
        const records = rows(id, kind, data)
        if (records.length) await tx.journal.createMany({ data: records })
      }
      await tx.access.create({ data: { userId: id, action: 'state.write' } })
      const seen = new Set<string>()
      const possibleDuplicates = x.exams?.flatMap((e, i) => {
        const key = JSON.stringify([
          e.name.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''),
          e.date,
          e.unit.trim(),
          Number(e.value.replace(',', '.')),
        ])
        if (seen.has(key)) return [i]
        seen.add(key)
        return []
      })
      return { revision: x.revision + 1, possibleDuplicates }
    })
  })
}
