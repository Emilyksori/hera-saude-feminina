import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const resources = new Map([
  ['/qa/dashboard/', ['dashboard/index.html', 'text/html; charset=utf-8']],
  ['/qa/dashboard/style.css', ['dashboard/style.css', 'text/css; charset=utf-8']],
  ['/qa/dashboard/dashboard.js', ['dashboard/dashboard.js', 'text/javascript; charset=utf-8']],
  ['/qa/casos-de-teste/catalogo.json', ['casos-de-teste/catalogo.json', 'application/json']],
  ['/qa/relatorios/resultado.json', ['relatorios/resultado.json', 'application/json']],
  ['/public/manrope-latin.woff2', ['../public/manrope-latin.woff2', 'font/woff2']],
])

const port = Number(process.env.HERA_QA_DASHBOARD_PORT || 8088)
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Porta de dashboard inválida.')

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' }).end()
    return
  }
  const pathname = new URL(request.url, 'http://localhost').pathname
  if (pathname === '/' || pathname === '/qa/dashboard') {
    response.writeHead(302, { Location: '/qa/dashboard/' }).end()
    return
  }
  const resource = resources.get(pathname)
  if (!resource) {
    response.writeHead(404).end()
    return
  }
  try {
    const [path, type] = resource
    const data = await readFile(new URL(path, import.meta.url))
    response.writeHead(200, { 'Content-Type': type }).end(data)
  } catch {
    response.writeHead(500).end()
  }
}).listen(port, '127.0.0.1', () => console.log(`Dashboard em http://127.0.0.1:${port}/qa/dashboard/`))
