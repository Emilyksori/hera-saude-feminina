import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'
const url = process.env.HERA_QA_ORIGIN || 'http://127.0.0.1:3566'
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(url).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(url + '/api/health/db')).json(), { ok: true, test: true })
const dir = process.env.HERA_QA_EVIDENCE || 'qa/evidencias/design-polish/depois'
await mkdir(dir, { recursive: true })
const work = await mkdtemp(join(tmpdir(), 'hera-polish-'))
await writeFile(
  join(work, 'manifest.json'),
  JSON.stringify({
    manifest_version: 3,
    name: 'HERA QA zoom',
    version: '1.0',
    permissions: ['tabs'],
    background: { service_worker: 'worker.js' },
  }),
)
await writeFile(join(work, 'worker.js'), 'chrome.runtime.onInstalled.addListener(() => {});')
const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  locale: 'pt-BR',
  timezoneId: 'America/Sao_Paulo',
  reducedMotion: 'reduce',
  args: ['--disable-extensions-except=' + work, '--load-extension=' + work],
})
if (process.env.HERA_AXE_PATH) await context.addInitScript({ path: process.env.HERA_AXE_PATH })
const zoomWorker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'))
const page = context.pages()[0]
const manager = await context.newPage()
const errors = []
for (const p of [page, manager]) {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (message) => {
    if (message.type() === 'error' && !/status of (401|403)/.test(message.text())) errors.push(message.text())
  })
}
const headers = { Origin: url, 'X-Hera': '1' }
const password = randomUUID()
const report = []
const sizes = [
  [320, 720],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1920, 1080],
]
async function capture(p, name, fullPage = false) {
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled', fullPage })
}
async function matrix(p, name) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    const m = await p.evaluate(() => ({
      width: innerWidth,
      height: innerHeight,
      scroll: document.documentElement.scrollWidth,
      main: Math.round(document.querySelector('main').getBoundingClientRect().width),
    }))
    if (m.scroll > width) {
      const overflowing = await p.evaluate(() =>
        Array.from(document.querySelectorAll('body *'))
          .filter(
            (el) =>
              el.getClientRects().length &&
              (el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 5),
          )
          .slice(0, 15)
          .map((el) => [
            el.tagName,
            el.className,
            Math.round(el.getBoundingClientRect().right),
            el.scrollWidth,
            el.clientWidth,
            el.textContent.slice(0, 50),
          ]),
      )
      await capture(p, name + '-overflow-' + width)
      assert.fail(`${name} a ${width}px: ${m.scroll}px ${JSON.stringify(overflowing)}`)
    }
    report.push({ name, ...m })
    if ([360, 390, 1366, 1920].includes(width)) await capture(p, name + '-' + width, width < 400)
  }
}
async function route(functionCall, ready) {
  await page.evaluate(functionCall)
  await expect(page.locator(ready).first()).toBeVisible()
}
async function axe(p, name) {
  if (!process.env.HERA_AXE_PATH) return
  const violations = await p.evaluate(async () => {
    const result = await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })
    return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))
  })
  report.push({ name, axe: violations })
  assert.deepEqual(violations, [], 'Acessibilidade · ' + name)
}
async function zoom(p, factor) {
  await p.bringToFront()
  assert.equal(
    await zoomWorker.evaluate(async (value) => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      await chrome.tabs.setZoomSettings(tab.id, { mode: 'automatic', scope: 'per-tab' })
      await chrome.tabs.setZoom(tab.id, value)
      return chrome.tabs.getZoom(tab.id)
    }, factor),
    factor,
  )
  await expect.poll(() => p.evaluate(() => devicePixelRatio)).toBe(factor)
}
async function checkCards(p, name) {
  const overflow = await p.locator('main').evaluate((root) =>
    Array.from(root.querySelectorAll('.card, .insPanel, .insCards article'))
      .filter((el) => el.getClientRects().length && el.scrollWidth > el.clientWidth + 2)
      .map((el) => [el.className, el.scrollWidth, el.clientWidth]),
  )
  assert.deepEqual(overflow, [], name)
}
let registered = false
try {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url)
  await expect(page.getByRole('button', { name: 'Já tenho uma conta' })).toBeVisible()
  await capture(page, 'boas-vindas-390')
  const reg = await context.request.post(url + '/api/register', {
    headers,
    data: {
      email: randomUUID() + '@example.invalid',
      password,
      role: 'USER',
      accepted: true,
      insights: false,
      profile: {
        name: 'Mariana Aparecida de Albuquerque dos Santos Oliveira',
        nick: 'Mariana Albuquerque',
        city: 'São Paulo',
        birth: '',
        photo: '',
      },
      preferences: {
        theme: 3,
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
    },
  })
  assert.ok(reg.ok(), await reg.text())
  registered = true
  await page.reload()
  await expect(page.locator('#homeJourneyStatus')).toContainText('Nenhuma jornada ativa')
  await matrix(page, 'inicio')
  await axe(page, 'Início vazio')
  await route(() => go(6), '.exSettings')
  await matrix(page, 'perfil')
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.getByRole('button', { name: 'Acessibilidade e modo', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await capture(page, 'configuracoes-1366')
  await axe(page, 'Acessibilidade e modo')
  const dialog = page.getByRole('dialog')
  await dialog.locator('[name=experienceMode][value="1"]').check()
  await dialog.getByRole('button', { name: 'Salvar preferências' }).click()
  await expect(dialog).toBeHidden()
  await route(() => go(0), '.home14')
  await expect(page.locator('body')).toHaveAttribute('data-ease', 'essential')
  await expect(page.locator('body')).toHaveAttribute('data-motion', 'off')
  await page.setViewportSize({ width: 320, height: 740 })
  await checkCards(page, 'Essencial 320')
  const supportFits = await page.locator('header .exSupport').evaluate((el) => {
    const text = Array.from(el.childNodes).find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
    )
    const range = document.createRange()
    range.selectNode(text)
    const label = range.getBoundingClientRect()
    const button = el.getBoundingClientRect()
    const brand = document.querySelector('header .brand').getBoundingClientRect()
    return {
      fits:
        label.left >= button.left - 1 && label.right <= button.right + 1 && brand.right <= button.left + 1,
      label: [label.left, label.right],
      button: [button.left, button.right],
      brandRight: brand.right,
    }
  })
  assert.ok(
    supportFits.fits,
    'Rótulo Apoio inteiro no cabeçalho do Modo Essencial a 320 px · ' + JSON.stringify(supportFits),
  )
  await page.getByRole('button', { name: 'Ver todos', exact: true }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await capture(page, 'essencial-320', true)
  await route(() => go(6), '.exSettings')
  await page.getByRole('button', { name: 'Acessibilidade e modo', exact: true }).click()
  await dialog.locator('[name=experienceMode][value="0"]').check()
  await dialog.getByRole('button', { name: 'Salvar preferências' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.locator('body')).toHaveAttribute('data-ease', 'full')
  await checkCards(page, 'Perfil 320')

  const state = await (await context.request.get(url + '/api/devices')).json()
  const measured = new Date().toISOString()
  const records = [
    { indicator: 'pressure', value: '120', second: '80', unit: 'mmHg' },
    { indicator: 'glucose', value: '98', unit: 'mg/dL' },
    { indicator: 'steps', value: '1234567', unit: 'passos' },
  ]
  const reading = await context.request.post(url + '/api/devices', {
    headers,
    data: {
      key: randomUUID(),
      version: state.version,
      action: {
        op: 'record',
        reviewed: true,
        rows: records.map((r) => ({ ...r, origin: 'Manual', measured })),
      },
    },
  })
  assert.ok(reading.ok(), await reading.text())
  await route(() => go(10), '#susContent')
  await page.getByRole('button', { name: 'Nova jornada', exact: true }).click()
  await dialog.locator('[name=title]').fill('Jornada sintética de acompanhamento na atenção primária')
  await dialog.locator('[name=next]').fill('Organizar documentos para levar à próxima consulta registrada')
  await dialog.locator('.susForm button.btn').click()
  await expect(page.locator('#susContent')).toContainText('Jornada sintética de acompanhamento')
  await route(() => go(0), '.home14')
  await expect(page.locator('#homeJourneyStatus')).toContainText('Organizar documentos')
  await expect(page.locator('#dv-home .dvMetric')).toHaveCount(3)
  await expect(page.locator('#dv-home [data-id=pressure] .dvMetricValue')).toContainText(/120\/80\s+mmHg/)
  await expect(page.locator('#dv-home [data-id=glucose] .dvMetricValue')).toContainText(/98\s+mg\/dL/)
  await matrix(page, 'inicio-com-registros')
  await axe(page, 'Início com registros')

  await route(() => go(1), '.cycleToday')
  await page.getByRole('button', { name: 'Registrar menstruação', exact: true }).click()
  const cycleDate = await page.evaluate(() => add(today, -3))
  await dialog.locator('[data-date-display=date]').fill(cycleDate.split('-').reverse().join('/'))
  await dialog.locator('[name=cycle]').fill('28')
  const savedCycle = page.waitForResponse(
    (r) => r.url().endsWith('/api/state') && r.request().method() === 'PATCH',
  )
  await dialog.getByRole('button', { name: 'Registrar', exact: true }).click()
  assert.ok((await savedCycle).ok())
  await route(() => go(0), '.home14')
  await expect(page.locator('.homeCycle .dial')).toBeVisible()
  await expect(page.locator('#dv-home .dvMetric')).toHaveCount(2)
  await capture(page, 'inicio-com-ciclo-1920')

  await page.setViewportSize({ width: 390, height: 844 })
  for (const [name, open, ready] of [
    ['Ciclo', () => go(1), '.cycleToday'],
    ['Dispositivos', () => go(3), '#dvBody .dvOverview'],
    ['Exames e Vision', () => go(4), '.exTimeline'],
    ['Rede de apoio', () => go(5), '.netHero'],
    ['Jornada SUS', () => go(10), '#susContent'],
    ['Care', () => go(12), '#careData'],
    ['Bloom', () => go(2), 'canvas.bscene'],
    ['Passaporte', () => prepare(), '#preview'],
  ]) {
    await route(open, ready)
    await checkCards(page, name)
    report.push({ name, viewport: 390 })
  }
  for (const [phase, file] of [
    ['Gestação', 'gestacao'],
    ['Pós-parto', 'pos-parto'],
    ['Menopausa', 'menopausa'],
  ]) {
    await route(() => go(6), '.exSettings')
    const saved = page.waitForResponse(
      (r) => r.url().endsWith('/api/state') && r.request().method() === 'PATCH',
    )
    await page.locator('#prefs button[onclick^="switchMode"]').filter({ hasText: phase }).click()
    assert.ok((await saved).ok())
    await route(() => go(1), '.life14-hero')
    await expect(page.locator('#dv-home .dvAnalysis')).toBeVisible()
    await page.locator('#dv-home [name=dvPeriod]').selectOption('7')
    await expect(page.locator('#dv-home .dvAnalysis .dvDataChart')).toBeVisible()
    for (const [width, height] of [
      [390, 844],
      [1366, 768],
    ]) {
      await page.setViewportSize({ width, height })
      await checkCards(page, phase + ' · ' + width)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await capture(page, file + '-' + width)
    }
  }
  await manager.goto(url + '/#demo')
  await expect(manager.locator('#insMap path')).toHaveCount(27)
  await matrix(manager, 'insights')
  await manager.setViewportSize({ width: 1366, height: 768 })
  for (const [i, theme] of ['Eclipse', 'Amora', 'Aurora', 'Pérola', 'Íris', 'Terracota'].entries()) {
    await manager.getByRole('button', { name: 'Aparência', exact: true }).click()
    const dialog = manager.getByRole('dialog')
    await dialog.getByText(theme, { exact: true }).click()
    await dialog.getByRole('button', { name: 'Salvar preferências' }).click()
    await expect(manager.locator('body')).toHaveAttribute('data-hera-theme', String(12 + i))
    const dates = manager.locator('[data-date-display=month]')
    await expect(dates).toBeVisible()
    await dates.focus()
    const styles = await dates.evaluate((el) => {
      const s = getComputedStyle(el)
      const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const rgb = (color) => {
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3)
      }
      const luma = (color) =>
        rgb(color).reduce((sum, channel, index) => {
          const value = channel / 255
          return (
            sum +
            [0.2126, 0.7152, 0.0722][index] *
              (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
          )
        }, 0)
      const contrast = (first, second) => {
        const [low, high] = [luma(first), luma(second)].sort((a, b) => a - b)
        return (high + 0.05) / (low + 0.05)
      }
      return {
        bg: s.backgroundColor,
        fg: s.color,
        scheme: s.colorScheme,
        focus: s.outlineStyle,
        fieldContrast: contrast(s.backgroundColor, s.color),
        borderContrast: contrast(s.backgroundColor, s.borderTopColor),
        theme: getComputedStyle(document.body).getPropertyValue('--color-surface').trim(),
      }
    })
    await expect(dates).toHaveValue(/^\d{2}\/\d{4}$/)
    assert.equal(styles.scheme, i < 3 ? 'dark' : 'light')
    assert.ok(styles.fieldContrast >= 4.5 && styles.borderContrast >= 3, JSON.stringify({ theme, ...styles }))
    assert.equal(styles.focus, 'solid')
    const trigger = manager.locator('.insMonthPicker > summary')
    await trigger.focus()
    await manager.keyboard.press('Enter')
    await expect(manager.locator('.insMonthPanel button[aria-pressed=true]')).toBeVisible()
    await capture(manager, 'periodo-' + theme.toLowerCase())
    await axe(manager, 'Insights · ' + theme)
    report.push({ ...styles, theme })
    await manager.keyboard.press('Escape')
    await expect(manager.locator('.insMonthPanel')).toBeHidden()
    await expect(trigger).toBeFocused()
  }
  await manager.locator('.insMonthPicker > summary').click()
  const currentMonth = await manager.locator('[data-key=month]').inputValue()
  const months = manager.locator('.insMonthGrid button:not([disabled]):not([aria-pressed=true])')
  if (!(await months.count())) await manager.getByRole('button', { name: 'Ano anterior' }).click()
  const other = await months.first().getAttribute('data-month')
  assert.notEqual(other, currentMonth)
  await months.first().click()
  await expect(manager.locator('[data-key=month]')).toHaveValue(other)
  await expect(manager.locator('.insMonthPicker > summary')).toBeFocused()
  await manager.locator('[data-key=uf]').selectOption('SP')
  await expect(manager.locator('[data-key=city]')).toBeVisible()
  await manager.locator('[data-act=reset]').click()
  await expect(manager.locator('[data-key=month]')).toHaveValue(currentMonth)
  await expect(manager.locator('[data-key=city]')).toBeHidden()

  for (const [p, name, setup] of [
    [page, 'inicio', () => route(() => go(0), '.home14')],
    [page, 'perfil', () => route(() => go(6), '.exSettings')],
    [manager, 'insights', async () => expect(manager.locator('#insMap path')).toHaveCount(27)],
  ]) {
    await p.setViewportSize({ width: 1366, height: 768 })
    await setup()
    for (const factor of [1, 1.25, 1.5, 2]) {
      await zoom(p, factor)
      const result = await p.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
      }))
      assert.ok(result.scroll <= result.width, name + ' · zoom ' + factor)
      await checkCards(p, name + ' · zoom ' + factor)
      report.push({ name, zoom: factor, ...result })
      if (factor === 2) await capture(p, name + '-zoom-200')
    }
    await zoom(p, 1)
  }
  await writeFile(dir + '/check.json', JSON.stringify({ report, errors }, null, 2) + '\n')
  assert.deepEqual(errors, [])
  console.log('Matriz de Início, perfil e Insights, seis temas e quatro fatores de zoom concluída.')
} finally {
  if (registered) {
    const r = await context.request.delete(url + '/api/account', { headers, data: { password } })
    assert.ok(r.ok(), 'Limpeza da conta sintética')
  }
  await context.close()
}
