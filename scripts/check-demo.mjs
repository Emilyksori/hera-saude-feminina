import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { synthetic } from '../dist/insights-demo.js'
import { dashboard, geography } from '../dist/territory.js'

const load = async (name) => JSON.parse(await readFile('dist/demo/demo-' + name + '.json', 'utf8'))
const { last, first, reference } = await load('index')
const geo = await geography()
const population = synthetic(geo.places, reference)
for (const month of [first, last]) {
  const country = await load(month + '-BR')
  assert.deepEqual(
    country.dashboard,
    JSON.parse(JSON.stringify(dashboard(population, { month }, reference, geo, true))),
  )
  const { dashboard: state, details } = await load(month + '-SP')
  assert.deepEqual(
    state,
    JSON.parse(JSON.stringify(dashboard(population, { month, uf: 'SP' }, reference, geo, true))),
  )
  for (const city of [Object.keys(details).find((k) => k !== 'empty'), '355220']) {
    const expected = dashboard(population, { month, uf: 'SP', city }, reference, geo, true)
    const { stats, groups, series } = expected
    assert.deepEqual(details[city] ?? details.empty, { stats, groups, series })
  }
}
console.log('Agregados de Brasil, SP e municípios conferidos com o motor original.')
