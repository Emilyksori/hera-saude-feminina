import { spawn } from 'node:child_process'
process.env.HERA_WATCH = '1'
const services = [
  ['--watch', 'scripts/serve.mjs'],
  ['--watch', '--import', 'tsx', 'backend/src/index.ts'],
].map((args) => spawn(process.execPath, args, { stdio: 'inherit' }))
for (const service of services) service.on('exit', () => services.forEach((s) => s.kill()))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => services.forEach((s) => s.kill()))
