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
const info = {
  kind: 'check',
  mood: ['Feliz'],
  feeling: 'SOMENTE EMOÇÃO',
  needs: ['Descansar'],
  want: 'RESERVADO',
}
const request = {
  kind: 'request',
  title: 'Pedido teste',
  category: 'Transporte',
  priority: 'Normal',
  description: 'Teste sintético',
  date,
}
const item = (links: string[], body: object, id: string = randomUUID()) => ({ links, body, id, minutes: 60 })
const reply = (id: string, link: string, op = 'answer') => ({
  id,
  link,
  op,
  version: 1,
  ...(op === 'answer' ? { state: 'accepted' } : {}),
})
const deny = async (cookie: string, path: string, body?: object) =>
  expect((await send('network' + path, body, cookie)).status).toBe(403)
const consent = async (id: string) => {
  await ok(a, '/access', { op: 'offer', id, version: 1 })
  await ok(b, '/access', { op: 'join', id, version: 2 })
}
it('CT-SUP convite opaco, inspeção, aceite, uso único e confirmação', async () => {
  const v = await create(a, ['requests'])
  expect(v.qr).toMatch(/^data:image\/png/)
  expect(v.url).toMatch(/#convite=[a-f0-9]{24}$/)
  expect(JSON.stringify(await ok(a, ''))).not.toContain(v.code)
  expect((await ok(b, '/connect', { op: 'inspect', code: v.code })).relation).toBe('Amiga')
  const { id } = await claim(b, v.code)
  await deny(c, '/connect', { op: 'accept', code: v.code, agree: true })
  await deny(a, '/items', item([id], request))
  await deny(c, '?link=' + id)
  await deny(b, '/access', {
    op: 'policy',
    id,
    version: 0,
    verified: true,
    scopes: [],
    minutes: null,
    relation: 'x',
  })
  await policy(a, id, 0, ['requests'])
  expect((await read(b, id)).links[0].active).toBe(true)
})
it('CT-SUP expiração, troca e cancelamento', async () => {
  const v = await create()
  const w = await ok(a, '/connect', { op: 'create', replace: v.id, relation: 'Pai', scopes: [] })
  await deny(c, '/connect', { op: 'cancel', id: w.id })
  await deny(b, '/connect', { op: 'inspect', code: v.code })
  await ok(a, '/connect', { op: 'cancel', id: w.id })
  await deny(b, '/connect', { op: 'accept', code: w.code, agree: true })
  const x = await create()
  await db.supportCode.update({ where: { id: x.id }, data: { expires: new Date(0) } })
  await deny(b, '/connect', { op: 'inspect', code: x.code })
})
it('CT-SUP autoaceite e limite de tentativas', async () => {
  const v = await create()
  await deny(a, '/connect', { op: 'accept', code: v.code, agree: true })
  for (let i = 0; i < 10; i++) await deny(b, '/connect', { op: 'inspect', code: 'a'.repeat(24) })
  expect((await send('network/connect', { op: 'inspect', code: v.code }, b)).status).toBe(429)
})
it('CT-PRIV múltiplas pessoas, campos disjuntos e prévia', async () => {
  const i = await link(['mood']),
    j = await link(['needs'], a, c)
  await ok(a, '/items', item([i, j], info))
  const x = await read(b, i),
    y = await read(c, j)
  expect(x.items[0].body).toEqual({ kind: 'check', mood: info.mood, feeling: info.feeling })
  expect(JSON.stringify(x)).not.toContain(info.want)
  expect(JSON.stringify(y)).not.toContain(info.feeling)
  expect((await ok(a, '?preview=' + j)).items).toEqual(y.items)
  await deny(b, '?link=' + j)
  await deny(c, '?preview=' + j)
})
it('CT-PRIV múltiplas pacientes, conta dupla e escopo', async () => {
  const i = await link(['mood']),
    j = await link(['needs'], c, b)
  await ok(c, '/items', item([j], info))
  expect((await read(b, i)).items).toHaveLength(0)
  expect((await read(b, j)).items).toHaveLength(1)
  await deny(a, '/items', item([j], info))
  await deny(b, '/items', item([j], info))
})
it('CT-PRIV pausa, retomada, revogação e novo ciclo sem registros antigos', async () => {
  const i = await link(['requests'])
  const x = item([i], request)
  await ok(a, '/items', x)
  await ok(a, '/access', { op: 'pause', version: 1, id: i })
  expect((await read(b, i)).items).toHaveLength(0)
  await deny(b, '/reply', reply(x.id, i))
  await ok(a, '/access', { op: 'resume', version: 2, id: i })
  expect((await read(b, i)).items).toHaveLength(1)
  await ok(a, '/access', { op: 'revoke', version: 3, id: i })
  expect((await read(b, i)).items).toHaveLength(0)
  await claim(b, (await create()).code)
  await policy(a, i, 5, ['requests'])
  expect((await read(b, i)).items).toHaveLength(0)
  await deny(b, '/reply', reply(x.id, i))
})
it('CT-PRIV retirada de campo é durável, sem liberação retroativa', async () => {
  const i = await link(['mood', 'needs'])
  await ok(a, '/items', item([i], info))
  await policy(a, i, 1, ['needs'])
  await policy(a, i, 2, ['mood', 'needs'])
  expect(JSON.stringify(await read(b, i))).not.toContain(info.feeling)
  await ok(a, '/access', { op: 'all', confirm: true })
  expect((await read(b, i)).items).toHaveLength(0)
})
it('CT-NOT pedido com dois destinatários, recibos reais, resposta independente e repetição', async () => {
  const i = await link(['requests']),
    j = await link(['requests'], a, c)
  const x = item([i, j], request)
  await ok(a, '/items', x)
  expect((await ok(a, '/items', x)).duplicate).toBe(true)
  expect((await read(b, i)).items[0].received).toBeNull()
  await deny(c, '/reply', reply(x.id, i))
  await ok(b, '/reply', reply(x.id, i, 'received'))
  await ok(b, '/reply', reply(x.id, i, 'seen'))
  await ok(b, '/reply', reply(x.id, i))
  expect((await send('network/reply', reply(x.id, i), b)).status).toBe(409)
  expect((await read(c, j)).items[0].state).toBe('sent')
  const list = (await ok(a, '')).items[0].deliveries
  expect(list.find((d: { link: string }) => d.link === i)).toMatchObject({
    state: 'accepted',
    seen: expect.any(String),
  })
})
it('CT-NOT marcação de aviso só para a própria conta e persistência', async () => {
  const i = await link(['tasks'])
  await ok(a, '/items', item([i], { ...request, kind: 'task' }))
  const n = (await read(b, i)).notices[0]
  await ok(c, '/access', { op: 'read', id: n.id })
  expect((await read(b, i)).notices[0].seen).toBeNull()
  await ok(b, '/access', { op: 'read', id: n.id })
  expect((await read(b, i)).notices[0].seen).not.toBeNull()
  expect(JSON.stringify(n)).not.toContain(request.description)
})
it('CT-SUP agenda segue etapa SUS, sem motivo ou endereço, cancela', async () => {
  const i = await link(['calendar', 'visits'])
  const j = (await send('sus/journeys', { title: 'PRIVADO', revision: 0 }, a)).data
  const body = {
    ...j,
    kind: 'Consulta',
    name: 'PRIVADO',
    specialty: 'PRIVADO',
    unit: 'PRIVADO',
    requested: date,
    scheduled: date,
  }
  const step = (await send('sus/steps', body, a)).data
  const x = item([i], { ...request, kind: 'appointment', step: step.stepId })
  await ok(a, '/items', x)
  expect(JSON.stringify(await read(b, i))).not.toContain('PRIVADO')
  await ok(b, '/reply', reply(x.id, i))
  const edit = await send('sus/steps', { ...body, ...step, scheduled: '2032-01-01' }, a)
  expect(edit.status).toBe(200)
  expect((await read(b, i)).items[0].body.date).toBe('2032-01-01')
  expect((await read(b, i)).items[0]).toMatchObject({ state: 'sent', seen: null, received: null })
  expect((await ok(a, '')).items[0].body.date).toBe('2032-01-01')
  await send('sus/steps', { ...body, ...edit.data, closed: date, outcome: 'Cancelada' }, a)
  expect((await read(b, i)).items[0].status).toBe('cancelled')
  await deny(b, '/reply', { ...reply(x.id, i), version: 3 })
})
it('CT-SUP reservas exclusivas sem revelar surpresa', async () => {
  const i = await link(['wishes']),
    j = await link(['wishes'], a, c)
  const x = item([i, j], {
    kind: 'wish',
    category: 'Livro',
    title: 'Livro',
    description: 'teste',
    observation: '',
    priority: 'Normal',
  })
  await ok(a, '/items', x)
  await ok(b, '/reply', reply(x.id, i, 'reserve'))
  expect((await read(c, j)).items[0].reserved).toBe(true)
  expect(JSON.stringify(await ok(a, ''))).not.toContain('reserved')
  expect(JSON.stringify(await ok(a, '?preview=' + i))).not.toContain('reserved')
  expect((await send('network/reply', reply(x.id, j, 'reserve'), c)).status).toBe(409)
  await ok(a, '/access', { op: 'revoke', id: i, version: 1 })
  await ok(c, '/reply', reply(x.id, j, 'reserve'))
})
it('CT-MOM abertura agendada, favorito e exclusão da autoria', async () => {
  const i = await link(['moments'])
  const body = {
    kind: 'moment',
    title: 'Somente aqui',
    category: 'Abra',
    description: 'PRIVADO',
    envelope: 1,
    opens: new Date(Date.now() + 120000).toISOString(),
  }
  const x = item([i], body)
  await ok(a, '/items', x)
  expect(JSON.stringify(await read(b, i))).not.toContain('PRIVADO')
  await db.networkItem.update({
    where: { id: x.id },
    data: { body: { ...body, opens: new Date(0).toISOString() } },
  })
  await ok(b, '/reply', reply(x.id, i, 'favorite'))
  expect((await read(b, i)).items[0].favorite).toBe(true)
  await deny(b, '/reply', reply(x.id, i, 'cancel'))
  await ok(a, '/reply', reply(x.id, i, 'cancel'))
  expect((await read(b, i)).items).toHaveLength(0)
})
it('CT-PRIV ficha por campos e ajuda sem valor de glicose', async () => {
  const i = await link(['help', 'profile', 'preferred'])
  await ok(
    a,
    '/items',
    item([i], { kind: 'profile', fields: { preferred: 'Teste', insulin: 'PRIVADO' }, latest: false }),
  )
  await ok(a, '/items', item([i], { kind: 'help', title: 'Preciso conversar' }))
  const data = await read(b, i)
  expect(data.items).toHaveLength(2)
  expect(JSON.stringify(data)).not.toContain('PRIVADO')
  await deny(a, '/items', item([i], { kind: 'phase', description: 'privado' }))
})
it('CT-ALERT simulação bilateral, reenvio, confirmação e interrupção', async () => {
  const i = await link(['alerts', 'glucose'])
  const x = { op: 'start', scenario: 'veryLow', id: randomUUID(), links: [i] }
  await deny(a, '/training', x)
  await consent(i)
  await ok(a, '/training', x)
  expect((await ok(a, '/training', x)).duplicate).toBe(true)
  const alert = (await read(b, i)).alerts[0]
  expect(alert.reading.value).toBe(48)
  expect(alert.assisted).toBeNull()
  await deny(c, '/training', { ...x, op: 'assist' })
  await ok(b, '/training', { ...x, op: 'assist' })
  expect((await ok(a, '')).alerts[0].assisted).not.toBeNull()
  await policy(a, i, 3, ['alerts'])
  const hidden = await read(b, i)
  expect(hidden.alerts[0]).not.toHaveProperty('reading')
  expect(hidden.alerts[0]).not.toHaveProperty('scenario')
  await ok(a, '/training', { ...x, id: randomUUID() })
  expect((await read(b, i)).alerts.every((r: object) => !('reading' in r))).toBe(true)
  await ok(a, '/access', { id: i, version: 4, op: 'revoke' })
  expect((await read(b, i)).alerts).toHaveLength(0)
})
it('CT-ALERT fila secundária suprimida após assistência antes do prazo', async () => {
  const i = await link(['alerts']),
    j = await link(['alerts'], a, c)
  await consent(i)
  await ok(a, '/access', { op: 'offer', id: j, version: 1 })
  await ok(c, '/access', { op: 'join', id: j, version: 2 })
  const x = { op: 'start', scenario: 'severe', id: randomUUID(), links: [i, j], secondary: j }
  await ok(a, '/training', x)
  expect((await read(c, j)).alerts).toHaveLength(0)
  await ok(b, '/training', { id: x.id, links: [i], op: 'assist' })
  expect((await read(c, j)).alerts).toHaveLength(0)
})
it('CT-ALERT produção sem rota e documentação local', async () => {
  const spec = (await send('docs/json')).data
  expect(spec.paths['/api/network/items'].post.requestBody.required).toBe(true)
  const old = process.env.NODE_ENV,
    origin = process.env.APP_ORIGIN
  process.env.APP_ORIGIN = 'https://example.invalid'
  process.env.NODE_ENV = 'production'
  try {
    const prod = await build()
    expect(
      (
        await prod.inject({
          url: '/api/network/training',
          method: 'POST',
          payload: {},
          headers: { origin: process.env.APP_ORIGIN, 'x-hera': '1' },
        })
      ).statusCode,
    ).toBe(404)
    await prod.close()
  } finally {
    process.env.NODE_ENV = old
    process.env.APP_ORIGIN = origin
  }
})

it('CT-SUP concorrência no aceite concede um único vínculo', async () => {
  const { code } = await create()
  const results = await Promise.all(
    [b, c].map((cookie) => send('network/connect', { op: 'accept', code, agree: true }, cookie)),
  )
  expect(results.filter((r) => r.status === 200)).toHaveLength(1)
  expect([403, 409]).toContain(results.find((r) => r.status !== 200)?.status)
  expect((await ok(a, '')).links).toHaveLength(1)
})
it('CT-PRIV exame do Vision e medição manual não geram alerta nem copiam referência e notas', async () => {
  const i = await link(['alerts', 'glucose', 'results', 'profile', 'latest'])
  await consent(i)
  const { userId, revision } = (await send('state', undefined, a)).data
  const result = randomUUID()
  const entry = { date: '2025-01-01', name: 'Glicose', value: '48', unit: 'mg/dL' }
  const patch = await send(
    'state',
    {
      userId,
      revision,
      visionReviewed: true,
      exams: [{ ...entry, stableId: result, ref: 'OCULTO', origin: 'OCR' }],
      measurements: [
        { ...entry, source: 'Manual', time: '10:10' },
        { ...entry, name: 'Sono', value: '7', unit: 'h', time: '08:00', source: 'OCULTO' },
      ],
    },
    a,
    'PATCH',
  )
  expect(patch.status).toBe(200)
  await ok(a, '/items', item([i], { kind: 'exam', result }))
  await ok(a, '/items', item([i], { kind: 'reading', revision: patch.data.revision, position: 0 }))
  await deny(a, '/items', item([i], { kind: 'reading', revision: patch.data.revision, position: 1 }))
  await ok(a, '/items', item([i], { kind: 'profile', fields: {}, latest: true }))
  const data = await read(b, i)
  expect(data.alerts).toEqual([])
  expect(data.items).toHaveLength(3)
  expect(JSON.stringify(data)).toContain('Exame histórico · OCR')
  expect(JSON.stringify(data)).not.toContain('OCULTO')
  expect((await ok(a, '?summary=1')).items).toHaveLength(0)
})
it('CT-SUP tarefa só pode ter uma responsável e segue transições individuais', async () => {
  const i = await link(['tasks']),
    j = await link(['tasks'], a, c)
  const x = item([i], { ...request, kind: 'task' })
  await deny(a, '/items', { ...x, links: [i, j] })
  await ok(a, '/items', x)
  await deny(b, '/reply', { ...reply(x.id, i), state: 'done' })
  await ok(b, '/reply', reply(x.id, i))
  await ok(b, '/reply', { ...reply(x.id, i), state: 'started', version: 2 })
  await ok(b, '/reply', { ...reply(x.id, i), state: 'done', version: 3 })
  expect((await ok(a, '')).items[0].deliveries[0].state).toBe('done')
  expect((await read(c, j)).items).toHaveLength(0)
})
it('CT-PRIV retirar destinatário, cancelar e expirar impedem novas operações', async () => {
  const i = await link(['requests']),
    j = await link(['requests'], a, c)
  const x = item([i, j], request)
  await ok(a, '/items', x)
  await ok(a, '/items', { ...x, version: 1, links: [j] })
  expect((await read(b, i)).items).toEqual([])
  await deny(b, '/reply', reply(x.id, i))
  await ok(a, '/reply', { ...reply(x.id, j, 'cancel'), version: 2 })
  expect((await read(c, j)).items[0].body).toEqual({ kind: 'request' })
  const y = item([j], request)
  await ok(a, '/items', y)
  await db.networkItem.update({ where: { id: y.id }, data: { expires: new Date(0) } })
  await deny(c, '/reply', reply(y.id, j))
  await db.support.update({ where: { id: j }, data: { expires: new Date(0) } })
  expect((await read(c, j)).items).toEqual([])
})
it('CT-ALERT escalonamento autorizado, sem valor nem confirmação presumida', async () => {
  const i = await link(['alerts', 'glucose']),
    j = await link(['alerts'], a, c)
  await consent(i)
  await ok(a, '/access', { op: 'offer', id: j, version: 1 })
  await ok(c, '/access', { op: 'join', id: j, version: 2 })
  const x = { op: 'start', id: randomUUID(), links: [i, j], secondary: j, scenario: 'veryLow' }
  await ok(a, '/training', x)
  await deny(c, '/training', { op: 'assist', id: x.id, links: [j] })
  await db.trainingAlert.update({
    where: { id_linkId: { id: x.id, linkId: j } },
    data: { available: new Date(0) },
  })
  const { alerts } = await read(c, j)
  expect(alerts[0]).not.toHaveProperty('reading')
  expect(alerts[0].received).toBeNull()
  await ok(c, '/training', { op: 'assist', id: x.id, links: [j] })
  await ok(a, '/training', { op: 'close', id: x.id, links: [i] })
  expect((await read(c, j)).alerts[0].closed).toBeTruthy()
})
it('CT-MOM autoria inversa, abertura, favorito e exclusão pelo acompanhante', async () => {
  const i = await link(['moments'])
  const x = item([i], {
    kind: 'moment',
    title: 'Bilhete',
    category: 'Abra hoje',
    envelope: 1,
    description: 'PRIVADO',
    opens: new Date(0).toISOString(),
  })
  await ok(b, '/items', x)
  expect((await ok(a, '')).items[0].body.fromPartner).toBe(true)
  await ok(a, '/reply', reply(x.id, i, 'favorite'))
  await deny(a, '/reply', reply(x.id, i, 'cancel'))
  await ok(b, '/reply', reply(x.id, i, 'cancel'))
  expect((await ok(a, '')).items).toEqual([])
  expect(JSON.stringify((await read(b, i)).notices)).not.toContain('PRIVADO')
})

it('CT-PRIV edição conserva o prazo original sem renovar o consentimento', async () => {
  const i = await link(['requests'])
  const x = item([i], request)
  await ok(a, '/items', x)
  const before = (await read(b, i)).items[0].expires
  await ok(a, '/items', { ...x, minutes: 'keep', version: 1 })
  expect((await read(b, i)).items[0].expires).toEqual(before)
  await deny(a, '/items', { ...x, minutes: 'keep', id: randomUUID() })
  await ok(a, '/access', {
    op: 'policy',
    id: i,
    version: 1,
    minutes: 15,
    scopes: ['requests'],
    verified: true,
    relation: 'Teste',
  })
  const until = (await read(b, i)).links[0].expires
  await ok(a, '/access', {
    op: 'policy',
    id: i,
    version: 2,
    minutes: 'keep',
    scopes: ['requests'],
    verified: true,
    relation: 'Teste',
  })
  expect((await read(b, i)).links[0].expires).toEqual(until)
})
it('CT-SUP acesso anônimo e origem indevida não alteram a rede', async () => {
  expect((await send('network')).status).toBe(401)
  const res = await app.inject({
    url: '/api/network/access',
    method: 'POST',
    payload: { op: 'all', confirm: true },
    headers: { cookie: a, origin: 'https://example.invalid', 'x-hera': '1' },
  })
  expect(res.statusCode).toBe(403)
})
