import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
if (!process.env.DATABASE_URL) throw Error('Configure DATABASE_URL')
export const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    max: 8,
    connectionTimeoutMillis: 3000,
    statement_timeout: 8000,
  }),
})
export const error = (statusCode: number, message: string) =>
  Object.assign(new Error(message), { statusCode, public: true })
export const audit = (userId: string, action: string) => db.access.create({ data: { userId, action } })
export const today = (instant = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(instant)
