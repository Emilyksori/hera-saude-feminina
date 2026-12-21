import { randomUUID } from 'node:crypto'
import { hash, Algorithm } from '@node-rs/argon2'

const database = URL.parse(process.env.DATABASE_URL || '')
if (
  process.env.HERA_TEST !== '1' ||
  process.env.NODE_ENV === 'production' ||
  database?.protocol !== 'postgresql:' ||
  !['localhost', '127.0.0.1'].includes(database.hostname) ||
  database.pathname !== '/hera_experience_test'
)
  throw Error('Use HERA_TEST=1 e o banco PostgreSQL local hera_experience_test.')

const [
  { db, today },
  { applyAction, empty, products },
  { panelDefault, deviceInput },
  { identity },
  { publish },
  { sendInput },
] = await Promise.all([
  import('../backend/src/db.ts'),
  import('../backend/src/bloom-engine.ts'),
  import('../backend/src/device-contract.ts'),
  import('../backend/src/devices.ts'),
  import('../backend/src/network-items.ts'),
  import('../backend/src/network-contract.ts'),
])

const accounts = [
  { name: 'Emily', email: 'emily@example.invalid', password: 'Hera-Emily-2026!', role: 'USER' },
  { name: 'Matheus', email: 'matheus@example.invalid', password: 'Hera-Matheus-2026!', role: 'COMPANION' },
]
const base = new Date(today() + 'T00:00:00Z')
const date = (offset) => new Date(base.getTime() + offset * 86400000)
const day = (offset) => date(offset).toISOString().slice(0, 10)
const settings = {
  order: [0, 1, 2],
  method: 'Não informado',
  since: '',
  due: '',
  delivery: '',
  prep: {},
  plan: 0,
  saved: [],
  tasks: [false, false, false],
  blocks: [0, 1, 2, 3],
}

async function seed(tx, hashes) {
  const existing = await tx.user.count({ where: { email: { in: accounts.map(({ email }) => email) } } })
  if (existing === accounts.length) return
  if (existing) throw Error('Já existe uma das contas fictícias. Os registros foram preservados.')
  const [owner, partner] = await Promise.all(
    accounts.map(({ name, email, role }, index) =>
      tx.user.create({
        data: {
          email,
          role,
          passwordHash: hashes[index],
          profile: { create: { name, nick: name, city: 'Curitiba/PR', birth: '', photo: '' } },
          preferences: {
            create: { mode: 0, theme: 0, goals: [], settings: { ...settings, cycle: index ? null : 28 } },
          },
          consent: { create: { insights: false } },
        },
      }),
    ),
  )
  const userId = owner.id
  await tx.period.createMany({ data: [164, 136, 108, 80, 52, 24].map((n) => ({ userId, date: date(-n) })) })
  await tx.symptom.createMany({
    data: Array.from({ length: 18 }, (_, i) => ({
      userId,
      id: i + 1,
      date: date(-1 - 9 * i),
      type: ['Cansaço', 'Dor de cabeça', 'Dor pélvica'][i % 3],
      pain: i % 6,
      phase: 0,
      mood: '',
      impact: '',
      flow: '',
      duration: '',
      note: '',
      text: 'Registro fictício',
    })),
  })
  await tx.result.createMany({
    data: Array.from({ length: 6 }, (_, position) => ({
      userId,
      position,
      name: 'Colesterol total',
      date: date(-10 - position * 25),
      value: String(172 + position * 3),
      unit: 'mg/dL',
      ref: '',
      origin: 'manual',
    })),
  })
  const consultation = 'Retorno demonstrativo'
  const unit = 'UBS fictícia'
  await tx.appointment.createMany({
    data: [
      {
        userId,
        position: 0,
        date: date(-18),
        kind: 'Consulta',
        status: 'Concluído',
        name: 'Consulta de rotina',
        place: unit,
      },
      {
        userId,
        position: 1,
        date: date(9),
        kind: 'Consulta',
        status: 'Agendado',
        name: consultation,
        place: unit,
      },
    ],
  })
  await tx.journal.createMany({
    data: [
      { userId, kind: 'visits', position: 0, date: date(-18), payload: { date: day(-18) } },
      {
        userId,
        kind: 'docs',
        position: 0,
        date: date(-18),
        payload: {
          id: randomUUID(),
          date: day(-18),
          category: 'Documento de consulta',
          name: 'Registro fictício de consulta',
          text: 'Documento sintético da demonstração.',
        },
      },
    ],
  })
  await tx.susJourney.create({
    data: {
      userId,
      title: 'Acompanhamento na UBS',
      detail: {
        next: 'Conferir a data do retorno',
        eventIds: [],
        examKeys: [],
        checklist: [],
      },
      steps: {
        create: {
          kind: 'Retorno',
          name: consultation,
          specialty: '',
          unit,
          requested: date(-18),
          scheduled: date(9),
          detail: { observation: '', checklist: [] },
        },
      },
    },
  })

  const devices = [
    ['pressure', 'Medidor de pressão', ['pressure']],
    ['meter', 'Medidor de glicose', ['glucose']],
    ['watch', 'Relógio', ['heart', 'sleep']],
    ['scale', 'Balança', ['weight']],
  ].map(([kind, name, metrics]) => ({
    id: randomUUID(),
    kind,
    name: name + ' fictício',
    metrics,
    method: 'Manual',
    maker: '',
    model: '',
    note: 'Aparelho simulado',
    favorite: true,
    archived: false,
    created: day(-160),
  }))
  await tx.user.update({
    where: { id: userId },
    data: { devicePanel: { devices, order: panelDefault, keys: [] } },
  })
  const metrics = [
    ['pressure', 'mmHg', 116, 0],
    ['glucose', 'mg/dL', 92, 1],
    ['heart', 'bpm', 68, 2],
    ['sleep', 'h', 7, 2],
    ['weight', 'kg', 64, 3],
  ]
  const readings = Array.from({ length: 30 }, (_, i) => {
    const [indicator, unit, value, device] = metrics[i % metrics.length]
    return {
      indicator,
      unit,
      value: String(value + (indicator === 'sleep' ? (i % 3) / 2 : i % 7)),
      ...(indicator === 'pressure' && { second: '76' }),
      device: devices[device].id,
      measured: day(-1 - i * 5) + 'T08:10:00-03:00',
      origin: 'Manual',
      source: 'Simulação fictícia',
    }
  })
  const { action } = deviceInput.parse({
    version: 0,
    key: randomUUID(),
    action: { op: 'record', reviewed: true, rows: readings },
  })
  await tx.deviceReading.createMany({
    data: action.rows.map((data) => ({
      id: randomUUID(),
      userId,
      data,
      fingerprint: identity(data),
      indicator: data.indicator,
      device: data.device,
      measured: new Date(data.measured),
      origin: data.origin,
    })),
  })

  const garden = empty()
  garden.name = 'Jardim de Emily'
  for (const [i, product] of [products[0], ...products.slice(2, 6)].entries()) {
    applyAction(garden, {
      op: 'entry',
      value: {
        category: product.name,
        qty: 5 + i,
        unit: product.units[0],
        date: day(-125 + i * 23),
        status: 'Declarada',
        city: 'Curitiba/PR',
        destination: '',
      },
    })
  }
  applyAction(garden, {
    op: 'layout',
    items: garden.items.slice(0, 4).map((item, i) => ({
      id: item.id,
      at: [i * 2, 1],
      fixed: false,
      flip: false,
    })),
  })
  for (const item of garden.items) if (item.at) item.plant = item.earned
  await tx.garden.create({ data: { userId, state: garden } })

  const scopes = [
    'mood',
    'needs',
    'requests',
    'calendar',
    'visits',
    'preferences',
    'wishes',
    'moments',
    'tasks',
    'help',
    'last_pressure',
    'last_glucose',
  ]
  const link = await tx.support.create({
    data: {
      ownerId: userId,
      partnerId: partner.id,
      status: 'ACCEPTED',
      relation: 'Amigo ou amiga',
      managed: true,
      confirmed: true,
      cycle: 1,
      scopes,
    },
  })
  await tx.access.create({ data: { userId, action: 'network.policy' } })
  const plan = { description: '', category: 'Organização', priority: 'Normal' }
  const shared = [
    { kind: 'check', mood: ['Feliz'], needs: ['Companhia'], feeling: '', want: '' },
    { kind: 'help', title: 'Preciso de companhia para buscar atendimento' },
    { ...plan, kind: 'appointment', title: consultation, date: day(9), time: '14:00', category: 'Consulta' },
    { ...plan, kind: 'task', title: 'Organizar documentos da consulta', date: day(7) },
    { kind: 'preference', category: 'Flores', description: 'Flores amarelas e passeios no parque' },
    { kind: 'preference', category: 'Livros', description: 'Romances e crônicas brasileiras' },
    { ...plan, kind: 'wish', title: 'Livro de crônicas', category: 'Livros', observation: '' },
    {
      kind: 'moment',
      title: 'Antes da consulta',
      category: 'Abra antes de uma consulta',
      description: 'Podemos organizar as perguntas juntos. Conte comigo!',
      envelope: 1,
      opens: new Date().toISOString(),
    },
  ]
  for (const body of shared) {
    await publish(tx, userId, sendInput.parse({ id: randomUUID(), links: [link.id], minutes: null, body }))
  }
}

try {
  const hashes = await Promise.all(
    accounts.map(({ password }) =>
      hash(password, { algorithm: Algorithm.Argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 }),
    ),
  )
  await db.$transaction((tx) => seed(tx, hashes), { timeout: 15000 })
  console.log('Contas de Emily e Matheus disponíveis no banco isolado.')
} finally {
  await db.$disconnect()
}
