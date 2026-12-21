import { chromium } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const origin = process.env.HERA_QA_ORIGIN || 'http://localhost:3500'
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.equal((await (await fetch(origin + '/api/health/db')).json()).test, true)
const dir = process.env.HERA_QA_EVIDENCE || 'qa/evidencias/hera-devices'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-precise-memory-info'] })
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
  p.setDefaultTimeout(9000)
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

const fixtures = process.env.HERA_QA_FIXTURES || 'qa/fixtures/hera-devices/'
const generatedVisors = dir + '/visores/'
await mkdir(generatedVisors, { recursive: true })
const p = await login('Jardim', 'USER')
const click = (op, id) =>
  p
    .locator(`[data-dv="${op}"]${id !== undefined ? '[data-id="' + id + '"]' : ''}`)
    .first()
    .click()
const open = async () => {
  await p.evaluate(() => go(3))
  await p.locator('.dvOverview').waitFor()
}
const snap = (name, full = true) => capture(p, name, full)
const read = async () => (await p.context().request.get(origin + '/api/devices')).json()
let sent = 0
p.on('request', (r) => {
  if (r.url().endsWith('/api/devices') && r.method() === 'POST') sent++
})
const submit = async (label) => {
  const response = p.waitForResponse(
    (r) => r.url().endsWith('/api/devices') && r.request().method() === 'POST',
  )
  await button(p, label)
  const r = await response
  assert.equal(r.status(), 200, label)
  await p.locator('dialog[open]').waitFor({ state: 'hidden' })
  await p.waitForTimeout(230)
}
async function fit() {
  for (const theme of [0, 1, 2, 3]) {
    await p.evaluate((t) => (document.body.dataset.theme = t), theme)
    for (const width of [360, 390, 430, 768, 1280]) {
      await p.setViewportSize({ width, height: 844 })
      const extra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(extra <= 0, `Tema ${theme}, ${width} px +${extra}`)
      if (width === [360, 390, 430, 1280][theme]) await snap('tema-' + theme + '-' + width)
    }
  }
  await p.setViewportSize({ width: 390, height: 844 })
}
const bp = { value: '118', second: '76', pulse: '72', unit: 'mmHg' }
const samples = [
  ['pressao', 'pressure', ['SYS 118 mmHg', 'DIA 76 mmHg', 'PUL 72 bpm'], bp],
  ['menor', 'pressure', ['SYS 118 mmHg', 'DIA 76 mmHg', 'PUL 72 bpm'], bp, 0.54],
  ['perspectiva', 'pressure', ['SYS 118 mmHg', 'DIA 76 mmHg', 'PUL 72 bpm'], bp, 0.9, 0.09],
  ['reflexo', 'pressure', ['SYS 118 mmHg', 'DIA 76 mmHg', 'PUL 72 bpm'], bp, 0.7],
  ['incompleto', 'pressure', ['SYS 118 mmHg'], { value: '118', unit: 'mmHg' }],
  ['glicose', 'meter', ['96 mg/dL'], { value: '96', unit: 'mg/dL' }],
  ['decimal', 'meter', ['5,8 mmol/L'], { value: '5,8', unit: 'mmol/L' }, 0.72],
  ['oximetro', 'oxygen', ['SpO2 98 %', 'PUL 72 bpm'], { value: '98', unit: '%', heart: '72' }],
  ['termometro', 'thermometer', ['36.5 °C'], { value: '36.5', unit: '°C' }],
  ['balanca', 'scale', ['64.2 kg'], { value: '64.2', unit: 'kg' }],
]
async function benchmark() {
  const results = []
  for (const [name, kind, lines, expected, scale = 1, skew = 0] of samples) {
    const result = await p.evaluate(
      async ({ name, kind, lines, scale, skew }) => {
        const c = document.createElement('canvas')
        c.width = 820 * scale
        c.height = (100 + 125 * lines.length) * scale
        const x = c.getContext('2d')
        x.scale(scale, scale)
        x.fillStyle = name === 'menor' ? '#819c94' : '#e4eee7'
        x.fillRect(0, 0, 820, 600)
        x.font = 'bold 78px Arial'
        x.fillStyle = '#101f24'
        lines.forEach((l, i) => {
          x.save()
          x.transform(1 - i * skew, skew, 0, 1, skew * i * 250, 0)
          x.fillText(l, name === 'decimal' ? 145 : 70, 130 + 125 * i)
          x.restore()
        })
        if (name === 'reflexo') {
          const g = x.createLinearGradient(110, 0, 480, 90)
          g.addColorStop(0, '#ffffff00')
          g.addColorStop(0.5, '#fffffffa')
          g.addColorStop(1, '#ffffff00')
          x.fillStyle = g
          x.fillRect(0, 0, 820, 600)
        }
        const file = new File([await new Promise((r) => c.toBlob(r))], 'visor.png', { type: 'image/png' })
        const { extract } = await import('/device-parser.js')
        const t = performance.now()
        const [page] = await VisionReader.read([file], new AbortController().signal, () => {})
        return {
          image: c.toDataURL().split(',')[1],
          row: extract(kind, page.text),
          ms: Math.round(performance.now() - t),
        }
      },
      { name, kind, lines, scale, skew },
    )
    await writeFile(generatedVisors + name + '.png', Buffer.from(result.image, 'base64'))
    for (const [key, v] of Object.entries(expected)) {
      const got = result.row[key] || ''
      results.push({
        name,
        key,
        expected: v,
        got,
        result:
          got === v
            ? 'exato'
            : !got
              ? 'ausente'
              : got.length < v.length && v.includes(got)
                ? 'parcial'
                : 'incorreto',
        ms: result.ms,
      })
    }
  }
  await writeFile(dir + '/ocr.json', JSON.stringify(results, null, 2))
  report(
    'OCR em ' +
      samples.length +
      ' visores · ' +
      JSON.stringify(
        Object.fromEntries(
          Object.entries(Object.groupBy(results, (r) => r.result)).map(([k, a]) => [k, a.length]),
        ),
      ),
  )
}
try {
  await p.locator('#dv-home').waitFor()
  await open()
  assert.equal((await read()).rows.length, 0)
  await p.getByText('Você ainda não cadastrou aparelhos.').waitFor()
  assert.equal(await p.locator('.dvOverview .dvDataChart').count(), 0)
  await snap('inicio-vazio')
  await click('tab', 1)
  await p.locator('.dvMini').first().waitFor()
  await snap('catalogo')
  await click('new', 'pressure')
  await field(p, 'name').fill('Medidor de casa')
  await snap('cadastro', false)
  await submit('Salvar aparelho')
  await click('manual')
  await field(p, 'indicator').selectOption('pressure')
  await snap('manual', false)
  await p.keyboard.press('Escape')
  report('01 · cadastro e formulário dinâmico')
  await click('tab', 2)
  await p.locator('.dvFrame').waitFor()
  await snap('camera')
  await benchmark()
  await p
    .locator('.dvFile')
    .last()
    .setInputFiles(generatedVisors + 'pressao.png')
  await p.locator('.dvFrame canvas').waitFor()
  await click('cancel')
  assert.equal(await p.locator('.dvFrame canvas').count(), 0)
  await p
    .locator('.dvFile')
    .last()
    .setInputFiles(generatedVisors + 'pressao.png')
  await p.locator('#dvAdjust:visible').waitFor()
  await snap('recorte')
  const before = sent
  await click('ocr')
  await p.locator('.dvReview').waitFor({ timeout: 65000 })
  assert.equal(sent, before)
  assert.ok(!(await p.locator('dialog form').evaluate((f) => f.checkValidity())))
  await snap('revisao', false)
  for (const [k, v] of Object.entries(bp)) await field(p, k).fill(v)
  await field(p, 'time').fill('00:00')
  await field(p, 'device').selectOption({ label: 'Medidor de casa' })
  await field(p, 'note').fill('NOTA_PRIVADA')
  await field(p, 'reviewed').check()
  await submit('Confirmar medição')
  assert.equal((await read()).rows[0].origin, 'OCR')
  report('02 · revisão obrigatória do visor e confirmação')
  await open()
  await p.waitForTimeout(3100)
  await fit()
  await p.locator('.dvOwnedItem').getByText('Cadastrado', { exact: true }).waitFor()
  await click('metric', 'pressure')
  await p.locator('.dvAnalysis .dvPressureStem').waitFor({ state: 'attached' })
  await p.locator('.dvAnalysis').getByText('Sistólica', { exact: true }).waitFor()
  await p.locator('[name=dvPeriod]').selectOption('1')
  await p
    .locator('.dvAnalysis svg text')
    .filter({ hasText: /^00:00$/ })
    .waitFor()
  await p.locator('[name=dvPeriod]').selectOption('7')
  assert.equal(await p.locator('[name=dvPeriod]').inputValue(), '7')
  await p.locator('.dvAnalysis .dvSecondaryMark').waitFor()
  await snap('equipamento')
  await click('pdf')
  await p.locator('#dv-passport summary').click()
  await p.locator('#dv-passport input').first().check()
  const preview = await p.locator('#preview').innerText()
  assert.ok(preview.includes('118/76') && !preview.includes('NOTA_PRIVADA'))
  await snap('passaporte')
  const download = p.waitForEvent('download')
  await button(p, 'Baixar PDF')
  await (await download).saveAs(dir + '/passaporte.pdf')
  report('03 · painel em 20 combinações e PDF sem nota privada')
  await open()
  for (const [name, n] of [
    ['leituras.csv', 2],
    ['export.xml', 13],
  ]) {
    await click('tab', 4)
    await p.locator('#dvBody input[type=file]').setInputFiles(fixtures + name)
    const count = sent
    const t = Date.now()
    await click('parse')
    await p.locator('#dvCount').waitFor()
    duration[name] = Date.now() - t
    await click('all')
    assert.equal(await p.locator('#dvCount').innerText(), n + ' selecionados')
    assert.equal(sent, count)
    await snap(name.split('.')[1])
    await p.locator('#dvPreview').screenshot({ path: dir + '/previa-' + name.split('.')[1] + '.png' })
    await button(p, 'Confirmar importação')
    await p.getByText('Importação concluída').waitFor()
    await p.keyboard.press('Escape')
  }
  assert.equal((await read()).rows.length, 16)
  report('04 · CSV e XML selecionados sem envio prévio, 16 leituras no total')
  await click('tab', 3)
  await p.locator('#dvFilters [name=indicator]').selectOption('heart')
  await button(p, 'Aplicar filtros')
  await p.getByText('3 registros em 3 dias', { exact: false }).waitFor()
  await snap('historico')
  await p
    .locator('.dvChart')
    .first()
    .screenshot({ path: dir + '/grafico.png' })
  assert.ok((await p.locator('.dvChart').first().boundingBox()).height > 60)
  await p.locator('.dvChart [data-dv=detail]').first().click()
  await p.getByText('Detalhes da leitura').waitFor()
  await p.keyboard.press('Escape')
  await p.evaluate(() => go(0))
  await p.locator('#dv-home .dvMini').first().waitFor()
  assert.equal(await p.locator('#dv-home .dvMini img').count(), 0)
  assert.equal(await p.locator('#dv-home .dvDataChart').count(), 0)
  assert.ok((await p.locator('#dv-home .dvMetric').count()) <= 3)
  await snap('inicio')
  await p.locator('#dv-home').screenshot({ path: dir + '/indicadores.png' })
  await click('panel')
  await p.locator('[name=include][value=weight]').uncheck()
  await submit('Salvar painel')
  assert.ok(!(await read()).order.includes('weight'))
  await snap('painel')
  await open()
  await click('metric', 'pressure')
  await p.locator('#dv-center .dvDataChart[data-metric=pressure] .dvSecondaryMark').first().waitFor()
  await click('lab')
  await button(p, 'Iniciar')
  await p.waitForTimeout(4200)
  await snap('simulador')
  await button(p, 'Pausar')
  await button(p, 'Limpar sessão')
  assert.equal((await read()).rows.length, 16)
  report('05 · gráfico, painel persistido e simulação sem escrita clínica')
  await p.clock.install()
  await open()
  await click('metric', 'pressure')
  const { version, today } = await read()
  await Promise.all([
    p.waitForResponse((response) => {
      const url = new URL(response.url())
      return (
        url.pathname === '/api/devices' &&
        url.searchParams.get('indicator') === 'pressure' &&
        url.searchParams.get('from') === today &&
        url.searchParams.get('to') === today
      )
    }),
    p.locator('[name=dvPeriod]').selectOption('1'),
  ])
  const recorded = await p.request.post(origin + '/api/devices', {
    headers,
    data: {
      version,
      key: randomUUID(),
      action: {
        op: 'record',
        reviewed: true,
        rows: [
          {
            indicator: 'pressure',
            value: '124',
            second: '81',
            unit: 'mmHg',
            origin: 'Manual',
            measured: new Date().toISOString(),
          },
        ],
      },
    },
  })
  assert.equal(recorded.status(), 200)
  await p.clock.fastForward(31000)
  await p.locator('.dvAnalysis .dvMetricValue').getByText('124/81', { exact: true }).waitFor()
  report('05B · gráfico de hoje atualiza com leitura salva fora da tela')

  const second = await login('Lua', 'USER')
  assert.equal((await (await second.context().request.get(origin + '/api/devices')).json()).rows.length, 0)
  report('06 · segunda conta sem leituras da primeira')
  duration.heap = await p.evaluate(() => performance.memory?.usedJSHeapSize)
  report('Chromium ' + browser.version() + ' · ms e heap JS em bytes ' + JSON.stringify(duration))
  assert.deepEqual(errors, [])
  await writeFile(dir + '/execucao.txt', log.join('\n') + '\n')
} catch (e) {
  console.error((await p.locator('body').innerText()).slice(-500))
  throw e
} finally {
  await browser.close()
}
