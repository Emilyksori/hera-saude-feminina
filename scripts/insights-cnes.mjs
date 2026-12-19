import { catalog } from '../backend/src/localiza.ts'
import { writeFile } from 'node:fs/promises'
const source = catalog(),
  { summary, cities } = await source.cities()
const counts = {}
for (const c of cities) counts[c.id] = (await source.units(c.id)).length
if (Object.values(counts).reduce((a, b) => a + b, 0) !== summary.total) throw Error('Catálogo inconsistente')
await writeFile('backend/data/cnes-counts.json', JSON.stringify({ date: summary.date, counts }) + '\n')
