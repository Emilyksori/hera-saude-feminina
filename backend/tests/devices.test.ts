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
const ok = async (cookie: string, path: string, body?: object) => {
  const r = await send('network' + path, body, cookie)
  expect(r.status, JSON.stringify(r.data?.error)).toBe(200)
  return r.data
}
const create = (cookie = a, scopes: string[] = []) =>
  ok(cookie, '/connect', { op: 'create', scopes, relation: 'Amiga' })
const claim = (cookie: string, code: string) => ok(cookie, '/connect', { op: 'accept', code, agree: true })
const read = (cookie: string, id: string) => ok(cookie, '?link=' + id)
const policy = (cookie: string, id: string, version: number, scopes: string[]) =>
  ok(cookie, '/access', {
    op: 'policy',
    id,
    version,
    verified: true,
    scopes,
    minutes: null,
    relation: 'Amiga',
  })
async function link(scopes: string[], owner = a, partner = b) {
  const { id } = await claim(partner, (await create(owner)).code)
  await policy(owner, id, 0, scopes)
  return id
}
import { normalized } from '../src/device-contract.js'
const write = (action: object, version = 0, cookie = a, key = randomUUID()) =>
  send('devices', { action, version, key }, cookie)
const get = async (cookie = a) => (await send('devices', undefined, cookie)).data
const glucose = {
  indicator: 'glucose',
  value: '5,4',
  unit: 'mmol/L',
  origin: 'Manual',
  measured: '2026-05-05T22:00:00-03:00',
  note: 'NOTA PRIVADA',
  source: 'FONTE PRIVADA',
}
const record = (...rows: object[]) => ({ op: 'record', reviewed: true, rows })
it('isola dados por sessão e papel', async () => {
  expect((await send('devices')).status).toBe(401)
  expect((await write(record(glucose), 0, b)).status).toBe(403)
  await write(record(glucose))
  expect((await get(c)).rows).toEqual([])
  const id = (await get()).rows[0].id
  expect((await write({ op: 'remove', confirmed: true, id }, 0, c)).status).toBe(404)
})
it('cadastro, edição, favorito, arquivamento e reativação preservam histórico', async () => {
  const device = {
    id: randomUUID(),
    name: 'Teste',
    kind: 'meter',
    maker: '',
    model: '',
    method: 'Manual',
    note: '',
    metrics: ['glucose'],
    favorite: false,
    archived: false,
  }
  await write({ op: 'device', device })
  const row = { ...glucose, device: device.id }
  expect((await write(record(row), 1)).status).toBe(200)
  await write({ op: 'device', device: { ...device, name: 'Novo', favorite: true, archived: true } }, 2)
  expect((await get()).devices[0]).toMatchObject({ name: 'Novo', favorite: true, archived: true })
  expect((await get()).rows[0].device).toBe(device.id)
  expect((await write(record(row), 3)).status).toBe(400)
  await write({ op: 'device', device }, 3)
  expect((await get()).devices[0].archived).toBe(false)
})
it('mantém sistólica, diastólica e pulso no mesmo evento revisado', async () => {
  const v = {
    ...glucose,
    indicator: 'pressure',
    value: '118',
    second: '76',
    pulse: '72',
    origin: 'OCR',
    unit: 'mmHg',
  }
  expect((await write({ ...record(v), reviewed: false })).status).toBe(400)
  expect((await write(record(v))).status).toBe(200)
  expect((await get()).rows[0]).toMatchObject(v)
})
it('sono cruza meia-noite e preserva fuso', async () => {
  const row = {
    ...glucose,
    indicator: 'sleep',
    measured: '2026-05-05T23:00:00-03:00',
    ended: '2026-05-06T06:00:00-03:00',
    value: '7',
    unit: 'h',
  }
  await write(record(row))
  expect((await get()).rows[0]).toMatchObject({ ...row, date: '2026-05-05', normalized: [420, 'min'] })
})
it('recusa lote inteiro com data inválida', async () => {
  expect((await write(record(glucose, { ...glucose, measured: '2026-02-30T12:00:00Z' }))).status).toBe(400)
  expect((await get()).rows).toEqual([])
})
it('reimportação sem duplicar e edição com trilha de correção', async () => {
  const v = { ...glucose, external: 'x', origin: 'CSV' }
  const key = randomUUID()
  expect((await write(record(v, v), 0, a, key)).data).toMatchObject({ imported: 1, skipped: 1 })
  expect((await write(record(v), 0, a, key)).data.repeated).toBe(true)
  const id = (await get()).rows[0].id
  expect((await write({ op: 'edit', row: { ...v, value: '5.6' }, id, reviewed: true }, 1)).status).toBe(200)
  expect((await get()).rows[0].history[0].prior).toMatchObject(v)
  expect((await write(record(v), 2)).data.skipped).toBe(1)
  expect((await write({ op: 'remove', confirmed: true, id }, 3)).status).toBe(200)
  expect((await get()).rows).toEqual([])
})
it('versão concorrente e painel ordenado', async () => {
  await write({ op: 'panel', order: ['oxygen', 'heart'] })
  expect((await write(record(glucose))).status).toBe(409)
  expect((await get()).order).toEqual(['oxygen', 'heart'])
})
it('nega compartilhamento implícito e separa últimas, anteriores, alertas e revogação', async () => {
  const id = await link(['glucose', 'alerts'])
  await write(
    record(
      { ...glucose, origin: 'Apple Health', value: '48', unit: 'mg/dL' },
      { ...glucose, measured: '2026-05-06T12:00:00Z', value: '6' },
    ),
  )
  const fetch = () => read(b, id)
  expect((await fetch()).deviceReadings).toBeUndefined()
  await policy(a, id, 1, ['last_glucose'])
  const data = await fetch()
  expect(data.deviceReadings.map((x: any) => x.value)).toEqual(['6'])
  expect(JSON.stringify(data)).not.toContain('PRIVADA')
  expect(data.alerts).toHaveLength(0)
  await policy(a, id, 2, ['past_glucose'])
  expect((await fetch()).deviceReadings.map((x: any) => x.value)).toEqual(['48'])
  await policy(a, id, 3, [])
  expect((await fetch()).deviceReadings).toBeUndefined()
})
it.each([
  { unit: 'kg' },
  { measured: '2099-01-01T00:00:00Z' },
  { value: 'NaN' },
  { unit: '' },
  { origin: 'Simulação' },
  { device: randomUUID() },
  { indicator: 'pressure', unit: 'mmHg' },
  { indicator: 'steps', unit: 'count', value: '1.3' },
  { indicator: 'oxygen', unit: 'fraction', value: '2' },
])('recusa entrada não confiável %j', async (patch) => {
  expect((await write(record({ ...glucose, ...patch }))).status).toBe(400)
})
it.each([
  ['lb', '1', 0.45359237],
  ['°F', '32', 0],
  ['fraction', '0.98', 98],
  ['km', '1.2', 1200],
  ['h', '1,5', 90],
  ['mmol/L', '5.4', 5.4],
])('normalização de %s', (unit, value, n) => {
  expect(normalized({ ...glucose, unit, value } as any)[0]).toBeCloseTo(Number(n), 6)
})
it('reimportação não desfaz correção sem identificador externo', async () => {
  const r = { ...glucose, origin: 'CSV' }
  await write(record(r))
  const id = (await get()).rows[0].id
  expect((await write({ op: 'edit', row: { ...r, value: '5.7' }, id, reviewed: true }, 1)).status).toBe(200)
  expect((await write(record(r), 2)).data.skipped).toBe(1)
  expect((await get()).rows).toHaveLength(1)
})
