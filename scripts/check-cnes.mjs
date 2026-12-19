// Validação separada da regressão. Sem acesso a contas.
import assert from 'node:assert/strict'
import { catalog } from '../backend/src/localiza.ts'
const source = catalog()
const { summary, cities } = await source.cities()
const ids = new Set(),
  states = new Set()
let covered = 0,
  largest = 0
console.log(summary)
for (const { id, uf, name } of cities) {
  const items = await source.units(id)
  largest = Math.max(largest, items.length)
  if (items.length) {
    covered++
    states.add(uf)
  }
  for (const item of items) {
    assert(item.name && item.kinds.length && /^\d{7}$/.test(item.id) && !ids.has(item.id))
    ids.add(item.id)
  }
  if (['355220', '350950', '130260', '261160', '530010', '431490'].includes(id)) {
    console.log(uf, name, items.length, items.find((x) => x.kinds.includes('UBS'))?.name)
    assert(items.length)
  }
}
assert.equal(ids.size, summary.total)
assert.equal(states.size, 27)
assert.equal(covered, summary.cities)
console.log({ covered, largest, municipalities: cities.length, unique: ids.size })
