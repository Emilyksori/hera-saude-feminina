import { build } from './server.js'
const app = await build()
await app.listen({ port: Number(process.env.API_PORT || 4000), host: process.env.API_HOST || '127.0.0.1' })
for (const event of ['SIGINT', 'SIGTERM'])
  process.once(event, async () => {
    await app.close()
    process.exit(0)
  })
