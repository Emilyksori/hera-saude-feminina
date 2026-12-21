import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { error, today } from './db.js'

const categories = [
  'Absorventes',
  'Medicamentos',
  'Sabonetes',
  'Produtos de higiene',
  'Fraldas infantis',
  'Fraldas geriátricas',
  'Kits de maternidade',
  'Produtos de cuidado pessoal',
] as const
const species = ['ipe', 'jacaranda', 'ouro', 'ouro', 'jabuti', 'araucaria', 'quaresma', 'bromelia']
const units = ['Unidades', 'Pacotes', 'Embalagens', 'Kits'] as const
export const products = categories.map((name, i) => ({
  name,
  kind: species[i],
  units: [[0, 1], [2], [0, 1, 2], [0, 1, 2], [0, 1], [0, 1], [3], [0, 1, 2]][i].map((j) => units[j]),
}))
const text = z.string().trim().max(90),
  date = z.iso.date().refine((d) => d >= '1900-01-01' && d < '2200-01-01')
const point = z.tuple([z.int().min(0).max(6), z.int().min(0).max(6)])
const entry = z.strictObject({
  category: z.enum(categories),
  qty: z.int().min(1).max(100000),
  unit: z.enum(units),
  date,
  status: z.enum(['Planejada', 'Declarada', 'Cancelada']),
  city: text,
  destination: text,
  company: text.optional(),
  end: date.optional(),
  target: z.int().positive().max(100000).optional(),
  expiry: date.optional(),
  reviewed: z.boolean().optional(),
})
const goal = z.strictObject({
  name: text.min(1),
  category: z.enum([...categories, 'Contribuições', 'Espécies', 'Aprender', 'Organizar']),
  qty: z.int().positive().max(100000),
  unit: z.enum(units).optional(),
  start: date,
  end: date.optional(),
  status: z.enum(['Ativa', 'Cancelada', 'Concluída']),
})
const id = z.string().min(1).max(80)
const light = z.enum(['Automático', 'Amanhecer', 'Dia', 'Entardecer', 'Noite'])
const position = z.strictObject({ id, at: point.nullable(), fixed: z.boolean(), flip: z.boolean() })
export const bloomInput = z.strictObject({
  version: z.int().nonnegative(),
  key: z.uuid(),
  action: z.discriminatedUnion('op', [
    z.strictObject({
      op: z.literal('settings'),
      name: text.min(1).max(42),
      light,
      motion: z.boolean(),
      biome: z.literal('Mata Atlântica'),
    }),
    z.strictObject({ op: z.literal('layout'), items: z.array(position).max(1000) }),
    z.strictObject({ op: z.literal('care'), id, kind: z.enum(['Regar', 'Cuidar', 'Conhecer']) }),
    z.strictObject({ op: z.literal('rename'), id, name: text.min(1).max(32) }),
    z.strictObject({ op: z.literal('lesson'), topic: z.enum(['descarte', 'bioma', 'apoio']) }),
    z.strictObject({ op: z.literal('entry'), id: id.optional(), value: entry }),
    z.strictObject({ op: z.literal('goal'), id: id.optional(), value: goal }),
    z.strictObject({ op: z.literal('sample'), count: z.enum(['1', '5', '10', '30', '50', '100']) }),
    z.strictObject({ op: z.literal('grow'), id }),
  ]),
})
type Action = z.infer<typeof bloomInput>['action']
type Entry = z.infer<typeof entry> & { id: string; history: z.infer<typeof entry>[] }
type Item = z.infer<typeof position> & {
  kind: string
  earned: string
  plant?: string
  name: string
  source: string
  hidden: boolean
  care: Record<string, string[]>
  boost: number
}
export type GardenState = {
  name: string
  light: z.infer<typeof light>
  motion: boolean
  biome: string
  entries: Entry[]
  items: Item[]
  goals: (z.infer<typeof goal> & { id: string })[]
  learned?: Record<string, string>
  lessons: string[]
  keys: string[]
  organized?: string
}
export function empty(): GardenState {
  return {
    name: 'Meu refúgio',
    light: 'Automático',
    biome: 'Mata Atlântica',
    motion: true,
    entries: [],
    items: [],
    goals: [],
    lessons: [],
    keys: [],
  }
}
function invalid(msg = 'Confira os dados do jardim.'): never {
  throw error(400, msg)
}
const selected = (g: GardenState, id: string) =>
  g.items.find((i) => i.id === id && !i.hidden) ?? invalid('Item indisponível.')
export const area = (kind: string) => (['lago', 'casa'].includes(kind) ? 2 : 1)
export function layout(g: GardenState, items: z.infer<typeof position>[]) {
  if (new Set(items.map((i) => i.id)).size !== items.length) invalid()
  for (const p of items) {
    const i = selected(g, p.id)
    if (p.at && !i.plant) i.plant = today()
    Object.assign(i, p)
  }
  const used = new Set<string>()
  for (const i of g.items) {
    if (i.hidden || !i.at) continue
    const [x, y] = i.at
    for (let a = x; a < x + area(i.kind); a++)
      for (let b = y; b < y + area(i.kind); b++) {
        if (a >= 7 || b >= 7 || used.has(a + ':' + b)) invalid('Esse espaço está ocupado ou fora da ilha.')
        used.add(a + ':' + b)
      }
  }
  g.organized = today()
}
const offset = (days: number) => new Date(Date.parse(today()) - days * 86400000).toISOString().slice(0, 10)
export function growth(i: Item, now = today()) {
  const days = i.plant ? Math.max(0, (Date.parse(now) - Date.parse(i.plant)) / 86400000) : 0
  const score = i.plant ? 1 + Math.floor(days / 2) + Object.values(i.care).flat().length + i.boost : 0
  const thresholds = [0, 1, 2, 5, 10]
  const stage = thresholds.filter((t) => score >= t).length
  return {
    stage,
    progress:
      stage === 5
        ? 100
        : Math.floor((100 * (score - thresholds[stage - 1])) / (thresholds[stage] - thresholds[stage - 1])),
  }
}
const personal = (g: GardenState) => g.entries.filter((d) => !d.company && d.status === 'Declarada')
export function milestones(g: GardenState) {
  const p = personal(g),
    n = p.length,
    types = new Set(p.map((d) => d.category)).size,
    distinct = new Set(p.map((d) => species[categories.indexOf(d.category)])).size,
    days = new Set(g.items.flatMap((i) => Object.keys(i.care))).size
  return [
    ['Primeira semente', 'borboleta', n, 1, 'contribuição pessoal'],
    ['Pequeno jardim', 'banco', n, 3, 'contribuições'],
    ['Jardim florescente', 'lago', n, 5, 'contribuições'],
    ['Coração solidário', 'fonte', n, 10, 'contribuições'],
    ['Guardiã do cuidado', 'especial', types, 2, 'categorias'],
    ['Biodiversidade', 'capivara', distinct, 5, 'espécies de contribuições'],
    ['Jardim noturno', 'vagalume', Number(g.light !== 'Automático'), 1, 'iluminação personalizada'],
    ['Jardineira', 'caminho', days, 2, 'dias de cuidados'],
    ['Conhecimento que floresce', 'beija', Number(g.lessons.includes('bioma')), 1, 'leitura sobre biomas'],
    ['Cuidado responsável', 'cogumelos', Number(g.lessons.includes('descarte')), 1, 'leitura sobre descarte'],
    ['Boas-vindas', 'flores', 1, 1, 'visita'],
    ['Pausa verde', 'pedra', 1, 1, 'visita'],
    ['Luz da mata', 'lanterna', g.lessons.length, 1, 'leitura'],
    ['Entre folhas', 'arbusto', days, 1, 'dia de cuidado'],
    ['Asas da mata', 'tucano', g.lessons.length, 2, 'leituras'],
    ['Abrigo', 'casa', days, 3, 'dias de cuidados'],
    ['Ponte de madeira', 'ponte', n, 6, 'contribuições'],
    ['Cores do Brasil', 'arara', distinct, 6, 'espécies de contribuições'],
    ['Refúgio', 'cerca', g.lessons.length, 3, 'leituras'],
    ['Água viva', 'queda', days, 4, 'dias de cuidados'],
    ['Boas ideias', 'placa', Number(!!g.organized), 1, 'organização'],
  ].map(([name, kind, value, max, hint]) => ({
    name: String(name),
    kind: String(kind),
    value: Number(value),
    max: Number(max),
    hint: String(hint),
  }))
}
export function reconcile(g: GardenState) {
  const eligible = personal(g)
  const active = new Set(eligible.map((d) => d.id))
  for (const i of g.items)
    if (
      (i.source === 'entry' && !active.has(i.id)) ||
      (i.kind === 'especial' && new Set(eligible.map((d) => d.category)).size < 2)
    ) {
      i.hidden = true
      i.at = null
      i.fixed = false
    }
  function grant(id: string, kind: string, source: string, earned: string) {
    let i = g.items.find((i) => i.id === id)
    if (!i) {
      i = {
        id,
        kind,
        source,
        earned,
        at: null,
        fixed: false,
        flip: false,
        name: '',
        hidden: false,
        care: {},
        boost: 0,
      }
      g.items.push(i)
    }
    i.hidden = false
    i.kind = kind
    if (source === 'entry') i.earned = earned
  }
  for (const d of eligible) grant(d.id, species[categories.indexOf(d.category)], 'entry', d.date)
  for (const m of milestones(g)) if (m.value >= m.max) grant('badge-' + m.kind, m.kind, m.name, today())
}
function validate(d: z.infer<typeof entry>, old?: Entry) {
  if (!products.find((p) => p.name === d.category)?.units.includes(d.unit)) invalid('Unidade incompatível.')
  if ((d.company !== undefined && !d.company) || (!!old && !!old.company !== !!d.company)) invalid()
  if (d.status === 'Cancelada' && old) return
  if ((d.status === 'Declarada' && d.date > today()) || (d.end && d.end < d.date))
    invalid('Confira a data da entrega.')
  if (!d.company && !d.city) invalid('Informe o município.')
  if (d.category === 'Medicamentos') {
    if (!d.expiry || d.expiry < d.date || (d.status !== 'Declarada' && d.expiry < today()) || !d.reviewed)
      invalid('Confira a validade e as regras da instituição. Para vencidos, consulte o descarte.')
    if (d.destination && (!/^sorocaba( ?[-/] ?sp)?$/i.test(d.city) || d.destination !== 'Vital Brazil'))
      invalid()
  } else if (d.expiry || d.reviewed || (!d.company && d.destination)) invalid()
}
export function applyAction(g: GardenState, a: Action, demo = false) {
  if (a.op === 'entry') {
    const d = a.value,
      old = g.entries.find((e) => e.id === a.id)
    if ((a.id && !old) || old?.status === 'Cancelada') invalid()
    validate(d, old)
    if (
      d.status !== 'Cancelada' &&
      g.entries.some(
        (e) =>
          e !== old &&
          e.status !== 'Cancelada' &&
          e.date === d.date &&
          e.category === d.category &&
          e.company?.toLowerCase() === d.company?.toLowerCase() &&
          e.city.toLowerCase() === d.city.toLowerCase() &&
          e.destination === d.destination,
      )
    )
      invalid('Já existe um registro para este destino, categoria e data. Edite o registro.')
    if (old) {
      const { history, id, ...prior } = old
      g.entries[g.entries.indexOf(old)] = {
        ...(d.status === 'Cancelada' ? { ...prior, status: d.status } : d),
        history: [...history, prior],
        id,
      }
    } else g.entries.push({ ...d, id: randomUUID(), history: [] })
  } else if (a.op === 'settings') {
    g.light = a.light
    g.name = a.name
    g.motion = a.motion
    g.biome = a.biome
  } else if (a.op === 'layout') layout(g, a.items)
  else if (a.op === 'lesson') {
    if (!g.lessons.includes(a.topic)) {
      g.lessons.push(a.topic)
      g.learned ??= {}
      g.learned[a.topic] = today()
    }
  } else if (a.op === 'goal') {
    const old = g.goals.find((d) => d.id === a.id),
      d = a.value,
      p = products.find((p) => p.name === d.category)
    if (
      (a.id && !old) ||
      (d.end && d.end < d.start) ||
      (p && (!d.unit || !p.units.includes(d.unit))) ||
      (!p && d.unit)
    )
      invalid()
    if (old) Object.assign(old, d, { unit: d.unit })
    else g.goals.push({ ...d, id: randomUUID() })
  } else if (a.op === 'sample') {
    if (!demo || g.entries.length || g.items.some((i) => i.at)) invalid('Use uma conta vazia do laboratório.')
    for (let j = 0; j < Number(a.count); j++) {
      const p = products[[0, 3, 4, 5, 6, 7, 1][j % 7]]
      g.entries.push({
        id: 'demo-' + j,
        category: p.name,
        city: 'Sorocaba',
        destination: '',
        date: offset(j),
        qty: 1,
        unit: p.units[0],
        status: 'Declarada',
        history: [],
        ...(p.name === 'Medicamentos' ? { expiry: '2099-12-31', reviewed: true } : {}),
      })
    }
    g.lessons = ['bioma', 'descarte', 'apoio']
    g.light = 'Dia'
    reconcile(g)
    for (const i of g.items)
      if (i.source === 'entry' || i.kind === 'especial') {
        i.plant = i.earned
        i.boost = Number(a.count) === 1 ? 0 : 10
      }
  } else {
    const i = selected(g, a.id)
    if (a.op === 'rename') i.name = a.name
    else {
      if (!i.plant || (i.source !== 'entry' && i.kind !== 'especial')) invalid('Plante antes de cuidar.')
      if (a.op === 'grow') {
        if (!demo) invalid()
        i.boost += 3
      } else {
        const list = (i.care[today()] ??= [])
        if (list.includes(a.kind)) invalid('Este cuidado já foi registrado hoje.')
        list.push(a.kind)
      }
    }
  }
  reconcile(g)
  if (JSON.stringify(g).length > 1500000) invalid('Limite do jardim atingido.')
}
