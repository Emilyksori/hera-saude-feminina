import { it, expect } from 'vitest'
import {
  bucket,
  calculate,
  classify,
  percentile,
  monthsBefore,
  type Participant,
} from '../src/indicator-engine.js'
import { filters } from '../src/observatory.js'
import { barrierInput, consentInput } from '../src/contributions.js'
import { stepInput, validDates } from '../src/sus-engine.js'
const date = '2026-01-01',
  month = '2026-01',
  end = '2026-03-12'
const step = { kind: 'Consulta', day: date, specialty: 0, attended: null, closed: null, outcome: null }
const event = { day: date, type: 1, phase: null, impact: 1, n: 1 }
const population = (n: number): Participant[] =>
  Array.from({ length: n }, () => ({
    since: date,
    scopes: ['waits', 'symptoms', 'barriers', 'dignity', 'place'],
    city: null,
    events: [],
    requests: [],
    surveys: [],
    reports: [],
  }))
const calculateFor = (p: Participant[], uf?: string, city?: string) =>
  calculate(
    p,
    month,
    end,
    new Map([
      ['350001', 'SP'],
      ['350002', 'SP'],
      ['330001', 'RJ'],
    ]),
    uf,
    city,
  )
it.each([9, 10, 11])('INS · mínimo de titulares (%i)', (n) => {
  const p = population(n)
  p[0].requests = Array(30).fill(step)
  expect(calculateFor(p).stats.authorized).toBe(n < 10 ? null : 10)
  expect(calculateFor(p).stats.requests).toBeNull()
})
it('INS · arredondamento e virada anual', () => {
  expect(bucket(19)).toBe(15)
  expect(monthsBefore(month, 1)).toBe('2025-12')
})
it('INS · consentimento antigo ou só território não contribuem', () => {
  const p = population(20)
  for (const r of p) r.scopes = ['place']
  expect(calculateFor(p).stats.authorized).toBeNull()
})
it('INS · datas inválidas e filtros arbitrários', () => {
  for (const q of [
    { month: '2026-13' },
    { month, city: '350001' },
    { month, age: 2 },
    { month, uf: 'Brasil' },
  ])
    expect(filters.safeParse(q).success).toBe(false)
})
it('INS · mesmo sintoma em dias distintos, sem imputação de fase', () => {
  const p = population(40)
  p.slice(0, 30).forEach((r, i) => {
    r.events = [event, { ...event, day: i < 20 ? '2026-01-02' : date, type: i < 10 ? 1 : 0 }]
  })
  const result = calculateFor(p)
  expect(result.stats.recurring).toBe(10)
  expect(result.groups.phases.every((e) => e.people === null)).toBe(true)
})
it('INS · suprime também as demais situações se um grupo é pequeno', () => {
  const p = population(50)
  p.slice(0, 40).forEach((r, i) => (r.requests = [{ ...step, attended: i < 39 ? end : null }]))
  expect(calculateFor(p).stats).toMatchObject({ requests: 40, done: null, pending: null, median: null })
})
it('INS · oculta residual territorial e seus municípios', () => {
  const p = population(69)
  p.forEach((r, i) => (r.city = i < 30 ? '350001' : i < 60 ? '330001' : null))
  expect(calculateFor(p, 'SP').stats.authorized).toBeNull()
  expect(calculateFor(p, 'SP', '350001').stats.authorized).toBeNull()
})
it('INS · município exige autorização de território', () => {
  const p = population(90)
  p.forEach((r, i) => (r.city = i < 30 ? '350001' : i < 60 ? '350002' : '330001'))
  expect(calculateFor(p, 'SP', '350001').stats.authorized).toBe(30)
  for (const r of p) r.scopes = ['waits']
  expect(calculateFor(p, 'SP').stats.authorized).toBeNull()
})
it('INS · mediana, interpolação e caudas limitadas pela amostra', () => {
  expect(percentile([], 0.5)).toBeNull()
  expect(percentile([1, 4, 6, 8], 0.5)).toBe(5)
  expect(percentile([1, 4, 6, 8], 0.75)).toBe(6.5)
  const p = population(145)
  p.slice(0, 120).forEach((r) => (r.requests = [{ ...step, attended: end }]))
  expect(calculateFor(p).stats).toMatchObject({ median: 70, p75: 70, p90: 70 })
  expect(calculateFor(p.slice(60)).stats.p90).toBeNull()
})
it('INS · esperas, cancelamento e interrupção separados', () => {
  expect(classify(step, end)).toEqual({ status: 'pending', days: 70 })
  expect(classify({ ...step, attended: date }, end)).toEqual({ status: 'done', days: 0 })
  expect(classify({ ...step, closed: end, outcome: 'Cancelada' }, end).status).toBe('cancel')
  expect(classify({ ...step, closed: end, outcome: 'Interrompida' }, end).status).toBe('stop')
})
it('BAR · exclusividade, múltipla escolha e remoção', () => {
  const row = {
    stepId: crypto.randomUUID(),
    choices: [1, 2],
    version: 0,
    removed: false,
    answers: Array(5).fill(''),
  }
  expect(barrierInput.safeParse(row).success).toBe(true)
  for (const choices of [[1, 1], [1, 12], [13, 2], [], [14]])
    expect(barrierInput.safeParse({ ...row, choices }).success).toBe(false)
  expect(barrierInput.safeParse({ ...row, removed: true }).success).toBe(false)
})
it('BAR · proíbe encerramento com atendimento ou data anterior', () => {
  const row = {
    id: crypto.randomUUID(),
    version: 1,
    name: 'Teste',
    kind: 'Exame',
    requested: date,
    outcome: 'Cancelada',
  }
  for (const change of [{ closed: '2025-12-31' }, { closed: end, attended: end }, { closed: null }])
    expect(validDates(stepInput.parse({ ...row, ...change }), end)).toBe(false)
})
it('BAR · decisões estritas e município opcional', () => {
  const x = { purposes: [], version: 0, municipality: null }
  expect(consentInput.safeParse(x).success).toBe(true)
  for (const purposes of [['place'], ['age', 'age'], ['notes']])
    expect(consentInput.safeParse({ ...x, purposes }).success).toBe(false)
})

it('INS · bloqueia a dominância de uma titular em pedidos e quantis', () => {
  const p = population(50)
  p.slice(0, 35).forEach((r) => (r.requests = [{ ...step, attended: end }]))
  p[0].requests = Array(500).fill({ ...step, attended: date })
  expect(calculateFor(p).stats).toMatchObject({ done: null, median: null, requests: null })
})
it('INS · protege o complemento da categoria ausente', () => {
  const p = population(70)
  for (const [i, r] of p.slice(0, 55).entries()) {
    r.age = i < 25 ? 1 : i < 50 ? 2 : null
    r.scopes.push('age')
    r.events = [event]
  }
  expect(calculateFor(p).groups.ages.every((row) => row.people == null)).toBe(true)
})
it('BAR · percentuais de respostas múltiplas contam pessoas uma vez e ignoram recusa', () => {
  const p = population(80)
  p.slice(0, 60).forEach((r, i) => {
    r.reports = Array(2).fill({ day: date, choices: i < 35 ? [1, 2] : i < 50 ? [12] : [13], answers: [] })
  })
  const result = calculateFor(p)
  expect(result.stats).toMatchObject({ responded: 50, barriers: 35 })
  for (const row of result.groups.obstacles.slice(1, 3))
    expect(row).toMatchObject({ people: 35, base: 50, percent: 70 })
})
it('INS · fase não liberada permanece oculta', () => {
  const p = population(60)
  p.slice(0, 40).forEach((r, i) => (r.events = [{ ...event, phase: i % 2 }]))
  expect(calculateFor(p).groups.phases.every((row) => row.people == null)).toBe(true)
  for (const r of p) r.scopes.push('phase')
  expect(calculateFor(p).groups.phases[0].people).toEqual(20)
})
