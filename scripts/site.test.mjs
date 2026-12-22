import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeServer } from './serve.mjs'
import { readFile, readdir } from 'node:fs/promises'
import { Script } from 'node:vm'
import { once } from 'node:events'
import { join, relative } from 'node:path'
test('Scripts da interface têm sintaxe válida', async () => {
  for (const f of [
    'account',
    'experience',
    'feelings',
    'body-map',
    'app',
    'sus',
    'localiza',
    'jornada',
    'calendario',
    'visao',
    'support',
    'network',
    'support-guide',
    'community',
    'gestao',
    'barreiras',
    'care',
    'hera-ai',
  ])
    new Script(await readFile('public/' + f + '.js', 'utf8'))
})
test('Servidor entrega os arquivos da HERA e do OCR', async (t) => {
  const s = makeServer().listen(0, '127.0.0.1')
  await once(s, 'listening')
  t.after(() => s.close())
  const base = 'http://127.0.0.1:' + s.address().port
  const home = await (await fetch(base)).text()
  assert.match(home, /HERA/)
  for (const [, f] of home.matchAll(/(?:href|src)="([^"]+)"/g))
    assert.equal((await fetch(base + '/' + f)).status, 200, f)
  for (const file of await readdir('public', { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const f = relative('public', join(file.parentPath, file.name))
    const r = await fetch(base + '/' + f)
    assert.equal(r.status, 200, f)
    if (f.endsWith('.wasm')) assert.equal(r.headers.get('content-type'), 'application/wasm')
    assert.deepEqual(Buffer.from(await r.arrayBuffer()), await readFile('public/' + f))
  }
  assert.equal(await (await fetch(base + '/healthz')).text(), 'ok')
  for (const f of ['.env', 'package.json', 'scripts/serve.mjs', 'inexistente', '%2e%2e%2f.env'])
    assert.equal((await fetch(base + '/' + f)).status, 404)
  assert.equal((await fetch(base, { method: 'POST' })).status, 405)
})
test('Vision serve módulos PDF locais com MIME de JavaScript', async (t) => {
  const s = makeServer().listen(0, '127.0.0.1')
  t.after(() => s.close())
  await once(s, 'listening')
  for (const file of ['pdf.min.mjs', 'pdf.worker.min.mjs']) {
    const response = await fetch('http://127.0.0.1:' + s.address().port + '/ocr/' + file, { method: 'HEAD' })
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /javascript/)
  }
})
