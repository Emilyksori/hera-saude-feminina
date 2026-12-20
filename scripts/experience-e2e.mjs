import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'

const origin = process.env.HERA_QA_ORIGIN || 'http://localhost:3515'
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(origin + '/api/health/db')).json(), { ok: true, test: true })

const directory = process.env.HERA_QA_EVIDENCE || 'qa/evidencias/hera-experience/depois'
await mkdir(directory, { recursive: true })
const browser = await chromium.launch()
const errors = []
const accounts = []
const button = (page, name) => page.getByRole('button', { name, exact: true }).first()
const headers = { Origin: origin, 'X-Hera': '1' }
const password = () => randomUUID()
const credentials = () => ({ email: randomUUID() + '@example.com', password: password() })
const capture = (page, name) =>
  page.screenshot({ path: directory + '/' + name + '.png', animations: 'disabled' })
const entrance = (locator) =>
  locator.evaluate((el) => el.getAnimations().some((animation) => animation.id === 'hera-screen'))

async function newPage(width) {
  const context = await browser.newContext({
    viewport: { width, height: 850 },
    timezoneId: 'America/Sao_Paulo',
    locale: 'pt-BR',
  })
  if (process.env.HERA_AXE_PATH) await context.addInitScript({ path: process.env.HERA_AXE_PATH })
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  page.on('pageerror', (error) => errors.push(error.message))
  return { context, page }
}

async function accessibility(page, surface) {
  if (!process.env.HERA_AXE_PATH) return
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })
    return result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target.join(' '))])
  })
  console.log('Axe ' + surface + ' ' + JSON.stringify(violations))
  assert.deepEqual(violations, [], 'Violações de acessibilidade em ' + surface)
}

async function noOverflow(page, name) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name)
}
async function splitArtwork(page) {
  const panel = page.locator('.exArt')
  const image = panel.locator('img')
  await expect(image).toBeVisible()
  const art = await panel.boundingBox()
  const sheet = await page.locator('.exSheet').boundingBox()
  assert.equal(art.x, 0)
  assert.ok(Math.abs(sheet.x - art.width) <= 1 && art.height > 700)

  const transform = () => image.evaluate((el) => getComputedStyle(el).transform)
  const horizontalOffset = () =>
    image.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)
  const point = (x) => page.mouse.move(art.width * x, art.y + art.height * 0.4)
  await point(0.2)
  await expect.poll(horizontalOffset).toBeLessThan(-2)
  await point(0.8)
  await expect.poll(horizontalOffset).toBeGreaterThan(2)
  await page.mouse.move(sheet.x + sheet.width * 0.5, art.y + art.height * 0.4)
  await expect.poll(transform).toBe('none')
  await point(0.8)
  await expect.poll(horizontalOffset).toBeGreaterThan(2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(transform).toBe('none')
  await point(0.2)
  await expect.poll(transform).toBe('none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.mouse.move(sheet.x + sheet.width * 0.5, art.y + art.height * 0.4)
  await expect.poll(transform).toBe('none')
}
async function openAccount(role, width) {
  const { context, page } = await newPage(width)
  const login = credentials()
  const response = await context.request.post(origin + '/api/register', {
    headers,
    data: {
      ...login,
      role,
      accepted: true,
      insights: false,
      profile: {
        name: 'Conta Sintética',
        nick: role === 'USER' ? 'Aurora teste' : 'Rui teste',
        birth: '',
        city: '',
        photo: '',
      },
      preferences: {
        theme: 0,
        mode: 0,
        goals: [],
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
  accounts.push({ context, login })
  await page.goto(origin)
  await expect(
    page.getByRole('navigation', { name: role === 'USER' ? 'Principal' : 'Acompanhante' }),
  ).toBeVisible()
  return page
}

async function saving(page, callback) {
  const response = page.waitForResponse(
    (res) => res.url() === origin + '/api/state' && res.request().method() === 'PATCH',
  )
  await callback()
  assert.equal((await response).ok(), true)
  await page.waitForFunction(() => !dirty)
}

try {
  const { page: login } = await newPage(1440)
  let releaseBoot
  const bootWait = new Promise((resolve) => {
    releaseBoot = resolve
  })
  await login.route(
    '**/api/state',
    async (route) => {
      await bootWait
      await route.continue()
    },
    { times: 1 },
  )
  await login.goto(origin)
  await expect(login.getByRole('status').filter({ hasText: 'Abrindo a HERA' })).toBeVisible()
  await expect(login.locator('.exBootBrand')).toHaveText('HERA')
  await expect(login.locator('.exBootBrand img')).toHaveCSS('animation-name', 'exBootMark')
  await capture(login, 'carregamento-inicial')
  releaseBoot()
  await expect(login.locator('.exBoot')).toHaveCount(0)
  await splitArtwork(login)
  await capture(login, 'boas-vindas-desktop')
  for (const width of [360, 390]) {
    await login.setViewportSize({ width, height: 850 })
    await noOverflow(login, 'Boas-vindas ' + width)
    assert.equal((await login.locator('.exArt').boundingBox()).width, width)
    await expect(button(login, 'Criar minha conta')).toBeInViewport()
    await expect(button(login, 'Já tenho uma conta')).toBeInViewport()
  }
  await capture(login, 'boas-vindas-390')
  await accessibility(login, 'boas-vindas')
  await login.setViewportSize({ width: 1440, height: 850 })
  await button(login, 'Já tenho uma conta').click()
  await expect.poll(() => entrance(login.locator('.exSheet'))).toBe(true)
  await expect(login.getByRole('heading', { name: 'Entre na sua conta' })).toBeFocused()
  await splitArtwork(login)
  await capture(login, 'login-desktop')
  const manifest = await login.request.get(origin + '/hera.webmanifest')
  assert.match(manifest.headers()['content-type'], /application\/manifest\+json/)
  const pwa = await manifest.json()
  assert.equal(pwa.display, 'standalone')
  assert.equal(pwa.name, 'HERA — Além do Ciclo')
  assert.equal(pwa.short_name, 'HERA')
  assert.deepEqual(
    pwa.icons.map((icon) => icon.sizes),
    ['192x192', '512x512'],
  )
  assert.ok(pwa.icons.some((icon) => icon.purpose.includes('maskable')))
  for (const icon of pwa.icons) {
    const response = await login.request.get(origin + icon.src)
    assert.equal(response.headers()['content-type'], 'image/png')
  }
  await expect(login.locator('link[rel=apple-touch-icon]')).toHaveAttribute('href', 'hera-touch.png')
  assert.equal(await login.evaluate(() => caches.keys().then((keys) => keys.length)), 0)
  for (const width of [360, 390]) {
    await login.setViewportSize({ width, height: 850 })
    await noOverflow(login, 'Login ' + width)
  }
  await capture(login, 'login-390')
  await accessibility(login, 'login')
  const passwordField = login.locator('#ex-password')
  await passwordField.fill('Senha sintética de avaliação')
  await button(login, 'Mostrar senha').click()
  await expect(passwordField).toHaveAttribute('type', 'text')
  await button(login, 'Ocultar senha').click()
  await expect(passwordField).toHaveAttribute('type', 'password')
  await login.locator('[name=email]').fill('avaliacao@example.com')
  await button(login, 'Esqueci minha senha').click()
  await expect(login.locator('[name=email]')).toHaveValue('avaliacao@example.com')
  await capture(login, 'recuperar-senha-390')
  await button(login, 'Voltar').click()
  await expect(login.locator('[name=email]')).toHaveValue('avaliacao@example.com')
  await expect(passwordField).toHaveValue('')
  await login.setViewportSize({ width: 1000, height: 760 })
  const artBottom = async () => {
    const art = await login.locator('.exArt').boundingBox()
    return Math.round(art.y + art.height)
  }
  await expect.poll(artBottom).toBe(760)
  const loginArt = await login.locator('.exArt').boundingBox()
  await button(login, 'Criar minha conta').click()
  await expect.poll(() => entrance(login.locator('.exSheet'))).toBe(true)
  await expect(login.getByRole('heading', { name: 'Vamos criar sua conta' })).toBeFocused()
  const signupArt = await login.locator('.exArt').boundingBox()
  for (const key of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(loginArt[key] - signupArt[key]) < 1)
  await login.setViewportSize({ width: 390, height: 850 })
  await capture(login, 'cadastro-390')
  const draft = credentials()
  await login.locator('[name=email]').fill(draft.email)
  await login.locator('[name=password]').fill(draft.password)
  await login.locator('[name=repeat]').fill(draft.password)
  await button(login, 'Continuar').click()
  await expect.poll(() => entrance(login.locator('.exSheet'))).toBe(true)
  await expect(login.getByRole('heading', { name: 'Como podemos chamar você?' })).toBeFocused()
  await login.emulateMedia({ reducedMotion: 'reduce' })
  await button(login, 'Voltar').click()
  await expect(login.getByRole('heading', { name: 'Vamos criar sua conta' })).toBeFocused()
  assert.equal(await entrance(login.locator('.exSheet')), false)
  console.log(
    'Marca na abertura, boas-vindas, login e avanço e retorno no cadastro conferidos, com movimento reduzido.',
  )

  const owner = await openAccount('USER', 1440)
  const nav = owner.getByRole('navigation', { name: 'Principal' })
  const tab = (name) => button(nav, name)
  await expect(nav.getByRole('button')).toHaveText(['Início', 'Ciclo', 'SUS', 'Exames', 'Bloom'])
  await expect(tab('Início')).toHaveAttribute('aria-current', 'page')
  await expect(owner.locator('.home .top').getByRole('heading', { level: 2 })).toHaveText([
    'Passaporte de saúde',
    'Meu ciclo',
  ])
  await expect(owner.locator('.home .shortcuts button')).toHaveText([
    'Encontrar unidade',
    'Dispositivos',
    'Diário',
    'Meus registros',
    'Rede de apoio',
    'Perfil',
  ])
  await expect(owner.locator('#dv-home')).toContainText('Meus indicadores')
  await expect(button(owner, 'Preciso de ajuda')).toBeVisible()
  await capture(owner, 'titular-desktop-cereja')
  await button(owner, 'Apoio').click()
  await expect(owner.getByRole('heading', { name: 'Minha rede de apoio' })).toBeVisible()
  await owner.locator('.exAccount > summary').click()
  await owner.locator('.exAccountPanel').getByRole('button', { name: 'Configurações', exact: true }).click()
  await expect(owner.getByRole('heading', { name: 'Perfil e configurações' })).toBeVisible()
  await saving(owner, () => button(owner, 'Gestação').click())
  await expect(nav.getByRole('button')).toHaveText(['Início', 'Gestação', 'SUS', 'Exames', 'Bloom'])
  await saving(owner, () => button(owner, 'Ciclo').click())
  await tab('Ciclo').click()
  await expect(tab('Ciclo')).toHaveAttribute('aria-current', 'page')
  await expect(owner.getByRole('heading', { name: 'Meu ciclo', exact: true })).toBeVisible()
  await tab('Exames').click()
  await expect(tab('Exames')).toHaveAttribute('aria-current', 'page')
  await tab('Bloom').click()
  await expect(tab('Bloom')).toHaveAttribute('aria-current', 'page')
  await tab('Início').click()

  let releaseRoute
  const routeWait = new Promise((resolve) => {
    releaseRoute = resolve
  })
  await owner.route(
    '**/api/sus/journeys?**',
    async (route) => {
      await routeWait
      await route.continue()
    },
    { times: 1 },
  )
  await owner.getByRole('navigation').getByRole('button', { name: 'SUS', exact: true }).click()
  await expect(owner.locator('main')).toHaveAttribute('aria-busy', 'true')
  await expect(owner.locator('#routeProgress')).toHaveClass('isWaiting')
  releaseRoute()
  await expect(owner.locator('main')).toHaveAttribute('aria-busy', 'false')
  await owner.getByRole('navigation').getByRole('button', { name: 'Início', exact: true }).click()

  await tab('Ciclo').click()
  await button(owner, 'Sentimentos').click()
  await expect(owner.locator('#faces svg')).toHaveCount(3)
  await expect(owner.locator('#faces .center')).toContainText('Feliz')
  for (let i = 1; i <= 10; i++) {
    await button(owner, 'Próximo sentimento').click()
    const face = owner.locator('#faces .center svg')
    await expect(face).toHaveAttribute('data-feeling', String(i % 10))
    await expect
      .poll(() => face.evaluate((el) => el.getAnimations({ subtree: true }).length))
      .toBeGreaterThan(0)
  }
  await owner.emulateMedia({ reducedMotion: 'reduce' })
  await button(owner, 'Próximo sentimento').click()
  assert.equal(
    await owner.locator('#faces .center svg').evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  )
  await button(owner, 'Sentimento anterior').click()
  await owner.emulateMedia({ reducedMotion: 'no-preference' })
  console.log('Transição com espera real e animações dos dez sentimentos aprovadas.')

  await owner.locator('#faces .center').focus()
  await owner.keyboard.press('ArrowRight')
  await expect(owner.locator('#faces .center')).toContainText('Triste')
  await expect(owner.locator('#faces .center')).toBeFocused()
  await owner.keyboard.press('ArrowLeft')
  await expect(owner.locator('#faces .center')).toContainText('Feliz')

  const touch = await owner.context().newCDPSession(owner)
  const stage = await owner.locator('#faces').boundingBox()
  const start = { x: stage.x + stage.width * 0.77, y: stage.y + stage.height / 2 }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ ...start, x: start.x - 85 }],
  })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(owner.locator('#faces .center')).toContainText('Triste')
  await button(owner, 'Sentimento anterior').click()

  await button(owner, 'Próximo sentimento').click()
  await expect(owner.locator('#faces .center .feelingAccent path').first()).toBeVisible()
  await button(owner, 'Registrar sentimento').click()
  await expect(owner.locator('#feelForm input[value="1"][name=emotion]')).toBeChecked()
  await capture(owner, 'galeria-feelings')
  await owner.locator('#feelForm input[value="0"][name=emotion]').check()
  await owner.locator('#feelForm input[name=other]').fill('Teste sintético')
  await saving(owner, () => button(owner, 'Confirmar registro').click())
  await owner.reload()
  await tab('Ciclo').click()
  await button(owner, 'Sentimentos').click()
  await button(owner, 'Histórico emocional').click()
  await expect(owner.getByRole('dialog')).toContainText('Feliz, Triste, Teste sintético')
  await owner.keyboard.press('Escape')

  await tab('Início').click()
  await button(owner, 'Registrar sintomas').click()
  await owner.locator('dialog [name=pain]').fill('0')
  await owner.locator('.bodyMap summary').click()
  await owner.locator('.bodyDot[data-region=abdomen]').click()
  await expect(owner.locator('.bodyMap [data-region-count]')).toHaveText('1 região marcada')
  await button(owner, 'Costas').click()
  await owner.locator('.bodyDot[data-region=back]').click()
  await expect(owner.locator('.bodyMap [data-region-count]')).toHaveText('2 regiões marcadas')
  await owner.locator('dialog [name=frequency]').selectOption('Em alguns dias')
  await owner.locator('dialog [name=flow]').selectOption('Moderado')
  await expect(owner.locator('.exFlow .filled')).toHaveCount(2)
  await capture(owner, 'mapa-corporal')
  await saving(owner, () => button(owner, 'Salvar registro').click())
  const state = await (await owner.request.get(origin + '/api/state')).json()
  assert.deepEqual(state.events[0].regions.sort(), ['abdomen', 'back'])
  assert.equal(state.events[0].pain, '0')
  assert.equal(state.events[0].frequency, 'Em alguns dias')
  assert.equal(state.insights, false)
  assert.equal(Object.keys(state.phaseLog).length, 1)
  console.log('Feelings privado e mapa corporal persistiram no diário.')

  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
    await owner.setViewportSize({ width, height: 850 })
    for (const [index, name] of [
      [0, 'início'],
      [1, 'ciclo'],
      [2, 'Bloom'],
      [3, 'Devices'],
      [4, 'exames'],
      [5, 'apoio'],
      [6, 'perfil'],
      [9, 'passaporte'],
      [10, 'SUS'],
      [12, 'Care'],
    ]) {
      const animated = await owner.evaluate((route) => {
        go(route)
        return document
          .querySelector('main')
          .getAnimations({ subtree: true })
          .some((animation) => animation.id === 'hera-screen')
      }, index)
      assert.equal(animated, true, 'Transição de ' + name)
      if (width === 390) {
        const ready = { 2: '#bloom .btabs', 3: '#dvBody', 10: '#susContent', 12: '#careData' }
        if (ready[index]) await owner.locator(ready[index]).waitFor()
        await accessibility(owner, name)
      }
      await noOverflow(owner, name + ' ' + width)
    }
  }
  await owner.evaluate(() => go(0))
  await tab('Exames').click()
  await tab('Início').click()
  await owner.goBack()
  await expect(tab('Exames')).toHaveAttribute('aria-current', 'page')
  await owner.goForward()
  await expect(tab('Início')).toHaveAttribute('aria-current', 'page')
  await owner.evaluate(() => {
    go(2)
    go(3)
    go(10)
    go(0)
  })
  await expect(owner.locator('.home .passport')).toBeVisible()
  await expect(owner.locator('main')).toHaveAttribute('aria-busy', 'false')
  await owner.setViewportSize({ width: 390, height: 850 })
  await button(owner, 'Registrar').click()
  const registerMenu = owner.getByRole('dialog', { name: 'Registrar', exact: true })
  await expect(registerMenu.getByRole('button', { name: 'Solicitar ajuda' })).toBeVisible()
  await capture(owner, 'menu-registrar')
  await owner.keyboard.press('Escape')
  await expect(button(owner, 'Registrar')).toBeFocused()
  await button(owner, 'Registrar').click()
  await registerMenu.getByRole('button', { name: 'Medição', exact: true }).click()
  const measurement = owner.getByRole('dialog', { name: 'Registrar medição', exact: true })
  await expect(measurement.locator('.dvMeasureCue')).toContainText('Informe a duração')
  await measurement.locator('select[name=indicator]').selectOption('energy')
  await measurement.locator('[name=value]').fill('70')
  await expect(measurement.locator('.dvBatteryFill')).toHaveCSS('scale', '0.7 1')
  await accessibility(owner, 'medição de energia')
  await capture(owner, 'formulario-energia')
  await owner.keyboard.press('Escape')
  const stateBeforeGuide = await owner.request.get(origin + '/api/state').then((response) => response.json())
  await button(owner, 'Ajuda nesta tela').click()
  await expect(owner.locator('.exHelpTopics button').first()).toHaveText('Registrar pressão')
  await button(owner, 'Registrar pressão').click()
  await expect(owner.locator('.exTeach')).toBeFocused()
  await button(owner, 'Próximo').click()
  await expect(owner.locator('.exTeach')).toContainText('sistólica')
  await capture(owner, 'tutorial-pressao')
  await accessibility(owner, 'tutorial')
  await button(owner, 'Anterior').click()
  await expect(owner.locator('.exTeach')).toContainText('Dispositivos')
  await button(owner, 'Sair do tutorial').click()
  await expect(owner.getByRole('dialog', { name: 'O que posso fazer aqui?' })).toBeVisible()
  await owner.keyboard.press('Escape')
  await expect(button(owner, 'Ajuda nesta tela')).toBeFocused()
  const stateAfterGuide = await owner.request.get(origin + '/api/state').then((response) => response.json())
  assert.equal(stateAfterGuide.revision, stateBeforeGuide.revision)
  await tab('SUS').click()
  await button(owner, 'Minha espera').click()
  await expect(owner.locator('#susContent h2').first()).toHaveText('Minha espera')
  await capture(owner, 'sus-minha-espera')
  await accessibility(owner, 'Minha espera')
  await tab('Bloom').click()
  await button(owner, 'Doar').click()
  await owner.locator('[data-bo=product]').first().click()
  const productDrawing = owner.locator('dialog .bProductPreview path')
  const initialDrawing = await productDrawing.getAttribute('d')
  await owner.locator('dialog [name=category]').selectOption('Medicamentos')
  await expect(productDrawing).not.toHaveAttribute('d', initialDrawing)
  await capture(owner, 'bloom-produto')
  await accessibility(owner, 'contribuição física')
  await owner.keyboard.press('Escape')
  await tab('Início').click()
  await button(owner, 'Personalizar meu início').click()
  await button(owner, 'Subir Meus registros').click()
  await owner.locator('dialog [name=showHealth]').uncheck()
  await owner.locator('dialog [name=showFeelings]').uncheck()
  await saving(owner, () => button(owner, 'Salvar organização').click())
  await owner.reload()
  await expect(owner.locator('.shortcut').nth(2)).toHaveText('Meus registros')
  await expect(owner.locator('#dv-home')).toHaveCount(0)
  await expect(owner.locator('.exFeelingQuick')).toHaveCount(0)
  await button(owner, 'Personalizar meu início').click()
  await button(owner, 'Restaurar padrão').click()
  await saving(owner, () => button(owner, 'Salvar organização').click())
  await expect(owner.locator('.shortcut').nth(2)).toHaveText('Diário')
  await expect(owner.locator('#dv-home')).toBeVisible()
  await expect(owner.locator('aside')).toBeEmpty()
  for (const width of [360, 390, 768, 830, 831, 1120, 1121, 1440]) {
    await owner.setViewportSize({ width, height: 850 })
    const bounds = await nav.boundingBox()
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width, 'Barra de navegação ' + width)
    await expect(nav).toHaveCSS('position', width <= 830 ? 'fixed' : 'static')
    await noOverflow(owner, 'Navegação ' + width)
  }
  await owner.setViewportSize({ width: 390, height: 850 })
  await owner.evaluate(() => scrollTo(0, 0))
  await capture(owner, 'titular-390-cereja')
  await accessibility(owner, 'titular')
  await button(owner, 'Configurações').click()
  await capture(owner, 'perfil-390')
  await button(owner, 'Aparência e temas').click()
  await expect(owner.locator('dialog [name=palette]')).toHaveCount(12)
  const accessDetails = owner.locator('dialog details').filter({ hasText: 'Acessibilidade e modo' }).first()
  await accessDetails.locator('summary').click()
  await expect(accessDetails).toHaveAttribute('open', '')
  await expect.poll(() => entrance(accessDetails.locator('.exModes'))).toBe(true)
  await accessDetails.locator('summary').click()
  await owner.setViewportSize({ width: 1440, height: 1040 })
  await capture(owner, 'galeria-temas')
  await owner.keyboard.press('Escape')
  await tab('Início').click()
  await owner.evaluate(() => Experience.personalize('colors'))
  await owner.setViewportSize({ width: 390, height: 850 })
  for (const light of ['light', 'dark']) {
    for (let i = 0; i < 12; i++) {
      await owner.locator('dialog [name=palette][value="' + i + '"]').check()
      await owner.locator('dialog [name=appearance]').selectOption(light)
      await noOverflow(owner, 'Preferências ' + i + ' ' + light)
      const contrast = await owner.evaluate(() => {
        const color = (el, property) => {
          const canvas = document.createElement('canvas')
          canvas.width = canvas.height = 1
          const ctx = canvas.getContext('2d')
          const surfaces = [el]
          while (property === 'backgroundColor' && surfaces[0].parentElement)
            surfaces.unshift(surfaces[0].parentElement)
          for (const surface of surfaces) {
            ctx.fillStyle = getComputedStyle(surface)[property]
            ctx.fillRect(0, 0, 1, 1)
          }
          return [...ctx.getImageData(0, 0, 1, 1).data]
            .slice(0, 3)
            .map((v) => v / 255)
            .map(
              (v, n) =>
                (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][n],
            )
            .reduce((a, b) => a + b)
        }
        return [
          '.home .passport',
          '.home .cycle',
          '.home .shortcut',
          '.home .passport .btn',
          'body > header',
          '.exNavItem[aria-current]',
        ].map((selector) => {
          const el = document.querySelector(selector)
          const values = [color(el, 'color'), color(el, 'backgroundColor')].sort((a, b) => b - a)
          return [selector, (values[0] + 0.05) / (values[1] + 0.05)]
        })
      })
      for (const [selector, ratio] of contrast)
        assert.ok(ratio >= 4.5, selector + ' ' + i + ' ' + light + ' ' + ratio.toFixed(2))
    }
  }
  await owner.getByText('Acessibilidade e modo', { exact: true }).click()
  await owner.locator('dialog [name=experienceMode][value="1"]').check()
  await saving(owner, () => button(owner, 'Salvar preferências').click())
  await expect(owner.locator('.home .top')).toBeVisible()
  await expect(owner.locator('body')).toHaveAttribute('data-ease', 'essential')
  await expect(owner.locator('body')).toHaveAttribute('data-motion', 'off')
  await noOverflow(owner, 'Essencial 390')
  await capture(owner, 'essencial-390')
  await owner.setViewportSize({ width: 360, height: 850 })
  await noOverflow(owner, 'Essencial 360')
  await owner.setViewportSize({ width: 320, height: 730 })
  await owner.evaluate(() => {
    s.experience = { ...Experience.current(), text: 3 }
    go(0)
  })
  await noOverflow(owner, 'Essencial com tamanho extra grande a 320 px')
  await expect(owner.locator('.exEssentialActions button')).toHaveCount(4)
  await button(owner, 'Registrar sentimento').click()
  await expect(owner.getByRole('dialog')).toBeVisible()
  await expect.poll(() => entrance(owner.locator('dialog > .stack'))).toBe(false)
  await owner.keyboard.press('Escape')
  console.log('80 combinações de tela e largura e 24 variantes de contraste aprovadas.')

  const companion = await openAccount('COMPANION', 1440)
  const companionNav = companion.getByRole('navigation', { name: 'Acompanhante' })
  await expect(companionNav).toHaveCSS('position', 'fixed')
  await expect(button(companion, 'Avisos')).toBeVisible()
  await companion.locator('.exAccount > summary').click()
  await expect(companion.locator('.exAccountPanel').getByRole('button', { name: 'Sair', exact: true })).toBeVisible()
  await companion.keyboard.press('Escape')
  await capture(companion, 'acompanhante-desktop')
  for (const width of [360, 390, 1440]) {
    await companion.setViewportSize({ width, height: 850 })
    for (const tab of ['Hoje', 'Pedidos', 'Carinho', 'Guia', 'Perfil']) {
      const item = companion
        .getByRole('navigation', { name: 'Acompanhante' })
        .getByRole('button', { name: tab, exact: true })
      await item.click()
      await expect(item).toHaveAttribute('aria-current', 'page')
      await noOverflow(companion, 'Acompanhante ' + tab + ' ' + width)
    }
  }
  await companion.setViewportSize({ width: 390, height: 850 })
  await companion.getByRole('navigation').getByRole('button', { name: 'Hoje' }).click()
  await capture(companion, 'acompanhante-390')
  await accessibility(companion, 'acompanhante')

  const { page: insights } = await newPage(721)
  await insights.goto(origin + '/#demo')
  await expect(insights.locator('#insMap path')).toHaveCount(27)
  const sectionToggle = button(insights, 'Seções')
  await expect(sectionToggle).toHaveAttribute('aria-expanded', 'false')
  await sectionToggle.click()
  await expect(sectionToggle).toHaveAttribute('aria-expanded', 'true')
  const menu = await insights.locator('#insMenu').boundingBox()
  assert.ok(menu.x >= 0 && menu.x + menu.width < 721)
  await noOverflow(insights, 'Insights em 721 px')
  await capture(insights, 'insights-secoes-721')
  await insights.keyboard.press('Escape')
  await expect(sectionToggle).toBeFocused()
  await expect(insights.locator('#insMenu')).toBeHidden()
  await sectionToggle.click()
  await insights.locator('#insMenu').getByRole('button', { name: 'Mapa territorial' }).click()
  await expect.poll(() => entrance(insights.locator('#insBody'))).toBe(true)
  await expect(insights.locator('#insMenu')).toBeHidden()
  await expect(insights.getByRole('heading', { name: 'Mapa territorial', exact: true })).toBeVisible()
  assert.deepEqual(errors, [])
  console.log(
    '15 combinações de acompanhante e navegação móvel do Insights aprovadas, sem exceções JavaScript.',
  )
} finally {
  for (const { context, login } of accounts) {
    await context.request.delete(origin + '/api/account', { headers, data: { password: login.password } })
  }
  await browser.close()
}
