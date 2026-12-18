import { z } from 'zod'

// Somente a ordem de blocos pode mudar. Nunca repassamos o conteúdo ao provedor.
export interface Provider {
  readonly local: boolean
  organize(keys: readonly string[], signal: AbortSignal): Promise<unknown>
}
export interface Consent {
  granted: boolean
  signal: AbortSignal
}
export const careSections = ['recorded', 'calculated', 'questions'] as const
const response = z.strictObject({ order: z.array(z.enum(careSections)).length(careSections.length) })
const flag = (key: string) => process.env[key] === 'true'
const limits = new WeakMap<Provider, { until: number; calls: number }>()
export async function organize(keys: readonly string[], provider?: Provider, consent?: Consent) {
  if (!provider) throw Error('Provedor indisponível')
  const authorized = () =>
    provider.local
      ? flag('CARE_LOCAL_AI')
      : flag('ALLOW_REMOTE_AI') && consent?.granted && !consent.signal.aborted
  if (!authorized()) throw Error('Envio não autorizado')
  const safe = response.parse({ order: keys }).order
  if (new Set(safe).size !== safe.length) throw Error('Seções inválidas')
  let limit = limits.get(provider)
  if (!limit || limit.until <= Date.now()) {
    limit = { until: Date.now() + 60000, calls: 0 }
    limits.set(provider, limit)
  }
  if (++limit.calls > 10) throw Error('Limite de requisições')
  const ms = Number(process.env.CARE_AI_TIMEOUT_MS)
  const timeout = AbortSignal.timeout(Number.isInteger(ms) && ms > 0 && ms <= 10000 ? ms : 1500)
  const signal = consent ? AbortSignal.any([timeout, consent.signal]) : timeout
  const stopped = new Promise<never>((_, reject) =>
    signal.addEventListener('abort', () => reject(Error('Provedor indisponível')), { once: true }),
  )
  const result = response.parse(await Promise.race([provider.organize(Object.freeze(safe), signal), stopped]))
  if (signal.aborted || !authorized() || new Set(result.order).size !== safe.length)
    throw Error('Ordem inválida')
  return result.order
}
export async function sectionOrder(
  providers: { local?: Provider; external?: Provider } = {},
  consent?: Consent,
) {
  for (const provider of [providers.local, providers.external]) {
    if (!provider) continue
    try {
      return await organize(careSections, provider, consent)
    } catch {
      /* A consulta continua sem geração. */
    }
  }
  return [...careSections]
}
