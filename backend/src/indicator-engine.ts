// O motor recebe uma linha por titular, sem nome, texto, documento ou identificador de conta.
export const kinds = ['Consulta', 'Exame', 'Encaminhamento', 'Retorno']
export const specialties = [
  'Ginecologia',
  'Obstetrícia',
  'Clínica geral',
  'Saúde mental',
  'Endocrinologia',
  'Mastologia',
  'Cardiologia',
  'Pediatria',
]
export const symptoms = [
  'Dor pélvica',
  'Cólica',
  'Dor de cabeça',
  'Cansaço',
  'Náusea',
  'Inchaço',
  'Sem dor',
  'Menstruação',
  'Tosse com sangue',
  'Dor súbita no peito',
  'Tosse',
  'Febre',
  'Ondas de calor',
  'Suor noturno',
  'Insônia',
  'Ressecamento vaginal',
  'Sensibilidade nos seios',
  'Dor lombar',
  'Corrimento',
  'Azia',
  'Alteração no apetite',
  'Ansiedade',
]
export const impacts = ['Sem impacto', 'Trabalho interrompido', 'Faltei à aula', 'Precisei descansar']
export const phases = ['Ciclo', 'Gestação', 'Pós-parto', 'Menopausa', 'Saúde geral']
export const ages = ['Até 17', '18 a 24', '25 a 34', '35 a 44', '45 a 59', '60 ou mais']
export const obstacles = [
  'Financeira',
  'Transporte',
  'Distância',
  'Trabalho',
  'Cuidado dos filhos',
  'Contato',
  'Documentação',
  'Tempo de espera',
  'Sem atendimento disponível',
  'Acessibilidade',
  'Acesso digital',
  'Outras',
  'Sem dificuldades',
]
export const extras = [
  'Atendimento particular',
  'Outro município',
  'Ausência no trabalho ou estudo',
  'Interrompeu a busca',
  'Adiou exame',
]
export const dignity = [
  'Acesso difícil a absorventes',
  'Dificuldade financeira',
  'Conhece o programa',
  'Obtenção difícil de produtos',
  'Deseja apoio',
]
export const intervals = ['Até 7 dias', '8 a 30 dias', '31 a 90 dias', '91 a 180 dias', 'Mais de 180 dias']
const groups = {
  symptoms,
  impacts,
  phases,
  ages,
  kinds,
  specialties,
  obstacles,
  extras,
  dignity,
  open: intervals,
  finished: intervals,
}
type Group = keyof typeof groups
export type RequestRow = {
  day: string
  attended: string | null
  closed: string | null
  outcome: string | null
  kind: string
  specialty: number
}
export type Participant = {
  since: string
  city: string | null
  scopes: string[]
  age?: number | null
  bands?: Record<string, number>
  events: { day: string; type: number; phase: number | null; impact: number; n: number }[]
  requests: RequestRow[]
  reports: { day: string; choices: number[]; answers: string[] }[]
  surveys: { month: string; answers: string[] }[]
}
export const bucket = (n: number) => Math.floor(n / 5) * 5
export const enough = (n: number, base?: number) => n >= 10 && (base === undefined || base - n >= 10)
export function percentile(sorted: number[], p: number) {
  if (!sorted.length) return null
  const position = (sorted.length - 1) * p,
    i = Math.floor(position)
  return sorted[i] + (sorted[Math.ceil(position)] - sorted[i]) * (position - i)
}
export function monthsBefore(month: string, n: number) {
  const d = new Date(month + '-01')
  d.setUTCMonth(d.getUTCMonth() - n)
  return d.toISOString().slice(0, 7)
}
export function classify(w: RequestRow, end: string) {
  const done = w.attended && w.attended <= end
  const status = done
    ? 'done'
    : w.closed && w.closed <= end
      ? w.outcome === 'Cancelada'
        ? 'cancel'
        : 'stop'
      : 'pending'
  const days = (Date.parse(done ? w.attended! : end) - Date.parse(w.day)) / 86400000
  return { status, days }
}
type Cell = { people: number; count: number; maxPerPerson: number; values: number[] }
type Table = Map<string, Cell>
type Facts = Map<string, number[]>
const fields = [
  'authorized',
  'active',
  'diary',
  'recurring',
  'requests',
  'pending',
  'done',
  'cancel',
  'stop',
  'responded',
  'barriers',
]
const statuses = ['pending', 'done', 'stop', 'cancel']
export type Stats = Record<string, number | null>
const make = (): Cell => ({ people: 0, count: 0, maxPerPerson: 0, values: [] })
function add(table: Table, facts: Facts) {
  for (const [key, values] of facts) {
    const c = table.get(key) ?? make()
    c.people++
    c.count += values.length
    c.maxPerPerson = Math.max(c.maxPerPerson, values.length)
    if (key === 'done' || key === 'pending') c.values.push(...values)
    table.set(key, c)
  }
}
function facts(p: Participant, month: string, end: string, reference: string) {
  const f: Facts = new Map()
  const hit = (key: string, v = 1, n = 1) => {
    const a = f.get(key) ?? []
    for (let i = 0; i < n; i++) a.push(v)
    f.set(key, a)
  }
  const allowed = (k: string) => p.scopes.includes(k)
  if (!['waits', 'symptoms', 'dignity', 'barriers'].some(allowed) || p.since > end) return f
  hit('authorized')
  const days = new Map<number, Set<string>>()
  if (allowed('symptoms'))
    for (const e of p.events) {
      if (!e.day.startsWith(month) || e.day > end || !symptoms[e.type]) continue
      if (!days.has(e.type)) days.set(e.type, new Set())
      days.get(e.type)!.add(e.day)
      hit('symptoms' + e.type, 1, e.n)
      if (impacts[e.impact]) hit('impacts' + e.impact, 1, e.n)
      else hit('impactsMissing')
      if (allowed('phase') && e.phase !== null && phases[e.phase]) hit('phases' + e.phase, 1, e.n)
      else hit('phasesMissing')
    }
  if (days.size) hit('diary')
  if ([...days].some(([type, d]) => !['Sem dor', 'Menstruação'].includes(symptoms[type]) && d.size > 1))
    hit('recurring')
  if (allowed('waits'))
    for (const w of p.requests) {
      if (!w.day.startsWith(month) || w.day > end || !kinds.includes(w.kind)) continue
      if (w.day > reference || (w.attended && w.attended < w.day) || (w.closed && w.closed < w.day)) continue
      const { status, days } = classify(w, reference)
      hit('requests')
      hit(status, days)
      hit('kinds' + kinds.indexOf(w.kind))
      if (specialties[w.specialty]) hit('specialties' + w.specialty)
      else hit('specialtiesMissing')
      if (status === 'done' || status === 'pending')
        hit(
          (status === 'done' ? 'finished' : 'open') + [7, 30, 90, 180, Infinity].findIndex((v) => days <= v),
        )
    }
  if (allowed('barriers'))
    for (const b of p.reports) {
      if (!b.day.startsWith(month) || b.day > end || b.choices.includes(13) || !b.choices.length) continue
      hit('responded')
      if (b.choices.some((i) => i < 12)) hit('barriers')
      for (const i of b.choices) hit('obstacles' + i)
      b.answers.forEach((a, i) => {
        if (['Sim', 'Não'].includes(a)) hit('extrasBase' + i)
        if (a === 'Sim') hit('extras' + i)
      })
    }
  if (allowed('dignity'))
    for (const d of p.surveys)
      if (d.month === month)
        d.answers.forEach((a, i) => {
          if (['Sim', 'Não'].includes(a)) hit('dignityBase' + i)
          if (a === 'Sim') hit('dignity' + i)
        })
  if (f.size > 1) {
    hit('active')
    const age = p.bands?.[month] ?? p.age
    if (allowed('age') && age != null && ages[age]) hit('ages' + age)
    else hit('agesMissing')
  }
  return f
}
// A hierarquia geográfica é fixa. Valores sem território ficam no residual do Brasil.
function publish(t: Table, parent?: Table, up?: Stats, blocked = new Set<string>()) {
  const people = (k: string) => t.get(k)?.people ?? 0
  const geographic = (k: string) =>
    !parent || ((parent.get(k)?.people ?? 0) - people(k) >= 10 && up?.[k] != null)
  const balanced = (key: string) => {
    const cell = t.get(key)
    return !cell || cell.maxPerPerson * 5 <= cell.count
  }
  const valid = (key: string, base?: string) =>
    !blocked.has(key) && geographic(key) && enough(people(key), base ? people(base) : undefined)
  const values: Stats = {}
  const statusSafe =
    valid('requests') &&
    balanced('requests') &&
    !statuses.some((k) => people(k) > 0 && (!valid(k) || !balanced(k)))
  for (const k of fields) {
    const base = (
      { active: 'authorized', recurring: 'diary', barriers: 'responded' } as Record<string, string>
    )[k]
    const ok = valid(k, base) && (!statuses.includes(k) || statusSafe)
    const requests = k === 'requests' || statuses.includes(k)
    values[k] = ok && (!requests || balanced(k)) ? bucket(requests ? t.get(k)!.count : people(k)) : null
  }
  if (values.authorized === null) values.active = null
  if (values.diary === null) values.recurring = null
  if (values.responded === null) values.barriers = null
  if (values.active === null) for (const k of fields.slice(2)) values[k] = null
  for (const k of ['pending', 'done']) {
    const sorted = (t.get(k)?.values ?? []).sort((a, b) => a - b)
    for (const [name, q, min] of (k === 'done'
      ? [
          ['median', 0.5, 20],
          ['p75', 0.75, 40],
          ['p90', 0.9, 100],
        ]
      : [['openMedian', 0.5, 20]]) as [string, number, number][]) {
      const v = percentile(sorted, q)
      values[name] =
        values[k] != null && people(k) >= min && v !== null && (!up || up[name] != null)
          ? Math.round(v / 5) * 5
          : null
    }
  }
  for (const key of Object.keys(groups) as Group[]) {
    const base = (
      {
        symptoms: 'diary',
        impacts: 'diary',
        phases: 'diary',
        ages: 'active',
        kinds: 'requests',
        specialties: 'requests',
        obstacles: 'responded',
        open: 'pending',
        finished: 'done',
      } as Partial<Record<Group, string>>
    )[key]
    const split = [
      'ages',
      'kinds',
      'specialties',
      'open',
      'finished',
      'symptoms',
      'phases',
      'impacts',
      'obstacles',
    ].includes(key)
    const missing = people(key + 'Missing')
    const small =
      (missing > 0 && missing < 10) ||
      (split && groups[key].some((_, i) => people(key + i) > 0 && (!valid(key + i) || !balanced(key + i))))
    groups[key].forEach((_, i) => {
      const id = key + i,
        denom = base ?? key + 'Base' + i
      const ok =
        values.active != null &&
        !small &&
        (base ? values[base] != null : valid(denom)) &&
        valid(id, denom) &&
        balanced(id)
      values[id] = ok ? bucket(people(id)) : null
      values[id + 'Count'] = ok ? bucket(t.get(id)!.count) : null
      values[id + 'Base'] = ok ? bucket(people(denom)) : null
      if (!base) values[denom] = values[id + 'Base']
    })
  }
  return values
}
export function rows(stats: Stats) {
  return Object.fromEntries(
    (Object.keys(groups) as Group[]).map((key) => [
      key,
      groups[key].map((label, i) => {
        const id = key + i,
          people = stats[id] ?? null,
          base = stats[id + 'Base'] ?? null
        return {
          label,
          people,
          base,
          count: stats[id + 'Count'] ?? null,
          percent: base && people ? Math.round((100 * people) / base) : null,
        }
      }),
    ]),
  )
}
export const summary = (v: Stats) =>
  Object.fromEntries([...fields, 'median', 'openMedian', 'p75', 'p90'].map((k) => [k, v[k] ?? null]))
export function calculate(
  population: Participant[],
  month: string,
  today: string,
  places: Map<string, string>,
  uf?: string,
  city?: string,
) {
  const tables = new Map<string, Table>([['BR', new Map()]])
  const end = new Date(Date.parse(monthsBefore(month, -1) + '-01') - 86400000).toISOString().slice(0, 10)
  const reference = today < end ? today : end
  for (const p of population) {
    const f = facts(p, month, reference, today)
    if (!f.size) continue
    add(tables.get('BR')!, f)
    const code = p.scopes.includes('place') && p.city,
      state = code && places.get(code)
    if (!code || !state) continue
    for (const k of state === uf ? [state, code] : [state]) {
      if (!tables.has(k)) tables.set(k, new Map())
      add(tables.get(k)!, f)
    }
  }
  const safe = new Map<string, Stats>([['BR', publish(tables.get('BR')!)]])
  // Fixar as supressões do nível superior antes de liberar qualquer subdivisão.
  for (const level of ['BR', ...(uf ? [uf] : [])]) {
    const root = tables.get(level)
    if (!root) continue
    const children = [...tables.keys()].filter((k) =>
      level === 'BR' ? k.length === 2 && k !== 'BR' : k.length === 6,
    )
    const blocked = new Set<string>()
    let changed
    do {
      changed = false
      for (const key of children) safe.set(key, publish(tables.get(key)!, root, safe.get(level), blocked))
      for (const [k, c] of root) {
        if (blocked.has(k)) continue
        let residual = c.people
        for (const key of children)
          if (safe.get(key)![k] != null) residual -= tables.get(key)!.get(k)?.people ?? 0
        if (residual > 0 && residual < 10) {
          blocked.add(k)
          changed = true
        }
      }
    } while (changed)
  }
  const current = safe.get(city || uf || 'BR') ?? {}
  return {
    month,
    reference: today,
    through: reference,
    stats: summary(current),
    groups: rows(current),
    regions: safe,
  }
}
