import type { FastifyInstance } from 'fastify'
import type { Prisma } from '@prisma/client'
import { db, error, today } from './db.js'
import { owner } from './care.js'
import {
  applyAction,
  bloomInput,
  empty,
  growth,
  milestones,
  products,
  reconcile,
  type GardenState,
} from './bloom-engine.js'

async function legacy(tx: Prisma.TransactionClient, userId: string) {
  const g = empty()
  const rows = await tx.journal.findMany({
    where: { userId, kind: { in: ['donations', 'campaigns'] } },
    orderBy: [{ kind: 'asc' }, { position: 'asc' }],
  })
  for (const r of rows) {
    const d = r.payload as {
      name?: string
      qty: number
      date: string
      status: 'Declarada' | 'Planejada' | 'Cancelada'
    }
    g.entries.push({
      id: r.kind + '-' + r.position,
      category: 'Absorventes',
      unit: 'Unidades',
      qty: d.qty,
      date: d.date,
      status: d.status,
      city: '',
      destination: '',
      ...(r.kind === 'campaigns' ? { company: d.name } : {}),
      history: [],
    })
  }
  const prefs = await tx.preferences.findUnique({ where: { userId } })
  const plan = Number((prefs?.settings as Prisma.JsonObject)?.plan)
  if (plan > 0)
    g.goals.push({
      id: 'legacy',
      name: 'Meta em absorventes',
      category: 'Absorventes',
      unit: 'Unidades',
      start: '1900-01-01',
      status: 'Ativa',
      qty: plan,
    })
  reconcile(g)
  return g
}
export function bloomRoutes(app: FastifyInstance) {
  const demo =
    process.env.NODE_ENV !== 'production' &&
    process.env.HERA_TEST === '1' &&
    process.env.HERA_BLOOM_DEMO === '1' &&
    process.env.APP_ORIGIN === 'http://localhost:3400'
  async function run(userId: string, input?: ReturnType<typeof bloomInput.parse>) {
    return db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${userId}::uuid FOR UPDATE`
      const row = await tx.garden.findUnique({ where: { userId } })
      const g = row ? (row.state as unknown as GardenState) : await legacy(tx, userId)
      let version = row?.version ?? 0
      if (input && !g.keys.includes(input.key)) {
        if (input.version !== version)
          throw error(409, 'Jardim atualizado em outra aba. Abra o Bloom novamente.')
        applyAction(g, input.action, demo)
        g.keys = [...g.keys.slice(-99), input.key]
        version++
        await tx.access.create({ data: { userId, action: 'bloom.' + input.action.op } })
      }
      if (!row || version !== row.version) {
        const state = JSON.parse(JSON.stringify(g)) as Prisma.InputJsonObject
        await tx.garden.upsert({
          where: { userId },
          create: { userId, state, version },
          update: { state, version },
        })
      }
      const { keys, items, ...view } = g
      return {
        ...view,
        version,
        demo,
        today: today(),
        products,
        milestones: milestones(g),
        items: items
          .filter((i) => !i.hidden)
          .map(({ care, boost, ...i }) => ({
            ...i,
            ...growth({ ...i, care, boost }),
            done: care[today()] || [],
          })),
      }
    })
  }
  app.get('/api/bloom', async (req) => run(await owner(req)))
  app.post('/api/bloom', async (req) => run(await owner(req), bloomInput.parse(req.body)))
}
