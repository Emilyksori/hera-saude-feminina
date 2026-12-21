import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'

const origin = process.env.HERA_TEST_ORIGIN || 'http://127.0.0.1:3520'
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(origin + '/api/health/db')).json(), { ok: true, test: true })

const browser = await chromium.launch()
const emily = await browser.newPage({ viewport: { width: 390, height: 844 } })
const matheus = await browser.newPage({ viewport: { width: 360, height: 844 } })
async function signIn(page, name) {
  await page.goto(origin)
  await page.getByRole('button', { name: 'Já tenho uma conta', exact: true }).click()
  await page.getByLabel('E-mail', { exact: true }).fill(name.toLowerCase() + '@example.invalid')
  await page.locator('#onboard input[name=password]').fill('Hera-' + name + '-2026!')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(
    page
      .locator('main')
      .getByRole('heading', { name: new RegExp(name) })
      .first(),
  ).toBeVisible()
}
async function read(page, path) {
  const response = await page.request.get(origin + '/api/' + path)
  assert.ok(response.ok(), path + ' retornou ' + response.status())
  return response.json()
}

try {
  const old = await emily.request.get(origin + '/conheca', { maxRedirects: 0 })
  assert.equal(old.status(), 302)
  assert.equal(old.headers().location, '/')
  await emily.goto(origin)
  await expect(emily.getByRole('link', { name: 'HERA Insights', exact: true })).toHaveCount(0)
  await emily.getByRole('button', { name: 'Já tenho uma conta', exact: true }).click()
  await expect(emily.getByRole('link', { name: 'HERA Insights', exact: true })).toHaveAttribute(
    'href',
    '/#demo',
  )
  await emily.getByRole('link', { name: 'HERA Insights', exact: true }).click()
  await expect(emily.getByText('Ambiente de demonstração — dados sintéticos').first()).toBeVisible()
  await expect(emily.locator('#insBody .insHeading')).toBeVisible()
  await signIn(emily, 'Emily')
  await expect(emily.getByRole('link', { name: 'HERA Insights', exact: true })).toHaveCount(0)
  const nav = emily.getByRole('navigation', { name: 'Principal' })
  await expect(nav.getByRole('button')).toHaveText(['Início', 'Ciclo', 'SUS', 'Exames', 'Bloom'])
  await emily.getByRole('button', { name: 'Dispositivos', exact: true }).click()
  await expect(emily.locator('#dv-center .dvIndicators .dvMini').first()).toBeVisible()
  await expect(emily.locator('#dv-center .dvIndicators img')).toHaveCount(0)
  await emily.locator('#dv-center .dvAnalysis').getByLabel('Período').selectOption('1')
  await expect(emily.locator('.dvRefreshStatus')).toHaveText('Leituras de hoje atualizadas a cada 30 s.')
  await emily.locator('#dv-center .dvAnalysis').getByLabel('Período').selectOption('7')
  await expect(emily.locator('#dv-center .dvAnalysis .dvDataChart')).toBeVisible()
  const owner = await read(emily, 'state')
  assert.equal(owner.role, 'USER')
  for (const key of ['periods', 'events', 'exams', 'follow', 'docs']) assert.ok(owner[key].length, key)
  assert.ok(Object.keys(owner.phaseLog).filter((key) => /^e\d+:/.test(key)).length >= 8)
  assert.ok(new Set(owner.exams.map((exam) => exam.name)).size >= 6)
  const devices = await read(emily, 'devices')
  assert.ok(devices.devices.length >= 7)
  assert.ok(devices.rows.filter((r) => r.indicator === 'steps').length >= 14)
  await emily.evaluate(() => Experience.personalize('colors'))
  await expect(emily.locator('dialog [name=palette]')).toHaveCount(6)
  await emily.keyboard.press('Escape')
  await emily
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('button', { name: 'Ciclo', exact: true })
    .click()
  const cycle = emily.locator('.cycleToday')
  await expect(cycle).toBeVisible()
  for (const width of [360, 390, 1280]) {
    await emily.setViewportSize({ width, height: 844 })
    const layout = await cycle.evaluate((el) => {
      const summary = el.querySelector('.cycleSummary').getBoundingClientRect()
      const details = el.querySelector('.cycleDetails').getBoundingClientRect()
      return {
        fits: document.documentElement.scrollWidth <= innerWidth,
        sideBySide: details.left >= summary.right,
        width: el.clientWidth,
      }
    })
    assert.ok(layout.fits, 'Ciclo ' + width + ' px')
    assert.equal(layout.sideBySide, width === 1280)
    if (width === 1280) assert.ok(layout.width > 900)
  }
  await emily.setViewportSize({ width: 390, height: 844 })
  assert.ok((await read(emily, 'bloom')).entries.length)
  await emily
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('button', { name: 'Bloom', exact: true })
    .click()
  const toolbar = emily.locator('.btoolbar')
  await expect(toolbar.getByRole('button')).toHaveCount(5)
  for (const width of [360, 390]) {
    await emily.setViewportSize({ width, height: 844 })
    const sizes = await toolbar.evaluate((bar) => ({
      pageFits: document.documentElement.scrollWidth <= innerWidth,
      buttons: [...bar.querySelectorAll('button')].map((button) => ({
        fits: button.scrollWidth <= button.clientWidth,
        height: button.clientHeight,
        top: button.offsetTop,
      })),
    }))
    assert.ok(
      sizes.pageFits && sizes.buttons.every(({ fits, height }) => fits && height >= 44),
      String(width),
    )
    assert.ok(sizes.buttons[4].top > sizes.buttons[0].top)
  }

  await signIn(matheus, 'Matheus')
  await expect(matheus.getByRole('link', { name: 'HERA Insights', exact: true })).toHaveCount(0)
  const partner = await read(matheus, 'state')
  assert.equal(partner.role, 'COMPANION')
  assert.deepEqual(partner.exams, [])
  assert.deepEqual(partner.phaseLog, {})
  const network = await read(matheus, 'network')
  const link = network.links.find((link) => link.nick === 'Emily' && link.active)
  assert.ok(link)
  const shared = await read(matheus, 'network?link=' + link.id)
  assert.ok(shared.items.some((item) => item.body.kind === 'wish'))
  assert.ok(shared.items.some((item) => item.body.title === 'Separar os documentos'))
  assert.ok(shared.items.some((item) => item.body.title === 'Um lembrete do Matheus'))
  assert.deepEqual(shared.deviceReadings.map((reading) => reading.indicator).sort(), ['glucose', 'pressure'])
  assert.equal((await matheus.request.get(origin + '/api/devices')).status(), 403)
  console.log('Emily e Matheus autenticados, compartilhamento conferido e jardim verificado em 360/390 px.')
} finally {
  await browser.close()
}
