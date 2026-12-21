import { z } from 'zod'
import { today } from './db.js'
const date = z.iso.date(),
  past = date.refine((d) => d <= today()),
  optionalDate = z.union([z.literal(''), past])
const text = (max = 120) => z.string().max(max)
const safe = text().regex(/^[^<>&"']*$/)
const name = text(65).min(1),
  period = z.int().min(15).max(90)
const amount = z.string().regex(/^\d{1,10}([.,]\d{1,8})?$/)
const jpeg = (limit: number) =>
  z
    .string()
    .max(limit)
    .refine((value) => {
      const prefix = 'data:image/jpeg;base64,'
      if (value.length > limit || !value.startsWith(prefix + '/9j/')) return false
      const encoded = value.slice(prefix.length)
      const bytes = Buffer.from(encoded, 'base64')
      return bytes.toString('base64') === encoded && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9
    })
const image = jpeg(200000)
export const profile = z.strictObject({
  name: text(55).min(1),
  nick: text(22).min(1),
  city: text(70),
  birth: optionalDate,
  photo: z.union([image, z.literal('')]),
})
const order = (n: number) =>
  z
    .array(z.int().min(0).lt(n))
    .length(n)
    .refine((a) => new Set(a).size === n)
export const preferences = z.strictObject({
  theme: z.int().min(0).max(3),
  goals: z.array(z.int().min(0).max(8)).max(9),
  mode: z.int().min(0).max(4),
  settings: z.strictObject({
    order: order(3),
    experience: z
      .strictObject({
        palette: z.int().min(0).max(17),
        appearance: z.enum(['light', 'dark', 'auto']),
        text: z.int().min(0).max(3),
        touch: z.boolean(),
        motion: z.enum(['full', 'gentle', 'off']),
        essential: z.boolean(),
        showFeelings: z.boolean(),
        showHealth: z.boolean(),
        shortcuts: z
          .array(z.int().min(0).max(8))
          .min(1)
          .max(5)
          .refine((v) => new Set(v).size === v.length),
        equipment: z.array(z.int().min(0).max(8)).max(9),
        interests: z.array(z.int().min(1).max(4)).max(1),
      })
      .optional(),
    life: z.strictObject({
      entries: z.array(z.strictObject({
        id: z.int().positive(),
        date,
        time: z.string().regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$|^$/),
        phase: z.int().min(1).max(3),
        group: z.enum(['prenatal', 'contraction', 'task', 'recovery', 'nutrition', 'emotional', 'support', 'symptom', 'health']),
        kind: text(80).min(1),
        minutes: z.int().min(0).max(86400),
        seconds: z.int().min(0).max(86400),
        intensity: z.int().min(0).max(10),
        sleep: z.boolean(),
        done: z.boolean().optional(),
        context: text(150),
        maternity: text(100).optional(),
        professional: text(100).optional(),
        detail: text(350),
      }).refine((row) => row.date <= today() || ['prenatal', 'task', 'support', 'health'].includes(row.group))).max(1500),
      plan: z.array(text(350)).max(8),
      situation: text(60),
      feedingHidden: z.boolean(),
      timer: z.strictObject({
        start: z.int().positive(),
        date: past,
        time: z.string().regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/),
      }).optional(),
    }).optional(),
    cycle: period.nullable(),
    method: safe,
    since: optionalDate,
    due: z.union([date, z.literal('')]),
    delivery: optionalDate,
    prep: z.record(z.string().regex(/^[0-3]$/), z.boolean()),
    plan: z.int().min(0).max(100000),
    saved: z.array(z.int().min(0).max(9)).max(10),
    tasks: z.array(z.boolean()).max(3),
    blocks: order(4),
  }),
})
const note = text(250)
const contribution = z.strictObject({
  date: past,
  qty: z.int().positive().max(100000),
  status: z.enum(['Declarada', 'Planejada', 'Cancelada']),
})
export const collections = z.strictObject({
  events: z.array(
    z.strictObject({
      id: z.int().positive(),
      date: past,
      type: safe,
      phase: z.int().min(0).max(4).nullable().optional(),
      pain: z.string().regex(/^(10|[0-9])?$/),
      duration: z.string().regex(/^(\d{1,5}(\.\d+)?)?$/),
      flow: safe,
      mood: safe,
      impact: safe,
      note,
      text: text(450),
      regions: z
        .array(
          z.enum([
            'head',
            'face',
            'neck',
            'shoulders',
            'arms',
            'hands',
            'chest',
            'breasts',
            'abdomen',
            'pelvis',
            'back',
            'lower-back',
            'hips',
            'legs',
            'knees',
            'feet',
            'other',
          ]),
        )
        .max(17)
        .refine((v) => new Set(v).size === v.length)
        .optional(),
      frequency: z.enum(['', 'Uma vez', 'Em alguns dias', 'Todos os dias']).optional(),
    }),
  ),
  periods: z.array(past),
  exams: z.array(
    z.strictObject({
      stableId: z.uuid().optional(),
      name: name.refine((v) => !!v.trim()),
      date: past,
      value: amount,
      unit: text(32).refine((v) => !!v.trim()),
      ref: text(160),
      readValue: amount.optional(),
      readUnit: text(32).optional(),
      documentId: z.uuid().optional(),
      origin: z.enum(['manual', 'OCR', 'PDF']).optional(),
    }),
  ),
  docs: z.array(
    z.strictObject({
      attachmentId: z.uuid().optional(),
      category: safe,
      date: past,
      name,
      text: text(60000),
      structured: z.boolean().optional(),
      id: z.uuid().optional(),
      lab: text(120).optional(),
      collected: optionalDate.optional(),
      released: optionalDate.optional(),
      original: text(60000).optional(),
    }),
  ),
  follow: z.array(
    z.strictObject({
      kind: safe,
      date,
      name,
      place: text(),
      status: z.enum(['Aguardando', 'Agendado', 'Concluído']),
    }),
  ),
  visits: z.array(past),
  phaseLog: z.record(
    z
      .string()
      .regex(/^(?:[1-4]|[eb]\d{1,16}:)\d{4}-\d{2}-\d{2}$/)
      .refine((k) => !k.includes(':') || past.safeParse(k.slice(-10)).success),
    z.record(z.string().regex(/^f[0-3]$/), text(160)),
  ),
  intimate: z.record(past, z.strictObject({ protection: safe, method: safe })),
  medications: z.array(z.strictObject({
    name,
    date: past,
    concentration: text(80).optional(),
    presentation: text(80).optional(),
    dose: text(100).optional(),
    frequency: text(100).optional(),
    times: text(100).optional(),
    start: z.union([date, z.literal('')]).optional(),
    end: z.union([date, z.literal('')]).optional(),
    stock: text(60).optional(),
    nextPickup: z.union([date, z.literal('')]).optional(),
    unit: text(100).optional(),
    prescription: text(100).optional(),
    prescriptionDocument: z.union([z.uuid(), z.literal('')]).optional(),
    note: text(350).optional(),
    archived: z.boolean().optional(),
    pickups: z.array(z.strictObject({
      date: past,
      quantity: text(60),
      unit: text(100),
    })).max(200).optional(),
  }).refine((row) => !row.start || !row.end || row.start <= row.end)),
  devices: z.array(z.strictObject({ name, kind: safe })),
  measurements: z.array(
    z.strictObject({
      name: z.enum([
        'Sono',
        'Batimentos',
        'Energia',
        'Glicose',
        'Peso',
        'Pressão sistólica',
        'Pressão diastólica',
        'Passos',
      ]),
      date: past,
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      value: amount,
      unit: text(16).min(1),
      source: name,
    }),
  ),
  donations: z.array(contribution),
  campaigns: z.array(contribution.extend({ name })),
})
export const change = collections.partial().extend({
  visionReviewed: z.literal(true).optional(),
  upload: z
    .strictObject({
      id: z.uuid(),
      jpeg: jpeg(2000000),
    })
    .optional(),
  profile: profile.optional(),
  preferences: preferences.optional(),
  insights: z.boolean().optional(),
  revision: z.int().nonnegative(),
  userId: z.uuid(),
})
