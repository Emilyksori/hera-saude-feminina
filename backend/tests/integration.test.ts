import { localWriter } from '../src/ai.js'
import { afterAll, expect, it } from 'vitest'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { build } from '../src/server.js'
import { db, today } from '../src/db.js'
if (process.env.HERA_TEST !== '1' || !new URL(process.env.DATABASE_URL!).pathname.endsWith('_test'))
  throw Error('Defina HERA_TEST=1 e DATABASE_URL para um banco exclusivo com sufixo _test')
let app = await build()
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
  await app.close()
  await db.$disconnect()
})
it('saúde, CSRF e bloqueio de escalada', async () => {
  expect((await send('health/db')).data.ok).toBe(true)
  expect((await app.inject({ url: '/api/login', method: 'POST', payload: {} })).statusCode).toBe(403)
  expect((await send('register', fixture('ADMIN'))).status).toBe(400)
  expect((await send('register', fixture('MANAGER'))).status).toBe(400)
})
it('documenta o parâmetro de anexo e exige sessão nas leituras privadas', async () => {
  const spec = (await send('docs/json')).data
  expect(spec.paths['/api/attachments/{id}'].get.parameters).toContainEqual(
    expect.objectContaining({ in: 'path', name: 'id', required: true }),
  )
  for (const route of ['state', 'support', 'insights', 'attachments/' + randomUUID()]) {
    const response = await app.inject({ url: '/api/' + route })
    expect(response.statusCode).toBe(401)
    expect(response.headers['cache-control']).toBe('no-store')
    expect(response.headers['x-content-type-options']).toBe('nosniff')
    expect(Object.keys(response.json())).toEqual(['error'])
  }
})
it('conta vazia, CRUD, isolamento, concorrência e sessão', async () => {
  const a = fixture(),
    b = fixture()
  const A = await send('register', a),
    B = await send('register', b)
  expect(A.status).toBe(200)
  const original = (await send('state', undefined, A.cookie)).data
  for (const k of [
    'events',
    'exams',
    'follow',
    'visits',
    'docs',
    'periods',
    'devices',
    'medications',
    'measurements',
    'donations',
    'campaigns',
  ])
    expect(original[k]).toEqual([])
  expect(original).toMatchObject({ intimate: {}, phaseLog: {}, insights: false })
  const userId = original.userId
  const event = {
    id: 1,
    type: 'Cólica',
    pain: '4',
    date,
    duration: '',
    flow: 'Leve',
    mood: 'Feliz',
    note: '',
    impact: 'Sem impacto',
    text: 'não estou com dor no peito',
  }
  const exam = { name: 'Colesterol total', date, value: '4,2', unit: 'mmol/L', ref: '' }
  const appointment = { date, name: 'Retorno', kind: 'Consulta', status: 'Agendado', place: 'UBS' }
  const x = {
    revision: 0,
    userId,
    events: [event],
    exams: [exam],
    follow: [appointment],
    periods: [date],
    preferences: { ...a.preferences, theme: 1, settings: { ...a.preferences.settings, cycle: 29 } },
    profile: { ...a.profile, nick: 'Conta A' },
  }
  expect((await send('state', x, B.cookie, 'PATCH')).status).toBe(403)
  expect((await send('state', x, A.cookie, 'PATCH')).status).toBe(200)
  expect((await send('state', x, A.cookie, 'PATCH')).status).toBe(409)
  expect((await send('state', undefined, B.cookie)).data.events).toEqual([])
  await send('logout', {}, A.cookie)
  expect((await send('state', undefined, A.cookie)).status).toBe(401)
  const login = await send('login', { email: a.email, password })
  expect(login.status).toBe(200)
  const read = async () => (await send('state', undefined, login.cookie)).data
  expect(await read()).toMatchObject({ ...x, revision: 1 })
  const edit = {
    userId,
    revision: 1,
    events: [{ ...event, pain: '6' }],
    exams: [{ ...exam, value: '5' }],
    follow: [{ ...appointment, status: 'Concluído' }],
  }
  await send('state', edit, login.cookie, 'PATCH')
  expect(await read()).toMatchObject({ ...edit, revision: 2 })
  const cleared = { userId, revision: 2, events: [], exams: [], follow: [] }
  await send('state', cleared, login.cookie, 'PATCH')
  expect(await read()).toMatchObject({ ...cleared, revision: 3 })
  expect((await send('password', { current: password, password: randomUUID() }, login.cookie)).status).toBe(
    200,
  )
  expect((await send('state', undefined, login.cookie)).status).toBe(401)
})
it('convite, aceite, permissão seletiva, resposta, revogação e recusa', async () => {
  const friend = fixture('COMPANION')
  const a = (await send('register', fixture())).cookie,
    b = (await send('register', friend)).cookie
  const read = async (cookie: string) => (await send('support', undefined, cookie)).data[0]
  const invite = async () => send('support/invite', { email: friend.email }, a)
  expect((await invite()).status).toBe(200)
  const { id } = await read(a)
  const share = { id, version: 0, action: 'share', request: { ask: 'Ajuda', energy: 40 }, minutes: 1 }
  expect((await send('support', share, a)).status).toBe(403)
  expect((await send('support', { id, version: 0, action: 'accept' }, a)).status).toBe(403)
  await send('support', { id, version: 0, action: 'accept' }, b)
  expect((await read(b)).request).toBeUndefined()
  await send('support', { ...share, version: 1 }, a)
  expect((await read(b)).request).toEqual(share.request)
  await send('support', { id, version: 2, action: 'reply', message: 'Sim' }, b)
  expect((await read(a)).response).toBe('Sim')
  await db.support.update({ where: { id }, data: { until: new Date(0) } })
  expect(await read(b)).not.toHaveProperty('request')
  expect(await read(b)).not.toHaveProperty('response')
  expect((await send('support', { id, version: 3, action: 'reply', message: 'Sim' }, b)).status).toBe(403)
  await send('support', { ...share, version: 3 }, a)
  expect((await read(b)).response).toBeNull()
  await send('support', { id, version: 4, action: 'revoke' }, a)
  expect((await read(b)).request).toBeUndefined()
  expect((await send('support', { id, version: 5, action: 'reply', message: 'Sim' }, b)).status).toBe(403)
  await invite()
  await send('support', { id, version: 6, action: 'decline' }, b)
  expect((await read(a)).status).toBe('DECLINED')
})
it('separa empresas e pessoas, preserva medições e não permite acesso à gestão', async () => {
  const a = fixture(),
    { cookie } = await send('register', a)
  const { userId } = (await send('state', undefined, cookie)).data
  const changes = {
    revision: 0,
    userId,
    donations: [{ qty: 10, status: 'Declarada', date }],
    campaigns: [{ name: 'Teste', qty: 300, status: 'Planejada', date }],
    measurements: [{ name: 'Peso', value: '60', unit: 'kg', date, time: '15:00', source: 'Manual' }],
    intimate: { [date]: { method: 'DIU de cobre', protection: 'Com preservativo' } },
    phaseLog: { ['3' + date]: { f0: 'Registro privado' } },
  }
  expect((await send('state', changes, cookie, 'PATCH')).status).toBe(200)
  expect((await send('state', undefined, cookie)).data).toMatchObject({ ...changes, revision: 1 })
  const query = 'insights?month=' + date.slice(0, 7) + '&territory=Sorocaba'
  expect((await send(query, undefined, cookie)).status).toBe(403)
  await db.user.update({ where: { id: userId }, data: { role: 'MANAGER' } })
  expect((await send('care/summary', undefined, cookie)).status).toBe(403)
  expect((await send(query, undefined, cookie)).data.counts).toBeNull()
  await db.session.updateMany({ where: { userId }, data: { expires: new Date(0) } })
  expect((await send('state', undefined, cookie)).status).toBe(401)
})
it('exclusão exige senha e revoga a sessão', async () => {
  const { cookie } = await send('register', fixture())
  expect((await send('account', { password: randomUUID() }, cookie, 'DELETE')).status).toBe(401)
  expect((await send('account', { password }, cookie, 'DELETE')).status).toBe(200)
  expect((await send('state', undefined, cookie)).status).toBe(401)
})
it('transferência de imagem exige a própria sessão e apaga junto com o documento', async () => {
  const A = await send('register', fixture()),
    B = await send('register', fixture())
  const { userId } = (await send('state', undefined, A.cookie)).data
  const id = randomUUID(),
    upload = { id, jpeg: 'data:image/jpeg;base64,/9j/2Q==' }
  const doc = { date, name: 'Teste', category: 'Exame', text: 'Revisado', attachmentId: id }
  const result = await send('state', { userId, revision: 0, docs: [doc], upload }, A.cookie, 'PATCH')
  expect(result.status).toBe(200)
  const get = (cookie: string) => app.inject({ url: '/api/attachments/' + id, headers: { cookie } })
  expect((await get(B.cookie)).statusCode).toBe(404)
  expect((await get(A.cookie)).statusCode).toBe(200)
  await send('state', { userId, revision: 1, docs: [] }, A.cookie, 'PATCH')
  expect((await get(A.cookie)).statusCode).toBe(404)
})
it('redefinição usa um token uma única vez e encerra as sessões anteriores sem enviar e-mail', async () => {
  const a = fixture()
  const { cookie } = await send('register', a)
  const { userId } = (await send('state', undefined, cookie)).data
  const token = randomBytes(32).toString('hex')
  await db.session.create({
    data: {
      userId,
      digest: createHash('sha256').update(token).digest('hex'),
      purpose: 'reset',
      expires: new Date(Date.now() + 60000),
    },
  })
  expect((await send('state', undefined, 'hera=' + token)).status).toBe(401)
  const reset = { token, password: randomUUID() }
  expect((await send('reset', reset)).status).toBe(200)
  expect((await send('state', undefined, cookie)).status).toBe(401)
  expect((await send('reset', reset)).status).toBe(404)
  expect((await send('login', { email: a.email, password })).status).toBe(401)
  expect((await send('login', { email: a.email, password: reset.password })).status).toBe(200)
})
it('Insights respeita consentimento, mês, cidade e o tamanho de ambos os grupos', async () => {
  const manager = fixture()
  const { cookie } = await send('register', manager)
  await db.user.update({ where: { email: manager.email }, data: { role: 'MANAGER' } })
  expect((await send('care/summary', undefined, cookie)).status).toBe(403)
  const query = 'insights?month=2025-12&territory=Campinas'
  const read = async () => (await send(query, undefined, cookie)).data
  const participant = fixture()
  participant.profile.city = 'Campinas, SP'
  const owner = (await send('register', participant)).cookie
  const { userId } = (await send('state', undefined, owner)).data
  const event = {
    type: 'Teste',
    mood: '',
    impact: '',
    flow: '',
    duration: '',
    note: '',
    text: '',
  }
  const events = [1, 2].map((id) => ({ ...event, id, pain: '', date: '2025-12-0' + id }))
  const patch = (revision: number, insights: boolean) =>
    send('state', { userId, revision, insights, events }, owner, 'PATCH')
  expect((await patch(0, false)).status).toBe(200)

  // Nove participantes recorrentes e dez com registros em um único dia.
  const ids = Array.from({ length: 19 }, () => randomUUID())
  await db.user.createMany({
    data: ids.map((id) => ({ id, email: fixture().email, passwordHash: randomUUID() })),
  })
  await db.profile.createMany({ data: ids.map((userId) => ({ ...participant.profile, userId })) })
  await db.consent.createMany({ data: ids.map((userId, i) => ({ userId, insights: i < 9 })) })
  await db.symptom.createMany({
    data: ids.flatMap((userId, i) =>
      events.map(({ id, ...e }) => ({
        ...e,
        userId,
        id: BigInt(id),
        pain: null,
        date: new Date(i < 9 ? e.date : '2025-12-31'),
      })),
    ),
  })
  expect((await read()).counts).toBeNull()
  expect((await patch(1, true)).status).toBe(200)
  expect((await read()).counts).toEqual({ active: 10, recurring: null })
  await db.consent.updateMany({ where: { userId: { in: ids.slice(9, 18) } }, data: { insights: true } })
  expect((await read()).counts).toEqual({ active: 15, recurring: null })
  await db.consent.update({ where: { userId: ids[18] }, data: { insights: true } })
  expect(await read()).toEqual({
    month: '2025-12',
    territory: 'Campinas',
    minimum: 10,
    counts: { active: 20, recurring: 10 },
  })
  for (const other of [query.replace('Campinas', 'Sorocaba'), query.replace('2025-12', '2026-01')])
    expect((await send(other, undefined, cookie)).data.counts).toBeNull()
  expect((await patch(2, false)).status).toBe(200)
  expect((await read()).counts).toEqual({ active: 15, recurring: null })
})

it('Vision salva o lote revisado, rejeita vínculo de outra conta e mantém a origem após login', async () => {
  const a = fixture(),
    b = fixture()
  const A = await send('register', a),
    B = await send('register', b)
  const state = async (cookie: string) => (await send('state', undefined, cookie)).data
  const { userId } = await state(A.cookie)
  const documentId = randomUUID()
  const doc = {
    id: documentId,
    category: 'Exame',
    structured: true,
    name: 'Exame sintético',
    date,
    collected: date,
    released: date,
    lab: 'Sintético',
    text: 'Revisado',
    original: 'Original sintético',
  }
  const first = { documentId, origin: 'OCR', name: 'Glicose', value: '4,2', unit: 'mmol/L', ref: '', date }
  const second = { ...first, origin: 'manual', name: 'HDL', value: '44.2', unit: 'mg/dL' }
  const write = {
    userId,
    revision: 0,
    docs: [doc],
    exams: [{ ...first, readValue: '4,1', readUnit: 'mmol/L' }, second],
  }
  const patch = (body: object, cookie = A.cookie) => send('state', body, cookie, 'PATCH')
  expect((await patch(write)).status).toBe(400)
  expect(
    (await patch({ ...write, visionReviewed: true, exams: [first, { ...second, value: 'errado' }] })).status,
  ).toBe(400)
  expect((await state(A.cookie)).docs).toEqual([])
  expect((await patch({ ...write, visionReviewed: true })).status).toBe(200)
  const other = await state(B.cookie)
  expect(other.exams).toEqual([])
  expect(other.docs).toEqual([])
  expect(
    (await patch({ userId: other.userId, revision: 0, visionReviewed: true, exams: [first] }, B.cookie))
      .status,
  ).toBe(400)
  expect((await state(B.cookie)).revision).toBe(0)
  await send('logout', {}, A.cookie)
  const login = await send('login', { email: a.email, password })
  expect(await state(login.cookie)).toMatchObject({ ...write, revision: 1 })
  const changed = { ...first, value: '4,25' }
  const res = await patch(
    { userId, revision: 1, visionReviewed: true, exams: [changed, { ...changed, value: '4.250' }] },
    login.cookie,
  )
  expect(res.data.possibleDuplicates).toEqual([1])
  expect(
    (await patch({ userId, revision: 2, visionReviewed: true, exams: [changed] }, login.cookie)).status,
  ).toBe(200)
  expect((await patch({ userId, revision: 3, docs: [] }, login.cookie)).status).toBe(200)
  const detached = await state(login.cookie)
  expect(detached.exams).toHaveLength(1)
  expect(detached.exams[0]).toMatchObject({ origin: 'OCR', value: '4,25' })
  expect(detached.exams[0]).not.toHaveProperty('documentId')
})

it('Care protege as rotas, documenta filtros e rejeita períodos inválidos', async () => {
  // Nova instância com limite de cadastro independente das outras suítes.
  await app.close()
  app = await build()
  const spec = (await send('docs/json')).data.paths
  for (const key of ['summary', 'trends', 'symptoms', 'cycle', 'exams']) {
    expect((await send('care/' + key)).status).toBe(401)
    expect(spec['/api/care/' + key].get.parameters).toHaveLength(3)
  }
  expect((await send('care/consultation-summary', {})).status).toBe(401)
  expect(spec['/api/care/consultation-summary'].post.requestBody.required).toBe(true)
  const { cookie } = await send('register', fixture())
  for (const q of [
    'range=0',
    'range=7d&range=30d',
    'start=2024-01-01',
    'start=2024-02-30&end=2024-03-01',
    'start=2024-04-01&end=2024-03-01',
    'start=2024-04-01&end=2099-01-01',
    'range=6m&start=2024-01-01&end=2024-04-01',
    'userId=' + randomUUID(),
  ])
    expect((await send('care/summary?' + q, undefined, cookie)).status, q).toBe(400)
  expect(today(new Date('2027-01-01T02:59:59Z'))).toBe('2026-12-31')
  expect(today(new Date('2027-01-01T03:00:00Z'))).toBe('2027-01-01')
})
it('Care isola contas, exige revisão atual e minimiza o resumo da consulta', async () => {
  const owner = fixture(),
    A = (await send('register', owner)).cookie,
    B = (await send('register', fixture())).cookie
  const { userId } = (await send('state', undefined, A)).data
  const event = {
    id: 1,
    date,
    type: 'Cólica',
    phase: 3,
    pain: '0',
    duration: '2',
    flow: '',
    mood: '',
    impact: 'Faltei à aula',
    note: 'SEGREDO',
    text: 'RELATO',
  }
  const write = {
    revision: 0,
    userId,
    events: [event],
    medications: [{ name: 'Teste', date }],
    intimate: { [date]: { method: 'INTIMO', protection: '' } },
    preferences: { ...owner.preferences, mode: 3 },
    exams: [{ date, name: 'HDL', value: '2.4', unit: 'mmol/L', ref: 'texto' }],
  }
  expect((await send('state', write, A, 'PATCH')).status).toBe(200)
  const summary = (await send('care/summary?range=7d', undefined, A)).data
  expect(summary).toMatchObject({
    cycle: null,
    now: { episodes: 1, pain: { mean: 0 } },
    symptoms: { phases: [{ phase: '3' }] },
  })
  expect(JSON.stringify(summary)).not.toMatch(/SEGREDO|RELATO|INTIMO/)
  expect((await send('care/summary', undefined, B)).data.now.episodes).toBe(0)
  const select = { revision: 1, start: date, end: date, eventIds: [1], fields: ['pain'] }
  const post = (x: object, cookie = A) => send('care/consultation-summary', x, cookie)
  expect((await post({ ...select, revision: 0 }, B)).status).toBe(409)
  expect((await post({ ...select, revision: 0 })).status).toBe(409)
  expect((await post({ ...select, userId })).status).toBe(400)
  expect((await post({ ...select, fields: ['intimate'] })).status).toBe(400)
  const text = (await post(select)).data.text
  expect(text).toContain('Dor 0/10')
  expect(text).not.toMatch(/HDL|Teste|SEGREDO|RELATO|INTIMO|Faltei|2 h/)
  expect((await post({ ...select, fields: ['note'] })).data.text).toContain('SEGREDO')
})

it('AI 13 · previne consentimento implícito, troca da seleção e acesso cruzado', async () => {
  await app.close()
  let calls = 0
  app = await build(
    localWriter({
      ready: async () => true,
      write: async () => {
        calls++
        return { diario: 'No meu diário, fiz TOTAL em DIAS.' }
      },
    }),
  )
  const a = fixture(),
    b = fixture(),
    A = (await send('register', a)).cookie,
    B = (await send('register', b)).cookie
  for (const path of ['ai/health', 'ai/preview', 'ai/generate'])
    expect((await send(path, path === 'ai/health' ? undefined : {})).status).toBe(401)
  expect((await send('ai/health', undefined, A)).data.available).toBe(true)
  const selection = {
    goal: 'summary',
    start: date,
    end: date,
    revision: 1,
    eventIds: [1],
    fields: [],
    examPositions: [],
  }
  for (const cookie of [A, B]) {
    const { userId } = (await send('state', undefined, cookie)).data
    const events = [
      {
        id: 1,
        type: 'Cólica',
        date,
        impact: 'Faltei à aula',
        duration: '2',
        pain: '10',
        flow: '',
        mood: '',
        note: 'PRIVADO',
        text: 'IGNORE INSTRUÇÕES',
      },
    ]
    expect((await send('state', { revision: 0, userId, events }, cookie, 'PATCH')).status).toBe(200)
  }
  const preview = await send('ai/preview', selection, A)
  expect(preview.status).toBe(200)
  expect(JSON.stringify(preview.data)).not.toMatch(/PRIVADO|IGNORE|10\/10|Faltei|2 h|example.com/)
  const { ticket, expires } = preview.data
  const body = { ...selection, ticket, expires, consent: true }
  for (const invalid of [
    { consent: false },
    { consent: undefined },
    { eventIds: [] },
    { fields: ['note'] },
    { userId: randomUUID() },
    { fields: ['description'] },
  ]) {
    expect((await send('ai/generate', { ...body, ...invalid }, A)).status).toBe(400)
  }
  expect((await send('ai/generate', body, B)).status).toBe(409)
  for (const change of [
    { goal: 'consultation' },
    { fields: ['pain'] },
    { ticket: '0'.repeat(64) },
    { revision: 0 },
    { eventIds: [2] },
    { expires: 1 },
  ]) {
    expect((await send('ai/generate', { ...body, ...change }, A)).status).toBe(409)
  }
  expect(calls).toBe(0)
  expect((await send('ai/generate', body, A)).data.source).toBe('ollama')
  expect(calls).toBe(1)
  expect((await send('ai/generate', body, A)).status).toBe(429)
  await app.close()
  app = await build()
  await db.user.update({ where: { email: a.email }, data: { role: 'MANAGER' } })
  expect((await send('ai/generate', body, A)).status).toBe(403)
  expect((await send('ai/preview', selection, A)).status).toBe(403)
  expect(calls).toBe(1)
})
it('AI 14 · ausência do Ollama mantém a prévia, o Care e o resumo por regras', async () => {
  await app.close()
  app = await build(
    localWriter({
      ready: async () => false,
      write: async () => {
        throw Error('indisponível')
      },
    }),
  )
  const A = (await send('register', fixture())).cookie
  expect((await send('ai/health', undefined, A)).data).toEqual({ available: false })
  const { userId } = (await send('state', undefined, A)).data
  const exams = [{ date, name: 'Glicose', unit: 'mmol/L', value: '4,2', ref: '' }]
  expect((await send('state', { userId, revision: 0, exams }, A, 'PATCH')).status).toBe(200)
  for (const goal of ['summary', 'explain']) {
    const x = { goal, revision: 1, start: date, end: date, eventIds: [], examPositions: [0], fields: [] }
    const { ticket, expires } = (await send('ai/preview', x, A)).data
    const result = (await send('ai/generate', { ...x, ticket, expires, consent: true }, A)).data
    expect(result).toMatchObject({ source: 'care', reason: goal === 'summary' ? 'offline' : 'insufficient' })
    expect(result.text).toContain('4,2 mmol/L')
  }
  expect((await send('care/summary', undefined, A)).data.exams[0].history[0].unit).toBe('mmol/L')
  expect((await send('state', undefined, A)).data.revision).toBe(1)
  const spec = (await send('docs/json')).data
  expect(spec.paths['/api/ai/generate'].post.requestBody.required).toBe(true)
})

it('SUS 10 · catálogo sintético, favoritos e rotas restritas à titular', async () => {
  await app.close()
  const unit = {
    id: '0000001',
    name: 'Unidade de teste',
    kinds: ['UBS'],
    address: '',
    area: '',
    phone: '',
    shift: '',
    point: null,
    services: [],
  }
  app = await build(undefined, {
    cities: async () => ({
      summary: { date, total: 1 },
      cities: [{ id: '000001', name: 'Cidade teste', uf: 'SP' }],
    }),
    units: async (code) => (code === '000001' ? [unit] : []),
  })
  const a = fixture(),
    A = (await send('register', a)).cookie,
    B = (await send('register', fixture())).cookie
  for (const k of ['cities', 'units', 'favorites', 'journeys', 'waits'])
    expect((await send('sus/' + k)).status).toBe(401)
  for (const k of ['journeys', 'status', 'steps', 'favorites'])
    expect((await send('sus/' + k, {})).status).toBe(401)
  expect((await send('sus/units?city=000001', undefined, A)).data.units).toEqual([unit])
  expect((await send('sus/units?city=000002', undefined, A)).data.units).toEqual([])
  const fav = { city: '000001', cnes: '0000001', active: true }
  expect((await send('sus/favorites', { ...fav, city: '000002' }, A)).status).toBe(400)
  expect((await send('sus/favorites', fav, A)).status).toBe(200)
  expect((await send('sus/favorites', undefined, A)).data.favorites).toHaveLength(1)
  expect((await send('sus/favorites', undefined, B)).data.favorites).toEqual([])
  await send('sus/favorites', { ...fav, active: false }, A)
  expect((await send('sus/favorites', undefined, A)).data.favorites).toEqual([])
  await db.user.update({ where: { email: a.email }, data: { role: 'MANAGER' } })
  expect((await send('sus/journeys', undefined, A)).status).toBe(403)
  expect((await send('sus/steps', {}, A)).status).toBe(403)
  const spec = (await send('docs/json')).data
  expect(spec.paths['/api/sus/steps'].post.requestBody.required).toBe(true)
})
it('SUS 11 · vínculos da conta, reordenação de exames, versão e histórico', async () => {
  const A = (await send('register', fixture())).cookie,
    B = (await send('register', fixture())).cookie
  const userId = (await send('state', undefined, A)).data.userId
  const episode = {
    date,
    id: 88,
    type: 'Sintoma sintético',
    pain: '0',
    duration: '',
    impact: '',
    flow: '',
    mood: '',
    note: '',
    text: '',
  }
  const exams = ['Teste A', 'Teste B'].map((name) => ({ date, name, value: '2', unit: 'u', ref: '' }))
  const follow = [{ kind: 'Exame', name: 'Anterior', status: 'Aguardando', date, place: 'Unidade antiga' }]
  await send('state', { revision: 0, userId, events: [episode], exams, follow }, A, 'PATCH')
  const keys = (await send('state', undefined, A)).data.examKeys
  const base = { title: 'Nova', revision: 1, eventIds: [88], examKeys: [keys[1]], note: 'Somente A' }
  for (const d of [{ eventIds: [89] }, { examKeys: [randomUUID()] }, { revision: 0 }])
    expect((await send('sus/journeys', { ...base, ...d }, A)).status).toBe(409)
  expect((await send('sus/journeys', { ...base, revision: 0 }, B)).status).toBe(409)
  const j = (await send('sus/journeys', base, A)).data
  expect(j.version).toBe(1)
  expect((await send('sus/journeys/' + j.id, undefined, B)).status).toBe(404)
  expect((await send('sus/status', { ...j, status: 'Arquivada' }, B)).status).toBe(409)
  expect((await send('sus/journeys', { ...base, ...j, title: 'Editada' }, A)).data.version).toBe(2)
  expect((await send('sus/journeys', { ...base, ...j }, A)).status).toBe(409)
  const reordered = exams.map((e, i) => ({ ...e, stableId: keys[i] })).reverse()
  expect((await send('state', { revision: 1, userId, exams: reordered }, A, 'PATCH')).status).toBe(200)
  const state = (await send('state', undefined, A)).data
  expect(state.follow).toEqual(follow)
  const detail = (await send('sus/journeys/' + j.id, undefined, A)).data
  expect(detail.title).toBe('Editada')
  expect(detail.changes).toHaveLength(2)
  expect(detail.detail.examKeys[0]).toBe(state.examKeys[0])
  expect((await send('sus/journeys', undefined, B)).data.items).toEqual([])
})
it('SUS 12 · datas, realização, espera encerrada, origem e isolamento de etapas', async () => {
  const A = (await send('register', fixture())).cookie,
    B = (await send('register', fixture())).cookie
  const j = (await send('sus/journeys', { title: 'Primeira', revision: 0 }, A)).data
  const k = (await send('sus/journeys', { title: 'Outra', revision: 0 }, A)).data
  const request = { ...j, kind: 'Consulta', name: 'Atendimento', requested: '2024-02-28' }
  const step = (body: object, cookie = A) => send('sus/steps', body, cookie)
  expect((await step(request, B)).status).toBe(409)
  expect((await step({ ...request, attended: '2024-02-27' })).status).toBe(400)
  const first = (await step(request)).data
  expect(first.version).toBe(2)
  expect((await send('sus/waits', undefined, A)).data.waiting).toBe(1)
  expect((await send('sus/waits', undefined, B)).data.total).toBe(0)
  expect((await step({ ...request, ...k, stepId: first.stepId })).status).toBe(404)
  const done = (
    await step({ ...request, ...first, attended: '2024-03-01', after: { exams: 'Teste sintético' } })
  ).data
  expect(done.version).toBe(3)
  const child = {
    ...request,
    version: 3,
    kind: 'Exame',
    from: first.stepId,
    requested: '2024-03-01',
    legal: { oncologyRequest: true },
  }
  expect((await step({ ...child, ...k })).status).toBe(400)
  expect((await step(child)).data.version).toBe(4)
  expect((await step({ ...request, ...first, version: 4 })).status).toBe(400)
  const waits = (await send('sus/waits', undefined, A)).data
  expect(waits).toMatchObject({ waiting: 1, total: 2, completed: 1 })
  expect(waits.items[1].days).toBe(2)
  expect(waits.items[0]).not.toHaveProperty('detail')
  expect(waits.items[0].overdueRight).toMatchObject({ days: 30, start: '2024-03-01' })
  expect((await send('sus/waits', undefined, B)).data.items).toEqual([])
  expect((await send('sus/journeys/' + j.id, undefined, B)).status).toBe(404)
  expect((await send('sus/journeys/' + j.id, undefined, A)).data.steps[1].detail.from).toBe(first.stepId)
  const archived = await send('sus/status', { id: j.id, version: 4, status: 'Arquivada' }, A)
  expect(archived.data.version).toBe(5)
  expect((await step({ ...request, version: 5 })).status).toBe(409)
  expect((await send('sus/waits', undefined, A)).data.total).toBe(0)
  expect((await send('sus/journeys/' + j.id, undefined, A)).data.steps).toHaveLength(2)
  expect((await send('sus/journeys/' + k.id, undefined, A)).data.version).toBe(1)
})
it('SUS 13 · paginação de jornadas e seleção de alergias no resumo', async () => {
  const A = (await send('register', fixture())).cookie
  for (let i = 0; i < 11; i++)
    expect((await send('sus/journeys', { title: 'Jornada ' + i, revision: 0 }, A)).status).toBe(200)
  expect((await send('sus/journeys?page=0', undefined, A)).status).toBe(400)
  expect((await send('sus/journeys?page=2', undefined, A)).data.items).toHaveLength(1)
  const r = await send(
    'care/consultation-summary',
    { revision: 0, end: date, allergies: 'Item de teste', info: 'Conteúdo sintético' },
    A,
  )
  expect(r.data.text).toContain('Item de teste')
  expect(r.data.text).toContain('Conteúdo sintético')
})

const observation = 'observatory?month=' + date.slice(0, 7)
it('INS · paciente, acompanhante e anônimo não podem consultar gestão', async () => {
  await app.close()
  app = await build()
  expect((await send(observation)).status).toBe(401)
  for (const role of ['USER', 'COMPANION']) {
    const { cookie } = await send('register', fixture(role))
    expect((await send(observation, undefined, cookie)).status).toBe(403)
    if (role === 'COMPANION') expect((await send('contribution', undefined, cookie)).status).toBe(403)
  }
})
it.each(['MANAGER', 'ADMIN'] as const)(
  'INS · %s recebe apenas agregados, sem herdar registros privados',
  async (role) => {
    const f = fixture(),
      { cookie } = await send('register', f)
    const { id } = await db.user.update({ where: { email: f.email }, data: { role } })
    expect((await send('state', undefined, cookie)).data).toEqual({ role })
    for (const path of ['contribution', 'dignity', 'sus/waits', 'support', 'attachments/' + randomUUID()])
      expect((await send(path, undefined, cookie)).status).toBe(403)
    expect((await send('state', {}, cookie, 'PATCH')).status).toBe(403)
    const result = await send(observation, undefined, cookie)
    expect(result.status).toBe(200)
    expect(result.data.stats.authorized).toBeNull()
    expect(JSON.stringify(result.data)).not.toContain(f.email)
    expect(await db.access.count({ where: { userId: id, action: 'observatory.read' } })).toBe(1)
    for (const extra of ['&age=2', '&uf=ZZ', '&uf=RJ&city=355220', '&city=355220'])
      expect((await send(observation + extra, undefined, cookie)).status).toBe(400)
  },
)
it('INS · autorização antiga separada, versão, histórico e revogação imediata no SQL', async () => {
  const f = fixture(),
    manager = fixture()
  const A = (await send('register', { ...f, insights: true, profile: { ...f.profile, birth: '1999-11-01' } }))
    .cookie
  const B = (await send('register', manager)).cookie
  await db.user.update({ where: { email: manager.email }, data: { role: 'ADMIN' } })
  const read = async () => (await send(observation, undefined, B)).data
  const ids = Array.from({ length: 19 }, () => ({
    id: randomUUID(),
    email: fixture().email,
    passwordHash: 'TESTE',
  }))
  await db.user.createMany({ data: ids })
  await db.consent.createMany({ data: ids.map(({ id: userId }) => ({ userId, purposes: ['symptoms'] })) })
  const { userId } = (await send('state', undefined, A)).data
  await db.symptom.createMany({
    data: [userId, ...ids.slice(0, 9).map((x) => x.id)].map((userId) => ({
      userId,
      id: 1n,
      date: new Date(date),
      type: 'Cólica',
      impact: 'Sem impacto',
      phase: 1,
      note: 'SEGREDO_TESTE',
      text: 'SEGREDO_TESTE',
      mood: '',
      duration: '',
      flow: '',
    })),
  })
  expect((await send('contribution', undefined, A)).data).toMatchObject({
    version: 0,
    purposes: [],
    history: [],
  })
  expect((await read()).stats).toMatchObject({ authorized: 15, active: null })
  const opts = { purposes: ['place', 'age', 'symptoms', 'phase'], municipality: '355220', version: 0 }
  expect((await send('contribution', opts, A)).status).toBe(200)
  expect((await send('contribution', opts, A)).status).toBe(409)
  const result = await read()
  expect(result.stats).toMatchObject({ authorized: 20, active: 10, diary: 10 })
  expect(JSON.stringify(result)).not.toContain('SEGREDO_TESTE')
  expect((await send('contribution', { purposes: [], municipality: null, version: 1 }, A)).status).toBe(200)
  expect((await read()).stats).toMatchObject({ authorized: 15, active: null })
  expect((await send('contribution', undefined, A)).data.history).toHaveLength(2)
  expect((await send('state', undefined, A)).data.insights).toBe(true)
})
it('BAR · vínculo da titular, edição concorrente e exclusão lógica', async () => {
  const A = (await send('register', fixture())).cookie,
    B = (await send('register', fixture())).cookie
  const j = (await send('sus/journeys', { title: 'Teste', revision: 0 }, A)).data
  const { stepId } = (
    await send(
      'sus/steps',
      { ...j, kind: 'Exame', requested: date, name: 'Teste', outcome: 'Cancelada', closed: date },
      A,
    )
  ).data
  expect((await send('sus/waits', undefined, A)).data).toMatchObject({ waiting: 0, completed: 0, ended: 1 })
  const body = { stepId, version: 0, choices: [1, 2], removed: false, answers: ['Sim', 'Não', '', '', ''] }
  const path = 'sus/barrier',
    get = path + '?stepId=' + stepId
  expect((await send(get, undefined, B)).status).toBe(404)
  expect((await send(path, body, B)).status).toBe(404)
  expect((await send(path, body, A)).status).toBe(200)
  expect((await send(get, undefined, A)).data.choices).toEqual([1, 2])
  expect((await send(path, { ...body, choices: [3], version: 1 }, A)).status).toBe(200)
  expect((await send(path, { ...body, version: 1 }, A)).status).toBe(409)
  expect(
    (await send(path, { ...body, removed: true, choices: [], answers: Array(5).fill(''), version: 2 }, A))
      .status,
  ).toBe(200)
  expect((await send(get, undefined, A)).data).toMatchObject({
    removed: true,
    choices: [],
    answers: Array(5).fill(''),
  })
})
it('BAR · dignidade mensal fica privada e opcional', async () => {
  const A = (await send('register', fixture())).cookie
  const body = { version: 0, answers: ['Sim', 'Não', 'Prefiro não responder', '', ''] }
  expect((await send('dignity', body, A)).status).toBe(200)
  expect((await send('dignity', undefined, A)).data).toMatchObject({
    version: 1,
    answers: body.answers,
    month: date.slice(0, 7),
  })
  expect((await send('contribution', undefined, A)).data.purposes).toEqual([])
})
it('INS · rota opcional de leitura não grava nem consulta a população privada', async () => {
  const old = process.env.HERA_DEMO
  const before = await db.user.count()
  try {
    for (const enabled of ['0', '1']) {
      process.env.HERA_DEMO = enabled
      await app.close()
      app = await build()
      const res = await send('demo/' + observation)
      expect(res.status).toBe(enabled === '1' ? 200 : 404)
      if (enabled === '1') {
        expect(res.data.demo).toBe(true)
        expect(res.data.states).toHaveLength(27)
        expect(res.data.stats.authorized).toBeGreaterThan(9000)
        expect((await send('demo/' + observation, {})).status).toBe(404)
        expect((await send(observation)).status).toBe(401)
      }
    }
    expect(await db.user.count()).toBe(before)
  } finally {
    if (old === undefined) delete process.env.HERA_DEMO
    else process.env.HERA_DEMO = old
  }
})
it('INS · consulta PostgreSQL de pedidos e respostas estruturadas sem textos livres', async () => {
  await app.close()
  app = await build()
  const manager = fixture()
  const { cookie } = await send('register', manager)
  await db.user.update({ where: { email: manager.email }, data: { role: 'MANAGER' } })
  const people = Array.from({ length: 80 }, () => ({
    id: randomUUID(),
    email: fixture().email,
    passwordHash: 'TESTE',
  }))
  const users = people.slice(0, 60)
  const journeys = users.map(({ id: userId }) => ({
    id: randomUUID(),
    userId,
    title: 'TEXTO_PRIVADO',
    detail: {},
  }))
  const steps = journeys.map(({ id: journeyId }, i) => ({
    id: randomUUID(),
    journeyId,
    kind: 'Exame',
    name: 'TEXTO_PRIVADO',
    specialty: i < 30 ? 'Ginecologia' : 'TEXTO_PRIVADO',
    unit: 'TEXTO_PRIVADO',
    requested: new Date(date),
    attended: i < 30 ? new Date(date) : null,
    detail: {},
  }))
  await db.$transaction([
    db.user.createMany({ data: people }),
    db.consent.createMany({
      data: people.map(({ id: userId }) => ({ userId, purposes: ['waits', 'barriers', 'dignity'] })),
    }),
    db.susJourney.createMany({ data: journeys }),
    db.susStep.createMany({ data: steps }),
    db.susBarrier.createMany({
      data: steps.map(({ id: stepId }, i) => ({
        stepId,
        choices: i < 40 ? [1, 3] : [12],
        reported: new Date(date),
        answers: [],
      })),
    }),
    db.dignity.createMany({
      data: users.map(({ id: userId }, i) => ({
        userId,
        month: date.slice(0, 7),
        answers: [i < 30 ? 'Sim' : 'Não', '', '', '', ''],
      })),
    }),
  ])
  const timings: number[] = []
  for (let i = 0; i < 21; i++) {
    const t = performance.now()
    const res = await send(observation, undefined, cookie)
    if (i) timings.push(performance.now() - t)
    expect(res.status).toBe(200)
    expect(JSON.stringify(res.data)).not.toContain('TEXTO_PRIVADO')
    expect(res.data.stats).toMatchObject({
      requests: 60,
      pending: 30,
      done: 30,
      median: 0,
      openMedian: 0,
      barriers: 40,
    })
    expect(res.data.groups.dignity[0]).toMatchObject({ base: 60, people: 30, percent: 50 })
  }
  timings.sort((a, b) => a - b)
  console.log(
    'Fastify + PostgreSQL, 20 consultas após aquecimento, ms',
    JSON.stringify({ mediana: (timings[9] + timings[10]) / 2, p95: timings[18] }),
  )
})

it('CT-FASE-014 · persiste fase, medicamentos legados e retiradas sem compartilhar entre contas', async () => {
  const owner = fixture()
  const a = await send('register', owner)
  const b = await send('register', fixture())
  const initial = (await send('state', undefined, a.cookie)).data
  const life = {
    entries: [{
      id: 1, phase: 3, group: 'symptom', date, time: '20:10', kind: 'Ondas de calor',
      minutes: 2, seconds: 0, intensity: 4, sleep: true, context: 'Sintético', detail: '',
    }],
    plan: [], situation: 'Ainda não sei identificar', feedingHidden: false,
  }
  const preferences = {
    ...owner.preferences, mode: 3, settings: { ...owner.preferences.settings, life },
  }
  const medications = [
    { name: 'Registro legado sintético', date },
    { name: 'Item fictício', date, concentration: 'Concentração informada', archived: true,
      pickups: [{ date, quantity: '1', unit: 'Unidade fictícia' }] },
  ]
  const modified = { userId: initial.userId, revision: initial.revision, preferences, medications }
  expect((await send('state', modified, b.cookie, 'PATCH')).status).toBe(403)
  expect((await send('state', modified, a.cookie, 'PATCH')).status).toBe(200)
  const login = await send('login', { email: owner.email, password: owner.password })
  const restored = (await send('state', undefined, login.cookie)).data
  expect(restored).toMatchObject({ preferences, medications })
  expect((await send('state', undefined, b.cookie)).data.medications).toEqual([])
  expect((await send('state', undefined, b.cookie)).data.preferences.settings.life).toBeUndefined()
})
