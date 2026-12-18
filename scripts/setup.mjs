import { randomBytes } from 'node:crypto'
import { writeFileSync, readFileSync } from 'node:fs'
const config = readFileSync('.env.example', 'utf8').replaceAll(
  /=GERAR/g,
  () => '=' + randomBytes(32).toString('hex'),
)
try {
  writeFileSync('.env', config, { flag: 'wx', mode: 0o600 })
} catch (e) {
  if (e.code !== 'EEXIST') throw e
  console.log('.env existente preservado')
}
