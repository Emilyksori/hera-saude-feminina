import { it, expect } from 'vitest'
import { validity, education, scenarioReading, type Reading } from '../src/training.js'
import { allowed, metric } from '../src/network-policy.js'
import { bodyInput, sendInput } from '../src/network-contract.js'
const time = Date.now()
const base: Reading = {
  id: 'test',
  type: 'glucose',
  value: 48,
  measured: new Date(time).toISOString(),
  received: new Date(time).toISOString(),
  connected: true,
  source: 'simulation',
  unit: 'mg/dL',
  simulated: true,
}
it.each([
  [53, 'level2'],
  [54, 'level1'],
  [69, 'level1'],
  [70, 'noLowFlag'],
] as const)('CT-ALERT limite educativo %i', (value, v) => expect(education({ ...base, value })).toBe(v))
it('CT-ALERT gravidade pelo cenário e não pelo número', () => {
  expect(education({ ...base, value: 108 }, true)).toBe('severe')
  expect(education(base)).not.toBe('severe')
})
it.each(['manual', 'device', 'ocr', 'exam'] as const)('CT-ALERT exclui %s', (source) => {
  const r = { ...base, source, simulated: false }
  expect(education(r, true)).toBe('excluded')
  if (['ocr', 'exam'].includes(source)) expect(validity(r)).toBe('historical')
})
it.each([
  [{ value: NaN }, 'invalid'],
  [{ value: -1 }, 'invalid'],
  [{ unit: '' }, 'invalid'],
  [{ unit: 'mmol/L' }, 'incompatible'],
  [{ measured: '2020-01-01T00:00:00Z' }, 'stale'],
  [{ received: '2098-01-01T00:00:00Z' }, 'future'],
  [{ connected: false }, 'disconnected'],
  [{ simulated: false }, 'invalid'],
  [{ measured: 'ontem' }, 'invalid'],
] as const)('CT-ALERT rejeita %j', (patch, v) => {
  const r = { ...base, ...patch }
  expect(validity(r)).toBe(v)
  expect(['unknown', 'excluded']).toContain(education(r))
})
it('CT-ALERT reenvio e ordem', () => {
  expect(validity(base, base)).toBe('duplicate')
  expect(validity({ ...base, id: 'other' }, base)).toBe('out-of-order')
})
it('CT-ALERT sensor sem sinal não fornece valor', () =>
  expect(scenarioReading('a', 'offline', new Date()).value).toBeNull())
it('CT-PRIV nenhum indicador recebe acesso genérico', () => {
  for (const [name, key] of Object.entries({
    Batimentos: 'heart',
    'Pressão sistólica': 'pressure',
    Glicose: 'glucose',
    Sono: 'sleep',
    Energia: 'energy',
    Peso: 'other',
  }))
    expect(metric(name)).toBe(key)
  expect(allowed({ kind: 'help', title: 'Preciso conversar' }, ['alerts'])).toBe(false)
})
it.each([
  'javascript:alert(1)',
  'http://example.invalid',
  'https://user:pass@example.invalid',
  'file:///tmp/test',
])('CT-SUP rejeita link %s', (url) => {
  expect(
    bodyInput.safeParse({
      kind: 'wish',
      title: 'a',
      description: '',
      priority: 'Normal',
      category: 'Livros',
      observation: '',
      url,
    }).success,
  ).toBe(false)
})
it('CT-PRIV bloqueia injeção de notas privadas', () => {
  expect(bodyInput.safeParse({ kind: 'help', title: 'Preciso conversar', note: 'privado' }).success).toBe(
    false,
  )
  expect(
    sendInput.safeParse({
      body: { kind: 'period', description: 'x' },
      links: [],
      id: crypto.randomUUID(),
      minutes: 0,
    }).success,
  ).toBe(false)
})
