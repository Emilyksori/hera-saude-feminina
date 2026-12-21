import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { expect } from '@playwright/test'
import { chromium, webkit } from 'playwright'

const origin = process.env.HERA_OCR_ORIGIN || 'http://127.0.0.1:3529'
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
const cases = [
  ['pressure', ['120/80 mmHg', 'PUL 72 bpm'], { value: '120', second: '80', pulse: '72', unit: 'mmHg' }],
  ['meter', ['98 mg/dL'], { value: '98', unit: 'mg/dL' }],
  ['thermometer', ['36,7 °C'], { value: '36,7', unit: '°C' }],
  ['oxygen', ['SpO2 98%', 'PUL 74 bpm'], { value: '98', heart: '74', unit: '%' }],
  ['vision', ['Glicose 92 mg/dL', 'Colesterol total 178 mg/dL', 'Hemoglobina 13,4 g/dL']],
]

const browser = await (process.env.HERA_OCR_WEBKIT ? webkit : chromium).launch()
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    ignoreHTTPSErrors: process.env.HERA_OCR_LOCAL_TLS === '1',
  })
  if (process.env.HERA_OCR_IMAGE_FALLBACK)
    await page.addInitScript(() => {
      window.createImageBitmap = undefined
    })
  const errors = []
  const workers = new Set()
  const resources = new Map()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (/content security policy|wasm.*compil/i.test(message.text()) && message.type() === 'error')
      errors.push(message.text())
  })
  page.on('worker', (worker) => workers.add(worker.url()))
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    if (path.startsWith('/ocr/')) resources.set(path, response)
  })
  const headers = { Origin: origin, 'X-Hera': '1' }
  const api = (path, method = 'GET', data) =>
    page.request.fetch(origin + '/api/' + path, { method, data, headers })
  assert.equal((await (await api('health/db')).json()).test, true)
  const credentials = { email: randomUUID() + '@example.invalid', password: randomUUID() }
  const register = await api('register', 'POST', {
    ...credentials,
    accepted: true,
    insights: false,
    profile: { name: 'OCR sintético', nick: 'OCR', birth: '', photo: '', city: '' },
    preferences: {
      theme: 1,
      goals: [],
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
  })
  assert.equal(register.status(), 200)
  try {
    const response = await page.goto(origin)
    assert.match(response.headers()['content-security-policy'], /worker-src 'self'/)
    assert.match(response.headers()['content-security-policy'], /'wasm-unsafe-eval'/)
    await page.getByRole('button', { name: 'Dispositivos', exact: true }).click()
    await page.getByRole('button', { name: 'Escanear', exact: true }).click()
    for (const [kind, lines, expected] of cases) {
      const image = await page.evaluate(
        ({ kind, lines }) => {
          const canvas = document.createElement('canvas')
          canvas.width = 1100
          canvas.height = 120 + 110 * lines.length
          const ctx = canvas.getContext('2d')
          if (kind === 'meter') {
            const { width, height } = canvas
            canvas.width = height
            canvas.height = width
            ctx.translate(0, width)
            ctx.rotate(-Math.PI / 2)
          }
          ctx.fillStyle = kind === 'vision' ? '#fff' : '#e4eee7'
          ctx.fillRect(0, 0, 1100, 120 + 110 * lines.length)
          ctx.fillStyle = '#101f24'
          ctx.font = 'bold 68px Arial'
          lines.forEach((line, index) => ctx.fillText(line, 60, 115 + 110 * index))
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1]
        },
        { kind, lines },
      )
      const file = { name: 'captura', mimeType: '', buffer: Buffer.from(image, 'base64') }
      const dialog = page.getByRole('dialog')
      if (expected) {
        await page.locator('#dvBody select[name=kind]').selectOption(kind)
        await page.getByLabel('Câmera traseira', { exact: true }).setInputFiles(file)
        if (kind === 'meter') {
          await page.getByRole('button', { name: 'Girar 90°' }).click()
          await page.getByRole('slider', { name: 'Recorte horizontal' }).focus()
          await page.keyboard.press('ArrowRight')
          await expect(page.getByRole('slider', { name: 'Recorte horizontal' })).toHaveValue('1')
        }
        await page.getByRole('button', { name: 'Ler visor' }).click({ timeout: 3500 })
        await expect(dialog).toHaveAccessibleName('Confira sua medição', { timeout: 65000 })
        for (const [field, value] of Object.entries(expected)) {
          if (field === 'heart') await expect(dialog.locator('.dvReview')).toContainText(value + ' bpm')
          else await expect(dialog.locator('[name=' + field + ']')).toHaveValue(value)
        }
        await expect(dialog.locator('.dvReview details p')).toContainText(expected.value)
        await expect(dialog.locator('[name=reviewed]')).not.toBeChecked()
        if (kind === 'meter') {
          await dialog.getByRole('button', { name: 'Voltar à foto e ao recorte' }).click()
          await expect(page.getByRole('slider', { name: 'Recorte horizontal' })).toHaveValue('1')
          await page.getByRole('button', { name: 'Ler visor' }).click()
          await expect(dialog.locator('[name=value]')).toHaveValue('98')
        }
      } else {
        await page.getByRole('button', { name: 'Exames', exact: true }).click()
        await page.getByRole('button', { name: 'Escanear documento', exact: true }).click()
        await dialog.getByLabel('Galeria ou arquivos', { exact: true }).setInputFiles(file)
        await expect(dialog).toHaveAccessibleName('Revisar documento', { timeout: 65000 })
        const rows = dialog.locator('.vResult')
        await expect(rows).toHaveCount(3)
        for (const [i, [name, value, unit]] of [
          ['Glicose', '92', 'mg/dL'],
          ['Colesterol total', '178', 'mg/dL'],
          ['Hemoglobina', '13,4', 'g/dL'],
        ].entries()) {
          await expect(rows.nth(i).locator('[name=marker]')).toHaveValue(name)
          await expect(rows.nth(i).locator('[name=value]')).toHaveValue(value)
          await expect(rows.nth(i).locator('[name=unit]')).toHaveValue(unit)
          await expect(rows.nth(i).locator('[name=include]')).not.toBeChecked()
        }
        await expect(dialog.locator('[name=review]')).not.toBeChecked()
        await expect(dialog.locator('[name=text]')).toHaveValue(/Hemoglobina 13,4 g\/dL/)
        await rows.first().locator('[name=include]').check()
        const form = dialog.locator('form')
        await form.locator('[name=name]').fill('Laudo sintético')
        await form.locator('[name=date]').evaluate((input) => {
          input.value = '2025-12-01'
        })
        await expect.poll(() => form.evaluate((element) => element.checkValidity())).toBe(false)
      }
      await dialog.getByRole('button', { name: 'Fechar', exact: true }).click()
      console.log(kind, 'imagem importada e leitura conferida na revisão')
    }
    const state = await (await api('state')).json()
    assert.deepEqual(state.docs, [])
    assert.deepEqual(state.exams, [])
    assert.deepEqual((await (await api('devices')).json()).rows, [])
    assert.deepEqual(errors, [])
    assert.ok(workers.has(origin + '/ocr/worker.min.js'))
    for (const [file, mime] of [
      ['tesseract.min.js', 'text/javascript'],
      ['worker.min.js', 'text/javascript'],
      ['tesseract-core-lstm.js', 'text/javascript'],
      ['tesseract-core-lstm.wasm', 'application/wasm'],
      ['por.traineddata', 'application/octet-stream'],
      ['eng.traineddata', 'application/octet-stream'],
    ]) {
      const path = '/ocr/' + file
      const asset = await page.request.head(origin + path)
      assert.equal(asset.status(), 200, file)
      assert.ok(asset.headers()['content-type'].startsWith(mime), file)
      assert.equal(asset.headers()['x-content-type-options'], 'nosniff', file)
      if (resources.has(path)) assert.equal(resources.get(path).status(), 200, file)
    }
  } finally {
    assert.equal((await api('account', 'DELETE', { password: credentials.password })).status(), 200)
  }
} finally {
  await browser.close()
}
