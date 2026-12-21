import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, expect } from '@playwright/test'

const origin = process.env.HERA_QA_ORIGIN || 'http://127.0.0.1:3566'
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(origin + '/api/health/db')).json(), { ok: true, test: true })

const baseline = process.argv.includes('--antes')
const directory = process.env.HERA_QA_EVIDENCE || '/tmp/hera-premium-capturas'
const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  timezoneId: 'America/Sao_Paulo',
  locale: 'pt-BR',
  reducedMotion: 'reduce',
})
if (process.env.HERA_AXE_PATH) await context.addInitScript({ path: process.env.HERA_AXE_PATH })
const headers = { Origin: origin, 'X-Hera': '1' }
const identity = { email: randomUUID() + '@example.invalid', password: randomUUID() }
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const button = (label) => page.getByRole('button', { name: label, exact: true }).first()
const nav = page.getByRole('navigation', { name: 'Principal', exact: true })
const route = async (label, ready) => {
  await nav.getByRole('button', { name: label, exact: true }).click()
  await expect(ready).toBeVisible()
}
const capture = async (name) => {
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('aside')).toBeEmpty()
  await page.screenshot({ path: directory + '/' + name + '.png', animations: 'disabled' })
}
const fits = async (name) => {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name)
}
const readState = async () => {
  const result = await context.request.get(origin + '/api/state')
  assert.ok(result.ok())
  return result.json()
}
const palettes = [
  ['Eclipse', '#101012', '#202024', '#c4b1fa', '#d5e9bc', '#eeeaf5'],
  ['Amora', '#180e19', '#322033', '#f09abf', '#c8a0e9', '#f9e8f0'],
  ['Aurora', '#0d1b1c', '#203334', '#bce7cb', '#f3cb88', '#e5f2ee'],
  ['Pérola', '#f6f2e9', '#fff', '#ae4869', '#e6bdce', '#35242c'],
  ['Íris', '#f0edf8', '#fff', '#7250c5', '#d8c8f2', '#302343'],
  ['Terracota', '#f8eee4', '#fffaf4', '#ab5438', '#e7b69b', '#463026'],
]
const destinations = [
  ['Início', page.locator('.home14')],
  ['Ciclo', page.locator('.wheel')],
  ['SUS', page.locator('#susContent').getByRole('heading', { name: 'Minhas jornadas' })],
  ['Bloom', page.locator('canvas.bscene')],
  ['Exames', page.locator('.exTimeline')],
]

let registered = false
try {
  await mkdir(directory, { recursive: true })
  await page.goto(origin)
  await expect(button('Já tenho uma conta')).toBeVisible()
  if (!baseline) await expect(page.locator('body')).toHaveAttribute('data-hera-theme', '12')
  await capture('entrada-390')
  const registration = await context.request.post(origin + '/api/register', {
    headers,
    data: {
      ...identity,
      role: 'USER',
      accepted: true,
      insights: false,
      profile: { name: 'Conta Sintética', nick: 'Elisa teste', city: '', birth: '', photo: '' },
      preferences: {
        theme: 3, goals: [], mode: 0,
        settings: {
          order: [0, 1, 2], cycle: null, method: 'Não informado', since: '', due: '', delivery: '',
          prep: {}, plan: 0, saved: [], tasks: [], blocks: [0, 1, 2, 3],
        },
      },
    },
  })
  assert.ok(registration.ok(), 'HTTP ' + registration.status())
  registered = true
  await page.reload()
  await expect(nav).toBeVisible()
  const empty = await readState()
  assert.deepEqual(empty.periods, [])
  assert.deepEqual(empty.docs, [])
  await expect(page.locator('body')).toHaveAttribute('data-palette', '12')

  await nav.getByRole('button', { name: 'Ciclo', exact: true }).click()
  const periodDates = await page.evaluate(() => [add(today, -48), add(today, -20)])
  for (const [index, date] of periodDates.entries()) {
    await button(!baseline && index ? 'Editar registro da menstruação' : 'Registrar menstruação').click()
    await page.locator('dialog [data-date-display=date]').fill(date.split('-').reverse().join('/'))
    await page.locator('dialog [name=cycle]').fill('28')
    const response = page.waitForResponse((r) => r.url().endsWith('/api/state') && r.request().method() === 'PATCH')
    await page.getByRole('dialog').getByRole('button', { name: 'Registrar', exact: true }).click()
    assert.ok((await response).ok())
  }
  await expect(page.locator('.pointDay')).toHaveCount(28)
  if (!baseline) {
    const today = page.locator('.pointDay[aria-current=date]')
    await expect(today).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.cycleForecast')).toContainText('Em 8 dias')
    await expect(page.locator('.cycleWeekDay')).toHaveCount(7)
    await expect(page.locator('.cycleRhythm')).toContainText('Modelo ilustrativo')
    await expect(page.locator('.cyclePlotLegend li')).toHaveCount(3)
    const index = page.locator('.pointDay').nth(4)
    await index.focus()
    await page.keyboard.press('Enter')
    await expect(index).toHaveAttribute('aria-pressed', 'true')
    await expect(index).toBeFocused()
    await button('Semana anterior').click()
    await expect(page.locator('.cycleWeekDay[aria-pressed=true]')).toBeFocused()
    await button('Hoje').click()
    await expect(today).toHaveAttribute('aria-pressed', 'true')

    async function saveCycleDialog(label) {
      const response = page.waitForResponse((r) => r.url().endsWith('/api/state') && r.request().method() === 'PATCH')
      await page.getByRole('dialog').getByRole('button', { name: label, exact: true }).click()
      assert.ok((await response).ok())
    }
    await button('Editar método').click()
    await page.getByRole('dialog').locator('[name=method]').selectOption('Preservativo')
    await saveCycleDialog('Salvar')
    await page.locator('.cycleRecords .soft').getByRole('button', { name: 'Registrar', exact: true }).click()
    await page.getByRole('dialog').locator('[name=protection]').selectOption('Com preservativo')
    await saveCycleDialog('Salvar coração')
    await button('Registrar sintomas').click()
    await page.getByRole('dialog').locator('[name=pain]').fill('0')
    await saveCycleDialog('Salvar registro')
    const savedCycle = await readState()
    assert.equal(savedCycle.preferences.settings.method, 'Preservativo')
    assert.equal(savedCycle.intimate[savedCycle.today].protection, 'Com preservativo')
    assert.equal(savedCycle.events[0].date, savedCycle.today)
  }

  await route(...destinations[2])
  await button('Nova jornada').click()
  await page.locator('dialog [name=title]').fill('Jornada sintética')
  await page.locator('dialog [name=next]').fill('Organizar documentos da consulta')
  await page.locator('dialog .susForm button.btn').click()
  await expect(page.locator('#susContent').getByRole('heading', { name: 'Jornada sintética' })).toBeVisible()

  const selectTheme = async (name, index, viaAccount = true) => {
    if (viaAccount) {
      await page.locator('.exAccount > summary').click()
      await button('Aparência e temas').click()
    } else await button('Aparência').click()
    const dialog = page.getByRole('dialog')
    await dialog.getByText(name, { exact: true }).click()
    const saved = viaAccount
      ? page.waitForResponse((r) => r.url().endsWith('/api/state') && r.request().method() === 'PATCH')
      : null
    await dialog.getByRole('button', { name: 'Salvar preferências' }).click()
    if (saved) assert.ok((await saved).ok(), 'Tema ' + name)
    await expect(page.locator('body')).toHaveAttribute('data-hera-theme', String(index))
  }

  async function checkDock(width) {
    const items = nav.getByRole('button')
    assert.deepEqual(await items.allTextContents(), ['Início', 'Ciclo', 'SUS', 'Exames', 'Bloom'])
    const { dock, boxes } = await nav.evaluate((node) => ({
      dock: node.getBoundingClientRect().toJSON(),
      boxes: Array.from(node.querySelectorAll('button'), (item) => item.getBoundingClientRect().toJSON()),
    }))
    const offset = boxes[2].x + boxes[2].width / 2 - dock.x - dock.width / 2
    assert.ok(Math.abs(offset) < 1, 'Centro do SUS em ' + width + ' px: ' + offset.toFixed(2) + ' px')
    if (width < 830) {
      assert.ok(boxes[2].y < boxes[1].y)
      assert.ok(dock.y + dock.height < 844)
    }
    assert.ok(boxes.every((box) => box.height >= 44))
    const sus = nav.getByRole('button', { name: 'SUS', exact: true })
    await expect(sus.locator('svg')).toBeVisible()
    const colors = await sus.evaluate((node) => [getComputedStyle(node).color, getComputedStyle(node).backgroundColor])
    assert.notEqual(colors[0], colors[1], 'Ícone SUS visível na cor primária')
  }

  for (const [index, [name, ...colors]] of (baseline ? palettes.slice(0, 1) : palettes).entries()) {
    if (!baseline) {
      await selectTheme(name, index + 12)
      const actual = await page.locator('body').evaluate((el) => {
        const css = getComputedStyle(el)
        return ['background', 'surface', 'primary', 'secondary', 'text'].map((key) =>
          css.getPropertyValue('--color-' + key).trim())
      })
      assert.deepEqual(actual, colors, name)
      const ratios = await page.locator('body').evaluate((el) => {
        const css = getComputedStyle(el)
        const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const luminance = (key) => {
          pixel.fillStyle = css.getPropertyValue('--' + key).trim()
          pixel.fillRect(0, 0, 1, 1)
          return Array.from(pixel.getImageData(0, 0, 1, 1).data).slice(0, 3).reduce((sum, n, i) => {
            const v = n / 255
            return sum + [0.2126, 0.7152, 0.0722][i] *
              (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
          }, 0)
        }
        return [['ink', 'color-background'], ['mut', 'color-surface'], ['color-on-primary', 'a'],
          ['strong-primary', 'accent-wash']].map(([foreground, background]) => {
          const [low, high] = [luminance(foreground), luminance(background)].sort((a, b) => a - b)
          return (high + 0.05) / (low + 0.05)
        })
      })
      assert.ok(ratios.every((ratio) => ratio >= 4.5), name + ' contraste ' + ratios.join(', '))
    }
    for (const [label, ready] of destinations) {
      await route(label, ready)
      if (!baseline && label === 'Início') {
        await expect(page.locator('#homeJourneyStatus')).toContainText('Organizar documentos da consulta')
      }
      if (!baseline && process.env.HERA_AXE_PATH && (index === 0 || index === 5)) {
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run({
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          })
          return result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])
        })
        console.log('Axe ' + name + ' · ' + label + ' ' + JSON.stringify(violations))
      }
      for (const width of [360, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 })
        await fits(label + ', ' + name + ' em ' + width + ' px')
        if (!baseline) await checkDock(width)
        if (width === 390 || (width === 1280 && index === 0))
          await capture(label.toLowerCase() + '-' + (baseline ? 'original' : name.toLowerCase()) + '-' + width)
      }
      await page.setViewportSize({ width: 390, height: 844 })
    }
  }

  if (!baseline) {
    await page.reload()
    await expect(page.locator('body')).toHaveAttribute('data-hera-theme', '17')
    const state = await readState()
    assert.deepEqual(state.periods, periodDates)
    assert.equal(state.preferences.settings.experience.palette, 17)
    await button('Configurações').click()
    await expect(page.locator('.exSettings')).toBeVisible()
    await fits('Configurações')
    await capture('configuracoes-390')
    await route('Exames', page.locator('.exTimeline'))
    await button('Escanear documento').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('dialog input[capture=environment]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    const manager = await browser.newPage({ viewport: { width: 721, height: 844 }, reducedMotion: 'reduce' })
    await manager.goto(origin + '/#demo')
    await expect(manager.locator('#insMap path')).toHaveCount(27)
    for (const [index, [name]] of palettes.entries()) {
      await manager.getByRole('button', { name: 'Aparência', exact: true }).click()
      const settings = manager.getByRole('dialog')
      await settings.getByText(name, { exact: true }).click()
      await settings.getByRole('button', { name: 'Salvar preferências' }).click()
      await expect(manager.locator('body')).toHaveAttribute('data-hera-theme', String(index + 12))
      await expect(manager.locator('#insMap path')).toHaveCount(27)
      assert.ok(await manager.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    await manager.getByRole('button', { name: 'Seções' }).click()
    await expect(manager.locator('#insMenu')).toBeVisible()
    await manager.keyboard.press('Escape')
    await expect(manager.locator('#insMenu')).toBeHidden()
    await manager.reload()
    await expect(manager.locator('body')).toHaveAttribute('data-hera-theme', '17')
    await expect(manager.locator('#insMap path')).toHaveCount(27)
    await manager.screenshot({ path: directory + '/gestao-721.png', animations: 'disabled' })
  }

  assert.deepEqual(errors, [])
  console.log(baseline ? 'Referência: jornadas, ciclo, exames e Bloom em três larguras.' :
    'Seis temas × cinco destinos × três larguras, preferência persistida, compatibilidade legada, teclado, câmera e Insights demonstrativo.')
} finally {
  if (registered) {
    const cleanup = await context.request.delete(origin + '/api/account', { headers, data: { password: identity.password } })
    if (!cleanup.ok()) console.error('Limpeza da conta sintética retornou HTTP ' + cleanup.status())
  }
  await browser.close()
}
