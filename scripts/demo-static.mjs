// Apenas o catálogo público e o gerador determinístico. Não carregar Prisma, dotenv ou sessões.
import { mkdir, writeFile } from 'node:fs/promises'
import { calculate, monthsBefore, rows, summary } from '../dist/indicator-engine.js'
import { synthetic } from '../dist/insights-demo.js'
import { assemble, geography } from '../dist/territory.js'

const now = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date())
const last = now.slice(0, 7)
const first = monthsBefore(last, 11)
const geo = await geography()
const data = synthetic(geo.places, now)
await mkdir('dist/demo', { recursive: true })
const save = (name, value) => writeFile('dist/demo/demo-' + name + '.json', JSON.stringify(value))

// Reutilizar só as células já protegidas, com as mesmas supressões da consulta completa.
for (const uf of [undefined, ...geo.states]) {
  const history = []
  for (let back = 16; back >= 0; back--) {
    const month = monthsBefore(last, back)
    const result = calculate(data, month, now, geo.places, uf)
    history.push({ month, regions: result.regions })
    if (history.length > 6) history.shift()
    if (month < first) continue
    const series = (code) =>
      history.map(({ month, regions }) => ({ month, stats: summary(regions.get(code) ?? {}) }))
    const dashboard = assemble({ month, uf }, now, geo, true, result, series(uf || 'BR'))
    const details = {}
    if (uf) {
      for (const { code } of dashboard.cities) {
        if (!history.some((h) => h.regions.has(code))) continue
        const cell = result.regions.get(code) ?? {}
        details[code] = { stats: summary(cell), groups: rows(cell), series: series(code) }
      }
      details.empty = { stats: summary({}), groups: rows({}), series: series('empty') }
    }
    await save(month + '-' + (uf || 'BR'), { dashboard, details })
  }
}
await save('index', { first, last, reference: now })
console.log('Demonstração sintética gerada', first, last, geo.states.length, 'UFs')
