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
  { publish, respond },
  { sendInput, replyInput },
  { allowed, available },
] = await Promise.all([
  import('../backend/src/db.ts'),
  import('../backend/src/bloom-engine.ts'),
  import('../backend/src/device-contract.ts'),
  import('../backend/src/devices.ts'),
  import('../backend/src/network-items.ts'),
  import('../backend/src/network-contract.ts'),
  import('../backend/src/network-policy.ts'),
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
const life = {
  entries: [
    { phase: 1, group: 'prenatal', kind: 'Dúvida', detail: 'Exemplo fictício de anotação para o pré-natal.' },
    { phase: 2, group: 'recovery', kind: 'Recuperação do parto', detail: 'Exemplo fictício de nota de acompanhamento.' },
    { phase: 3, group: 'symptom', kind: 'Ondas de calor', detail: 'Exemplo fictício de anotação no climatério.' },
  ].map((record, index) => ({
    ...record, id: index + 1, date: day(-4 - index), time: '14:00',
    minutes: 0, seconds: 0, intensity: 0, sleep: false, context: 'Demonstração',
  })),
  plan: ['Exemplo fictício de preferência da titular'],
  situation: 'Climatério',
  feedingHidden: false,
}

async function seed(tx, hashes) {
  const existing = await tx.user.count({ where: { email: { in: accounts.map(({ email }) => email) } } })
  if (existing === accounts.length) {
    const users = await Promise.all(
      accounts.map(({ email }) => tx.user.findUniqueOrThrow({ where: { email } })),
    )
    if (users.some((user, index) => user.role !== accounts[index].role))
      throw Error('As contas fictícias têm papéis diferentes dos esperados.')
    return extendDemo(tx, ...users)
  }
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
            create: {
              mode: 0, theme: 0, goals: [],
              settings: { ...settings, cycle: index ? null : 28, ...(index ? {} : { life }) },
            },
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
  await storeReadings(tx, userId, readings)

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
  await extendDemo(tx, owner, partner)
}

async function storeReadings(tx, userId, rows) {
  const { action } = deviceInput.parse({
    version: 0,
    key: randomUUID(),
    action: { op: 'record', reviewed: true, rows },
  })
  await tx.deviceReading.createMany({
    data: action.rows.map((data) => ({
      userId,
      data,
      fingerprint: identity(data),
      indicator: data.indicator,
      device: data.device,
      measured: new Date(data.measured),
      origin: data.origin,
    })),
    skipDuplicates: true,
  })
}

async function extendDemo(tx, owner, partner) {
  const userId = owner.id
  const marker = 'demo.expanded'
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId}::uuid FOR UPDATE`
  if (await tx.access.findFirst({ where: { userId, action: marker }, select: { id: true } })) return

  const feelingStart =
    (
      await tx.journal.aggregate({
        where: { userId, kind: 'phaseLog' },
        _max: { position: true },
      })
    )._max.position ?? -1
  const emotions = [
    ['6,7', 'Animada para organizar a semana', '5', '18:25'],
    ['2', '', '1', '21:05'],
    ['0,5', '', '2', '16:10'],
    ['4,8', '', '3', '19:40'],
    ['6', 'Mais tranquila depois do passeio', '5', '17:15'],
    ['3,9', '', '1', '20:15'],
    ['1,2', '', '2', '16:45'],
    ['0,6', '', '5', '19:20'],
  ]
  await tx.journal.createMany({
    data: emotions.map(([f0, f1, f2, f3], i) => ({
      userId,
      kind: 'phaseLog',
      position: feelingStart + i + 1,
      date: date(-1 - i * 2),
      payload: { key: `e${date(-1 - i * 2).getTime()}:${day(-1 - i * 2)}`, value: { f0, f1, f2, f3 } },
    })),
  })
  const examStart =
    (
      await tx.result.aggregate({
        where: { userId },
        _max: { position: true },
      })
    )._max.position ?? -1
  const exams = [
    ['Hemoglobina', '13,2', 'g/dL', -3],
    ['Glicemia em jejum', '93', 'mg/dL', -3],
    ['Colesterol HDL', '52', 'mg/dL', -3],
    ['Colesterol LDL', '105', 'mg/dL', -3],
    ['Triglicerídeos', '111', 'mg/dL', -3],
    ['Ferritina', '43', 'ng/mL', -11],
    ['Hemoglobina', '12,8', 'g/dL', -39],
    ['Glicemia em jejum', '90', 'mg/dL', -39],
    ['Ferritina', '40', 'ng/mL', -76],
  ]
  await tx.result.createMany({
    data: exams.map(([name, value, unit, offset], i) => ({
      userId,
      position: examStart + i + 1,
      name,
      value,
      unit,
      date: date(offset),
      ref: '',
      origin: 'manual',
    })),
  })

  const { devicePanel } = await tx.user.findUniqueOrThrow({
    where: { id: userId },
    select: { devicePanel: true },
  })
  const panel = devicePanel ?? { devices: [], order: panelDefault, keys: [] }
  const extraDevices = [
    ['oxygen', 'Oxímetro de demonstração', ['oxygen']],
    ['thermometer', 'Termômetro de demonstração', ['temperature']],
    ['ring', 'Anel de demonstração', ['rest', 'energy']],
  ].map(([kind, name, metrics]) => ({
    id: randomUUID(),
    kind,
    name,
    metrics,
    method: 'Manual',
    maker: '',
    model: '',
    note: 'Aparelho simulado',
    favorite: false,
    archived: false,
    created: day(-19),
  }))
  const devices = [
    ...panel.devices.map((d) =>
      d.kind === 'watch' && d.name === 'Relógio fictício'
        ? { ...d, metrics: [...new Set([...d.metrics, 'steps', 'distance'])] }
        : d,
    ),
    ...extraDevices,
  ]
  await tx.user.update({
    where: { id: userId },
    data: {
      devicePanel: { ...panel, devices },
      deviceRevision: { increment: 1 },
      revision: { increment: 1 },
    },
  })
  const deviceFor = (kind, indicator) =>
    devices.find((d) => d.kind === kind && !d.archived && d.metrics.includes(indicator))?.id
  const steps = [8120, 7350, 9490, 8830, 6920, 10640, 8840, 7330, 9410, 8410, 6640, 8370, 9030, 7520]
  const readings = []
  const record = (indicator, unit, value, kind, offset, hour = '08:25', detail = {}) => {
    const device = deviceFor(kind, indicator)
    readings.push({
      indicator,
      unit,
      value: String(value),
      ...(device && { device }),
      measured: day(offset) + 'T' + hour + ':00-03:00',
      origin: 'Manual',
      source: 'Demonstração fictícia',
      ...detail,
    })
  }
  for (const [i, value] of steps.entries()) {
    record('steps', 'passos', value, 'watch', -1 - i, '20:40')
    record('distance', 'km', ((value * 0.7) / 1000).toFixed(2), 'watch', -1 - i, '20:40')
  }
  for (const [i, sleep] of [7.5, 6.75, 7, 8, 7.75, 6.5, 7.25].entries()) {
    const offset = -1 - i
    record('sleep', 'h', sleep, 'watch', offset)
    record('energy', '%', [80, 67, 74, 85, 77, 59, 70][i], 'ring', offset, '19:30')
    record('rest', 'bpm', 62 + (i % 4), 'ring', offset)
    record('oxygen', '%', [98, 97, 99, 98, 98, 97, 98][i], 'oxygen', offset)
    record('pressure', 'mmHg', [118, 116, 121, 117, 119, 115, 120][i], 'pressure', offset, '08:20', {
      second: String([76, 74, 78, 75, 77, 73, 76][i]),
    })
    record('glucose', 'mg/dL', [94, 91, 96, 92, 95, 90, 93][i], 'meter', offset, '07:30', {
      context: 'Jejum',
    })
    record('weight', 'kg', [64.2, 64.1, 64.3, 64.4, 64.3, 64.6, 64.5][i], 'scale', offset)
  }
  for (const [i, heart] of [69, 71, 77, 75, 72, 70].entries())
    record('heart', 'bpm', heart, 'watch', -1, '08:' + (10 + i * 5))
  record('temperature', '°C', '36,5', 'thermometer', -2)
  record('temperature', '°C', '36,6', 'thermometer', -6)

  await storeReadings(tx, userId, readings)

  const link = await tx.support.findUnique({
    where: { ownerId_partnerId: { ownerId: userId, partnerId: partner.id } },
  })
  if (link && available(link)) {
    const plan = { description: '', category: 'Organização', priority: 'Normal' }
    const send = async (author, body) => {
      const x = sendInput.parse({ id: randomUUID(), links: [link.id], minutes: null, body })
      if (!allowed(x.body, link.scopes)) return
      return publish(tx, author, x)
    }
    await send(userId, {
      kind: 'check',
      mood: ['Tranquila'],
      needs: ['Companhia'],
      feeling: '',
      want: 'Conversar antes do retorno',
    })
    await send(userId, {
      ...plan,
      kind: 'request',
      date: day(3),
      time: '18:00',
      title: 'Revisar as perguntas para a UBS',
      description: 'Podemos organizar as perguntas em uma lista curta?',
    })
    const task = await send(userId, {
      ...plan,
      kind: 'task',
      date: day(2),
      title: 'Separar os documentos',
      description: 'Organizar a pasta para o retorno.',
    })
    if (task) {
      const { version } = await tx.networkDelivery.findUniqueOrThrow({
        where: { itemId_linkId: { itemId: task.id, linkId: link.id } },
        select: { version: true },
      })
      await respond(
        tx,
        partner.id,
        replyInput.parse({
          op: 'answer',
          id: task.id,
          link: link.id,
          version,
          state: 'accepted',
          message: 'Vou separar a pasta.',
        }),
      )
    }
    await send(userId, {
      ...plan,
      kind: 'appointment',
      category: 'Organização',
      date: day(5),
      time: '17:00',
      title: 'Conferir o trajeto até a UBS',
    })
    await send(partner.id, {
      kind: 'moment',
      title: 'Um lembrete do Matheus',
      category: 'Abra antes de uma consulta',
      description: 'Já organizei a rota e podemos conferir os horários juntos.',
      envelope: 2,
      opens: new Date().toISOString(),
    })
  }
  await tx.access.create({ data: { userId, action: marker } })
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
