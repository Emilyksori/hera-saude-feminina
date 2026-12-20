import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
const port = Number(process.env.HERA_TEST_PORT || 3000)
assert.ok(Number.isInteger(port) && port > 0 && port < 65536)
const origin = 'http://localhost:' + port
const compose = (...args) =>
  execFileSync('docker', ['compose', '-p', 'hera-test', ...args], { stdio: 'inherit' })
if (process.env.HERA_TEST !== '1') throw Error('Use apenas uma instalação local de testes com HERA_TEST=1')
const local = process.argv.includes('--local')
if (!local) compose('ps')
let cookie = ''
async function api(path, payload, method = payload ? 'POST' : 'GET') {
  const r = await fetch(origin + '/api/' + path, {
    method,
    headers: { origin, cookie, 'content-type': 'application/json', 'x-hera': '1' },
    body: JSON.stringify(payload),
  })
  assert.ok(r.ok, path + ' ' + r.status)
  cookie = r.headers.get('set-cookie')?.split(';')[0] ?? cookie
  return r.json()
}
const password = randomUUID(),
  email = randomUUID() + '@example.com'
assert.equal((await api('health/db')).test, true, 'A API local deve estar em modo de teste')
await api('register', {
  email,
  password,
  accepted: true,
  insights: false,
  profile: { name: 'Teste', nick: 'Teste', birth: '', photo: '', city: '' },
  preferences: {
    theme: 1,
    goals: [],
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
})
const { id: invitation } = await api('network/connect', { op: 'create', relation: 'Familiar', scopes: [] })
const { userId, revision, today, preferences } = await api('state')
const { theme, goals, mode, settings } = preferences
const experience = {
  palette: 1,
  appearance: 'dark',
  text: 1,
  touch: true,
  motion: 'off',
  essential: true,
  shortcuts: [2, 4, 0],
  equipment: [],
  interests: [],
  showFeelings: false,
  showHealth: true,
}
const exams = [{ date: today, name: 'Exame de teste', value: '4,2', unit: 'mmol/L', ref: '' }]
const documentId = randomUUID()
const docs = [
  { id: documentId, date: today, name: 'Painel de teste', category: 'Exame', text: '', structured: true },
]
exams.push({
  date: today,
  name: 'Glicose',
  value: '87',
  unit: 'mg/dL',
  ref: '',
  origin: 'OCR',
  documentId,
  readValue: '81',
  readUnit: 'mg/dL',
})
const events = [
  {
    id: 1,
    date: today,
    phase: 2,
    type: 'Cólica',
    pain: '0',
    duration: '',
    impact: 'Não informado',
    flow: '',
    mood: '',
    text: '',
    note: '',
    regions: ['abdomen'],
    frequency: 'Uma vez',
  },
]
const phaseLog = { ['e' + Date.now() + ':' + today]: { f0: '0', f1: '', f2: '', f3: '09:15' } }
await api(
  'state',
  {
    userId,
    revision,
    exams,
    docs,
    events,
    phaseLog,
    visionReviewed: true,
    preferences: { theme, goals, mode, settings: { ...settings, experience } },
  },
  'PATCH',
)
const state = await api('state')
const journey = await api('sus/journeys', {
  title: 'Teste de persistência',
  revision: state.revision,
  eventIds: [1],
  examKeys: [state.examKeys[1]],
  checklist: [{ text: 'Teste', done: true }],
})
const step = await api('sus/steps', { ...journey, kind: 'Exame', name: 'Exame sintético', requested: today })
const answers = ['Sim', '', 'Não', '', '']
await api('sus/barrier', { stepId: step.stepId, version: 0, removed: false, choices: [0, 2], answers })
await api('contribution', { version: 0, purposes: ['barriers'], municipality: null })
await api('dignity', { version: 0, answers })
const bloomEntry = await api('bloom', {
  key: randomUUID(),
  version: 0,
  action: {
    op: 'entry',
    value: {
      category: 'Absorventes',
      date: today,
      city: 'Sorocaba',
      unit: 'Pacotes',
      qty: 2,
      destination: '',
      status: 'Declarada',
    },
  },
})
const planted = await api('bloom', {
  key: randomUUID(),
  version: 1,
  action: { op: 'layout', items: [{ id: bloomEntry.entries[0].id, at: [2, 4], fixed: true, flip: false }] },
})
await api('devices', {
  key: randomUUID(),
  version: 0,
  action: {
    op: 'record',
    reviewed: true,
    rows: [
      {
        indicator: 'pressure',
        value: '118',
        second: '76',
        unit: 'mmHg',
        measured: '2026-11-12T10:00:00-03:00',
        origin: 'Manual',
      },
    ],
  },
})
const readings = (await api('devices')).rows
assert.equal(readings.length, 1)
async function checkJourney() {
  assert.deepEqual((await api('devices')).rows, readings)
  console.log('Devices · medida agrupada e identificador preservados')
  const garden = await api('bloom')
  assert.deepEqual(garden.entries, planted.entries)
  assert.deepEqual(garden.items, planted.items)
  console.log('Bloom · declaração, posição 2×4 e inventário preservados')
  const network = await api('network')
  assert.equal(network.codes[0]?.id, invitation)
  assert.equal(network.codes[0]?.code, undefined)
  console.log('Convite pendente preservado sem reexibir código')
  assert.deepEqual((await api('sus/barrier?stepId=' + step.stepId)).choices, [0, 2])
  assert.deepEqual((await api('contribution')).purposes, ['barriers'])
  assert.deepEqual((await api('dignity')).answers, answers)
  console.log('Barreiras, consentimento e dignidade preservados')
  const j = await api('sus/journeys/' + journey.id)
  assert.equal(j.version, 2)
  assert.equal(j.steps[0].id, step.stepId)
  assert.deepEqual(j.detail.eventIds, [1])
  assert.equal(j.detail.examKeys[0], (await api('state')).examKeys[1])
  assert.equal(j.detail.checklist[0].done, true)
  assert.equal(j.changes.length, 2)
  console.log('Jornada, histórico, etapa, lista e vínculos preservados')
}
if (local) {
  console.log('Aguardando reinício local do PostgreSQL por 15 s')
  await delay(15000)
} else {
  compose('restart', 'postgres', 'backend', 'frontend')
  compose('up', '-d', '--force-recreate', '--wait')
}
for (let n = 0; n < 60; n++) {
  try {
    if ((await api('health/db')).ok) break
  } catch {
    await delay(1000)
  }
}
await checkJourney()
assert.deepEqual((await api('state')).exams, exams)
assert.deepEqual((await api('state')).docs, docs)
assert.deepEqual((await api('state')).events, events)
assert.deepEqual((await api('state')).phaseLog, phaseLog)
assert.deepEqual((await api('state')).preferences.settings.experience, experience)
assert.equal((await api('care/summary')).now.pain.mean, 0)
await api('logout', {})
await api('login', { email, password })
await checkJourney()
assert.deepEqual((await api('state')).exams, exams)
assert.deepEqual((await api('state')).docs, docs)
assert.deepEqual((await api('state')).events, events)
assert.deepEqual((await api('state')).phaseLog, phaseLog)
assert.deepEqual((await api('state')).preferences.settings.experience, experience)
assert.equal((await api('care/summary')).now.pain.mean, 0)
await api('account', { password }, 'DELETE')
console.log('Persistência e sessão confirmadas')
