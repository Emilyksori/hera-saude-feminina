import { open } from 'node:fs/promises'
import { gunzip } from 'node:zlib'
import { promisify } from 'node:util'
import { z } from 'zod'

const inflate = promisify(gunzip)
type Directory = {
  summary: { date: string; total: number }
  index: Record<string, [string, string, number, number]>
}
type Unit = {
  id: string
  name: string
  kinds: string[]
  area: string
  point: [number, number] | null
  address: string
  phone: string
  shift: string
  services: string[]
}
const digits = (n: number) => z.string().regex(new RegExp('^\\d{' + n + '}$'))
export const favoriteInput = z.strictObject({ city: digits(6), cnes: digits(7), active: z.boolean() })
export const cityInput = z.strictObject({ city: digits(6) })

export function catalog(path = 'backend/data/cnes.pack') {
  let directory: Directory | undefined
  async function read(start: number, length: number) {
    const f = await open(path, 'r')
    try {
      const buffer = Buffer.alloc(length)
      const { bytesRead } = await f.read(buffer, 0, length, start)
      if (bytesRead !== length) throw Error('Catálogo incompleto')
      return buffer
    } finally {
      await f.close()
    }
  }
  async function metadata() {
    if (!directory) {
      const f = await open(path, 'r')
      let size
      try {
        size = (await f.stat()).size
      } finally {
        await f.close()
      }
      const length = (await read(size - 4, 4)).readUInt32BE()
      if (length > 1000000) throw Error('Índice inválido')
      directory = JSON.parse((await read(size - 4 - length, length)).toString()) as Directory
    }
    return directory
  }
  return {
    async cities() {
      const { summary, index } = await metadata()
      return { summary, cities: Object.entries(index).map(([id, [uf, name]]) => ({ id, uf, name })) }
    },
    async units(city: string): Promise<Unit[]> {
      const row = (await metadata()).index[city]
      if (!row) return []
      const [, , offset, length] = row
      return JSON.parse((await inflate(await read(offset, length), { maxOutputLength: 2000000 })).toString())
    },
  }
}
