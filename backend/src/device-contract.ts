import { z } from 'zod'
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
} as const
export type Indicator = keyof typeof units
export const codes = Object.keys(units) as [Indicator, ...Indicator[]]
export const deviceScopes = codes.flatMap((k) => ['last_' + k, 'past_' + k])
const metric = z.enum(codes)
const str = z.string().trim().max(100)
const decimal = z.string().regex(/^-?\d{1,10}([.,]\d{1,8})?$/)
const instant = z.iso
  .datetime({ offset: true })
  .refine(
    (t) =>
      Number.isFinite(Date.parse(t)) && Date.parse(t) <= Date.now() && Date.parse(t) >= Date.UTC(1900, 0, 1),
  )
const row = z
  .strictObject({
    indicator: metric,
    value: decimal,
    unit: str.min(1),
    second: decimal.optional(),
    pulse: decimal.optional(),
    device: z.uuid().optional(),
    measured: instant,
    ended: instant.optional(),
    origin: z.enum(['Manual', 'OCR', 'CSV', 'Apple Health']),
    source: str.optional(),
    external: str.optional(),
    context: str.optional(),
    note: z.string().trim().max(450).optional(),
    originalType: str.optional(),
    stage: str.optional(),
    trend: str.optional(),
    corrected: z.boolean().optional(),
  })
  .superRefine((d, ctx) => {
    const bad = () =>
      ctx.addIssue({ code: 'custom', message: 'Confira indicador, horário, valor e unidade.' })
    const v = Number(d.value.replace(',', '.'))
    if (!(units[d.indicator] as readonly string[]).includes(d.unit)) bad()
    if (d.indicator !== 'temperature' && v < 0) bad()
    if (d.indicator === 'steps' && !Number.isInteger(v)) bad()
    if ((d.unit === '%' && v > 100) || (d.unit === 'fraction' && v > 1)) bad()
    if (
      d.indicator === 'pressure'
        ? !d.second || d.second.startsWith('-') || d.pulse?.startsWith('-')
        : !!(d.second || d.pulse)
    )
      bad()
    if (d.ended) {
      const ms = Date.parse(d.ended) - Date.parse(d.measured)
      if (ms < 0) bad()
      if (d.indicator === 'sleep' && (ms <= 0 || Math.abs(ms / 60000 - v * (d.unit === 'h' ? 60 : 1)) > 0.01))
        bad()
    }
    if (d.stage && d.indicator !== 'sleep') bad()
  })
export type DeviceValue = z.infer<typeof row>
const device = z.strictObject({
  id: z.uuid(),
  name: str.min(1),
  kind: z.enum(['watch', 'ring', 'meter', 'sensor', 'pressure', 'scale', 'oxygen', 'thermometer', 'other']),
  maker: str,
  model: str,
  method: z.enum(['Manual', 'Fotografia', 'Arquivo', 'Integração futura']),
  note: z.string().trim().max(450),
  metrics: z.array(metric).min(1).max(codes.length),
  archived: z.boolean(),
  favorite: z.boolean(),
})
export type Panel = {
  devices: (z.infer<typeof device> & { created: string })[]
  order: string[]
  keys: string[]
}
export const panelDefault = [
  'pressure',
  'glucose',
  'heart',
  'sleep',
  'steps',
  'oxygen',
  'temperature',
  'weight',
  'energy',
  'rest',
  'activity',
  'distance',
  'fat',
  'sys',
  'dia',
  'cholesterol',
]
export const deviceInput = z.strictObject({
  version: z.int().nonnegative(),
  key: z.uuid(),
  action: z.discriminatedUnion('op', [
    z.strictObject({ op: z.literal('device'), device }),
    z.strictObject({
      op: z.literal('panel'),
      order: z
        .array(z.enum([...codes, 'cholesterol']))
        .max(panelDefault.length)
        .refine((v) => new Set(v).size === v.length),
    }),
    z.strictObject({ op: z.literal('preview'), rows: z.array(row).min(1).max(500) }),
    z.strictObject({
      op: z.literal('record'),
      reviewed: z.literal(true),
      rows: z.array(row).min(1).max(500),
    }),
    z.strictObject({ op: z.literal('edit'), reviewed: z.literal(true), id: z.uuid(), row }),
    z.strictObject({ op: z.literal('remove'), id: z.uuid(), confirmed: z.literal(true) }),
  ]),
})
export const readingQuery = z.strictObject({
  indicator: metric.optional(),
  device: z.uuid().optional(),
  origin: z.enum(['Manual', 'OCR', 'CSV', 'Apple Health']).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  summary: z.literal('1').optional(),
})
export function normalized(d: DeviceValue) {
  const n = Number(d.value.replace(',', '.'))
  switch (d.unit) {
    case 'lb':
      return [n * 0.45359237, 'kg']
    case '°F':
    case 'degF':
      return [((n - 32) * 5) / 9, '°C']
    case 'degC':
      return [n, '°C']
    case 'fraction':
      return [n * 100, '%']
    case 'count/min':
      return [n, 'bpm']
    case 'count':
      return [n, 'passos']
    case 'km':
      return [n * 1000, 'm']
    case 'h':
      return [n * 60, 'min']
    default:
      return [n, d.unit]
  }
}
