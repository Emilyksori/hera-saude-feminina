// Laboratório exclusivo de demonstração em loopback, sem cadastro automático.
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const env = { ...process.env }
const endpoint =
  env.DOCKER_HOST ||
  execFileSync('docker', ['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'], {
    encoding: 'utf8',
  }).trim()
if (!endpoint.startsWith('unix://') || (env.DOCKER_CONTEXT && env.DOCKER_HOST))
  throw Error('Use somente um Docker local via socket Unix.')
const stop = process.argv[2] === 'stop'
if (process.argv[2] && !stop) throw Error('Use npm run lab:devices ou npm run lab:devices -- stop.')
const config = '.env.devices-lab'
if (!stop) {
  const password = () => randomBytes(32).toString('hex')
  try {
    writeFileSync(
      new URL('../' + config, import.meta.url),
      'POSTGRES_PASSWORD=' + password() + '\nAPP_DB_PASSWORD=' + password() + '\n',
      { flag: 'wx', mode: 0o600 },
    )
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
}
for (const key of ['POSTGRES_PASSWORD', 'APP_DB_PASSWORD', 'COMPOSE_FILE', 'COMPOSE_PROFILES'])
  delete env[key]
Object.assign(env, {
  APP_ORIGIN: 'http://localhost:3500',
  HERA_TEST: '1',
  SMTP_URL: '',
  MAIL_FROM: '',
  CARE_LOCAL_AI: 'false',
  ALLOW_REMOTE_AI: 'false',
})
const files = [
  'compose.yaml',
  'compose.override.yaml',
  'compose.devices-lab.yaml',
  'compose.demo.yaml',
  'compose.training.yaml',
]
const args = ['compose', '--env-file', config, '-p', 'hera-devices-lab', ...files.flatMap((f) => ['-f', f])]
execFileSync(
  'docker',
  [
    ...args,
    ...(stop ? ['stop'] : ['up', '-d', env.HERA_REUSE_LOCAL === '1' ? '--no-build' : '--build', '--wait']),
  ],
  {
    cwd,
    env,
    stdio: 'inherit',
  },
)
if (!stop) {
  const base = env.APP_ORIGIN
  const health = await (await fetch(base + '/api/health/db')).json()
  const spec = await (await fetch(base + '/api/docs/json')).json()
  if (!health.test || !spec.paths?.['/api/devices']) throw Error('Laboratório não confirmado.')
  console.log('HERA Devices · apenas contas fictícias · ' + base)
}
