import type { FastifyInstance } from 'fastify'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { db, error, audit } from './db.js'
import { account } from './auth.js'
const text = z.string().max(180)
const identity = { id: z.uuid(), version: z.int().nonnegative() }
const request = z.strictObject({
  ask: text.min(1),
  feeling: text.optional(),
  energy: z.int().min(0).max(100).optional(),
  choices: z.array(z.int().min(0).max(9)).max(10).optional(),
  gifts: z.string().max(350).optional(),
  sleep: text.optional(),
  heart: text.optional(),
})
export const action = z.discriminatedUnion('action', [
  z.strictObject({ ...identity, action: z.enum(['accept', 'decline', 'revoke']) }),
  z.strictObject({
    ...identity,
    action: z.literal('share'),
    request,
    minutes: z.union([z.literal(1), z.literal(60), z.literal(1440)]),
  }),
  z.strictObject({ ...identity, action: z.literal('reply'), message: text.min(1) }),
])
export function support(app: FastifyInstance) {
  app.get('/api/support', async (req) => {
    const u = await account(req)
    const links = await db.support.findMany({
      where: { managed: false, OR: [{ ownerId: u.id }, { partnerId: u.id }] },
      include: {
        owner: { select: { profile: { select: { nick: true } } } },
        partner: { select: { profile: { select: { nick: true } } } },
      },
    })
    await audit(u.id, 'support.read')
    return links.map((l) => {
      const mine = u.id === l.ownerId
      const live = l.status === 'ACCEPTED' && l.until && l.until > new Date()
      return {
        id: l.id,
        mine,
        status: l.status,
        version: l.version,
        nick: (mine ? l.partner : l.owner).profile?.nick,
        ...(live ? { request: l.request, response: l.response, until: l.until } : {}),
      }
    })
  })
  app.post(
    '/api/support/invite',
    { config: { rateLimit: { max: 8, timeWindow: '1 minute' } } },
    async (req) => {
      const u = await account(req),
        { email } = z.strictObject({ email: z.email().toLowerCase() }).parse(req.body)
      if (u.role !== 'USER') throw error(403, 'Apenas titulares podem convidar.')
      const p = await db.user.findUnique({ where: { email } })
      if (!p || p.role !== 'COMPANION') throw error(404, 'Acompanhante indisponível.')
      const pair = { ownerId: u.id, partnerId: p.id }
      const found = await db.support.findUnique({ where: { ownerId_partnerId: pair } })
      if (found && ['REVOKED', 'DECLINED'].includes(found.status))
        await db.support.update({
          where: { id: found.id, version: found.version },
          data: {
            managed: false,
            confirmed: false,
            paused: false,
            scopes: [],
            cycle: { increment: 1 },
            expires: null,
            demoOffered: null,
            demoJoined: null,
            status: 'PENDING',
            version: { increment: 1 },
          },
        })
      else if (!found) await db.support.create({ data: pair })
      return { ok: true }
    },
  )
  app.post('/api/support', async (req) => {
    const u = await account(req)
    const x = action.parse(req.body)
    const where: Prisma.SupportWhereInput = { managed: false, id: x.id, version: x.version }
    const data: Prisma.SupportUpdateManyMutationInput = { version: { increment: 1 } }
    if (x.action === 'share') {
      Object.assign(where, { ownerId: u.id, status: 'ACCEPTED' })
      Object.assign(data, {
        request: x.request,
        until: new Date(Date.now() + 60000 * x.minutes),
        response: null,
      })
    } else if (x.action === 'reply') {
      Object.assign(where, { partnerId: u.id, status: 'ACCEPTED', until: { gt: new Date() } })
      data.response = x.message
    } else if (x.action === 'revoke') {
      where.OR = [{ ownerId: u.id }, { partnerId: u.id }]
      Object.assign(data, { status: 'REVOKED', request: Prisma.DbNull, until: null, response: null })
    } else {
      Object.assign(where, { partnerId: u.id, status: 'PENDING' })
      data.status = x.action === 'accept' ? 'ACCEPTED' : 'DECLINED'
    }
    const result = await db.support.updateMany({ where, data })
    if (!result.count) throw error(403, 'Pedido indisponível. Atualize a página.')
    await audit(u.id, 'support.' + x.action)
    return { ok: true }
  })
}
