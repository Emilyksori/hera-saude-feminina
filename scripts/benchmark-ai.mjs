// Inferência real. Massa inteiramente sintética, sem acesso a contas.
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { strict as assert } from 'node:assert'
import { draft } from '../backend/src/ai-draft.ts'
import { chatRequest, exchange, model } from '../backend/src/ollama.ts'
const base = process.env.HOME + '/.local/share/hera-ai'
const socket = base + '/run/ollama.sock'
const origin = 'http://localhost:3300'
const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim()
const round = (n) => Math.round(n * 100) / 100
const median = (xs) => {
  const a = [...xs].sort((a, b) => a - b)
  return round((a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2)
}
const mib = (n) => round(n / 1048576)
const event = {
  type: 'Cólica',
  id: 1,
  date: '2026-01-10',
  pain: 0,
  duration: '1',
  impact: 'Sem impacto',
  phase: null,
}
const events = [
  event,
  { ...event, id: 2, date: '2026-01-11', pain: 6, duration: '2', impact: 'Faltei à aula' },
  { ...event, id: 3, date: '2026-01-11', type: 'Cansaço', pain: null, duration: '', impact: '' },
]
const reading = {
  name: 'Glicose',
  value: '4,5',
  date: '2026-01-11',
  unit: 'mmol/L',
  position: 0,
  ref: '',
  readValue: null,
  readUnit: null,
  origin: null,
}
const measurements = []
const ps = async () => (await (await fetch('http://127.0.0.1:11434/api/ps')).json()).models
async function latency() {
  const now = performance.now()
  const status = await (await fetch(origin + '/api/health/db', { signal: AbortSignal.timeout(3000) })).json()
  assert.equal(status.test, true)
  return performance.now() - now
}
function sample() {
  const [vram, gpu] = run(
    'nvidia-smi',
    '--query-gpu=memory.used,utilization.gpu',
    '--format=csv,noheader,nounits',
    '-i',
    '0',
  )
    .split(',')
    .map(Number)
  const values = Object.fromEntries(
    run('systemctl', '--user', 'show', 'hera-ollama.service', '-p', 'MemoryCurrent', '-p', 'CPUUsageNSec')
      .split('\n')
      .map((s) => s.split('=')),
  )
  const ram = mib(values.MemoryCurrent)
  const cpu = Number(values.CPUUsageNSec)
  assert([ram, cpu, gpu, vram].every(Number.isFinite))
  return { vram, gpu, ram, cpu, at: performance.now() }
}
assert.equal(process.env.HERA_TEST, '1')
await latency()
assert(
  !(await ps()).some((m) => m.name === model),
  'Aguarde a liberação do modelo para medir partida a frio.',
)
const initial = sample(),
  baseline = []
for (let i = 0; i < 15; i++) baseline.push(await latency())
const samples = [],
  during = []
let measuring = true
const monitor = (async () => {
  while (measuring) {
    samples.push(sample())
    during.push(await latency())
    await delay(300)
  }
})()
try {
  for (const goal of [
    'summary',
    'consultation',
    'explain',
    'summary',
    'consultation',
    'explain',
    'summary',
  ]) {
    const plan = draft(goal, events, [reading])
    const start = performance.now()
    const response = await exchange(
      socket,
      '/api/chat',
      AbortSignal.timeout(120000),
      chatRequest(plan.prompt),
    )
    const elapsed = round(performance.now() - start)
    const output = JSON.parse(response.message.content)
    const text = plan.validate(output)
    assert.equal(response.done_reason, 'stop')
    assert(!response.message.thinking)
    for (const term of [
      '3 registros',
      '2 dias',
      '3/10',
      '6/10',
      '1,5 h',
      '4,5 mmol/L',
      'Cólica',
      'Cansaço',
      '1 dia com impacto',
    ])
      assert(text.includes(term), term)
    if (goal === 'consultation') assert(text.includes('?'))
    const row = {
      goal,
      elapsedMs: elapsed,
      loadMs: round(response.load_duration / 1e6),
      outputTokens: response.eval_count,
      tokensSec: round((response.eval_count * 1e9) / response.eval_duration),
      syntheticOutput: text,
    }
    measurements.push(row)
    console.error(goal, elapsed, 'ms')
  }
} finally {
  measuring = false
  await monitor
}
const last = sample()
const modelState = (await ps()).find((m) => m.name === model)
assert(modelState?.size_vram > 0)
const max = (k) => Math.max(...samples.map((s) => s[k]))
const data = {
  model,
  modelState,
  initial: { ramMiB: initial.ram, vramMiB: initial.vram },
  samples: samples.length,
  peakRAMMiB: max('ram'),
  peakVRAMMiB: max('vram'),
  peakGpuPercent: max('gpu'),
  meanGpuPercent: round(samples.reduce((s, t) => s + t.gpu, 0) / samples.length),
  cpuPercentOneCore: round((100 * (last.cpu - initial.cpu)) / 1e6 / (last.at - initial.at)),
  health: {
    baselineP50Ms: median(baseline),
    duringP50Ms: median(during),
    duringMaxMs: round(Math.max(...during)),
    requests: during.length,
  },
  firstResponseMs: measurements[0].elapsedMs,
  firstLoadMs: measurements[0].loadMs,
  warmP50Ms: median(measurements.slice(1).map((m) => m.elapsedMs)),
  medianTokensSec: median(measurements.map((m) => m.tokensSec)),
  diskMiB: Object.fromEntries(
    ['v0.40.24', 'models'].map((dir) => [dir, Number(run('du', '-sm', base + '/' + dir).split(/\s/)[0])]),
  ),
  measurements,
}
console.log(JSON.stringify(data, null, 2))
