import { readFile } from 'node:fs/promises'
import { catalog } from './localiza.js'
import { calculate, monthsBefore, type Participant } from './indicator-engine.js'
import type { Query } from './observatory.js'

export async function geography() {
  const { summary, cities } = await catalog().cities()
  const file = JSON.parse(await readFile('backend/data/cnes-counts.json', 'utf8')) as {
    date: string
    counts: Record<string, number>
  }
  if (file.date !== summary.date) throw Error('Atualize o índice CNES')
  const places = new Map<string, string>(),
    counts: Record<string, number> = { BR: summary.total }
  for (const { id, uf } of cities) {
    places.set(id, uf)
    counts[id] = file.counts[id]
    counts[uf] = (counts[uf] || 0) + counts[id]
  }
  return { places, counts, cities, states: [...new Set(places.values())].sort(), date: summary.date }
}
type Geo = Awaited<ReturnType<typeof geography>>
export function dashboard(
  population: Participant[],
  { month, uf, city }: Query,
  now: string,
  geo: Geo,
  demo: boolean,
) {
  const result = calculate(population, month, now, geo.places, uf, city)
  const series = Array.from({ length: 6 }, (_, i) => {
    const m = monthsBefore(month, 5 - i)
    return {
      month: m,
      stats: i === 5 ? result.stats : calculate(population, m, now, geo.places, uf, city).stats,
    }
  })
  return assemble({ month, uf, city }, now, geo, demo, result, series)
}

export function assemble(
  { month, uf, city }: Query,
  now: string,
  geo: Geo,
  demo: boolean,
  { stats, groups, regions, through }: ReturnType<typeof calculate>,
  series: { month: string; stats: ReturnType<typeof calculate>['stats'] }[],
) {
  const selected = city || uf || 'BR'
  const region = (code: string) => {
    const v = regions.get(code)
    return {
      code,
      authorized: v?.authorized ?? null,
      barriers: v?.barriers ?? null,
      pending: v?.pending ?? null,
      median: v?.median ?? null,
      cnes: geo.counts[code],
    }
  }
  const cities = uf
    ? geo.cities
        .filter((c) => c.uf === uf)
        .map((c) => ({ ...region(c.id), name: c.name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    : []
  return {
    demo,
    month,
    through,
    reference: now,
    uf,
    city,
    stats,
    groups,
    series,
    states: geo.states.map(region),
    cities,
    cnes: geo.counts[selected],
    catalogDate: geo.date,
  }
}
