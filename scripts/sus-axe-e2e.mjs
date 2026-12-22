// Confere axe e overflow nas telas de prazo, Ouvidoria e calendário com conta sintética.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const base = process.env.HERA_QA_ORIGIN
assert.match(base || '', /^http:\/\/localhost:\d+$/, 'Defina HERA_QA_ORIGIN em loopback')
assert.ok(process.env.HERA_AXE_PATH, 'Defina HERA_AXE_PATH')
assert.equal((await (await fetch(base + '/api/health/db')).json()).test, true)
const axe = await readFile(process.env.HERA_AXE_PATH, 'utf8')
const browser = await chromium.launch()
let failures = 0
try {
  await Promise.all([360, 390].map(run))
} finally {
  await browser.close()
}
console.log(failures ? failures + ' ocorrência(s).' : 'Telas novas sem ocorrências.')
process.exitCode = failures ? 1 : 0

async function run(width) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, bypassCSP: true })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  const response = await context.request.post(base + '/api/register', {
    headers: { Origin: base, 'X-Hera': '1' },
    data: {
      email: randomUUID() + '@example.com',
      password: randomUUID(),
      accepted: true,
      insights: false,
      profile: { name: 'Teste', nick: 'Teste', birth: '', city: '', photo: '' },
      preferences: {
        theme: 2,
        goals: [],
        mode: 0,
        settings: { order: [0, 1, 2], cycle: null, method: 'Não informado', since: '', due: '', delivery: '', prep: {}, plan: 0, saved: [], tasks: [], blocks: [0, 1, 2, 3] },
      },
    },
  })
  assert.ok(response.ok(), await response.text())
  const scan = async (name, scope) => {
    await page.waitForTimeout(600)
    await page.evaluate(axe)
    const found = await page.evaluate(
      (target) => window.axe.run(target).then((r) => r.violations.map((v) => v.id + ' · ' + v.nodes[0].target)),
      scope,
    )
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth > document.documentElement.clientWidth ||
        [...document.querySelectorAll('dialog[open]')].some((d) => d.scrollWidth > d.clientWidth + 1),
    )
    failures += found.length + Number(overflow)
    console.log(width, name, found.length ? found : 'axe 0', overflow ? 'overflow' : 'sem overflow')
  }
  const save = () => page.locator('dialog form.susForm button.btn').click()
  await page.goto(base)
  await page.locator('header nav').getByRole('button', { name: 'SUS' }).click()
  await page.getByRole('button', { name: 'Nova jornada', exact: true }).click()
  await page.locator('dialog [name=title]').fill('Jornada sintética')
  await page.locator('dialog [name=unit]').fill('Unidade de teste')
  await save()
  await page.getByRole('button', { name: 'Registrar etapa' }).click()
  await page.locator('dialog [name=kind]').selectOption('Exame')
  await page.locator('dialog [name=name]').fill('Exame sintético')
  await page.locator('dialog [data-date-display=requested]').fill('01/01/2024')
  await page.locator('dialog [data-date-display=reminder]').fill('15/01/2099')
  await page.locator('dialog [name=oncologyRequest]').check()
  await scan('formulário', 'dialog')
  await save()
  await page.locator('.susLine').getByText('Prazo informado ultrapassado').waitFor()
  await scan('aviso de prazo', '#susContent')
  for (const name of ['Preparar relato para a ouvidoria', 'Adicionar ao calendário']) {
    await page.getByRole('button', { name }).click()
    await page.locator('dialog[open] .btn').first().waitFor()
    await scan(name, 'dialog')
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'))
    await scan(name + ' · fonte 150%', 'dialog')
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    await page.locator('dialog [aria-label=Fechar]').click()
  }
}
