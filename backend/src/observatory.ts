import { synthetic } from './insights-demo.js'
import { readFile } from 'node:fs/promises'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { db, audit, today, error } from './db.js'
import { account } from './auth.js'
import { catalog } from './localiza.js'
import {
  calculate,
  monthsBefore,
  symptoms,
  impacts,
  specialties,
  type Participant,
} from './indicator-engine.js'

export const filters = z
  .strictObject({
    month: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/),
    uf: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    city: z
      .string()
      .regex(/^\d{6}$/)
      .optional(),
  })
  .refine((q) => !q.city || !!q.uf)
type Query = z.infer<typeof filters>

// Um único snapshot SQL. As categorias saem do banco como índices de listas fechadas.
async function participants(month: string, now: string) {
  const first = monthsBefore(month, 5),
    start = first + '-01',
    until = monthsBefore(month, -1) + '-01'
  return db.$queryRaw<Participant[]>`
 SELECT to_char(u."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo','YYYY-MM-DD') AS since,
 c.purposes AS scopes, CASE WHEN 'place'=ANY(c.purposes) THEN c.municipality END AS city,
 CASE WHEN 'age'=ANY(c.purposes) AND nullif(p.birth,'') IS NOT NULL THEN
 (SELECT jsonb_object_agg(to_char(d,'YYYY-MM'),width_bucket(extract(year from age(least(d+interval '1 month - 1 day',${now}::date),p.birth::date))::int,ARRAY[18,25,35,45,60]))
 FROM generate_series(${start}::timestamp,${until}::timestamp-interval '1 day',interval '1 month') d
 WHERE p.birth::date<=least(d+interval '1 month - 1 day',${now}::date)) END AS bands,
 coalesce((SELECT jsonb_agg(e) FROM (
 SELECT s.date AS day,array_position(${symptoms}::text[],s.type)-1 AS type,
 CASE WHEN 'phase'=ANY(c.purposes) THEN s.phase END AS phase,
 coalesce(array_position(${impacts}::text[],s.impact)-1,-1) AS impact,count(*) AS n
 FROM "Symptom" s WHERE s."userId"=u.id AND 'symptoms'=ANY(c.purposes)
 AND s.date>=${start}::date AND s.date<${until}::date AND s.type=ANY(${symptoms}::text[])
 GROUP BY 1,2,3,4) e),'[]') AS events,
 coalesce((SELECT jsonb_agg(jsonb_build_object('day',s.requested,'attended',s.attended,'closed',s.closed,'outcome',s.outcome,'kind',s.kind,'specialty',coalesce(array_position(${specialties}::text[],s.specialty)-1,-1)))
 FROM "SusJourney" j JOIN "SusStep" s ON j.id=s."journeyId"
 WHERE j."userId"=u.id AND 'waits'=ANY(c.purposes) AND s.requested>=${start}::date AND s.requested<${until}::date),'[]') AS requests,
 coalesce((SELECT jsonb_agg(jsonb_build_object('day',b.reported,'choices',b.choices,'answers',b.answers))
 FROM "SusJourney" j JOIN "SusStep" s ON j.id=s."journeyId" JOIN "SusBarrier" b ON b."stepId"=s.id
 WHERE j."userId"=u.id AND 'barriers'=ANY(c.purposes) AND NOT b.removed AND b.reported>=${start}::date AND b.reported<${until}::date),'[]') AS reports,
 coalesce((SELECT jsonb_agg(jsonb_build_object('month',d.month,'answers',d.answers))
 FROM "Dignity" d WHERE d."userId"=u.id AND 'dignity'=ANY(c.purposes) AND d.month BETWEEN ${first} AND ${month}),'[]') AS surveys
 FROM "User" u JOIN "Consent" c ON u.id=c."userId" LEFT JOIN "Profile" p ON p."userId"=u.id AND 'age'=ANY(c.purposes)
 WHERE u.role='USER' AND c.purposes && ARRAY['waits','symptoms','barriers','dignity']`
}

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
  const selected = city || uf || 'BR'
  const { stats, groups, regions, through } = calculate(population, month, now, geo.places, uf, city)
  const series = Array.from({ length: 6 }, (_, i) => {
    const m = monthsBefore(month, 5 - i)
    return { month: m, stats: i === 5 ? stats : calculate(population, m, now, geo.places, uf, city).stats }
  })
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
export function observatory(app: FastifyInstance) {
  let directory: Promise<Geo> | undefined
  const getGeo = () =>
    (directory ??= geography().catch((e) => {
      directory = undefined
      throw e
    }))
  async function parse(input: unknown, now: string) {
    const q = filters.parse(input)
    const geo = await getGeo()
    if (
      q.month > now.slice(0, 7) ||
      (q.uf && !geo.states.includes(q.uf)) ||
      (q.city && geo.places.get(q.city) !== q.uf)
    )
      throw error(400, 'Confira o período e o território.')
    return { q, geo }
  }
  if (process.env.HERA_DEMO === '1' && process.env.NODE_ENV !== 'production') {
    let memory: { date: string; population: Participant[] } | undefined
    app.get(
      '/api/demo/observatory',
      { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
      async (req) => {
        const now = today(),
          { q, geo } = await parse(req.query, now)
        if (!memory || memory.date !== now) memory = { date: now, population: synthetic(geo.places, now) }
        return dashboard(memory.population, q, now, geo, true)
      },
    )
  }
  app.get('/api/observatory', { config: { rateLimit: { max: 40, timeWindow: '1 minute' } } }, async (req) => {
    const user = await account(req)
    if (!['MANAGER', 'ADMIN'].includes(user.role)) throw error(403, 'Acesso restrito.')
    const now = today(),
      { q, geo } = await parse(req.query, now)
    await audit(user.id, 'observatory.read')
    return dashboard(await participants(q.month, now), q, now, geo, false)
  })
}
