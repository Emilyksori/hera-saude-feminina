// Após npm run build. Somente catálogo público e gerador sintético local.
import { synthetic } from '../dist/insights-demo.js'
import { dashboard, geography } from '../dist/observatory.js'
import { today } from '../dist/db.js'
import { calculate } from '../dist/indicator-engine.js'
import assert from 'node:assert/strict'
const geo = await geography(),
  now = today(),
  month = now.slice(0, 7)
const start = performance.now(),
  people = synthetic(geo.places, now),
  elapsed = performance.now() - start
const size = Buffer.byteLength(JSON.stringify(people))
const rss = () => Math.round(process.memoryUsage().rss / 1048576)
const stats = (xs) => {
  xs.sort((a, b) => a - b)
  return { amostras: xs.length, medianaMs: +((xs[9] + xs[10]) / 2).toFixed(2), p95Ms: +xs[18].toFixed(2) }
}
async function measure(fn) {
  const samples = []
  for (let i = 0; i < 21; i++) {
    const t = performance.now()
    await fn()
    if (i) samples.push(performance.now() - t)
  }
  return stats(samples)
}
const report = {
  data: now,
  node: process.version,
  semente: 707,
  pessoas: people.length,
  ufs: new Set(people.map((p) => geo.places.get(p.city))).size,
  geracaoMs: +elapsed.toFixed(2),
  bytesJSON: size,
  rssComBaseMiB: rss(),
}
assert.equal(report.ufs, 27)
const query = () => calculate(people, month, now, geo.places)
const panel = () => dashboard(people, { month }, now, geo, true)
report.consultaMensal = await measure(query)
report.painelSeisMeses = await measure(panel)
report.bytesResposta = Buffer.byteLength(JSON.stringify(panel()))
report.picoProcessoMiB = +(process.resourceUsage().maxRSS / 1024).toFixed(1)
if (process.argv.includes('--http')) {
  const base = 'http://127.0.0.1:3300/api/'
  assert.equal((await (await fetch(base + 'health/db')).json()).test, true)
  const queryAuthorization = panel().stats.authorized
  report.httpLocal = await measure(async () => {
    const res = await fetch(base + 'demo/observatory?month=' + month)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.demo, true)
    assert.equal(body.stats.authorized, queryAuthorization)
  })
}
console.log(JSON.stringify(report, null, 2))
