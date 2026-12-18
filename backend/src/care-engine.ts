import { Prisma } from '@prisma/client'

export type Episode = {
  id: number
  date: string
  type: string
  pain: number | null
  duration: string
  impact: string
  phase: number | null
}
export type Reading = {
  position: number
  date: string
  name: string
  unit: string
  value: string
  ref: string
  origin: string | null
  readValue: string | null
  readUnit: string | null
}
export type Window = { start: string; end: string }
const DAY = 86400000
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
const move = (day: string, n: number) => iso(Date.parse(day) + n * DAY)
const distance = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY
const namedSymptom = (e: Episode) => !['', 'Sem dor', 'Relato livre', 'Menstruação'].includes(e.type.trim())
export function windows(today: string, filter: { range?: string; start?: string; end?: string }) {
  const end = filter.end ?? today
  const range = filter.range ?? '30d'
  let start = filter.start
  if (!start) {
    if (range.endsWith('m')) {
      const date = new Date(end),
        n = date.getUTCDate()
      date.setUTCDate(1)
      date.setUTCMonth(date.getUTCMonth() - parseInt(range))
      const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0))
      date.setUTCDate(Math.min(n, last.getUTCDate()))
      start = move(iso(date.getTime()), 1)
    } else start = move(end, 1 - parseInt(range))
  }
  const length = distance(start, end) + 1
  return { current: { start, end }, previous: { start: move(start, -length), end: move(start, -1) }, length }
}
function groups<T>(rows: T[], key: (row: T) => string) {
  const map = new Map<string, T[]>()
  for (const row of rows) {
    const k = key(row)
    if (!map.has(k)) map.set(k, [])
    map.get(k)!.push(row)
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
}
const round = (x: number) => Math.round(x * 100) / 100
const sum = (values: number[]) => values.reduce((n, v) => n + v, 0)
const mean = (values: number[]) => (values.length ? sum(values) / values.length : null)
const average = (values: number[]) => (values.length ? round(mean(values)!) : null)
const counts = (rows: Episode[]) => ({
  episodes: rows.length,
  days: new Set(rows.map((e) => e.date)).size,
  ids: rows.map((e) => e.id),
})
const scores = (rows: Episode[]) => rows.flatMap((e) => (e.pain == null ? [] : [e.pain]))
const month = (e: Episode) => e.date.slice(0, 7)
const frequency = (rows: Episode[]) =>
  groups(rows.filter(namedSymptom), (e) => e.type)
    .map(([name, batch]) => ({
      name,
      ...counts(batch),
      months: groups(batch, month).map(([label, items]) => ({ label, ...counts(items) })),
    }))
    .sort((a, b) => b.episodes - a.episodes)
export function metrics(rows: Episode[]) {
  const pain = scores(rows)
  const hours = rows.filter((e) => e.duration !== '' && e.duration != null).map((e) => Number(e.duration))
  const known = rows.filter((e) => e.impact && e.impact !== 'Não informado')
  const impacted = known.filter((e) => e.impact !== 'Sem impacto')
  return {
    ...counts(rows),
    pain: { n: pain.length, mean: average(pain), max: pain.length ? Math.max(...pain) : null },
    duration: { n: hours.length, mean: average(hours), total: hours.length ? round(sum(hours)) : null },
    impact: {
      n: known.length,
      ...counts(impacted),
      work: counts(rows.filter((e) => e.impact === 'Trabalho interrompido')),
      school: counts(rows.filter((e) => e.impact === 'Faltei à aula')),
    },
  }
}
export function symptoms(events: Episode[]) {
  const rows = events.filter(namedSymptom)
  let pairEntries = 0
  let limited = false
  const together = new Map<string, Episode[]>()
  for (const [, day] of groups(rows, (e) => e.date)) {
    const byType = groups(day, (e) => e.type)
    pairEntries += day.length * (byType.length - 1)
    if (pairEntries > 100000) {
      limited = true
      together.clear()
      break
    }
    for (let i = 0; i < byType.length; i++)
      for (let j = i + 1; j < byType.length; j++) {
        const key = JSON.stringify([byType[i][0], byType[j][0]])
        if (!together.has(key)) together.set(key, [])
        together.get(key)!.push(...byType[i][1], ...byType[j][1])
      }
  }
  return {
    ...counts(rows),
    limited,
    frequency: frequency(rows),
    together: [...together]
      .map(([key, items]) => ({ types: JSON.parse(key) as string[], ...counts(items) }))
      .sort((a, b) => b.days - a.days),
    phases: groups(rows, (e) => String(e.phase ?? 'unknown')).map(([phase, items]) => ({
      phase,
      ...counts(items),
      frequency: frequency(items),
    })),
  }
}
function difference(a: number | null, b: number | null) {
  return a === null || b === null ? null : round(a - b)
}
export function trends(rows: Episode[], before: Episode[]) {
  const available = !!(rows.length && before.length)
  const last = new Map(groups(before.filter(namedSymptom), (e) => e.type))
  const current = new Map(groups(rows.filter(namedSymptom), (e) => e.type))
  return {
    previous: metrics(before),
    available,
    episodes: available ? rows.length - before.length : null,
    days: available ? counts(rows).days - counts(before).days : null,
    pain: difference(mean(scores(rows)), mean(scores(before))),
    changes: [...new Set([...current.keys(), ...last.keys()])].map((name) => {
      const items = current.get(name) ?? []
      const prior = last.get(name) ?? []
      return {
        name,
        now: counts(items),
        before: counts(prior),
        change: prior.length && items.length ? items.length - prior.length : null,
        pain: difference(mean(scores(items)), mean(scores(prior))),
      }
    }),
    months: groups(rows, month).map(([label, items]) => ({ label, ...metrics(items) })),
    daily: groups(rows, (e) => e.date).map(([date, items]) => ({
      date,
      ...counts(items),
      pain: average(scores(items)),
      n: scores(items).length,
    })),
  }
}
export function cycles(mode: number, starts: string[], rows: Episode[], method: string, since: string) {
  if (mode !== 0) return null
  const dates = [...new Set(starts)].sort()
  const buckets = dates.map(() => [] as Episode[])
  const near: Episode[] = []
  let k = -1
  for (const e of [...rows].sort((a, b) => a.date.localeCompare(b.date))) {
    while (k + 1 < dates.length && dates[k + 1] <= e.date) k++
    if (k >= 0) buckets[k].push(e)
    if (namedSymptom(e) && [dates[k], dates[k + 1]].some((d) => d && Math.abs(distance(d, e.date)) <= 3))
      near.push(e)
  }
  const history = dates.map((start, i) => {
    const next = dates[i + 1]
    return {
      start,
      next: next ?? null,
      length: next ? distance(start, next) : null,
      methodTiming:
        !since || !method || ['Não informado', 'Nenhum'].includes(method)
          ? null
          : since <= start
            ? 'after'
            : next && since >= next
              ? 'before'
              : 'during',
      ...metrics(buckets[i]),
      frequency: frequency(buckets[i]),
      change: i && next ? difference(mean(scores(buckets[i])), mean(scores(buckets[i - 1]))) : null,
    }
  })
  const lengths = history.flatMap((c) => (c.length === null ? [] : [c.length])).sort((a, b) => a - b)
  const n = lengths.length
  return {
    method,
    since,
    history,
    completed: n,
    mean: average(lengths),
    median: n ? (lengths[Math.floor((n - 1) / 2)] + lengths[Math.floor(n / 2)]) / 2 : null,
    variation: n > 1 ? lengths[n - 1] - lengths[0] : null,
    near: { ...counts(near), frequency: frequency(near) },
  }
}
export function examSeries(rows: Reading[]) {
  return groups(rows, (r) => JSON.stringify([r.name.trim().normalize('NFC').toLowerCase(), r.unit]))
    .map(([, items]) => {
      items.sort((a, b) => b.date.localeCompare(a.date) || b.position - a.position)
      const latest = items[0]
      const history = items.map((row, i) => {
        const older = items[i + 1]
        if (
          !older ||
          older.date === row.date ||
          items[i - 1]?.date === row.date ||
          items[i + 2]?.date === older.date
        )
          return { ...row, delta: null, absolute: null, percent: null }
        const base = new Prisma.Decimal(older.value.replace(',', '.'))
        const delta = new Prisma.Decimal(row.value.replace(',', '.')).minus(base)
        return {
          ...row,
          delta: delta.toNumber(),
          absolute: delta.abs().toNumber(),
          percent: base.isZero() ? null : delta.times(100).div(base).toDecimalPlaces(2).toNumber(),
        }
      })
      return { name: latest.name, unit: latest.unit, history }
    })
    .sort((a, b) => b.history[0].date.localeCompare(a.history[0].date))
}
