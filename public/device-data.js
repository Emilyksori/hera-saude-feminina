export const units = {
  heart: ['bpm', 'count/min'],
  rest: ['bpm', 'count/min'],
  glucose: ['mg/dL', 'mmol/L'],
  pressure: ['mmHg'],
  sys: ['mmHg'],
  dia: ['mmHg'],
  weight: ['kg', 'lb'],
  temperature: ['°C', '°F', 'degC', 'degF'],
  oxygen: ['%', 'fraction'],
  steps: ['passos', 'count'],
  distance: ['m', 'km'],
  sleep: ['min', 'h'],
  activity: ['min', 'h'],
  energy: ['%'],
  fat: ['%'],
}

export const catalog = {
  watch: ['Smartwatch', 'heart steps sleep distance activity rest', 'd0'],
  ring: ['Anel inteligente', 'sleep temperature heart rest', 'd1'],
  meter: ['Glicosímetro', 'glucose', 'meter'],
  sensor: ['Sensor contínuo', 'glucose', 'd2'],
  pressure: ['Medidor de pressão', 'pressure heart sys dia', 'd3'],
  scale: ['Balança', 'weight fat', 'd4'],
  oxygen: ['Oxímetro', 'oxygen heart', 'oxygen'],
  thermometer: ['Termômetro', 'temperature', 'thermometer'],
  other: ['Outro aparelho', Object.keys(units).join(' '), 'other'],
}
export const defaults =
  'heart glucose pressure sleep steps oxygen temperature weight energy rest activity distance fat sys dia cholesterol'.split(
    ' ',
  )
const dateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })
const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})
export const spDay = (t) => dateFormatter.format(new Date(t))
export const spTime = (t) => timeFormatter.format(new Date(t))
export function stamp(date, time, offset = '-03:00') {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time) ||
    !/^([+-](?:[01]\d|2[0-3]):[0-5]\d|Z)$/.test(offset)
  )
    return ''
  const t = date + 'T' + time + (time.length === 5 ? ':00' : '') + offset
  if (!Number.isFinite(Date.parse(t)) || new Date(date).toISOString().slice(0, 10) !== date) return ''
  return t
}
export function invalid(r) {
  if (!Object.hasOwn(units, r.indicator)) return 'Indicador desconhecido'
  if (!units[r.indicator].includes(r.unit)) return 'Unidade desconhecida'
  for (const t of [r.measured, ...(r.ended ? [r.ended] : [])])
    if (
      !t ||
      !Number.isFinite(Date.parse(t)) ||
      Date.parse(t) > Date.now() ||
      Date.parse(t) < Date.UTC(1900, 0, 1)
    )
      return 'Data ou hora inválida'
  if (r.ended && Date.parse(r.ended) < Date.parse(r.measured)) return 'Confira o intervalo'
  if (r.indicator !== 'pressure' && (r.second || r.pulse)) return 'Confira os campos de pressão'
  const value = Number(r.value.replace(',', '.'))
  for (const n of [r.value, ...(r.indicator === 'pressure' ? [r.second, ...(r.pulse ? [r.pulse] : [])] : [])])
    if (!/^-?\d{1,10}([.,]\d{1,8})?$/.test(n) || (r.indicator !== 'temperature' && n.startsWith('-')))
      return 'Confira os valores'
  if (
    (r.indicator === 'steps' && !Number.isInteger(value)) ||
    (r.unit === '%' && value > 100) ||
    (r.unit === 'fraction' && value > 1)
  )
    return 'Confira o valor e a unidade'
  if (
    r.indicator === 'sleep' &&
    r.ended &&
    Math.abs((Date.parse(r.ended) - Date.parse(r.measured)) / 60000 - value * (r.unit === 'h' ? 60 : 1)) >
      0.01
  )
    return 'Confira a duração'
  if (Object.entries(r).some(([k, v]) => typeof v === 'string' && v.length > (k === 'note' ? 450 : 100)))
    return 'Campo muito longo'
  return ''
}
export function signature(r) {
  return JSON.stringify([
    r.origin,
    r.indicator,
    r.source || '',
    r.device || '',
    ...(r.external
      ? [r.external]
      : [
          Date.parse(r.measured),
          r.ended ? Date.parse(r.ended) : null,
          Number(r.value.replace(',', '.')),
          r.unit,
          r.second?.replace(',', '.'),
          r.pulse,
          r.stage,
        ]),
  ])
}
