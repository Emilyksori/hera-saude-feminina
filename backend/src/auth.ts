import { randomBytes, createHash } from 'node:crypto'
import { hash, verify, Algorithm } from '@node-rs/argon2'
import { z } from 'zod'
import { createTransport } from 'nodemailer'
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { db, error, audit } from './db.js'
import { preferences, profile } from './validation.js'
const secure = process.env.NODE_ENV === 'production'
const cookie = secure ? '__Host-hera' : 'hera'
const options = { httpOnly: true, sameSite: 'strict' as const, secure, path: '/' }
const digest = (token: string) => createHash('sha256').update(token).digest('hex')
const secret = (password: string) =>
  hash(password, { algorithm: Algorithm.Argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 })
export const credentials = z.strictObject({
  email: z.email().max(120).toLowerCase(),
  password: z.string().min(12).max(128),
})
export const signup = credentials.extend({
  role: z.enum(['USER', 'COMPANION']).default('USER'),
  profile,
  preferences,
  accepted: z.literal(true),
  insights: z.boolean(),
})
const deny = () => error(401, 'Credenciais ou sessão inválidas.')
const ttl = 7 * 86400
async function issue(userId: string, reply: FastifyReply) {
  const token = randomBytes(32).toString('hex')
  await db.$transaction([
    db.session.deleteMany({ where: { userId, expires: { lte: new Date() } } }),
    db.session.create({
      data: { digest: digest(token), userId, expires: new Date(Date.now() + ttl * 1000) },
    }),
    audit(userId, 'login'),
  ])
  reply.setCookie(cookie, token, { ...options, maxAge: ttl })
  return { ok: true }
}
export async function account(req: FastifyRequest) {
  const s = await db.session.findUnique({
    where: { digest: digest(req.cookies[cookie] || '') },
    include: { user: true },
  })
  if (req.headers['x-hera-user'] && req.headers['x-hera-user'] !== s?.userId) throw deny()
  if (!s || s.purpose !== 'login' || s.expires <= new Date()) throw deny()
  if (
    ['MANAGER', 'ADMIN'].includes(s.user.role) &&
    !['/api/state', '/api/password', '/api/account', '/api/insights', '/api/observatory'].includes(
      req.routeOptions.url || '',
    )
  )
    throw error(403, 'Acesso restrito a dados agregados.')
  if (
    ['MANAGER', 'ADMIN'].includes(s.user.role) &&
    req.routeOptions.url === '/api/state' &&
    req.method !== 'GET'
  )
    throw error(403, 'Acesso restrito.')
  return s.user
}
export function auth(app: FastifyInstance) {
  const limited = { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } }
  app.post('/api/register', limited, async (req, reply) => {
    const x = signup.parse(req.body)
    const u = await db.user.create({
      data: {
        email: x.email,
        passwordHash: await secret(x.password),
        role: x.role,
        profile: { create: x.profile },
        preferences: { create: x.preferences },
        consent: { create: { insights: x.insights } },
      },
    })
    return issue(u.id, reply)
  })
  app.post('/api/login', limited, async (req, reply) => {
    const x = credentials.parse(req.body),
      u = await db.user.findUnique({ where: { email: x.email } })
    if (!u || !(await verify(u.passwordHash, x.password))) throw deny()
    return issue(u.id, reply)
  })
  app.post('/api/logout', async (req, reply) => {
    await db.session.deleteMany({ where: { digest: digest(req.cookies[cookie] || '') } })
    reply.clearCookie(cookie, options)
    return { ok: true }
  })
  app.post('/api/password', limited, async (req, reply) => {
    const u = await account(req),
      x = z
        .strictObject({ current: z.string().max(128), password: credentials.shape.password })
        .parse(req.body)
    if (!(await verify(u.passwordHash, x.current))) throw deny()
    await db.user.update({
      where: { id: u.id, passwordHash: u.passwordHash },
      data: { passwordHash: await secret(x.password), sessions: { deleteMany: {} } },
    })
    reply.clearCookie(cookie, options)
    return { ok: true }
  })
  app.delete('/api/account', limited, async (req, reply) => {
    const u = await account(req)
    if (!(await verify(u.passwordHash, z.object({ password: z.string().max(128) }).parse(req.body).password)))
      throw deny()
    await db.user.delete({ where: { id: u.id, passwordHash: u.passwordHash } })
    reply.clearCookie(cookie, options)
    return { ok: true }
  })
  app.post('/api/forgot', limited, async (req) => {
    if (!process.env.SMTP_URL?.startsWith('smtps://') || !process.env.MAIL_FROM)
      throw error(503, 'Recuperação por e-mail indisponível.')
    const { email } = credentials.pick({ email: true }).parse(req.body)
    const u = await db.user.findUnique({ where: { email } })
    if (u) {
      const token = randomBytes(32).toString('hex')
      await db.$transaction([
        db.session.deleteMany({ where: { userId: u.id, purpose: 'reset' } }),
        db.session.create({
          data: {
            userId: u.id,
            digest: digest(token),
            purpose: 'reset',
            expires: new Date(Date.now() + 900000),
          },
        }),
      ])
      void createTransport(process.env.SMTP_URL)
        .sendMail({
          to: email,
          from: process.env.MAIL_FROM,
          subject: 'HERA • Redefinir senha',
          text: 'Link válido por 15 minutos: ' + process.env.APP_ORIGIN + '/#reset=' + token,
        })
        .catch(() => app.log.error('Falha de entrega SMTP'))
    }
    return { ok: true }
  })
  app.post('/api/reset', limited, async (req) => {
    const x = z
      .strictObject({ token: z.string().length(64), password: credentials.shape.password })
      .parse(req.body)
    const passwordHash = await secret(x.password)
    await db.$transaction(async (tx) => {
      const token = await tx.session.delete({
        where: { digest: digest(x.token), purpose: 'reset', expires: { gt: new Date() } },
      })
      await tx.user.update({
        where: { id: token.userId },
        data: { passwordHash, sessions: { deleteMany: {} } },
      })
    })
    return { ok: true }
  })
}
