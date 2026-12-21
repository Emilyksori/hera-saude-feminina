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
  await signIn(emily, 'Emily')
  const owner = await read(emily, 'state')
  assert.equal(owner.role, 'USER')
  for (const key of ['periods', 'events', 'exams', 'follow', 'docs']) assert.ok(owner[key].length, key)
  assert.equal((await read(emily, 'devices')).devices.length, 4)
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
  const partner = await read(matheus, 'state')
  assert.equal(partner.role, 'COMPANION')
  assert.deepEqual(partner.exams, [])
  const network = await read(matheus, 'network')
  const link = network.links.find((link) => link.nick === 'Emily' && link.active)
  assert.ok(link)
  const shared = await read(matheus, 'network?link=' + link.id)
  assert.ok(shared.items.some((item) => item.body.kind === 'wish'))
  assert.deepEqual(shared.deviceReadings.map((reading) => reading.indicator).sort(), ['glucose', 'pressure'])
  assert.equal((await matheus.request.get(origin + '/api/devices')).status(), 403)
  console.log('Emily e Matheus autenticados, compartilhamento conferido e jardim verificado em 360/390 px.')
} finally {
  await browser.close()
}
