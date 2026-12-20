import { devicesRoutes } from './devices.js'
import { bloomRoutes } from './bloom.js'
import { network } from './network.js'
import { contributions } from './contributions.js'
import { susRoutes } from './sus.js'
import { aiRoutes } from './ai-routes.js'
import { care } from './care.js'
import { describe } from './openapi.js'
import { support } from './support.js'
import { observatory } from './observatory.js'
import { insights } from './insights.js'
import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import swaggerUI from '@fastify/swagger-ui'
import { ZodError } from 'zod'
import { db, error } from './db.js'
import { auth } from './auth.js'
import { journal } from './journal.js'
export async function build(
  writer?: Parameters<typeof aiRoutes>[1],
  directory?: Parameters<typeof susRoutes>[1],
) {
  const app = Fastify({
    logger: process.env.NODE_ENV !== 'test',
    logController: new Fastify.LogController({ disableRequestLogging: true }),
    bodyLimit: 3000000,
  })
  const origin = process.env.APP_ORIGIN || 'http://localhost:3000'
  if (process.env.NODE_ENV === 'production' && !origin.startsWith('https://'))
    throw Error('Configure APP_ORIGIN com HTTPS')
  await app.register(cookie)
  await app.register(rateLimit, {
    max: 180,
    timeWindow: '1 minute',
    keyGenerator: (req) =>
      req.headers['x-real-ip']?.toString() && process.env.BEHIND_PROXY === '1'
        ? String(req.headers['x-real-ip'])
        : req.ip,
    allowList: (req) => req.url.startsWith('/api/health'),
  })
  if (process.env.NODE_ENV !== 'production') {
    await app.register(swagger, {
      transformObject: describe,
      openapi: {
        info: {
          title: 'HERA',
          version: '1.0.0',
          description: 'Envie JSON e X-Hera: 1 em escritas na origem autorizada. Consulte docs/API.md.',
        },
      },
    })
    await app.register(swaggerUI, { routePrefix: '/api/docs' })
  }
  app.setErrorHandler((err: Error & { code?: string; statusCode?: number; public?: boolean }, req, res) => {
    let code =
      err instanceof ZodError
        ? 400
        : err.code === 'P2002'
          ? 409
          : err.code === 'P2025'
            ? 404
            : err.statusCode || 503
    if (code >= 500) app.log.error({ route: req.routeOptions.url, code: err.code }, 'Falha de serviço')
    res.code(code).send({
      error: err.public
        ? err.message
        : code === 409
          ? 'Cadastro indisponível.'
          : code === 429
            ? 'Aguarde para tentar novamente.'
            : code === 400
              ? 'Verifique os dados informados.'
              : code === 404
                ? 'Registro indisponível.'
                : 'Serviço indisponível.',
    })
  })
  app.addHook('onRequest', async (req, res) => {
    res.header('Cache-Control', 'no-store').header('X-Content-Type-Options', 'nosniff')
    if (
      !['GET', 'HEAD'].includes(req.method) &&
      (req.headers.origin !== origin ||
        req.headers['x-hera'] !== '1' ||
        req.headers['content-type']?.split(';')[0] !== 'application/json')
    )
      throw error(403, 'Origem inválida.')
  })
  app.get('/api/health', async () => ({ ok: true }))
  app.get('/api/health/db', async () => {
    await db.user.findFirst({ select: { id: true } })
    if (process.env.NODE_ENV !== 'production' && process.env.HERA_TEST === '1')
      return { ok: true, test: true }
    return { ok: true }
  })
  auth(app)
  journal(app)
  bloomRoutes(app)
  devicesRoutes(app)
  care(app)
  susRoutes(app, directory)
  aiRoutes(app, writer)
  support(app)
  network(app)
  contributions(app)
  insights(app)
  observatory(app)
  return app
}
