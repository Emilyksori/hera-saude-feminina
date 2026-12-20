import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { chromium, webkit } from '@playwright/test'

const origin = process.env.HERA_QA_ORIGIN || 'http://localhost:3515'
const phase = process.argv[2]
assert.ok(['antes', 'depois'].includes(phase))
assert.equal(process.env.HERA_TEST, '1')
assert.match(new URL(origin).hostname, /^(localhost|127\.0\.0\.1)$/)
assert.deepEqual(await (await fetch(origin + '/api/health/db')).json(), { ok: true, test: true })
const useWebKit = process.env.HERA_QA_WEBKIT === '1'
const output = 'qa/evidencias/hera-experience-revisao/' + (useWebKit ? 'webkit/' : '') + phase
await mkdir(output, { recursive: true })
const engine = useWebKit ? webkit : chromium
const browser = await engine.launch()
const report = { browser: browser.version(), captures: [], failures: [], performance: {} }
const accounts = []
const clips = []
const headers = { Origin: origin, 'X-Hera': '1' }
const button = (page, name) => page.getByRole('button', { name, exact: true }).first()

async function open(clip, width = 390) {
  const ctx = await browser.newContext({
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: { width, height: 844 },
    ...(process.env.HERA_QA_VIDEO && {
      recordVideo: { dir: output + '/motion', size: { width, height: 844 } },
    }),
  })
  const page = await ctx.newPage()
  if (page.video()) clips.push({ video: page.video(), clip })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => report.failures.push(error.message))
  return page
}

async function capture(page, name, target) {
  if (target) await page.locator(target).first().waitFor()
  if (phase === 'depois')
    await page.waitForFunction(() => {
      if (document.querySelector('main').getAttribute('aria-busy') === 'true') return false
      if (!document.querySelector('dialog[open]')) scrollTo(0, 0)
      return true
    })
  await page.screenshot({ path: output + '/' + name + '.png', animations: 'disabled' })
  report.captures.push(
    await page.evaluate(
      (name) => ({
        name,
        width: innerWidth,
        height: innerHeight,
        palette: document.body.dataset.palette,
        mode: document.body.dataset.ease,
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      }),
      name,
    ),
  )
}

async function account(role) {
  const page = await open(role === 'USER' ? 'titular' : 'acompanhante')
  const password = randomUUID()
  const response = await page.request.post(origin + '/api/register', {
    headers,
    data: {
      email: randomUUID() + '@example.com',
      password,
      role,
      accepted: true,
      insights: false,
      profile: {
        name: 'Conta de avaliação',
        nick: role === 'USER' ? 'Aurora' : 'Ari',
        birth: '',
        city: '',
        photo: '',
      },
      preferences: {
        theme: 3,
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
  assert.ok(response.ok(), 'Cadastro HTTP ' + response.status())
  accounts.push({ page, password })
  await page.goto(origin)
  return page
}

try {
  const guest = await open('entrada-e-cadastro')
  await guest.goto(origin)
  await capture(guest, 'boas-vindas', '.exWelcome')
  await guest.setViewportSize({ width: 1440, height: 844 })
  await capture(guest, 'boas-vindas-desktop', '.exWelcome')
  await button(guest, 'Já tenho uma conta').click()
  await capture(guest, 'login-desktop', '.exLogin')
  await guest.setViewportSize({ width: 390, height: 844 })
  await capture(guest, 'login', '.exLogin')
  await guest.locator('[name=email]').fill('avaliacao@example.com')
  await guest.locator('[name=password]').fill(randomUUID())
  await button(guest, 'Criar minha conta').click()
  await capture(guest, 'cadastro', '#onboard')
  await guest.locator('[name=email]').fill('avaliacao@example.com')
  const secret = randomUUID()
  await guest.locator('[name=password]').fill(secret)
  await guest.locator('[name=repeat]').fill(secret)
  await button(guest, 'Continuar').click()
  await capture(guest, 'onboarding', '.exGuide')
  await guest.goto(origin + '/#demo')
  await capture(guest, 'insights', '#insMap path')

  const owner = await account('USER')
  await capture(owner, 'home', '.home .top')
  await owner.setViewportSize({ width: 1440, height: 844 })
  await capture(owner, 'home-desktop', '.home .top')
  await owner.setViewportSize({ width: 390, height: 844 })
  await button(owner, 'Registrar sintomas').click()
  await owner.locator('.bodyMap summary').click()
  await owner.locator('.bodyMap').scrollIntoViewIfNeeded()
  await capture(owner, 'mapa-corporal', '.bodyDot')
  await owner.keyboard.press('Escape')
  const routes = [
    [1, 'ciclo', 'h1'],
    [4, 'exames', 'h1'],
    [3, 'devices', '#dvBody'],
    [10, 'sus', '#susContent'],
    [5, 'support', '.netHero'],
    [12, 'care', '#careData'],
    [2, 'bloom', '#bloom .btabs'],
    [9, 'passaporte', '#preview'],
    [6, 'perfil', '#prefs'],
  ]
  for (const [page, name, root] of routes) {
    await owner.evaluate((route) => go(route), page)
    await capture(owner, name, 'main ' + root)
  }
  if (phase === 'depois') {
    await owner.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: 'Bloom' }).click()
    await button(owner, 'Editar jardim').click()
    await capture(owner, 'bloom-edicao', '.beditor')
    await button(owner, 'Cancelar').click()
    await button(owner, 'Doar').click()
    await owner.locator('[data-bo=product]').first().click()
    await capture(owner, 'bloom-produto', '.bProductPreview')
    await owner.keyboard.press('Escape')
    await button(owner, 'Apoio').click()
    await button(owner, 'Como estou hoje').click()
    await capture(owner, 'support-check-in', '#netForm')
    await owner.keyboard.press('Escape')
    await owner.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: 'SUS' }).click()
    await button(owner, 'Minha espera').click()
    await owner.getByRole('heading', { name: 'Minha espera', exact: true }).waitFor()
    await capture(owner, 'sus-minha-espera', '#susContent')
    await button(owner, 'Ajuda nesta tela').click()
    await button(owner, 'Localizar unidade do SUS').click()
    await button(owner, 'Próximo').click()
    await capture(owner, 'tutorial-sus', '.exTeach')
    await owner.keyboard.press('Escape')
    await owner.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: 'Início' }).click()
    await button(owner, 'Registrar').click()
    await button(owner, 'Medição').click()
    const input = owner.locator('dialog [name=indicator]')
    await input.selectOption('energy')
    await owner.locator('dialog [name=value]').fill('70')
    await capture(owner, 'devices-energia', '.dvBatteryFill')
    await input.selectOption('sleep')
    await capture(owner, 'devices-sono', '.dvMeasureCue')
    await owner.keyboard.press('Escape')
  }
  for (const [mode, name] of [
    [1, 'gestacao'],
    [2, 'pos-parto'],
    [3, 'menopausa'],
    [4, 'diario'],
  ]) {
    await owner.evaluate((phase) => {
      s.mode = phase
      go(1)
    }, mode)
    await capture(owner, name, 'main h1')
  }
  await owner.evaluate(() => {
    s.mode = 0
    go(1)
  })
  await button(owner, 'Sentimentos').click()
  await capture(owner, 'feelings', '#faces')
  await button(owner, 'Próximo sentimento').click()
  await capture(owner, 'feelings-nuvem', '#faces .center')
  if (phase === 'depois') {
    await mkdir(output + '/personagens', { recursive: true })
    const figures = ['Sol', 'Nuvem', 'Lua', 'Cacto', 'Onda', 'Tulipa', 'Folha', 'Faísca', 'Bolha', 'Pedrinha']
    report.feelings = []
    for (let i = 0; i < figures.length; i++) {
      await button(owner, 'Próximo sentimento').click()
      const figure = owner.locator('#faces .center .feelIcon')
      const found = await figure.evaluate((svg) => {
        const animations = svg.getAnimations({ subtree: true })
        for (const animation of animations) {
          animation.pause()
          animation.currentTime = animation.effect.getTiming().duration * 0.45
        }
        return { index: Number(svg.dataset.feeling), animations: animations.length }
      })
      assert.ok(found.animations > 0)
      await figure.screenshot({ path: output + '/personagens/' + found.index + '.png' })
      await figure.evaluate((svg) => svg.getAnimations({ subtree: true }).forEach((a) => a.cancel()))
      report.feelings.push({ ...found, name: figures[found.index] })
    }
    await button(owner, 'Ver todos').click()
    await capture(owner, 'grade-emocional', '.feelGrid')
  }
  await owner.keyboard.press('Escape')
  await owner.evaluate(() => go(6))
  await button(owner, 'Aparência e temas').click()
  await owner.setViewportSize({ width: 1440, height: 844 })
  await capture(owner, 'temas', '.exSwatches')
  await owner.keyboard.press('Escape')
  await owner.setViewportSize({ width: 390, height: 844 })
  await button(owner, 'Acessibilidade e modo').click()
  await capture(owner, 'acessibilidade', '.exModes')
  await owner.keyboard.press('Escape')
  await owner.evaluate(() => {
    s.experience = { ...Experience.current(), essential: true }
    go(0)
    document.activeElement?.blur()
  })
  await capture(owner, 'essencial', '.home')
  if (phase === 'depois') {
    await owner.evaluate(() => {
      s.experience = { ...Experience.current(), essential: false }
      render()
    })
    await button(owner, 'Registrar').click()
    await capture(owner, 'registrar', 'dialog[open]')
    await owner.keyboard.press('Escape')
    await button(owner, 'Personalizar meu início').click()
    await capture(owner, 'personalizar-inicio', '.exCustomizeHome')
    await owner.keyboard.press('Escape')
    for (const width of [320, 360, 430, 768, 1024, 1280]) {
      await owner.setViewportSize({ width, height: 844 })
      await capture(owner, 'home-' + width, '.home .top')
    }
    await owner.setViewportSize({ width: 390, height: 844 })
    for (let i = 0; i < 12; i++) {
      await owner.evaluate((palette) => {
        s.experience = {
          ...Experience.current(),
          palette,
          appearance: [1, 10, 11].includes(palette) ? 'dark' : 'light',
        }
        Experience.apply()
      }, i)
      await capture(owner, 'tema-' + (i + 1), '.home .top')
    }
  }
  const companion = await account('COMPANION')
  await capture(companion, 'acompanhante', '.netHero')

  report.performance = await guest.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0]
    const assets = performance.getEntriesByType('resource').filter((entry) => !entry.name.includes('/api/'))
    return {
      surface: 'Insights sintético em navegador local',
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      resources: assets.length,
      transferredBytes: assets.reduce((bytes, entry) => bytes + entry.transferSize, 0),
    }
  })
  if (phase === 'depois') {
    report.performance.frames = await owner.evaluate(async () => {
      document.body.dataset.input = 'pointer'
      const times = []
      const t0 = performance.now()
      go(4)
      let firstPaintOpportunity
      for (let i = 0; i < 20; i++) {
        times.push(await new Promise(requestAnimationFrame))
        firstPaintOpportunity ??= performance.now()
      }
      const intervals = times.slice(1).map((time, i) => time - times[i])
      return {
        surface: 'Abertura de Exames em 390 px',
        untilFirstFrameMs: Math.round(firstPaintOpportunity - t0),
        intervals: intervals.length,
        averageMs: +(intervals.reduce((a, b) => a + b, 0) / intervals.length).toFixed(1),
        maxMs: +Math.max(...intervals).toFixed(1),
      }
    })
  }
  assert.deepEqual(report.failures, [])
} finally {
  await writeFile(output + '/capturas.json', JSON.stringify(report, null, 2) + '\n')
  for (const { page, password } of accounts) {
    await page.request.delete(origin + '/api/account', { headers, data: { password } })
  }
  for (const context of browser.contexts()) await context.close()
  for (const { video, clip } of clips) await rename(await video.path(), output + '/motion/' + clip + '.webm')
  await browser.close()
}
