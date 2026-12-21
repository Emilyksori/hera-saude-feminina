import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium, expect } from '@playwright/test'

const origin = process.env.HERA_TEST_ORIGIN || 'http://127.0.0.1:3520'
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(origin + '/api/health/db')).json(), { ok: true, test: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 430, height: 900 }, reducedMotion: 'reduce' })
page.setDefaultTimeout(10000)
const button = (name, area = page) => area.getByRole('button', { name, exact: true })
const dialog = page.getByRole('dialog')
const main = page.locator('main')
const headers = { Origin: origin, 'X-Hera': '1' }
const account = {
  email: randomUUID() + '@example.invalid',
  password: 'frase sintética para ensaio ' + randomUUID(),
}
try {
  const register = await page.request.post(origin + '/api/register', { headers, data: {
    ...account, accepted: true, insights: false,
    profile: { name: 'Conta de teste', nick: 'QA sintético', photo: '', birth: '', city: 'Curitiba/PR' },
    preferences: { theme: 3, mode: 1, goals: [], settings: {
      order: [0, 1, 2], cycle: null, method: 'Não informado', since: '', due: '', delivery: '', prep: {},
      plan: 0, saved: [], tasks: [], blocks: [0, 1, 2, 3],
    } },
  } })
  assert.equal(register.status(), 200)
  const initial = await (await page.request.get(origin + '/api/state', { headers })).json()
  const prescription = randomUUID()
  const document = await page.request.patch(origin + '/api/state', { headers, data: {
    userId: initial.userId, revision: initial.revision, visionReviewed: true,
    docs: [{ id: prescription, name: 'Receita fictícia', category: 'Receita', date: initial.today, text: 'Documento sintético de QA' }],
  } })
  assert.equal(document.status(), 200)
  await page.goto(origin)
  await button('Gestação', page.getByRole('navigation', { name: 'Principal' })).click()
  await button('Pré-natal', main).click()
  await button('Adicionar ao pré-natal', main).click()
  await dialog.getByRole('textbox', { name: 'Observações privadas' }).fill('Anotação sintética preservada')
  await button('Salvar registro', dialog).click()
  await expect(page.locator('aside')).toContainText('Registro salvo')
  await page.reload()
  await button('Gestação', page.getByRole('navigation', { name: 'Principal' })).click()
  await button('Pré-natal', main).click()
  await main.locator('.life14-record > summary').click()
  await expect(main.getByText('Anotação sintética preservada')).toBeVisible()
  await button('SUS', page.getByRole('navigation', { name: 'Principal' })).click()
  await button('Adicionar medicamento', main).click()
  await dialog.getByRole('textbox', { name: 'Nome informado' }).fill('Medicamento de QA')
  await dialog.getByRole('textbox', { name: 'Dosagem conforme orientação recebida' }).fill('Orientação sintética')
  await dialog.getByRole('combobox', { name: 'Receita associada no HERA Vision' }).selectOption(prescription)
  await button('Salvar medicamento', dialog).click()
  await expect(page.locator('aside')).toContainText('Medicamento salvo')
  await main.getByText('Medicamento de QA', { exact: true }).click()
  await button('Registrar retirada', main).click()
  await dialog.getByRole('textbox', { name: 'Quantidade retirada' }).fill('1 caixa fictícia')
  await button('Salvar retirada', dialog).click()
  await expect(page.locator('aside')).toContainText('Retirada registrada')
  await page.reload()
  await button('SUS', page.getByRole('navigation', { name: 'Principal' })).click()
  await main.getByText('Medicamento de QA', { exact: true }).click()
  await expect(main.getByText('Última retirada registrada', { exact: false })).toBeVisible()
  await main.getByText('Histórico de retiradas').click()
  await expect(main.getByText('1 caixa fictícia', { exact: false })).toBeVisible()
  await button('Abrir receita associada', main).click()
  await expect(dialog.getByText('Documento sintético de QA')).toBeVisible()
  await button('Fechar', dialog).click()
  console.log('CT-MED-014 · Cadastro, receita, retirada e recarga com PostgreSQL')
  await button('Apoio', page.locator('header')).click()
  await button('Adicionar pessoa', main).click()
  await dialog.getByRole('radio', { name: 'Amiga', exact: true }).check()
  await button('Continuar', dialog).click()
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const legend = dialog.locator('.netInviteChoices legend')
    await expect(legend).toHaveText('Modelos de compartilhamento')
    const { width: textWidth, height } = await legend.boundingBox()
    assert.ok(textWidth > 100 && height < 90, 'Legenda precisa caber sem quebrar por letra')
  }
  await dialog.getByRole('radio', { name: /Apoio cotidiano/ }).check()
  await expect(dialog.getByRole('checkbox', { name: 'Tarefas', exact: true })).toBeChecked()
  await expect(dialog.getByRole('checkbox', { name: 'Exames selecionados', exact: true })).not.toBeChecked()
  await expect(dialog.getByRole('checkbox', { name: 'Medicamentos', exact: true })).not.toBeChecked()
  await button('Gerar convite', dialog).click()
  await expect(dialog.getByRole('img', { name: 'QR do convite' })).toBeVisible()
  await expect(dialog.getByRole('textbox', { name: 'Link de uso único' })).toHaveAttribute('readonly', '')
  await expect(dialog.getByRole('link', { name: 'Compartilhar pelo WhatsApp' })).toBeVisible()
  console.log('CT-REDE-014 · Vínculo, permissões, QR e entrega explícita')
} finally {
  await page.request.delete(origin + '/api/account', { headers, data: { password: account.password } })
  await browser.close()
}
