import { z } from 'zod'
const input = (max = 100) => z.string().trim().max(max).default('')
const uuid = z.uuid()
const name = z.string().trim().min(1).max(100)
const unique = <T extends z.ZodType>(schema: T) =>
  z
    .array(schema)
    .max(100)
    .refine((v) => new Set(v).size === v.length)
    .default([])
export const states = ['Ativa', 'Finalizada', 'Arquivada'] as const
const date = z.iso.date().refine((v) => v >= '1900-01-01' && v <= '2200-12-31')
const version = { id: uuid, version: z.int().positive() }
const links = {
  specialty: input(),
  unit: input(160),
  note: input(1200),
  next: input(240),
  eventIds: unique(z.int().positive()),
  examKeys: unique(uuid),
  checklist: z
    .array(z.strictObject({ text: z.string().trim().min(1).max(160), done: z.boolean() }))
    .max(40)
    .default([]),
}
export const journeyInput = z
  .strictObject({
    ...z.object(version).partial().shape,
    title: name,
    revision: z.int().nonnegative(),
    ...links,
  })
  .refine((v) => Boolean(v.id) === Boolean(v.version))
export const statusInput = z.strictObject({ ...version, status: z.enum(states) })
const after = z.strictObject({
  guidance: input(1200),
  exams: input(600),
  referral: input(600),
  prescribed: input(600),
  returnDate: date.nullable().default(null),
  pending: input(600),
})
export const stepInput = z.strictObject({
  ...version,
  stepId: uuid.optional(),
  from: uuid.optional(),
  kind: z.enum(['Necessidade', 'Consulta', 'Exame', 'Encaminhamento', 'Retorno']),
  name,
  specialty: input(),
  unit: input(160),
  requested: date,
  scheduled: date.nullable().default(null),
  attended: date.nullable().default(null),
  closed: date.nullable().default(null),
  outcome: z.enum(['Cancelada', 'Interrompida']).nullable().default(null),
  reminder: date.nullable().default(null),
  note: input(1200),
  after: after.optional(),
})
export type StepInput = z.infer<typeof stepInput>
export function validDates(x: StepInput, today: string) {
  return (
    x.requested <= today &&
    Boolean(x.closed) === Boolean(x.outcome) &&
    (!x.closed ||
      (x.closed >= x.requested &&
        x.closed <= today &&
        !x.attended &&
        !x.reminder &&
        x.kind !== 'Necessidade')) &&
    (!x.attended || (x.attended >= x.requested && x.attended <= today)) &&
    (!x.scheduled || x.scheduled >= x.requested) &&
    (!x.reminder || (x.reminder >= x.requested && !x.attended)) &&
    (!x.after ||
      (!!x.attended &&
        ['Consulta', 'Retorno'].includes(x.kind) &&
        (!x.after.returnDate || x.after.returnDate >= x.attended))) &&
    (x.kind !== 'Necessidade' || !x.scheduled)
  )
}
export const waitDays = (since: string, until: string) =>
  Math.floor((Date.parse(until) - Date.parse(since)) / 86400000)
export function stepState(x: {
  attended: Date | null
  scheduled: Date | null
  kind: string
  outcome?: string | null
}) {
  if (x.outcome) return x.outcome
  return x.attended
    ? 'Realizado'
    : x.scheduled
      ? 'Agendado'
      : x.kind === 'Necessidade'
        ? 'Registrada'
        : 'Aguardando'
}
