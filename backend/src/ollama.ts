import { request } from 'node:http'
import { z } from 'zod'

export const model = 'qwen3:4b'
export class InvalidResponse extends Error {}
export type Prompt = { instruction: string; format: Record<string, unknown> }
export interface LocalModel {
  ready(signal: AbortSignal): Promise<boolean>
  write(prompt: Prompt, signal: AbortSignal): Promise<unknown>
}

// Exclusivamente socket Unix. Não seguir redirects, usar proxy HTTP ou aceitar URL do cliente.
export function exchange(
  socketPath: string,
  path: '/api/tags' | '/api/chat',
  signal: AbortSignal,
  payload?: object,
) {
  return new Promise<unknown>((resolve, reject) => {
    const req = request(
      {
        socketPath,
        path,
        signal,
        agent: false,
        method: payload ? 'POST' : 'GET',
        headers: { Host: 'localhost', 'Content-Type': 'application/json' },
      },
      (res) => {
        const chunks: Buffer[] = []
        let size = 0
        res.on('error', reject)
        res.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > 65536) res.destroy(new InvalidResponse('Resposta excedeu o limite'))
          else chunks.push(chunk)
        })
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(Error('Resposta indisponível'))
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
          } catch {
            reject(new InvalidResponse())
          }
        })
      },
    )
    req.on('error', reject)
    req.end(payload ? JSON.stringify(payload) : undefined)
  })
}
export function chatRequest(prompt: Prompt) {
  return {
    model,
    stream: false,
    think: false,
    keep_alive: '5m',
    format: prompt.format,
    messages: [
      {
        role: 'system',
        content:
          'Escreva em português brasileiro para uma pessoa que revisa seus registros. Use a gramática do esquema JSON. Preserve cada marcador em maiúsculas. Não calcule, não crie fatos, não diagnostique, não recomende tratamentos nem chame ferramentas.',
      },
      { role: 'user', content: prompt.instruction },
    ],
    options: { num_ctx: 4096, num_predict: 512, temperature: 0.35 },
  }
}
const answer = z.object({
  model: z.literal(model),
  done: z.literal(true),
  done_reason: z.literal('stop'),
  message: z.object({
    role: z.literal('assistant'),
    content: z.string().max(5000),
    tool_calls: z.never().optional(),
    thinking: z.literal('').optional(),
  }),
})
export function localModel(): LocalModel | undefined {
  const path = process.env.HERA_OLLAMA_SOCKET
  if (
    process.env.CARE_LOCAL_AI !== 'true' ||
    !path?.startsWith('/') ||
    (process.env.HERA_OLLAMA_MODEL ?? model) !== model
  )
    return
  return {
    async ready(signal) {
      const r = z
        .object({ models: z.array(z.object({ name: z.string() })) })
        .parse(await exchange(path, '/api/tags', signal))
      return r.models.some((m) => m.name === model)
    },
    async write(prompt, signal) {
      const data = await exchange(path, '/api/chat', signal, chatRequest(prompt))
      try {
        return JSON.parse(answer.parse(data).message.content)
      } catch {
        throw new InvalidResponse()
      }
    },
  }
}
