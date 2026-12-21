import { chromium } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const devices = process.argv.includes('--devices')
const origin = process.env.HERA_QA_ORIGIN || (devices ? 'http://localhost:3500' : 'http://localhost:3300')
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.equal((await (await fetch(origin + '/api/health/db')).json()).test, true)
const dir =
  process.env.HERA_QA_EVIDENCE || (devices ? 'qa/evidencias/hera-devices/rede' : 'qa/evidencias/hera-support')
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
const net = (p, op, arg) =>
  p.locator('[data-net="' + op + '"]' + (arg === undefined ? '' : '[data-arg="' + arg + '"]')).first()
const act = (p, op, arg) => net(p, op, arg).click()
const button = (p, name) => p.getByRole('button', { name, exact: true }).first().click()
const field = (p, name) => p.locator('dialog [name="' + name + '"]').first()
const submit = async (p, close = true) => {
  await p.locator('#netForm [type=submit]').click()
  if (close) await p.locator('dialog[open]').waitFor({ state: 'hidden' })
}
const find = (p, text) => p.getByText(text, { exact: false }).first().waitFor()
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
  const password = randomUUID()
  const response = await context.request.post(origin + '/api/register', {
    headers,
    data: {
      email: randomUUID() + '@example.com',
      password,
      role,
      accepted: true,
      insights: false,
      profile: { name, nick: name, birth: '', photo: '', city: '' },
      preferences: {
        theme: 0,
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
  sessions.push({ context, password })
  const p = await context.newPage()
  p.setDefaultTimeout(13000)
  p.on('pageerror', (e) => {
    console.error(e.name, e.stack?.split('\n')[1]?.split('?')[0])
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
async function simulate(p, scenario) {
  await act(p, 'simulate')
  await field(p, 'scenario').selectOption(scenario)
  await submit(p)
}
try {
  const a = await login('Sofia', 'USER'),
    b = await login('Alex', 'COMPANION')
  await button(a, 'Apoio')
  await act(a, 'policy', '')
  await a.locator('dialog input[name="relation"][value="Amigo"]').check()
  await button(a, 'Continuar')
  assert.equal(await a.locator('[name=scope]:checked').count(), 0)
  for (const scope of [
    'mood',
    'needs',
    'alerts',
    ...(devices ? ['last_glucose'] : []),
    'glucose',
    'requests',
    'tasks',
    'calendar',
    'visits',
    'moments',
    'help',
    'wishes',
  ])
    await a.locator('[name=scope][value="' + scope + '"]').check()
  await submit(a, false)
  await a.locator('.netCode').waitFor()
  const invite = await a.locator('dialog input[readonly]').inputValue()
  assert.ok(invite.startsWith(origin + '/#convite='))
  assert.ok(await a.locator('.netQR').evaluate((i) => i.naturalWidth > 0))
  await a.keyboard.press('Escape')
  await act(b, 'code')
  await field(b, 'code').fill(invite)
  await submit(b, false)
  await button(b, 'Aceitar convite')
  await find(b, 'A titular ainda precisa')
  await button(a, 'Confirmar identidade')
  await field(a, 'minutes').selectOption('60')
  await field(a, 'verified').check()
  await submit(a)
  await find(b, 'Você faz parte da rede de apoio de Sofia')
  report('01 · Convite, QR local, aceite e confirmação bilateral em dois contextos separados')
  await act(a, 'compose', 'check')
  assert.equal(await field(a, 'minutes').inputValue(), '60')
  await field(a, 'minutes').selectOption('15')
  await a.locator('input[value=Feliz]').check()
  await a.locator('input[value=Companhia]').check()
  await field(a, 'links').check()
  let start = Date.now()
  await submit(a)
  await find(b, 'Feliz')
  await find(b, 'Companhia')
  duration.checkIn = Date.now() - start
  report('02 · Check-in recebido sem recarregar')
  await capture(a, 'paciente-390')
  await act(a, 'edit')
  assert.equal(await field(a, 'minutes').inputValue(), 'keep')
  await a.keyboard.press('Escape')
  await button(a, 'SUS')
  await button(a, 'Nova jornada')
  await field(a, 'title').fill('Jornada de teste')
  await a.locator('.susForm button.btn').click()
  await button(a, 'Registrar etapa')
  await field(a, 'kind').selectOption({ label: 'Consulta' })
  await field(a, 'name').fill('ETAPA_RESERVADA')
  await a.locator('.susForm button.btn').click()
  await a.locator('.susLine').getByText('HERA Barreiras').first().click()
  await field(a, 'b1').check()
  await button(a, 'Salvar respostas')
  await act(a, 'barrier')
  await field(a, 'links').check()
  await submit(a)
  await button(a, 'Apoio')
  await act(a, 'tab', '2')
  await find(b, 'Gostaria de ajuda com transporte')
  assert.ok(!(await b.locator('body').innerText()).includes('ETAPA_RESERVADA'))
  await act(b, 'accept')
  await find(a, 'Alex · Aceito')
  report('03 · Barreiras, transporte, identidade da etapa omitida e aceite retornado à titular')
  for (const theme of [0, 1, 2, 3]) {
    for (const width of [360, 390, 430, 768, 1280]) {
      await b.setViewportSize({ width, height: width >= 768 ? 920 : 844 })
      await b.evaluate((t) => {
        document.body.dataset.theme = String(t)
      }, theme)
      await b.waitForTimeout(180)
      const overflow = await b.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(overflow <= 1, 'Overflow ' + overflow + ' em ' + width + ' / ' + theme)
      if (width === [360, 390, 430, 768][theme] || (width === 1280 && theme === 3))
        await capture(b, 'apoio-' + width)
    }
  }
  report('04 · Dashboard sem transbordamento horizontal nas quatro paletas × cinco larguras')
  await button(a, 'Início')
  await button(a, 'Preciso de ajuda')
  assert.equal(await a.locator('dialog a[href="tel:192"]').count(), 1)
  await field(a, 'title').selectOption({ label: 'Preciso conversar' })
  await field(a, 'links').check()
  await submit(a)
  await find(b, 'Preciso conversar')
  await b.locator('article.netPriority [data-net=accept]').click()
  await find(a, 'Alex · Aceito')
  await capture(a, 'ajuda-390', true)
  await act(a, 'finish')
  await a.locator('article.netPriority').waitFor({ state: 'hidden' })
  report('04B · Ajuda manual, discador não acionado, resposta e conclusão na tela inicial')
  await button(a, 'Apoio')
  await act(a, 'tab', '4')
  await act(a, 'compose', 'moment')
  await field(a, 'title').fill('Bilhete de teste')
  await field(a, 'description').fill('Um abraço sintético')
  await field(a, 'links').check()
  await submit(a)
  await button(b, 'Carinho')
  await act(b, 'open')
  await find(b, 'Um abraço sintético')
  await capture(b, 'capsula')
  await b.keyboard.press('Escape')
  await act(b, 'favorite')
  await find(b, 'Remover dos favoritos')
  await button(b, 'Hoje')
  report('05 · Cápsula entregue, aberta e favoritada')
  await act(a, 'tab', '0')
  await act(a, 'offer')
  await act(b, 'join')
  await net(a, 'simulate').waitFor()
  start = Date.now()
  if (devices) {
    const response = await a.context().request.post(origin + '/api/devices', {
      headers,
      data: {
        version: 0,
        key: randomUUID(),
        action: {
          op: 'record',
          reviewed: true,
          rows: [
            {
              indicator: 'glucose',
              value: '91',
              unit: 'mg/dL',
              measured: '2026-10-10T10:00:00-03:00',
              origin: 'Manual',
              note: 'NAO_COMPARTILHAR',
            },
          ],
        },
      },
    })
    assert.ok(response.ok())
    await find(b, '91 mg/dL')
    assert.ok(!(await b.locator('main').innerText()).includes('NAO_COMPARTILHAR'))
    await capture(b, 'leitura-autorizada', true)
    await a.evaluate(() => go(3))
    await button(a, 'Laboratório de dispositivos')
    await button(a, 'Iniciar')
    await a.locator('[name=scenario]').selectOption('veryLow')
    await a.locator('[data-dv=send]').waitFor()
    await capture(a, 'sensor', true)
    start = Date.now()
    await button(a, 'Enviar cenário ao laboratório')
  } else await simulate(a, 'veryLow')
  await find(a, '48 mg/dL')
  await find(b, '48 mg/dL')
  duration.alerta = Date.now() - start
  assert.equal(await b.locator('.netSim a[href^="tel:"]').count(), 0)
  await capture(b, 'alerta-1280', true)
  await b.setViewportSize({ width: 390, height: 844 })
  await b
    .getByText('48 mg/dL', { exact: false })
    .first()
    .evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await b.waitForTimeout(2800)
  await b
    .getByText('48 mg/dL', { exact: false })
    .first()
    .evaluate((el) => el.closest('.netSim').scrollIntoView({ block: 'start' }))
  await b.screenshot({ path: dir + '/alerta-390.png', animations: 'disabled' })
  start = Date.now()
  await act(b, 'assist')
  await find(a, 'Assistência simulada ·')
  duration.assistencia = Date.now() - start
  await capture(a, 'confirmacao', true)
  report('06 · Simulação bilateral de 48 mg/dL e assistência retornada sem recarregar')
  await simulate(a, 'target')
  await find(b, '108 mg/dL')
  await act(a, 'close')
  await find(b, 'Encerrado')
  report('07 · Segundo evento simultâneo e encerramento manual')
  await b.context().setOffline(true)
  await find(b, 'Comunicação indisponível')
  assert.ok(!(await b.locator('body').innerText()).includes('48 mg/dL'))
  await b.context().setOffline(false)
  await find(b, '48 mg/dL')
  report('08 · Desconexão limpa a tela e a reconexão recupera o evento')
  await button(a, 'Permissões')
  assert.equal(await field(a, 'minutes').inputValue(), 'keep')
  await a.locator('input[value=glucose]').uncheck()
  if (devices) await a.locator('input[value=last_glucose]').uncheck()
  await field(a, 'verified').check()
  await submit(a)
  await find(b, 'Alerta demonstrativo sem acesso')
  await simulate(a, 'low')
  await b.waitForFunction(
    () =>
      document.querySelectorAll('.netSim article').length === 3 ||
      document.body.innerText.split('Alerta demonstrativo sem acesso').length === 4,
  )
  assert.ok(!(await b.locator('body').innerText()).includes('mg/dL'))
  await capture(b, 'sem-medicao', true)
  report('09 · Revogada a glicose, novos e antigos eventos sem valor')
  const c = await login('Lia', 'USER')
  const post = async (p, route, data) => {
    const response = await p.context().request.post(origin + '/api/network/' + route, { headers, data })
    assert.equal(response.status(), 200, route)
    return response.json()
  }
  const second = await post(c, 'connect', { op: 'create', scopes: ['needs'], relation: 'Familiar' })
  await b.evaluate((code) => {
    location.hash = 'convite=' + code
  }, second.code)
  await button(b, 'Aceitar convite')
  await find(b, 'A titular ainda precisa')
  const roster = await (await c.context().request.get(origin + '/api/network')).json()
  const next = roster.links[0]
  await post(c, 'access', {
    op: 'policy',
    id: next.id,
    version: next.version,
    scopes: ['needs'],
    minutes: 60,
    relation: 'Familiar',
    verified: true,
  })
  await post(c, 'items', {
    id: randomUUID(),
    minutes: 15,
    links: [next.id],
    body: { kind: 'check', mood: [], feeling: '', needs: ['Descansar'], want: 'PEDIDO_DA_LIA' },
  })
  await find(b, 'PEDIDO_DA_LIA')
  assert.ok(!/Feliz|Companhia|transporte|Alerta demonstrativo/.test(await b.locator('main').innerText()))
  const previous = await b
    .locator('[name=netPerson] option')
    .filter({ hasText: 'Sofia' })
    .getAttribute('value')
  await b.locator('[name=netPerson]').selectOption(previous)
  await find(b, 'Feliz')
  assert.ok(!(await b.locator('body').innerText()).includes('PEDIDO_DA_LIA'))
  await post(c, 'access', { op: 'revoke', id: next.id, version: next.version + 1 })
  report('09B · Terceiro contexto, link em aba aberta e troca entre duas titulares sem conteúdo residual')
  await act(a, 'revoke')
  await find(b, 'Sem acesso ativo')
  assert.ok(!/Sofia|Feliz|mg\/dL|transporte/.test(await b.locator('main').innerText()))
  await capture(b, 'revogado-390')
  assert.deepEqual(errors, [])
  report('10 · Revogação do vínculo limpou a sessão ativa, sem erros de página')
  report('Tempo observado em ms, inclusive ação na interface e polling ' + JSON.stringify(duration))
  report('Chromium ' + browser.version() + ' · ' + new Date().toISOString())
  await writeFile(dir + '/duas-sessoes.txt', log.join('\n') + '\n')
} finally {
  for (const { context, password } of sessions) {
    await context.setOffline(false)
    await Promise.all(context.pages().map((p) => p.close()))
    const response = await context.request.delete(origin + '/api/account', { headers, data: { password } })
    if (!response.ok()) console.warn('Limpeza das contas sintéticas pendente', response.status())
  }
  await browser.close()
}
