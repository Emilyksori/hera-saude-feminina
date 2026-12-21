import { afterAll, beforeEach, afterEach, it, expect } from 'vitest'
import { randomUUID } from 'node:crypto'
import { build } from '../src/server.js'
import { db, today } from '../src/db.js'
if (process.env.HERA_TEST !== '1' || !new URL(process.env.DATABASE_URL!).pathname.endsWith('_test'))
  throw Error('Somente banco isolado _test')
process.env.HERA_TRAINING = '1'
process.env.HERA_DEMO = '1'
let app: Awaited<ReturnType<typeof build>>
let a: string, b: string, c: string
beforeEach(async () => {
  app = await build()
  a = (await send('register', fixture())).cookie
  b = (await send('register', fixture('COMPANION'))).cookie
  c = (await send('register', fixture())).cookie
})
afterEach(async () => {
  await app.close()
})
const password = randomUUID(),
  date = today(),
  accounts: string[] = []
async function send(
  path: string,
  body?: object,
  cookie = '',
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = body ? 'POST' : 'GET',
) {
  const r = await app.inject({
    method,
    url: '/api/' + path,
    payload: body,
    headers: {
      origin: process.env.APP_ORIGIN || 'http://localhost:3000',
      'x-hera': '1',
      ...(body ? { 'content-type': 'application/json' } : {}),
      cookie,
    },
  })
  return {
    status: r.statusCode,
    data: r.json(),
    cookie: r.headers['set-cookie']?.toString().split(';')[0] || '',
  }
}
function fixture(role = 'USER') {
  const email = randomUUID() + '@example.com'
  accounts.push(email)
  return {
    email,
    password,
    role,
    accepted: true,
    insights: false,
    profile: { name: 'Teste', nick: 'Teste', birth: '', photo: '', city: '' },
    preferences: {
      theme: 2,
      goals: [0],
      mode: 0,
      settings: {
        order: [0, 1, 2],
        cycle: null,
        method: 'Não informado',
        since: '',
        due: '',
        delivery: '',
        prep: {},
        plan: 0,
        saved: [],
        tasks: [],
        blocks: [0, 1, 2, 3],
      },
    },
  }
}
afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: accounts } } })
  await db.$disconnect()
})
import { empty, applyAction, growth, layout, reconcile, bloomInput } from '../src/bloom-engine.js'
const value = {
  city: 'Sorocaba',
  category: 'Absorventes',
  unit: 'Unidades',
  qty: 12,
  date,
  destination: '',
  status: 'Declarada',
} as const
const load = (cookie = a) => send('bloom', undefined, cookie)
const write = (action: object, version = 0, cookie = a, key = randomUUID()) =>
  send('bloom', { action, version, key }, cookie)
const entry = (patch: object = {}) => ({ op: 'entry', value: { ...value, ...patch } })
const pos = (id: string, x = 1, y = 2) => ({ id, at: [x, y], fixed: true, flip: false })
it('nasce vazio e somente a titular tem acesso', async () => {
  expect((await load()).data.entries).toEqual([])
  expect((await load(b)).status).toBe(403)
  expect((await load('')).status).toBe(401)
})
it('preserva declarações antigas uma só vez e bloqueia alterações legadas', async () => {
  const u = (await send('state', undefined, a)).data
  const body = {
    userId: u.userId,
    revision: u.revision,
    donations: [{ qty: 19, status: 'Declarada', date }],
    campaigns: [{ name: 'Teste', qty: 20, status: 'Declarada', date }],
  }
  expect((await send('state', body, a, 'PATCH')).status).toBe(200)
  const g = (await load()).data
  expect(g.entries).toHaveLength(2)
  expect(g.items.filter((i: any) => i.kind === 'ipe')).toHaveLength(1)
  expect((await load()).data.items).toEqual(g.items)
  expect((await send('state', { ...body, revision: u.revision + 1 }, a, 'PATCH')).status).toBe(409)
})
it('chave idempotente e posição persistente, sem atravessar contas', async () => {
  const key = randomUUID(),
    r = await write(entry(), 0, a, key)
  expect(r.status).toBe(200)
  expect((await write(entry(), 0, a, key)).data).toEqual(r.data)
  const id = r.data.entries[0].id
  const action = { op: 'layout', items: [pos(id)] }
  expect((await write(action, 0, c)).status).toBe(400)
  expect((await write(action, 1)).status).toBe(200)
  expect((await load()).data.items.find((i: any) => i.id === id).at).toEqual([1, 2])
  expect((await load(c)).data.entries).toEqual([])
})
it('serializa versões simultâneas', async () => {
  const results = await Promise.all([write(entry()), write(entry())])
  expect(results.map((r) => r.status).sort()).toEqual([200, 409])
})
it('edição mantém ID e cancelamento preserva histórico', async () => {
  const id = (await write(entry())).data.entries[0].id
  const g = (await write({ ...entry({ category: 'Sabonetes' }), id }, 1)).data
  expect(g.items.find((i: any) => i.id === id).kind).toBe('ouro')
  const end = (await write({ ...entry({ status: 'Cancelada' }), id }, 2)).data
  expect(end.entries[0].history).toHaveLength(2)
  expect(end.items.some((i: any) => i.id === id)).toBe(false)
})
it('limita rega por dia no servidor', async () => {
  const id = (await write(entry())).data.entries[0].id
  await write({ op: 'layout', items: [pos(id)] }, 1)
  const water = { op: 'care', id, kind: 'Regar' }
  expect((await write(water, 2)).data.items.find((i: any) => i.id === id).stage).toBe(3)
  expect((await write(water, 3)).status).toBe(400)
})
it('bloqueia colisão e fora de borda', async () => {
  await load()
  expect((await write({ op: 'layout', items: [pos('badge-flores'), pos('badge-pedra')] })).status).toBe(400)
  expect((await write({ op: 'layout', items: [pos('badge-pedra', 7)] })).status).toBe(400)
})
it('não premia empresa ou planejamento', async () => {
  await write(entry({ company: 'Teste' }))
  await write(entry({ status: 'Planejada', date: '2099-12-01' }), 1)
  const g = (await load()).data
  expect(g.entries).toHaveLength(2)
  expect(g.items.some((i: any) => i.source === 'entry')).toBe(false)
})
it('recusa fragmentação e troca de titularidade empresarial', async () => {
  const id = (await write(entry())).data.entries[0].id
  expect((await write(entry({ qty: 11 }), 1)).status).toBe(400)
  expect((await write({ ...entry({ company: 'Teste' }), id }, 1)).status).toBe(400)
})
it('crescimento não regride com inatividade e simulação fica isolada', () => {
  const g = empty()
  expect(() => applyAction(g, { op: 'sample', count: '5' })).toThrow()
  applyAction(g, { op: 'sample', count: '1' }, true)
  const i = g.items.find((i) => i.source === 'entry')!
  expect(growth(i).stage).toBe(2)
  expect(growth(i, '2099-01-01').stage).toBe(5)
  expect(() => applyAction(g, { op: 'grow', id: i.id })).toThrow()
})
it('lago ocupa quatro casas e conquistas são únicas', () => {
  const g = empty()
  applyAction(g, { op: 'sample', count: '5' }, true)
  reconcile(g)
  expect(g.items.filter((i) => i.kind === 'capivara')).toHaveLength(1)
  expect(() => layout(g, [{ ...pos('badge-lago'), at: [6, 6] }])).toThrow()
})
it.each([
  { qty: -1 },
  { qty: '' },
  { qty: 0 },
  { date: '2026-02-30' },
  { date: '2099-10-01' },
  { status: 'Confirmada' },
  { unit: 'Kits' },
  { category: 'Medicamentos', unit: 'Embalagens', expiry: '2020-01-01', reviewed: true },
  { category: 'Medicamentos', unit: 'Embalagens', expiry: '2099-01-01' },
])('rejeita dados inválidos %j', async (patch) => {
  expect((await write(entry(patch))).status).toBe(400)
})
it('rejeita campos externos e datas inferidas', () =>
  expect(
    bloomInput.safeParse({ key: randomUUID(), version: 0, action: entry({ earned: date }) }).success,
  ).toBe(false))
it('medicamento revisado fica fora dos exames e do diário clínico', async () => {
  const before = (await send('state', undefined, a)).data
  const r = await write(
    entry({
      category: 'Medicamentos',
      unit: 'Embalagens',
      expiry: '2099-01-01',
      reviewed: true,
      destination: 'Vital Brazil',
    }),
  )
  expect(r.status).toBe(200)
  expect(r.data.items.filter((i: any) => i.kind === 'jacaranda')).toHaveLength(1)
  const after = (await send('state', undefined, a)).data
  for (const key of ['docs', 'exams', 'medications', 'donations']) expect(after[key]).toEqual(before[key])
})
it('aceita declarar uma entrega antiga com validade posterior à data da entrega', async () => {
  const delivery = {
    category: 'Medicamentos',
    unit: 'Embalagens',
    date: '2024-04-15',
    expiry: '2024-05-31',
    reviewed: true,
  }
  expect((await write(entry({ ...delivery, expiry: '2024-04-14' }))).status).toBe(400)
  expect((await write(entry({ ...delivery, status: 'Planejada' }))).status).toBe(400)
  const response = await write(entry(delivery))
  expect(response.status).toBe(200)
  expect(response.data.entries[0]).toMatchObject({ ...delivery, status: 'Declarada' })
})
it('recusa ponto de coleta atribuído ao município errado', async () => {
  const r = await write(
    entry({
      city: 'Outra cidade',
      category: 'Medicamentos',
      unit: 'Embalagens',
      expiry: '2099-01-01',
      reviewed: true,
      destination: 'Vital Brazil',
    }),
  )
  expect(r.status).toBe(400)
})
it('autorizar e revogar contribuições ao observatório não altera o jardim', async () => {
  const r = await write(entry())
  for (const version of [0, 1])
    expect(
      (await send('contribution', { version, purposes: version ? [] : ['dignity'], municipality: null }, a))
        .status,
    ).toBe(200)
  expect((await load()).data).toEqual(r.data)
  expect(JSON.stringify((await send('contribution', undefined, a)).data)).not.toContain(r.data.entries[0].id)
})
it('meta editável com cancelamento sem duplicação', async () => {
  const value = { name: 'Uma entrega', category: 'Contribuições', start: date, qty: 1, status: 'Ativa' }
  const r = await write({ op: 'goal', value })
  const id = r.data.goals[0].id
  await write({ op: 'goal', id, value: { ...value, qty: 2 } }, 1)
  const updated = await write({ op: 'goal', id, value: { ...value, qty: 2, status: 'Cancelada' } }, 2)
  expect(updated.data.goals).toEqual([{ ...value, id, qty: 2, status: 'Cancelada' }])
})
it('conquista de descarte só é concedida uma vez, sem contribuição', async () => {
  for (const version of [0, 1]) await write({ op: 'lesson', topic: 'descarte' }, version)
  const g = (await load()).data
  expect(g.items.filter((i: any) => i.kind === 'cogumelos')).toHaveLength(1)
  expect(g.entries).toEqual([])
})
