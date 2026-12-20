import { deviceInput } from './device-contract.js'
import { bloomInput } from './bloom-engine.js'
import { networkSchemas } from './network-contract.js'
import { consentInput, dignityInput, barrierInput } from './contributions.js'
import { journeyInput, stepInput, statusInput } from './sus-engine.js'
import { favoriteInput } from './localiza.js'
import { previewInput, generateInput } from './ai-routes.js'
import type { SwaggerTransformObject } from '@fastify/swagger'
import { z } from 'zod'
import { credentials, signup } from './auth.js'
import { action } from './support.js'
import { change } from './validation.js'
import { ranges, selection } from './care.js'
const schemas: Record<string, z.ZodType> = {
  ...networkSchemas,
  contribution: consentInput,
  bloom: bloomInput,
  devices: deviceInput,
  dignity: dignityInput,
  'sus/barrier': barrierInput,
  'sus/journeys': journeyInput,
  'sus/steps': stepInput,
  'sus/status': statusInput,
  'sus/favorites': favoriteInput,
  'ai/preview': previewInput,
  'ai/generate': generateInput,
  'care/consultation-summary': selection,
  register: signup,
  login: credentials,
  state: change,
  logout: z.object({}),
  password: z.object({ current: z.string(), password: credentials.shape.password }),
  account: credentials.pick({ password: true }),
  forgot: credentials.pick({ email: true }),
  reset: z.object({ token: z.string().length(64), password: credentials.shape.password }),
  support: action,
  'support/invite': credentials.pick({ email: true }),
}
export const describe: SwaggerTransformObject = (doc) => {
  if ('swaggerObject' in doc) return doc.swaggerObject
  const api = doc.openapiObject
  for (const [path, methods] of Object.entries(api.paths || {})) {
    for (const [method, route] of Object.entries(methods || {})) {
      const key = path.slice(5)
      if (!['get', 'post', 'patch', 'delete'].includes(method)) continue
      const params = []
      if (key === 'devices' && method === 'get')
        params.push(
          ...['indicator', 'origin', 'device', 'from', 'to', 'page', 'summary'].map((name) => ({
            in: 'query',
            name,
            schema: name === 'page' ? { type: 'integer', minimum: 1 } : { type: 'string' },
          })),
        )
      if (key === 'network')
        params.push(
          {
            in: 'query',
            name: 'summary',
            schema: { type: 'string', enum: ['1'] },
            description: 'Somente pedidos de assistência da titular em aberto, sem histórico ou simulações.',
          },
          ...['link', 'preview', 'page'].map((name) => ({
            in: 'query',
            name,
            schema: name === 'page' ? { type: 'integer', minimum: 1 } : { type: 'string', format: 'uuid' },
          })),
        )
      if (method === 'get' && ['sus/journeys', 'sus/journeys/{id}', 'sus/waits'].includes(key))
        params.push({ in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } })
      if (method === 'get' && key === 'sus/journeys')
        params.push({
          in: 'query',
          name: 'status',
          schema: { type: 'string', enum: ['Ativa', 'Finalizada', 'Arquivada'] },
        })
      if (key === 'sus/units')
        params.push({
          in: 'query',
          name: 'city',
          required: true,
          schema: { type: 'string', pattern: '^[0-9]{6}$' },
        })
      if (key === 'attachments/{id}' || key === 'sus/journeys/{id}')
        params.push({
          in: 'path',
          required: true,
          name: 'id',
          schema: { type: 'string', format: 'uuid' },
        })
      if (method !== 'get' && schemas[key]) {
        const schema = z.toJSONSchema(schemas[key], { target: 'openapi-3.0', io: 'input' })
        Object.assign(route, { requestBody: { required: true, content: { 'application/json': { schema } } } })
        params.push({
          in: 'header',
          required: true,
          name: 'X-Hera',
          schema: { type: 'string', enum: ['1'], default: '1' },
        })
      }
      if (key.startsWith('care/') && method === 'get')
        params.push(
          {
            in: 'query',
            name: 'range',
            schema: { type: 'string', enum: [...ranges] },
            description: 'Padrão 30d. Use start e end juntos para um período personalizado, omitindo range.',
          },
          ...['start', 'end'].map((name) => ({
            in: 'query',
            name,
            schema: { type: 'string', format: 'date' },
          })),
        )
      if (method === 'get' && key === 'sus/barrier')
        params.push({
          in: 'query',
          name: 'stepId',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        })
      if (method === 'get' && key === 'contribution')
        params.push({ in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } })
      if (key.endsWith('observatory'))
        params.push(
          {
            in: 'query',
            name: 'month',
            required: true,
            schema: { type: 'string', pattern: '^20[0-9]{2}-(0[1-9]|1[0-2])$' },
          },
          { in: 'query', name: 'uf', schema: { type: 'string', pattern: '^[A-Z]{2}$' } },
          {
            in: 'query',
            name: 'city',
            description: 'Código do CNES com UF correspondente',
            schema: { type: 'string', pattern: '^[0-9]{6}$' },
          },
        )
      if (key === 'insights')
        params.push(
          {
            in: 'query',
            required: true,
            name: 'month',
            schema: { type: 'string', pattern: '^20[0-9]{2}-(0[1-9]|1[0-2])$' },
          },
          {
            in: 'query',
            required: true,
            name: 'territory',
            schema: { type: 'string', enum: ['Sorocaba', 'Campinas', 'São Paulo'] },
          },
        )
      Object.assign(route, {
        parameters: params,
        tags: [key.split('/')[0]],
        description:
          key === 'observatory'
            ? 'MANAGER ou ADMIN. Agregados mensais autorizados, nulos em caso de supressão.'
            : key === 'demo/observatory'
              ? 'Leitura sintética opcional fora de produção.'
              : key === 'state'
                ? 'Dados da conta autenticada. PATCH substitui cada coleção enviada, com controle de revisão.'
                : 'Consulte docs/API.md para regras e permissões.',
      })
    }
  }
  return api
}
