import { chromium } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const origin = process.env.HERA_QA_ORIGIN || 'http://localhost:3400'
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.equal((await (await fetch(origin + '/api/health/db')).json()).test, true)
const dir = process.env.HERA_QA_EVIDENCE || 'qa/evidencias/hera-bloom'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch()
const sessions = [],
  errors = [],
  log = [],
  duration = {}
const report = (s) => {
  console.log(s)
  log.push(s)
}
const headers = { origin, 'X-Hera': '1' }
const button = (p, name) => p.getByRole('button', { name, exact: true }).last().click()
const field = (p, name) => p.locator('dialog [name="' + name + '"]').first()
const capture = async (p, file, fullPage = false) => {
  await p.evaluate(() => window.scrollTo(0, 0))
  await p.screenshot({ path: dir + '/' + file + '.png', animations: 'disabled', fullPage })
}
async function login(name, role) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    timezoneId: 'America/Sao_Paulo',
    locale: 'pt-BR',
  })
  const password = randomUUID(),
    email = randomUUID() + '@example.com'
  const response = await context.request.post(origin + '/api/register', {
    headers,
    data: {
      email,
      password,
      role,
      accepted: true,
      insights: false,
      profile: { name, nick: name, birth: '', photo: '', city: '' },
      preferences: {
        theme: 3,
        goals: [0],
        mode: 0,
        settings: {
          order: [0, 1, 2],
          cycle: null,
          method: 'Não informado',
          since: '',
          due: '',
          delivery: '',
          prep: {},
          plan: 0,
          saved: [],
          tasks: [],
          blocks: [0, 1, 2, 3],
        },
      },
    },
  })
  assert.equal(response.ok(), true, 'Cadastro de teste HTTP ' + response.status())
  sessions.push({ context, password, email })
  const p = await context.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', (e) => {
    console.error(e.message, e.stack?.split('\n')[1]?.split('?')[0])
    errors.push(e.name)
  })
  p.on('dialog', (d) => d.accept())
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status())
  })
  await p.goto(origin)
  duration['carga' + role] ??= await p.evaluate(() =>
    Math.round(performance.getEntriesByType('navigation')[0].duration),
  )
  return p
}
const op = (p, o, v) =>
  p
    .locator('[data-bo="' + o + '"]' + (v === undefined ? '' : '[data-val="' + v + '"]'))
    .last()
    .click()
const enter = async (p) => {
  await button(p, 'Bloom')
  await p.locator('.bscene').waitFor()
}
const get = async (p) => (await p.request.get(origin + '/api/bloom')).json()
const push = async (p, o, v) => {
  const r = p.waitForResponse((r) => r.url().endsWith('/api/bloom') && r.request().method() === 'POST')
  await op(p, o, v)
  assert.equal((await r).status(), 200)
  await p.waitForTimeout(180)
}
const settle = async (p) => p.waitForFunction(() => !document.querySelector('aside').textContent)
async function snap(p, file, selector = '.bhero') {
  await settle(p)
  if (selector === '.bhero')
    await p.locator('.bhero').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  if (selector)
    await p
      .locator(selector)
      .first()
      .screenshot({ path: dir + '/' + file + '.png', animations: 'disabled' })
  else await capture(p, file, true)
}
const submit = async (p) => {
  await p.locator('dialog [type=submit]').click()
  await p.locator('dialog[open]').waitFor({ state: 'hidden' })
}

try {
  const p = await login('Flora', 'USER')
  await enter(p)
  assert.equal((await get(p)).entries.length, 0)
  await snap(p, 'vazio', null)
  await op(p, 'entry')
  await field(p, 'qty').fill('3')
  await field(p, 'city').fill('Sorocaba')
  await field(p, 'status').selectOption('Declarada')
  await snap(p, 'doacao', 'dialog')
  await button(p, 'Revisar')
  await push(p, 'confirm')
  await snap(p, 'semente', '.bhero')
  await p.locator('#bdest').selectOption('3,3')
  await op(p, 'place')
  await push(p, 'commit')
  await snap(p, 'uma-planta')
  await op(p, 'edit')
  await op(p, 'inventory')
  await op(p, 'detail', 'badge-pedra')
  await op(p, 'move', 'badge-pedra')
  await p.locator('.bscene').click({ position: { x: 175, y: 92 } })
  await op(p, 'undo')
  await op(p, 'cancel')
  assert(!(await get(p)).items.find((i) => i.id === 'badge-pedra').at)
  report('Toque alternativo, desfazer e cancelar sem persistir a pedra.')

  const first = (await get(p)).entries[0].id
  const state = async () => (await get(p)).items.find((i) => i.id === first)
  assert.deepEqual((await state()).at, [3, 3])
  assert.equal((await state()).stage, 2)
  await op(p, 'list')
  await op(p, 'detail', first)
  await push(p, 'care', first + ':Regar')
  assert.equal((await state()).stage, 3)
  await snap(p, 'muda')
  await op(p, 'edit')
  const canvas = p.locator('.bscene')
  await canvas.scrollIntoViewIfNeeded()
  const bb = await canvas.boundingBox()
  const drag = async (x, y) =>
    p.mouse.move(bb.x + (bb.width * x) / 960, bb.y + (bb.height * y) / 680, { steps: 8 })
  await drag(480, 354)
  await p.mouse.down()
  await drag(608, 365)
  await p.mouse.up()
  await push(p, 'commit')
  assert.deepEqual((await state()).at, [4, 2])
  await op(p, 'auto')
  await snap(p, 'edicao')
  await push(p, 'commit')
  assert.deepEqual((await state()).at, [4, 2])
  await snap(p, 'automatico')
  await op(p, 'settings')
  await field(p, 'name').fill('Luz na mata')
  await submit(p)
  const before = await get(p)
  assert.equal(before.name, 'Luz na mata')
  const { password, email } = sessions[0]
  for (const [path, data] of [
    ['logout', {}],
    ['login', { email, password }],
  ]) {
    const r = await p.request.post(origin + '/api/' + path, { headers, data })
    assert.equal(r.ok(), true)
  }
  await p.reload()
  await enter(p)
  assert.deepEqual((await get(p)).items, before.items)
  await snap(p, 'persistencia')
  report(
    'Cadastro, entrega, broto, rega, muda, arraste (3,3 → 4,2), fixação, arranjo, nome e novo login preservados.',
  )
  const another = await login('Rosa', 'USER')
  await enter(another)
  assert(!(await get(another)).items.some((i) => i.id === first))
  await push(another, 'sample', '5')
  await push(another, 'commit')
  const five = await get(another)
  assert.equal(new Set(five.items.filter((i) => i.source === 'entry').map((i) => i.kind)).size, 5)
  assert(five.items.some((i) => i.kind === 'capivara' && i.at))
  await snap(another, 'cinco-especies')
  report('Segundo contexto sem o item da primeira conta. Cinco espécies de entrega, árvore bônus e capivara.')
  const a = await login('Flora', 'USER')
  await enter(a)
  await push(a, 'sample', '10')
  await push(a, 'commit')
  await snap(a, 'desenvolvido')
  await snap(a, 'mobile', null)
  for (const theme of [0, 1, 2, 3]) {
    await a.evaluate((t) => {
      document.body.dataset.theme = t
    }, theme)
    for (const width of [360, 390, 430, 768, 1280]) {
      await a.setViewportSize({ width, height: 900 })
      assert(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (width === 360) await snap(a, 'paleta-' + theme, '#bloom')
    }
  }
  report('Jardim em quatro paletas × cinco larguras sem overflow horizontal.')
  await snap(a, 'desktop', null)
  for (const section of [1, 2, 3, 4, 0]) {
    await op(a, 'tab', section)
    for (const width of [360, 390, 430, 768, 1280]) {
      await a.setViewportSize({ width, height: 900 })
      assert(
        await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'largura ' + width + ' seção ' + section,
      )
    }
  }
  report('As cinco seções cabem nas cinco larguras na paleta original.')
  await op(a, 'settings')
  await field(a, 'light').selectOption('Noite')
  await submit(a)
  await snap(a, 'noturno')
  await op(a, 'share')
  await button(a, 'Gerar imagem')
  await a.locator('dialog a[download]').waitFor()
  assert.equal(
    await a.locator('dialog img').evaluate(async (im) => {
      await im.decode()
      return im.naturalWidth
    }),
    1080,
  )
  await a.keyboard.press('Escape')
  await op(a, 'share')
  await field(a, 'format').selectOption('Stories')
  await button(a, 'Gerar imagem')
  await a.locator('dialog a[download]').waitFor()
  assert.deepEqual(
    await a.locator('dialog img').evaluate(async (im) => {
      await im.decode()
      return [im.naturalWidth, im.naturalHeight]
    }),
    [1080, 1920],
  )
  const download = a.waitForEvent('download')
  await a.locator('dialog a[download]').click()
  await (await download).saveAs(dir + '/stories.png')
  await a.keyboard.press('Escape')
  await op(a, 'inventory')
  await snap(a, 'inventario', 'dialog')
  await a.keyboard.press('Escape')
  await op(a, 'tab', 3)
  await snap(a, 'colecao', '#bloom')
  await op(a, 'tab', 2)
  await snap(a, 'apoio', '#bloom')
  await op(a, 'tab', 4)
  await a.locator('#bperiod').selectOption('Mês')
  await snap(a, 'grafico', '#bloom')
  await op(a, 'bar', 0)
  assert((await a.locator('dialog .bentry').count()) > 0)
  await a.keyboard.press('Escape')
  await op(a, 'goal')
  await field(a, 'name').fill('Cuidar')
  await submit(a)
  assert.equal((await get(a)).goals.length, 1)
  await op(a, 'tab', 0)
  await a.locator('#bperiod').selectOption('Tudo')
  report('Noite, imagem PNG, inventário, coleção, apoio, filtro mensal, barra e meta conferidos.')
  const data = await a.evaluate(async () => {
    const art = await import('/bloom-art.js')
    const profile = []
    for (const count of [10, 30, 50, 100]) {
      const all = Array.from({ length: count }, (_, j) => ({
        kind: art.plants[j % 7],
        id: String(j),
        stage: 5,
        at: null,
      }))
      const start = performance.now()
      const items = art.arrange(all)
      const arranged = performance.now()
      const c = document.createElement('canvas')
      c.width = 1440
      c.height = 1020
      const placed = art.paint(c, items, { light: 'Dia' })
      const initial = performance.now()
      let last = initial
      let work = 0
      for (let j = 0; j < 30; j++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const t = performance.now()
        art.paint(c, items, { edit: true, selected: items[0], preview: art.cells[j] })
        last = performance.now()
        work += last - t
      }
      profile.push({
        count,
        placed: placed.length,
        stored: count - placed.length,
        arrangeMs: +(arranged - start).toFixed(2),
        paintMs: +(initial - arranged).toFixed(2),
        previewMs: +(work / 30).toFixed(2),
        fps: +(30000 / (last - initial)).toFixed(1),
        heapMiB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null,
      })
    }
    return {
      profile,
      assets: performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/bloom.') || r.name.includes('/bloom-art.'))
        .map((r) => ({ file: r.name.split('/').pop(), ms: r.duration, bytes: r.decodedBodySize })),
    }
  })
  const full = await login('Mata', 'USER')
  await enter(full)
  await push(full, 'sample', '50')
  const request = full.waitForResponse((r) => r.url().endsWith('/api/bloom'))
  await op(full, 'commit')
  const result = await request
  await result.finished()
  assert.equal(result.status(), 200)
  data.saveMs = result.request().timing().responseEnd
  await snap(full, 'abundante')
  await op(full, 'inventory')
  await snap(full, 'excedentes', 'dialog')
  assert((await get(full)).items.some((i) => !i.at))
  await full.keyboard.press('Escape')
  await op(full, 'tab', 1)
  await op(full, 'product', 'Medicamentos')
  assert((await full.locator('#bwhere').innerText()).includes('Nenhum ponto'))
  await field(full, 'city').fill('Sorocaba')
  assert((await full.locator('#bwhere').innerText()).includes('Vital Brazil'))
  const image = await full.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 680
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'black'
    ctx.font = 'bold 48px Arial'
    ;[
      'Nome: AMOSTRA TESTE',
      '10 mg',
      'Fabricante: Laboratorio Teste',
      'Lote: ABC123',
      'Val: 12/2099',
    ].forEach((line, j) => ctx.fillText(line, 75, 100 + j * 108))
    return c.toDataURL('image/png').split(',')[1]
  })
  const requests = []
  full.on('request', (r) => {
    if (r.method() === 'POST') requests.push(new URL(r.url()).pathname)
  })
  await full
    .locator('#bocr')
    .setInputFiles({ name: 'teste.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') })
  await full.locator('#bread input').first().waitFor({ timeout: 50000 })
  assert.equal(await full.locator('#bread input').count(), 5)
  assert.equal(await field(full, 'expiry').inputValue(), '')
  assert(!(await field(full, 'reviewed').isChecked()))
  assert.deepEqual(requests, [])
  await snap(full, 'ocr', '#bmed')
  report(
    'Leitura de embalagem sintética sem POST, sem preencher a validade obrigatória e sem marcar revisão. Município vazio e Sorocaba diferenciados.',
  )
  assert.deepEqual(errors, [])
  await writeFile(dir + '/benchmark.json', JSON.stringify(data, null, 2) + '\n')
  report('50 contribuições sintéticas, terreno e excedentes separados. Nenhum erro HTTP ou JS.')
  await writeFile(dir + '/playwright.txt', log.join('\n') + '\n')
} finally {
  console.log(errors)
  await browser.close()
}
