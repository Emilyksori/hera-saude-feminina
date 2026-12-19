import { z } from 'zod'
import { InvalidResponse, localModel, type LocalModel, type Prompt } from './ollama.js'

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

// Um serviço por processo, sem fila. A recusa nunca impede a leitura do Care.
export function localWriter(
  provider: LocalModel | undefined = localModel(),
  timeout = Number(process.env.HERA_AI_TIMEOUT_MS),
) {
  const budget = Number.isInteger(timeout) && timeout > 0 && timeout <= 60000 ? timeout : 45000
  let busy = false
  const calls = new Map<string, { n: number; until: number }>()
  async function ready() {
    if (!provider) return false
    try {
      return await provider.ready(AbortSignal.timeout(1500))
    } catch {
      return false
    }
  }
  return {
    ready,
    async generate<T>(user: string, prompt: Prompt, signal: AbortSignal, validate: (value: unknown) => T) {
      if (signal.aborted) return { reason: 'cancelled' } as const
      if (!provider) return { reason: 'offline' } as const
      if (busy) return { reason: 'busy' } as const
      const now = Date.now()
      for (const [key, counter] of calls) if (counter.until <= now) calls.delete(key)
      const counter = calls.get(user) ?? { n: 0, until: now + 60000 }
      calls.set(user, counter)
      if (++counter.n > 6) return { reason: 'limit' } as const
      busy = true
      const deadline = AbortSignal.timeout(budget)
      const stop = AbortSignal.any([signal, deadline])
      try {
        const cancelled = new Promise<never>((_, reject) =>
          stop.addEventListener('abort', () => reject(Error('Interrompido')), { once: true }),
        )
        const value = await Promise.race([provider.write(prompt, stop), cancelled])
        stop.throwIfAborted()
        try {
          return { text: validate(value) } as const
        } catch {
          return { reason: 'invalid' } as const
        }
      } catch (err) {
        if (err instanceof InvalidResponse) return { reason: 'invalid' } as const
        return { reason: signal.aborted ? 'cancelled' : deadline.aborted ? 'timeout' : 'offline' } as const
      } finally {
        busy = false
      }
    },
  }
}
