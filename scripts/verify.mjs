import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const base = new URL(process.argv[2] || 'http://127.0.0.1:3000/')
const hash = (b) => createHash('sha256').update(b).digest('hex')
for (const f of [
  'index.html',
  'style.css',
  'experience.css',
  'premium.css',
  'manrope-latin.woff2',
  'sora-latin.woff2',
  'cormorant-garamond-latin.woff2',
  'manrope-OFL.txt',
  'sora-OFL.txt',
  'cormorant-garamond-OFL.txt',
  'experience.js',
  'feelings.js',
  'body-map.js',
  'juntas.webp',
  'hera.webmanifest',
  'hera-icon-192.png',
  'hera-icon-512.png',
  'hera-touch.png',
  'account.js',
  'support.js',
  'network.js',
  'network.css',
  'support-guide.js',
  'community.js',
  'devices.css',
  'devices.js',
  'device-ocr.js',
  'device-parser.js',
  'device-import.js',
  'device-files.js',
  'device-lab.js',
  'device-worker.js',
  'device-data.js',
  'bloom.js',
  'bloom-art.js',
  'bloom.css',
  'app.js',
  'sus.js',
  'jornada.js',
  'calendario.js',
  'localiza.js',
  'gestao.js',
  'barreiras.js',
  'insights.css',
  'uf-ibge.json',
  'care.js',
  'hera-ai.js',
  'visao.js',
  'vision-parser.js',
  'vision-reader.js',
  'vision-charts.js',
  'ocr/por.traineddata',
  'ocr/pdf.min.mjs',
  'ocr/pdf.worker.min.mjs',
  'ocr/tesseract.min.js',
  'ocr/worker.min.js',
  'ocr/tesseract-core-lstm.js',
  'ocr/tesseract-core-lstm.wasm',
  'ocr/eng.traineddata',
]) {
  const r = await fetch(new URL(f === 'index.html' ? '/' : '/' + f, base), {
    signal: AbortSignal.timeout(30000),
  })
  if (!r.ok || hash(Buffer.from(await r.arrayBuffer())) !== hash(await readFile('public/' + f)))
    throw Error('Versão divergente ou indisponível em ' + f)
  if (f.endsWith('.wasm') && !r.headers.get('content-type')?.includes('application/wasm'))
    throw Error('MIME incorreto do WASM')
  if (f.endsWith('.woff2') && !r.headers.get('content-type')?.includes('font/woff2'))
    throw Error('MIME incorreto da fonte')
  console.log('OK', f)
}
