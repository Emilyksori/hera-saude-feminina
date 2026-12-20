// Sem dependências do diário ou de provedores. O simulador aceita somente cenários fechados.
export const scenarios = ['target', 'low', 'veryLow', 'high', 'falling', 'offline', 'old', 'severe'] as const
export const indicators = [
  'glucose',
  'heart',
  'pressure',
  'oxygen',
  'temperature',
  'fall',
  'pregnancy',
  'sleep',
  'energy',
  'other',
] as const
export type Reading = {
  id: string
  type: (typeof indicators)[number]
  value: number | null
  unit: string
  source: 'manual' | 'exam' | 'ocr' | 'device' | 'simulation'
  measured: string
  received: string
  device?: string
  simulated: boolean
  connected: boolean
}
export interface DeviceAdapter {
  read(signal: AbortSignal): AsyncIterable<Reading>
}
// Política de atualidade técnica do cenário, não uma janela clínica.
export function validity(r: Reading, previous?: Reading, now = Date.now()) {
  if (!r.id || !indicators.includes(r.type) || r.simulated !== (r.source === 'simulation')) return 'invalid'
  if (r.source === 'ocr' || r.source === 'exam') return 'historical'
  if (!r.connected) return 'disconnected'
  if (r.id === previous?.id) return 'duplicate'
  const measured = Date.parse(r.measured),
    received = Date.parse(r.received)
  if (
    ![measured, received].every(Number.isFinite) ||
    !r.unit?.trim() ||
    r.value == null ||
    !Number.isFinite(r.value) ||
    r.value < 0
  )
    return 'invalid'
  if (measured > received || received > now) return 'future'
  if (
    previous &&
    r.type === previous.type &&
    r.device === previous.device &&
    measured <= Date.parse(previous.measured)
  )
    return 'out-of-order'
  if (r.type === 'glucose' && r.unit !== 'mg/dL') return 'incompatible'
  if (now - measured > 5 * 60000) return 'stale'
  return 'valid'
}
export function education(r: Reading, severe = false, now = Date.now()) {
  if (!r.simulated || r.source !== 'simulation' || r.type !== 'glucose') return 'excluded'
  if (severe) return 'severe'
  if (validity(r, undefined, now) !== 'valid') return 'unknown'
  return r.value! < 54 ? 'level2' : r.value! < 70 ? 'level1' : 'noLowFlag'
}
export function scenarioReading(id: string, scenario: (typeof scenarios)[number], created: Date) {
  const value = {
    target: 108,
    low: 65,
    veryLow: 48,
    high: 230,
    falling: 91,
    offline: null,
    old: 98,
    severe: 108,
  }[scenario]
  const r: Reading = {
    id,
    type: 'glucose',
    value,
    unit: 'mg/dL',
    source: 'simulation',
    measured: new Date(+created - (scenario === 'old' ? 3600000 : 0)).toISOString(),
    received: created.toISOString(),
    device: 'Sensor simulado',
    simulated: true,
    connected: scenario !== 'offline',
  }
  return {
    ...r,
    validity: validity(r),
    education: education(r, scenario === 'severe'),
    trend: ['veryLow', 'falling'].includes(scenario) ? 'Em queda' : 'Não informada',
  }
}
