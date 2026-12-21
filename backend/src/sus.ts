import { syncAppointments } from './network-items.js'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { Prisma, type SusStep } from '@prisma/client'
import { owner } from './care.js'
import { db, error, today } from './db.js'
import { catalog, cityInput, favoriteInput } from './localiza.js'
import {
  journeyInput,
  overdueRight,
  statusInput,
  states,
  stepInput,
  stepState,
  validDates,
  waitDays,
} from './sus-engine.js'

const cursor = z.coerce.number().int().min(1).max(100000).default(1)
const pages = z.strictObject({ page: cursor })
const param = z.strictObject({ id: z.uuid() })
const size = 10
const slice = (page: number) => ({ skip: (page - 1) * size, take: size })
const barrierStatus = { select: { removed: true } }
const iso = (d: Date | null) => d?.toISOString().slice(0, 10) ?? null
const day = (v: string | null) => (v ? new Date(v) : null)
function present(
  { barrier, ...s }: SusStep & { barrier: { removed: boolean } | null },
  now: string,
  active = true,
) {
  const requested = iso(s.requested)!,
    attended = iso(s.attended)
  return {
    ...s,
    requested,
    hasBarrier: Boolean(barrier && !barrier.removed),
    closed: iso(s.closed),
    scheduled: iso(s.scheduled),
    attended,
    reminder: iso(s.reminder),
    status: stepState(s),
    overdueRight: overdueRight(s.kind, requested, s.detail, now, !active || Boolean(s.attended || s.closed)),
    days: s.kind === 'Necessidade' ? null : waitDays(requested, attended ?? iso(s.closed) ?? now),
  }
}
const mismatch = () => error(409, 'A jornada mudou. Reabra para conferir.')
type Tx = Prisma.TransactionClient
async function update(
  tx: Tx,
  userId: string,
  id: string,
  version: number,
  data: Prisma.SusJourneyUpdateManyMutationInput,
  description: string,
  changeState = false,
) {
  const result = await tx.susJourney.updateMany({
    where: { userId, id, version, ...(!changeState && { status: 'Ativa' }) },
    data: { ...data, version: { increment: 1 } },
  })
  if (!result.count) throw mismatch()
  await tx.susChange.create({ data: { journeyId: id, version: version + 1, description } })
  return { id, version: version + 1 }
}
export function susRoutes(
  app: FastifyInstance,
  source: Pick<ReturnType<typeof catalog>, 'cities' | 'units'> = catalog(),
) {
  app.get('/api/sus/cities', async (req) => {
    await owner(req)
    return source.cities()
  })
  app.get('/api/sus/units', async (req) => {
    await owner(req)
    return { units: await source.units(cityInput.parse(req.query).city) }
  })
  app.get('/api/sus/favorites', async (req) => {
    const userId = await owner(req)
    const favorites = await db.susFavorite.findMany({
      where: { userId, active: true },
      select: { cnes: true, city: true },
      orderBy: { cnes: 'asc' },
    })
    const names = new Map<string, string>()
    for (const city of new Set(favorites.map((f) => f.city))) {
      for (const u of await source.units(city)) names.set(u.id, u.name)
    }
    return { favorites: favorites.map((f) => ({ ...f, name: names.get(f.cnes) })) }
  })
  app.post('/api/sus/favorites', async (req) => {
    const userId = await owner(req)
    const { city, cnes, active } = favoriteInput.parse(req.body)
    if (active && !(await source.units(city)).some((x) => x.id === cnes))
      throw error(400, 'Unidade indisponível.')
    if (!active) {
      await db.susFavorite.updateMany({ where: { userId, cnes, city }, data: { active: false } })
      return { active }
    }
    await db.susFavorite.upsert({
      where: { userId_cnes: { userId, cnes } },
      create: { userId, city, cnes, active },
      update: { city, active },
    })
    return { active }
  })
  app.get('/api/sus/journeys', async (req) => {
    const userId = await owner(req)
    const { page, status } = pages.extend({ status: z.enum(states).default('Ativa') }).parse(req.query)
    const where = { userId, status }
    const [items, total] = await db.$transaction([
      db.susJourney.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        ...slice(page),
        select: {
          id: true,
          version: true,
          title: true,
          status: true,
          detail: true,
          updatedAt: true,
          _count: { select: { steps: true } },
          steps: {
            where: { attended: null, closed: null },
            select: { reminder: true, scheduled: true, kind: true, name: true },
            orderBy: [{ reminder: 'asc' }, { scheduled: 'asc' }, { requested: 'asc' }],
          },
        },
      }),
      db.susJourney.count({ where }),
    ])
    return {
      page,
      size,
      total,
      items: items.map(({ steps, _count, detail, ...j }) => ({
        ...j,
        detail: (({ specialty, unit, next }) => ({ specialty, unit, next }))(
          detail as { specialty: string; unit: string; next: string },
        ),
        open: steps.length,
        count: _count.steps,
        upcoming: steps[0] ?? null,
      })),
    }
  })
  app.get('/api/sus/journeys/:id', async (req) => {
    const userId = await owner(req),
      { id } = param.parse(req.params)
    const { page } = pages.parse(req.query)
    const now = today()
    const j = await db.susJourney.findFirstOrThrow({
      where: { id, userId },
      include: {
        steps: {
          include: { barrier: barrierStatus },
          orderBy: [{ requested: 'asc' }, { updatedAt: 'asc' }, { id: 'asc' }],
        },
        changes: { orderBy: { version: 'desc' }, ...slice(page) },
      },
    })
    const { userId: _, steps, ...journey } = j
    return { ...journey, steps: steps.map((x) => present(x, now, journey.status === 'Ativa')), page, size }
  })
  app.post('/api/sus/journeys', async (req) => {
    const userId = await owner(req)
    const { id, version, title, revision, ...detail } = journeyInput.parse(req.body)
    return db.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          revision: true,
          _count: {
            select: {
              symptoms: { where: { id: { in: detail.eventIds.map(BigInt) } } },
              results: { where: { stableId: { in: detail.examKeys } } },
            },
          },
        },
      })
      if (
        user.revision !== revision ||
        user._count.symptoms !== detail.eventIds.length ||
        user._count.results !== detail.examKeys.length
      )
        throw error(409, 'Confira os registros selecionados e recarregue a página.')
      if (id)
        return update(tx, userId, id, version!, { title, detail }, 'Dados e lista de preparo atualizados')
      return tx.susJourney.create({
        data: { userId, title, detail, changes: { create: { version: 1, description: 'Jornada criada' } } },
        select: { id: true, version: true },
      })
    })
  })
  app.post('/api/sus/status', async (req) => {
    const userId = await owner(req),
      x = statusInput.parse(req.body)
    return db.$transaction(async (tx) => {
      const result = await update(
        tx,
        userId,
        x.id,
        x.version,
        { status: x.status },
        'Situação alterada para ' + x.status,
        true,
      )
      if (x.status !== 'Ativa') {
        const steps = await tx.susStep.findMany({ where: { journeyId: x.id }, select: { id: true } })
        for (const step of steps) await syncAppointments(tx, userId, step.id, null, 'cancelled')
      }
      return result
    })
  })
  app.post('/api/sus/steps', async (req) => {
    const userId = await owner(req),
      x = stepInput.parse(req.body)
    if (!validDates(x, today()))
      throw error(400, 'Confira as datas da solicitação, agendamento, realização, lembrete, retorno e laudo.')
    const {
      id,
      version,
      stepId,
      from,
      requested,
      scheduled,
      attended,
      closed,
      reminder,
      note,
      after,
      legal,
      ...fields
    } = x
    return db.$transaction(async (tx) => {
      const dates = {
        scheduled: day(scheduled),
        closed: day(closed),
        attended: day(attended),
        reminder: day(reminder),
        requested: new Date(requested),
      }
      const description =
        (stepId ? 'Etapa atualizada' : 'Etapa criada') +
        ' · ' +
        fields.kind +
        ' · ' +
        stepState({ ...dates, ...fields })
      const result = await update(tx, userId, id, version, {}, description)
      if (from) {
        const parent = await tx.susStep.findFirst({ where: { id: from, journeyId: id } })
        if (!parent?.attended || parent.attended > dates.requested || from === stepId)
          throw error(400, 'Confira a origem e a data da nova etapa.')
      }
      const data = {
        ...fields,
        ...dates,
        detail: {
          note,
          ...(from && { from }),
          ...(after && { after }),
          ...((legal?.oncologyRequest || legal?.pathologyDate) && { legal }),
        },
      }
      if (stepId) {
        const old = await tx.susStep.findFirstOrThrow({ where: { id: stepId, journeyId: id } })
        if ((old.detail as { from?: string }).from !== from) throw mismatch()
        const child = await tx.susStep.findFirst({
          where: { journeyId: id, detail: { path: ['from'], equals: stepId } },
          orderBy: { requested: 'asc' },
        })
        if (child && (!dates.attended || child.requested < dates.attended))
          throw error(400, 'Há uma etapa posterior vinculada a este atendimento.')
        await tx.susStep.update({ where: { id: stepId, journeyId: id }, data })
        if (dates.closed || dates.attended || iso(old.scheduled) !== iso(dates.scheduled)) {
          await syncAppointments(
            tx,
            userId,
            stepId,
            iso(dates.scheduled),
            dates.closed ? 'cancelled' : dates.attended ? 'done' : dates.scheduled ? 'open' : 'cancelled',
          )
        }
        return { ...result, stepId }
      }
      const created = await tx.susStep.create({ data: { journeyId: id, ...data } })
      return { ...result, stepId: created.id }
    })
  })
  app.get('/api/sus/waits', async (req) => {
    const userId = await owner(req),
      { page } = pages.parse(req.query),
      now = today()
    const where = { journey: { userId, status: 'Ativa' }, kind: { not: 'Necessidade' } }
    const [items, total, waiting, oldest, completed] = await db.$transaction([
      db.susStep.findMany({
        where,
        ...slice(page),
        orderBy: [{ attended: { sort: 'desc', nulls: 'first' } }, { requested: 'asc' }, { id: 'asc' }],
        include: { journey: { select: { title: true } }, barrier: barrierStatus },
      }),
      db.susStep.count({ where }),
      db.susStep.count({ where: { ...where, closed: null, attended: null } }),
      db.susStep.aggregate({ where: { ...where, closed: null, attended: null }, _min: { requested: true } }),
      db.susStep.count({ where: { ...where, attended: { not: null } } }),
    ])
    return {
      page,
      size,
      total,
      waiting,
      completed,
      ended: total - waiting - completed,
      longest: oldest._min.requested ? waitDays(iso(oldest._min.requested)!, now) : null,
      items: items.map(({ journey, ...x }) => {
        const { detail: _, ...item } = present(x, now)
        return { ...item, title: journey.title }
      }),
    }
  })
}
