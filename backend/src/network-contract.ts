import { deviceScopes } from './device-contract.js'
import { z } from 'zod'
import { scenarios } from './training.js'
export const flags = [
  'mood',
  'needs',
  'requests',
  'preferences',
  'wishes',
  'calendar',
  'visits',
  'results',
  'period',
  'phase',
  'pregnancy',
  'sleep',
  'energy',
  'glucose',
  'pressure',
  'heart',
  'other',
  'alerts',
  'help',
  'profile',
  'moments',
  'tasks',
  'preferred',
  'age',
  'contacts',
  'allergies',
  'conditions',
  'medication',
  'insulin',
  'pregnant',
  'details',
  'plan',
  'latest',
  ...deviceScopes,
] as const
const scopes = z
  .array(z.enum(flags))
  .max(flags.length)
  .refine((a) => new Set(a).size === a.length)
const id = z.uuid(),
  version = z.int().nonnegative()
const short = z.string().trim().max(110),
  title = short.min(1),
  note = z.string().trim().max(500)
const relation = title.max(48)
const date = z.iso.date(),
  time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const duration = z.union([z.int().min(1).max(525600).nullable(), z.literal('keep')])
const list = z.array(title).min(0).max(15)
const code = z.string().regex(/^[a-f0-9]{24}$/)
const selection = z
  .array(id)
  .min(1)
  .max(15)
  .refine((a) => new Set(a).size === a.length)
const invite = z.strictObject({ op: z.literal('create'), relation, scopes, replace: id.optional() })
export const connectInput = z.discriminatedUnion('op', [
  invite,
  z.strictObject({ op: z.literal('cancel'), id }),
  z.strictObject({ op: z.literal('inspect'), code }),
  z.strictObject({ op: z.literal('accept'), code, agree: z.literal(true) }),
])
export const accessInput = z.discriminatedUnion('op', [
  z.strictObject({
    op: z.literal('policy'),
    id,
    version,
    relation,
    scopes,
    minutes: duration,
    verified: z.literal(true),
  }),
  z.strictObject({ op: z.enum(['pause', 'resume', 'revoke', 'offer', 'join', 'leave']), id, version }),
  z.strictObject({ op: z.literal('all'), confirm: z.literal(true) }),
  z.strictObject({ op: z.literal('read'), id }),
  z.strictObject({
    op: z.literal('preferences'),
    muted: z.array(short).max(20),
    favorites: z.array(short).max(40),
    sound: z.boolean(),
    vibrate: z.boolean(),
  }),
])
const when = {
  date,
  time: time.optional(),
  title,
  description: note,
  category: title,
  priority: z.enum(['Normal', 'Importante', 'Alta']),
  step: id.optional(),
  observation: note.optional(),
}
const cardFields = [
  'preferred',
  'age',
  'contacts',
  'allergies',
  'conditions',
  'medication',
  'insulin',
  'pregnant',
  'details',
  'plan',
] as const
export const bodyInput = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('check'), mood: list, needs: list, feeling: short, want: short }),
  z.strictObject({ kind: z.enum(['request', 'task', 'appointment']), ...when }),
  z.strictObject({
    kind: z.literal('help'),
    title: z.enum([
      'Preciso que você me ligue',
      'Não estou me sentindo bem',
      'Preciso de transporte',
      'Preciso de companhia para buscar atendimento',
      'Preciso conversar',
      'Preciso de ajuda agora',
    ]),
  }),
  z.strictObject({ kind: z.literal('preference'), category: title, description: note.min(1) }),
  z.strictObject({
    kind: z.literal('wish'),
    title,
    category: title,
    description: note,
    priority: when.priority,
    observation: note,
    price: z.number().min(0).max(1e7).optional(),
    url: z
      .url({ protocol: /^https$/ })
      .max(500)
      .refine((x) => {
        const u = URL.parse(x)
        return !!u && !u.username && !u.password && !/[\s\\]/.test(x)
      })
      .optional(),
    photo: z
      .string()
      .max(180000)
      .regex(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/)
      .optional(),
  }),
  z.strictObject({
    kind: z.literal('moment'),
    title,
    category: title,
    description: note.min(1),
    envelope: z.int().min(0).max(3),
    opens: z.iso.datetime(),
  }),
  z.strictObject({
    kind: z.literal('profile'),
    fields: z.partialRecord(z.enum(cardFields), note),
    latest: z.boolean(),
  }),
  z.strictObject({ kind: z.enum(['phase', 'period', 'pregnancy']), description: note.min(1) }),
  z.strictObject({ kind: z.literal('reading'), position: z.int().nonnegative(), revision: version }),
  z.strictObject({ kind: z.literal('exam'), result: id }),
])
export const sendInput = z.strictObject({
  id,
  links: selection,
  minutes: duration,
  body: bodyInput,
  version: version.optional(),
})
export const replyInput = z.strictObject({
  id,
  link: id,
  version,
  op: z.enum(['received', 'seen', 'answer', 'cancel', 'finish', 'favorite', 'reserve', 'release']),
  state: z.enum(['accepted', 'going', 'call', 'later', 'refused', 'custom', 'started', 'done']).optional(),
  message: note.optional(),
})
export const drillInput = z.strictObject({
  id,
  links: selection,
  op: z.enum(['start', 'received', 'seen', 'assist', 'close']),
  scenario: z.enum(scenarios).optional(),
  secondary: id.optional(),
})
export const feedInput = z.strictObject({
  link: id.optional(),
  preview: id.optional(),
  summary: z.literal('1').optional(),
  page: z.coerce.number().int().positive().max(10000).default(1),
})
export const networkSchemas = {
  'network/connect': connectInput,
  'network/access': accessInput,
  'network/items': sendInput,
  'network/reply': replyInput,
  'network/training': drillInput,
}
