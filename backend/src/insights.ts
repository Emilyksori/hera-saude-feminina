import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { db, error, audit } from './db.js'
import { account } from './auth.js'
export function insights(app: FastifyInstance) {
  app.get('/api/insights', async (req) => {
    const u = await account(req)
    if (!['MANAGER', 'ADMIN'].includes(u.role)) throw error(403, 'Acesso restrito.')
    const { territory, month } = z
      .strictObject({
        territory: z.enum(['Sorocaba', 'Campinas', 'São Paulo']),
        month: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/),
      })
      .parse(req.query)
    const start = new Date(month + '-01'),
      end = new Date(start)
    end.setUTCMonth(end.getUTCMonth() + 1)
    const rows = await db.$queryRaw<{ active: number; recurring: number }[]>`
 WITH counts AS (
 SELECT j."userId", count(distinct j.date) AS days FROM "Symptom" j
 JOIN "Consent" c ON c."userId"=j."userId" AND c.insights
 JOIN "Profile" p ON p."userId"=j."userId"
 WHERE j.date>=${start} AND j.date<${end}
 AND lower(trim(split_part(p.city,',',1)))=lower(${territory})
 GROUP BY j."userId")
 SELECT count(*)::int AS active, count(*) FILTER(WHERE days>1)::int AS recurring FROM counts HAVING count(*)>=10`
    await audit(u.id, 'insights.read')
    const row = rows[0],
      bucket = (n: number) => Math.floor(n / 5) * 5
    return {
      month,
      territory,
      minimum: 10,
      counts: row
        ? {
            active: bucket(row.active),
            recurring: row.recurring >= 10 && row.active - row.recurring >= 10 ? bucket(row.recurring) : null,
          }
        : null,
    }
  })
}
