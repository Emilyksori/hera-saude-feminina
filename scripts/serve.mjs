import { createServer, request } from 'node:http'
import { watch } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join, extname } from 'node:path'
const root = fileURLToPath(new URL('../public/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.traineddata': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
}
export function makeServer() {
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('X-Frame-Options', 'DENY')
    if (!req.url.startsWith('/api/'))
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      )
    if (req.url.startsWith('/api/')) {
      const target = new URL(process.env.BACKEND_URL || 'http://127.0.0.1:4000')
      const upstream = request(
        {
          hostname: target.hostname,
          port: target.port,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            'x-real-ip':
              process.env.TRUST_CADDY === '1'
                ? req.headers['x-forwarded-for'] || req.socket.remoteAddress
                : req.socket.remoteAddress,
          },
        },
        (response) => {
          res.writeHead(response.statusCode, response.headers)
          response.pipe(res)
        },
      )
      res.once('close', () => {
        if (!res.writableFinished) upstream.destroy()
      })
      upstream.setTimeout(req.url === '/api/ai/generate' ? 65000 : 30000, () => upstream.destroy())
      upstream.on('error', () => {
        if (!res.headersSent) res.writeHead(503)
        res.end()
      })
      req.pipe(upstream)
      return
    }
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    const path = req.url.split('?')[0]
    if (path === '/conheca' || path === '/conheca/') return res.writeHead(302, { Location: '/' }).end()
    if (process.env.HERA_WATCH === '1') {
      if (path === '/_dev/reload') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' })
        res.write(': conectado\n\n')
        const changes = watch(root, () => res.write('data: reload\n\n'))
        res.on('close', () => changes.close())
        return
      }
      res.setHeader('X-Hera-Watch', '1')
    }
    if (path === '/healthz') return res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok')
    const rel = path === '/' ? 'index.html' : path.slice(1)
    const publicAsset = /^(ocr\/)?[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(rel)
    const pharmacyCatalog = /^farmacia-popular\/[A-Z]{2}\.json$/.test(rel)
    if (!publicAsset && !pharmacyCatalog) return res.writeHead(404).end()
    try {
      const buf = await readFile(join(root, rel))
      res.writeHead(200, {
        'Content-Type': types[extname(rel)] || 'application/octet-stream',
        'Content-Length': buf.length,
      })
      res.end(req.method === 'HEAD' ? undefined : buf)
    } catch {
      res.writeHead(404).end()
    }
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1',
    port = Number(process.env.PORT || 3000)
  makeServer().listen(port, host, () => console.log('HERA http://' + host + ':' + port))
}
