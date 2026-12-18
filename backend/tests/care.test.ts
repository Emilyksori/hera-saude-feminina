import { expect, it, vi, afterEach } from 'vitest'
import {
  cycles,
  metrics,
  symptoms,
  trends,
  windows,
  examSeries,
  type Episode,
  type Reading,
} from '../src/care-engine.js'
import { sectionOrder, organize, careSections } from '../src/ai.js'
afterEach(() => vi.unstubAllEnvs())
const e: Episode = {
  id: 1,
  date: '2024-02-29',
  type: 'Cólica',
  phase: null,
  pain: null,
  duration: '',
  impact: '',
}
const a = {
  ...e,
  id: 2,
  type: 'Cansaço',
  phase: 1,
  pain: 0,
  duration: '2.5',
  impact: 'Trabalho interrompido',
}
const b = { ...a, id: 3, date: '2024-03-01', pain: 10, duration: '0', impact: 'Faltei à aula' }
it('Care distingue conta vazia, episódio único e campos ausentes', () => {
  expect(metrics([])).toMatchObject({
    episodes: 0,
    days: 0,
    pain: { mean: null, max: null },
    duration: { mean: null, total: null },
  })
  expect(metrics([e])).toMatchObject({ episodes: 1, days: 1, pain: { n: 0 }, impact: { n: 0 } })
  expect(symptoms([e]).phases[0].phase).toBe('unknown')
})
it('Care preserva extremos 0 e 10, horas, trabalho e escola', () => {
  expect(metrics([e, a, b])).toMatchObject({
    days: 2,
    episodes: 3,
    pain: { mean: 5, n: 2, max: 10 },
    duration: { mean: 1.25, n: 2, total: 2.5 },
    impact: { days: 2, work: { days: 1 }, school: { days: 1 } },
  })
})
it('Care conta pares por dia, recorrência mensal e fase por evento', () => {
  const r = symptoms([a, b, e, { ...e, id: 4 }])
  expect(r.together).toMatchObject([{ days: 1, episodes: 3 }])
  expect(r.frequency.find((x) => x.name === a.type)).toMatchObject({
    days: 2,
    months: [{ label: '2024-02' }, { label: '2024-03' }],
  })
  expect(r.phases.map((x) => x.episodes)).toEqual([2, 2])
})
it('Care não imputa período vazio nem média ausente', () => {
  expect(trends([a], [])).toMatchObject({ available: false, pain: null, episodes: null, days: null })
  expect(trends([a], [e]).changes[0].change).toBeNull()
  expect(trends([b, e], [a])).toMatchObject({ pain: 10, episodes: 1, days: 1 })
})
it('Care atravessa mês, ano e fevereiro bissexto com janelas equivalentes', () => {
  expect(windows('2025-01-02', { range: '7d' })).toMatchObject({
    current: { start: '2024-12-27' },
    previous: { start: '2024-12-20', end: '2024-12-26' },
  })
  expect(windows('2024-08-31', { range: '6m' }).current.start).toBe('2024-03-01')
  expect(windows('2024-02-29', { range: '12m' }).length).toBe(366)
  expect(windows('2024-03-01', { range: '90d' }).length).toBe(90)
  expect(windows('2024-03-01', {}).length).toBe(30)
})
it('Care exclui ciclo incompleto e calcula proximidade, dispersão e médias', () => {
  const result = cycles(
    0,
    ['2024-02-01', e.date, '2024-03-30'],
    [a, b, { ...b, id: 4, date: '2024-02-27' }],
    'DIU',
    '',
  )
  expect(result).toMatchObject({
    method: 'DIU',
    completed: 2,
    mean: 29,
    median: 29,
    variation: 2,
    near: { episodes: 3 },
    history: [{ length: 28 }, { length: 30, change: -5 }, { length: null }],
  })
  expect(cycles(0, [e.date], [a], '', '')?.mean).toBeNull()
})
it.each([1, 2, 3, 4])('Care oculta calendário fora da fase Ciclo, modo %i', (mode) => {
  expect(cycles(mode, [e.date], [a], '', '')).toBeNull()
})
const r: Reading = {
  date: e.date,
  position: 0,
  unit: 'mg/dL',
  value: '0',
  name: 'Glicose',
  origin: 'OCR',
  readValue: '1',
  readUnit: 'mg/dL',
  ref: 'livre',
}
it('Care compara decimais sem misturar unidades, datas empatadas ou dividir por zero', () => {
  const x = { ...r, date: '2024-03-01', position: 1, value: '2,5' }
  const y = { ...r, date: '2024-03-02', position: 2, value: '2.1' }
  const series = examSeries([r, x, y, { ...x, unit: 'mmol/L', position: 3 }])
  expect(series).toHaveLength(2)
  expect(series[0].history).toMatchObject([
    { delta: -0.4, absolute: 0.4, percent: -16 },
    { percent: null, delta: 2.5 },
    { readValue: '1', ref: 'livre' },
  ])
  expect(series[1].history[0].delta).toBeNull()
  expect(examSeries([x, y, { ...x, position: 4 }])[0].history.every((p) => p.delta === null)).toBe(true)
})
it('Care funciona sem provedor e rejeita saída não estruturada ou inventada', async () => {
  expect(await sectionOrder()).toEqual(careSections)
  vi.stubEnv('CARE_LOCAL_AI', 'true')
  const local = { local: true, organize: async () => ({ order: careSections, value: 42 }) }
  expect(await sectionOrder({ local })).toEqual(careSections)
  await expect(organize(careSections, local)).rejects.toThrow()
})
it('Care exige consentimento e interrompe provedor externo após revogação', async () => {
  vi.stubEnv('ALLOW_REMOTE_AI', 'true')
  const controller = new AbortController()
  const external = { local: false, organize: vi.fn(async () => new Promise(() => {})) }
  await expect(organize(careSections, external)).rejects.toThrow()
  expect(external.organize).not.toHaveBeenCalled()
  const consent = { granted: true, signal: controller.signal }
  const pending = sectionOrder({ external }, consent)
  controller.abort()
  expect(await pending).toEqual(careSections)
  await expect(organize(careSections, external, consent)).rejects.toThrow()
  expect(external.organize).toHaveBeenCalledTimes(1)
  expect(external.organize.mock.calls[0][0]).toEqual(careSections)
})
it('Care limita chamadas e aplica timeout com retorno determinístico', async () => {
  vi.stubEnv('CARE_LOCAL_AI', 'true')
  vi.stubEnv('CARE_AI_TIMEOUT_MS', '5')
  const local = { local: true, organize: async () => ({ order: [...careSections].reverse() }) }
  for (let i = 0; i < 10; i++) expect(await sectionOrder({ local })).toEqual([...careSections].reverse())
  await expect(organize(careSections, local)).rejects.toThrow('Limite')
  expect(await sectionOrder({ local: { local: true, organize: async () => new Promise(() => {}) } })).toEqual(
    careSections,
  )
})
it('Care separa registros sem sintoma nomeado e situa o início do método', () => {
  const other = ['Sem dor', 'Menstruação', 'Relato livre'].map((type, i) => ({ ...e, id: i + 5, type }))
  expect(symptoms([a, ...other])).toMatchObject({ days: 1, episodes: 1, together: [] })
  expect(trends([a], [e]).changes.find((v) => v.name === e.type)?.change).toBeNull()
  expect(
    cycles(0, ['2024-01-01', '2024-02-01', '2024-03-01'], [a], 'DIU', e.date)?.history.map(
      (v) => v.methodTiming,
    ),
  ).toEqual(['before', 'during', 'after'])
})
