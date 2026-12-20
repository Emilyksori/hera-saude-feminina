// Settings remain scoped to the signed-in account. No browser storage.
const Experience = (() => {
  const themes = [
    ['Algodão-doce', 'A8D1E7 FCFAF2 FFBFC5 EB8DB5 D4A3C4', '86395D', '41293D', 'FFF9F4'],
    ['Cereja', '990F3D CC2944 D97787 E6ACB6 E8D6CF', '990F3D', '510B26', 'FFF6F1'],
    ['Lavanda', 'C7A8D1 86749F 68C5C4 00999D 005C5B', '614779', '352947', 'F8F4FB'],
    ['Oceano', '071E49 005276 0094B9 9AD1DE D7ECF0', '005276', '071E49', 'F2FAFC'],
    ['Floresta', '174E50 277C78 76B82A DCE259 233800', '174E50', '173831', 'F4F8F0'],
    ['Candy', '86E4CE C7E8A6 FFE491 FA907E CEB4DC', '63408A', '382A49', 'FCF9F2'],
    ['Tropical', 'E65B3E FF845C FAC76A 83D5C2 AACB58', '97321B', '492920', 'FFFAF1'],
    ['Pêssego', 'F5D4C9 EFA2A4 FFD291 FFB27E C6C59D', '934029', '512B27', 'FFF5EC'],
    ['HERA Original', '392640 9478B8 D7A5B5 F5F0EA 80ADA4', '67428A', '392640', 'FBF7F2'],
    ['Rosa', '861542 D92B72 F46B9E FFD1E2 FFF2F7', '9A174E', '50132E', 'FFF6FA'],
    ['Meia-noite', '111827 1E293B 6474BC AFA5E7 EDE9FE', '453C89', '171A38', 'F5F6FF'],
    ['Alto contraste', '000000 FFFFFF FFDD00 005FCC 003B73', '003B73', '000000', 'FFFFFF'],
  ]
  const legacy = [1, 3, 9, 8]
  const base = (i) => ({
    palette: i,
    appearance: [1, 10].includes(i) ? 'dark' : 'light',
    text: 0,
    touch: false,
    motion: 'gentle',
    essential: false,
    shortcuts: [0, 1, 2],
    equipment: [],
    interests: [],
    showFeelings: true,
    showHealth: true,
  })
  const fallback = (i) => [0, 1, 2, 3][legacy.indexOf(i)] ?? 3
  let guest = base(8),
    draft
  const current = () => (s.userId ? s.experience || base(legacy[s.theme] ?? 8) : guest)
  const scheme = matchMedia('(prefers-color-scheme:dark)')
  const artMotion = matchMedia(
    '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)',
  )
  function apply(x = current()) {
    const [label, colors, primary, ink, bg] = themes[x.palette],
      swatches = colors.split(' ')
    const dark = x.appearance === 'dark' || (x.appearance === 'auto' && scheme.matches),
      high = x.palette === 11
    const darkBg = high ? '000000' : x.palette === 1 ? '36081A' : x.palette === 10 ? '111827' : ink
    const accent = high ? 'FFDD00' : x.palette === 1 ? 'FFB8C6' : x.palette === 10 ? 'C8BFFF' : 'FFFFFF'
    const body = document.body
    body.dataset.palette = x.palette
    body.dataset.look = dark ? 'dark' : 'light'
    body.dataset.ease = x.essential ? 'essential' : 'full'
    body.dataset.motion = x.essential ? 'off' : x.motion
    if (body.dataset.motion === 'off') stopScreenAnimations()
    body.dataset.theme = fallback(x.palette)
    const vars = {
      'color-primary': dark
        ? high || [1, 10].includes(x.palette)
          ? '#' + accent
          : `color-mix(in srgb, #${swatches[2]} 35%, white)`
        : '#' + primary,
      'color-on-primary': dark ? '#' + darkBg : '#fff',
      'color-background': '#' + (dark ? darkBg : bg),
      'color-surface': dark ? (high ? 'black' : `color-mix(in srgb,#${darkBg} 90%,white)`) : 'white',
      'color-text': dark ? '#fff' : '#' + ink,
      'color-secondary': '#' + swatches[4],
      'color-focus': high ? (dark ? '#FFDD00' : '#005FCC') : dark ? '#ffdf96' : '#0050a0',
      touch: x.touch || x.essential ? '56px' : '48px',
      ...Object.fromEntries(swatches.map((c, i) => ['paint' + i, '#' + c])),
    }
    for (const [k, v] of Object.entries(vars)) body.style.setProperty('--' + k, v)
    document.documentElement.style.fontSize =
      Math.max([100, 112.5, 125, 137.5][x.text], x.essential ? 125 : 100) + '%'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', vars['color-background'])
  }
  scheme.addEventListener('change', () => apply(draft || current()))
  document.addEventListener('visibilitychange', () =>
    document.body.classList.toggle('exPaused', document.hidden),
  )
  new ResizeObserver(([entry]) => {
    const height = entry.target.getBoundingClientRect().height
    main.style.setProperty('--auth-notice-height', `${height}px`)
  }).observe($('.prototype'))
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener(
    'keydown',
    () => {
      document.body.dataset.input = 'keyboard'
    },
    true,
  )
  document.addEventListener(
    'pointerdown',
    () => {
      document.body.dataset.input = 'pointer'
    },
    true,
  )

  function motionAllowed(fromPointer = false) {
    const { input, motion } = document.body.dataset
    return (fromPointer || input !== 'keyboard') && !reducedMotion.matches && motion !== 'off'
  }

  const screenAnimations = new Map()
  function stopScreenAnimations() {
    for (const animation of screenAnimations.values()) animation.cancel()
    screenAnimations.clear()
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) stopScreenAnimations()
  })
  function enterScreen(node, frames = [{ translate: '0 14px' }, { translate: '0 0' }], duration = 230) {
    if (!node?.isConnected || !motionAllowed()) return
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (screenAnimations.has(parent)) return
    }
    screenAnimations.get(node)?.cancel()
    const animation = node.animate(frames, { duration, easing: 'cubic-bezier(.23,1,.32,1)' })
    animation.id = 'hera-screen'
    screenAnimations.set(node, animation)
    const clear = () => {
      if (screenAnimations.get(node) === animation) screenAnimations.delete(node)
    }
    animation.finished.then(clear, clear)
  }

  function arrive(fromAuth, fromBoot) {
    const auth = main.querySelector(':scope > .exAuth')
    if (!auth) {
      enterScreen(main.querySelector(':scope > #insBody') || main)
      if (fromBoot) enterScreen($('header .brand svg'), [{ scale: '.84' }, { scale: '1' }], 290)
      return
    }
    const step = Number(auth.dataset.authStep)
    const backward = fromAuth != null && (step === 0 || steps.indexOf(step) < steps.indexOf(fromAuth))
    const offset = backward ? -12 : 18
    enterScreen(auth.querySelector('.exSheet'), [{ translate: `0 ${offset}px` }, { translate: '0 0' }], 260)
  }

  let collecting, activeScreen
  function track(promise) {
    if (promise?.then && collecting) collecting.push(promise)
    return promise
  }
  function changeScreen(show, focus = true) {
    const pending = []
    const meter = $('#routeProgress')
    const auth = main.querySelector(':scope > .exAuth')
    const fromAuth = auth ? Number(auth.dataset.authStep) : null
    const fromBoot = Boolean(main.querySelector(':scope > .exBoot'))
    activeScreen = collecting = pending
    stopScreenAnimations()
    meter.getAnimations().forEach((animation) => animation.cancel())
    try {
      show()
    } catch (error) {
      main.setAttribute('aria-busy', 'false')
      meter.classList.remove('isWaiting')
      throw error
    } finally {
      collecting = undefined
    }

    main.setAttribute('aria-busy', String(pending.length > 0))
    if (focus && !dlg.open) {
      const destination = main.querySelector('h1') || main
      destination.tabIndex = -1
      destination.focus({ preventScroll: true })
    }

    const animated = motionAllowed()
    if (animated) {
      meter.animate(
        [
          { opacity: 1, transform: 'scaleX(.08)' },
          { opacity: 1, transform: 'scaleX(.72)' },
        ],
        { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' },
      )
      arrive(fromAuth, fromBoot)
    }
    meter.classList.toggle('isWaiting', pending.length > 0)
    Promise.allSettled(pending).then(() => {
      if (pending !== activeScreen) return
      main.setAttribute('aria-busy', 'false')
      meter.classList.remove('isWaiting')
      const start = getComputedStyle(meter).transform
      meter.getAnimations().forEach((animation) => animation.cancel())
      if (animated && motionAllowed())
        meter.animate(
          [
            { opacity: 1, transform: start },
            { opacity: 1, transform: 'scaleX(1)', offset: 0.62 },
            { opacity: 0, transform: 'scaleX(1)' },
          ],
          { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' },
        )
    })
  }

  const choose = (t, k, values, v) =>
    `<label>${t}<select name="${k}">${Object.entries(values)
      .map(([id, n]) => `<option value="${id}" ${String(v) === id ? 'selected' : ''}>${n}</option>`)
      .join('')}</select></label>`
  const swatches = (x) =>
    `<div class="exSwatches">${themes
      .map(
        ([n, list], i) =>
          `<label class="exPalette"><input type="radio" name="palette" value="${i}" ${i === x.palette ? 'checked' : ''}><span class="exSample" style="background:#${themes[i][4]}"><i style="background:#${themes[i][2]}"></i>${list
            .split(' ')
            .map((c) => `<b style="background:#${c}"></b>`)
            .join('')}</span>${n}</label>`,
      )
      .join('')}</div>`
  function modeChoices(x) {
    const preview = [
      ['Início', 0],
      ['Registrar sintomas', 7],
      ['Dispositivos', 3],
    ]
      .map(([label, icon]) => `<span>${ic(icon)}${label}</span>`)
      .join('')
    return `<div class="exModes">${['Completo', 'Essencial'].map((name, i) => `<label><input type="radio" name="experienceMode" value="${i}" ${+x.essential === i ? 'checked' : ''}><b>${name}</b><span class="miniHome${i ? ' miniHomeLarge' : ''}" aria-hidden="true">${preview}</span>${i ? 'Letras e botões maiores com menos movimento.' : 'Controles no tamanho padrão.'}</label>`).join('')}</div>`
  }
  const categories = [
    'Relógio',
    'Anel',
    'Sensor de glicose',
    'Medidor de pressão',
    'Balança',
    'Glicosímetro',
    'Termômetro',
    'Oxímetro',
    'Outro',
  ]
  const gear = (x) =>
    `<div class="exGrid">${categories.map((n, i) => `<label class="exPick"><input type="checkbox" name="gear" value="${i}" ${x.equipment.includes(i) ? 'checked' : ''}>${i < 5 ? img('d' + i, '') : ic([3, 3, 3, 3, 3, 10, 11, 5, 7][i])}${n}</label>`).join('')}</div>`
  const control = (t, k, yes) => check(t, k, yes).replace('class="row"', 'class="row exToggle"')

  function personalize(section = 'access') {
    draft = structuredClone(current())
    const auth = !!s.userId,
      owner = auth && s.role === 'USER'
    const x = draft
    pop(
      auth ? 'Seu jeito de usar' : 'Acessibilidade',
      `<form class="stack exPersonal"><details ${section === 'access' ? 'open' : ''}><summary>Acessibilidade e modo</summary>${modeChoices(x)}${choose('Tamanho das letras', 'text', ['Padrão', 'Médio', 'Grande', 'Extra grande'], x.text)}${control('Botões maiores', 'touch', x.touch)}${choose('Movimento', 'motion', { full: 'Completo', gentle: 'Suave', off: 'Sem animação' }, x.motion)}</details>
 <details ${section === 'colors' ? 'open' : ''}><summary>Aparência · 12 temas</summary>${choose('Aparência', 'appearance', { auto: 'Seguir o sistema', light: 'Clara', dark: 'Escura' }, x.appearance)}${swatches(x)}</details>
 ${owner ? `<details><summary>Faixa para dicas de uso</summary>${choose('Faixa opcional', 'age', ['Prefiro não informar', 'Até 17 anos', '18 a 39 anos', '40 a 59 anos', '60 anos ou mais'], x.interests[0] || 0)}</details><details><summary>Aparelhos que utilizo</summary>${gear(x)}<small>É uma preferência. O cadastro dos aparelhos fica em Dispositivos.</small></details>` : ''}
 <div class="exSticky"><p role="alert"></p><button class="btn" type="submit">Salvar preferências</button>${btn('Cancelar', 'dlg.close()', 'pill')}</div></form>`,
    )
    const f = dlg.querySelector('form')
    function read() {
      const data = new FormData(f)
      const palette = +data.get('palette')
      Object.assign(x, {
        appearance: palette !== x.palette ? base(palette).appearance : data.get('appearance'),
        palette,
        essential: data.get('experienceMode') === '1',
        motion: data.get('motion'),
        text: +data.get('text'),
        touch: data.has('touch'),
      })
      f.elements.appearance.value = x.appearance
      if (owner)
        Object.assign(x, {
          interests: +data.get('age') ? [+data.get('age')] : [],
          equipment: data.getAll('gear').map(Number),
        })
      apply(x)
    }
    f.onchange = read
    dlg.addEventListener(
      'close',
      () => {
        draft = undefined
        apply()
      },
      { once: true },
    )
    f.onsubmit = async (e) => {
      e.preventDefault()
      read()
      if (auth) {
        s.experience = x
        s.theme = fallback(x.palette)
        dlg.close()
        render()
        if (await save()) toast('Preferências salvas.')
      } else {
        guest = x
        registration.experience = x
        dlg.close()
        apply()
      }
    }
  }
  function selectPalette(i) {
    const palette = legacy[i]
    s.experience = { ...current(), palette, appearance: base(palette).appearance }
    s.theme = i
  }

  const steps = [2, 3, 10, 4, 5, 11, 12, 6, 7]
  const personalGoals = [
    'Saúde geral',
    'Saúde menstrual',
    'Condições crônicas',
    'Gestação',
    'Pós-parto',
    'Menopausa',
    'Sono e bem-estar',
    'Saúde emocional',
    'Planejamento reprodutivo',
  ]
  function objectiveGrid(r) {
    return (
      '<div class="exGrid">' +
      personalGoals
        .map(
          (t, i) =>
            `<label class="exPick"><input type="checkbox" name="interest" value="${i}" ${r.chosen?.includes(i) ? 'checked' : ''}>${ic([5, 10, 11, 13, 2, 9, 1, 16, 1][i])}${t}</label>`,
        )
        .join('') +
      '</div>'
    )
  }
  const eye = (shown) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.4"/>${shown ? '<path d="M3 3L21 21"/>' : ''}</svg>`
  function secret(k, label, login) {
    return `<div class="exSecret"><label for="ex-${k}">${label}</label><div><input name="${k}" id="ex-${k}" type="password" autocomplete="${login ? 'current' : 'new'}-password" required minlength="12" maxlength="128" aria-describedby="requirements"><button type="button" aria-label="Mostrar ${label.toLowerCase()}" data-secret="${label.toLowerCase()}" onclick="Experience.reveal(this)">${eye(false)}</button></div></div>`
  }
  function reveal(b) {
    const input = b.previousElementSibling,
      visible = input.type === 'password'
    input.type = visible ? 'text' : 'password'
    b.innerHTML = eye(visible)
    b.setAttribute('aria-label', (visible ? 'Ocultar ' : 'Mostrar ') + b.dataset.secret)
  }
  function followPointer(panel) {
    const image = panel.querySelector('img')
    let frame = 0
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      image.style.removeProperty('transform')
    }
    panel.addEventListener('pointermove', (event) => {
      const motion = document.body.dataset.motion
      if (event.pointerType !== 'mouse' || !artMotion.matches || motion === 'off') return reset()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!panel.isConnected) return
        const { left, top, width, height } = panel.getBoundingClientRect()
        const gentle = motion === 'gentle'
        const shift = gentle ? 0.012 : 0.022
        const move = (at, start, size) =>
          (Math.min(1, Math.max(0, (at - start) / size)) * 2 - 1) * Math.min(18, size * shift)
        const x = move(event.clientX, left, width)
        const y = move(event.clientY, top, height)
        image.style.transform = `translate(${x}px, ${y}px) scale(${gentle ? 1.035 : 1.055})`
      })
    })
    panel.addEventListener('pointerleave', reset)
    panel.addEventListener('pointercancel', reset)
  }
  function auth(i) {
    authStep = i
    if (i === 0) registration = {}
    const x = (registration.experience ??= structuredClone(guest))
    apply(x)
    const index = steps.indexOf(i),
      welcome = i === 0
    document.body.classList.add('exGuest')
    $('header').innerHTML = ''
    const email = field(
      'E-mail',
      'email',
      registration.email,
      'email',
      'autocomplete="username" required maxlength="120"',
    )
    const pass =
      secret('password', i === 9 ? 'Nova senha' : 'Senha', i === 1) +
      ([2, 9].includes(i) ? secret('repeat', 'Confirmação de senha', false) : '') +
      '<small id="requirements" aria-live="polite">Use de 12 a 128 caracteres.</small>'
    let name,
      content,
      optional = false
    const person = registration.profile || {}
    switch (i) {
      case 0:
        name = 'HERA'
        content =
          '<h2>Além do Ciclo</h2><p>Sua saúde, sua história, seu jeito de cuidar.</p>' +
          btn('Criar minha conta', 'authScreen(2)') +
          btn('Já tenho uma conta', 'authScreen(1)', 'pill') +
          '<a class="link" href="/#demo">Explorar demonstração do Insights</a>'
        break
      case 1:
        name = 'Entre na sua conta'
        content = email + pass + '<small>Recuperação por e-mail indisponível neste protótipo.</small>'
        break
      case 2:
        name = 'Vamos criar sua conta'
        content =
          email +
          pass +
          sel(
            'Tipo de conta',
            'role',
            ['Titular', 'Acompanhante'],
            registration.role === 'COMPANION' ? 'Acompanhante' : 'Titular',
          )
        break
      case 3:
        name = 'Como podemos chamar você?'
        content =
          field(
            'Nome ou nome preferido',
            'nick',
            person.nick,
            'text',
            'required maxlength="22" autocomplete="nickname"',
          ) +
          field('Nome completo (opcional)', 'name', person.name, 'text', 'maxlength="55" autocomplete="name"')
        break
      case 10:
        name = 'Qual é a sua idade?'
        content =
          '<p>Se quiser, indique sua faixa de idade para adaptar as dicas de uso. Isso não muda a sua fase de vida.</p>' +
          choose(
            'Faixa opcional',
            'age',
            ['Prefiro não informar', 'Até 17 anos', '18 a 39 anos', '40 a 59 anos', '60 anos ou mais'],
            x.interests[0] || 0,
          )
        optional = true
        break
      case 4:
        name = 'O que deseja acompanhar?'
        content = objectiveGrid(registration)
        optional = true
        break
      case 5:
        name = 'Qual é a sua fase?'
        content =
          '<p>Você pode mudar isso no perfil sem perder registros.</p>' +
          choose('Minha fase', 'mode', phases, registration.mode ?? 0)
        optional = true
        break
      case 11:
        name = 'Como prefere usar a HERA?'
        content = modeChoices(x)
        break
      case 12:
        name = 'Quais aparelhos você utiliza?'
        content = gear(x) + control('Não utilizo nenhum dispositivo', 'none', !x.equipment.length)
        optional = true
        break
      case 6:
        name = 'Escolha seu estilo'
        content = swatches(x)
        break
      case 7:
        name = 'Tudo pronto!'
        content =
          '<p>Confira suas escolhas de privacidade antes de começar. Use somente dados fictícios.</p>' +
          check(
            'Aceito armazenar meus registros para uso pessoal na HERA. Posso excluir minha conta.',
            'accepted',
          ).replace('<input', '<input required') +
          check(
            'Autorizo contar minha participação no diário por cidade e mês no painel agregado. Posso revogar no perfil.',
            'insights',
          )
        break
      case 8:
        name = 'Recuperar senha'
        content = email
        break
      case 9:
        name = 'Redefinir senha'
        content = pass
        break
    }
    const stage = index > 0
    main.innerHTML = `<section class="exAuth exAuthSplit ${welcome ? 'exWelcome' : i === 1 ? 'exLogin' : stage ? 'exGuide' : ''}" data-auth-step="${i}">
 <div class="exArt"><img src="juntas.webp" alt="Quatro mulheres em diferentes fases da vida reunidas sob um ipê em flor."></div>
 <div class="exSheet stack">
 ${welcome ? '' : '<div class="exAuthBrand">' + logo + 'HERA <span>Além do Ciclo</span></div>'}
 ${welcome ? '' : btn('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 6-6 6 6 6"/></svg>Voltar', index > 0 ? 'authScreen(' + steps[index - 1] + ')' : 'authScreen(0)', 'link exBack')}
 ${index >= 0 ? `<div class="exProgress"><span>Passo ${index + 1} de ${steps.length}</span><progress value="${index + 1}" max="${steps.length}" aria-label="Progresso do cadastro"></progress></div>` : ''}
 <h1 tabindex="-1">${welcome ? logo : ''}${name}</h1>
 ${welcome ? content : `<form class="stack" id="onboard">${content}<p role="alert"></p><button type="submit" class="btn">${i === 1 ? 'Entrar' : i === 7 ? 'Começar a usar' : 'Continuar'}</button>${optional ? btn('Pular esta etapa', 'Experience.skip()', 'link') : ''}</form>`}
 ${i === 1 ? '<div class="exAuthRegister">' + btn('Criar minha conta', 'authScreen(2)', 'link') + '</div>' : ''}
 ${btn(ic(13) + ' Acessibilidade', 'Experience.personalize()', 'link exAccessibility')}</div></section>`
    if (welcome || i === 1) followPointer(main.querySelector('.exArt'))
    scrollTo(0, 0)
    if (!welcome) main.querySelector('h1').focus({ preventScroll: true })
    const f = $('#onboard')
    if (!f) return
    f.onsubmit = (e) => {
      e.preventDefault()
      submitAuth(f)
    }
    f.oninput = () => {
      const p = f.elements.password,
        c = f.elements.repeat
      if (p) {
        const mismatch = c && c.value && p.value !== c.value
        $('#requirements').textContent =
          p.value.length < 12
            ? 'Faltam ' + (12 - p.value.length) + ' caracteres para o mínimo.'
            : mismatch
              ? 'As senhas ainda não coincidem.'
              : 'Comprimento válido.'
        if (c) c.setCustomValidity(mismatch ? 'As senhas precisam ser iguais.' : '')
      }
    }
    f.onchange = (e) => {
      if (i === 12) {
        if (e.target.name === 'none' && e.target.checked)
          f.querySelectorAll('[name=gear]').forEach((a) => (a.checked = false))
        else f.elements.none.checked = !f.querySelector('[name=gear]:checked')
      }
      if (i === 6) {
        x.palette = +e.target.value
        x.appearance = base(x.palette).appearance
        apply(x)
      }
      if (i === 11) {
        x.essential = e.target.value === '1'
        apply(x)
      }
    }
  }
  function skip() {
    if (authStep === 10) registration.experience.interests = []
    if (authStep === 4) registration.chosen = []
    if (authStep === 5) registration.mode = 4
    if (authStep === 12) registration.experience.equipment = []
    authScreen(steps[steps.indexOf(authStep) + 1])
  }
  async function signup(i, f, x) {
    const r = registration,
      p = r.experience
    if (i === 2)
      Object.assign(r, {
        email: x.email,
        password: x.password,
        role: x.role === 'Titular' ? 'USER' : 'COMPANION',
      })
    if (i === 3) {
      if (!x.nick.trim()) throw Error('Informe como quer ser chamada.')
      r.profile = {
        nick: x.nick.trim(),
        name: x.name.trim() || x.nick.trim(),
        birth: '',
        city: '',
        photo: '',
      }
    }
    if (i === 10) p.interests = +x.age ? [+x.age] : []
    if (i === 4) r.chosen = f.getAll('interest').map(Number)
    if (i === 5) r.mode = +x.mode
    if (i === 11) p.essential = x.experienceMode === '1'
    if (i === 12) p.equipment = f.getAll('gear').map(Number)
    if (i !== 7) {
      authScreen(steps[steps.indexOf(i) + 1])
      return false
    }
    const { email, password, role, profile, mode } = r
    const goalIds = (r.chosen || []).map((n) => [0, 1, 2, 4, 5, 6, 7, 8, 3][n])
    await api('register', {
      email,
      password,
      role,
      profile,
      accepted: !!x.accepted,
      insights: !!x.insights,
      preferences: {
        theme: fallback(p.palette),
        mode,
        goals: goalIds,
        settings: { ...emptySettings(), experience: p },
      },
    })
    return true
  }

  function navItem(label, icon, call, current, primary = false) {
    return `<button type="button" class="exNavItem${primary ? ' exNavPrimary' : ''}" ${current ? 'aria-current="page"' : ''} onclick="${call}">${ic(icon)}<span>${label}</span></button>`
  }
  function header(companion = false, notices = '') {
    const nav = companion
      ? sections.map((label, i) =>
          navItem(label, [0, 16, 15, 17, 18][i], 'navigateAlex(' + i + ')', i === sub),
        )
      : [0, 1, 10, 4, 2].map((i) =>
          navItem(i === 10 ? 'SUS' : names[i], i === 10 ? 19 : i, 'go(' + i + ')', page === i, i === 10),
        )
    const controls = companion
      ? notices + btn('Sair', 'leave()', 'pill') + avatar(36)
      : btn('Apoio', 'go(5)', 'pill exSupport', 5) +
        '<div class="exProfile">' +
        btn(ic(6), 'go(6)', 'icon" aria-label="Configurações') +
        btn(avatar(36), 'go(6)', 'exAvatar" aria-label="Editar perfil') +
        '</div>'
    $('header').innerHTML = `<div class="bar exBar">
      ${btn(logo + 'HERA', companion ? 'navigateAlex(0)' : 'go(0)', 'brand')}
      <nav aria-label="${companion ? 'Acompanhante' : 'Principal'}" class="exNav">${nav.join('')}</nav>
      <div class="exTools">${controls}</div>
    </div>`
  }
  const menuItems = (items) =>
    items.map(([name, call, i]) => btn(ic(i) + '<span>' + name + '</span>', call, 'exMenuItem')).join('')
  const guides = [
    [
      'Registrar pressão',
      'No início, abra Dispositivos e escolha Registrar medição.',
      'Selecione Pressão arterial e confira a sistólica e a diastólica.',
      'Informe unidade, data e hora. Confira antes de confirmar.',
    ],
    [
      'Registrar glicose',
      'Em Dispositivos, escolha Registrar medição e Glicose.',
      'Copie a unidade exibida no aparelho.',
      'Confira o valor, horário e contexto antes de salvar.',
    ],
    [
      'Registrar sintoma',
      'No Início, selecione Registrar sintomas.',
      'Selecione as regiões do corpo e descreva o que sente.',
      'Confira a data e salve somente se desejar.',
    ],
    [
      'Digitalizar exame',
      'Na barra, abra Exames e selecione Escanear documento.',
      'Selecione uma foto ou PDF fictício.',
      'Confira os valores e selecione apenas o que quer guardar.',
    ],
    [
      'Localizar unidade do SUS',
      'Na barra, abra SUS.',
      'Escolha Encontrar unidade e informe o município.',
      'Verifique os dados da unidade antes de ir.',
    ],
    [
      'Preparar consulta',
      'No Início, abra Preparar consulta no Passaporte de saúde.',
      'Escolha registros e detalhes que quer levar.',
      'Confira a prévia antes de gerar o PDF.',
    ],
    [
      'Solicitar ajuda',
      'Abra Apoio e selecione Preciso de ajuda.',
      'Escolha uma pessoa autorizada e revise o pedido.',
      'A rede não substitui atendimento de emergência.',
    ],
    [
      'Compartilhar informações',
      'No topo, abra Apoio.',
      'Confira a identidade do contato.',
      'Marque só as permissões desejadas. Você pode revogá-las.',
    ],
  ]
  function help() {
    const p = [
      'Veja sua jornada no SUS, seus registros e medições. Use Registrar sintomas para anotar algo.',
      'Veja seu calendário e o histórico da sua fase.',
      'Organize o jardim e declare uma contribuição física.',
      'Cadastre um aparelho ou confira suas medições.',
      'Revise exames antes de guardá-los.',
      'Escolha quem participa da sua rede e o que pode ver.',
      'Edite seu perfil e suas preferências.',
      '',
      'Consulte pedidos e responda quando puder.',
      'Escolha o que levar à consulta.',
      'Encontre uma unidade e organize sua jornada.',
      '',
      'Explore resumos do diário e prepare sua consulta.',
    ]
    pop(
      'O que posso fazer aqui?',
      `<p>${p[page]}</p>${current().interests[0] === 4 ? '<p>Se quiser uma tela mais simples e letras maiores, experimente o modo Essencial.</p>' : ''}
 ${btn('Aumentar letras ou mudar de modo', 'Experience.personalize()', 'pill')}
 ${
   s.role === 'USER'
     ? `<div class="exMenu">${menuItems([
         ['Minha rede de apoio', 'go(5)', 13],
         ['Encontrar unidade', 'findUnits()', 21],
       ])}</div><h3>Me ensine a utilizar</h3>${guides.map(([t], i) => btn(t, 'Experience.guide(' + i + ',0)', 'exMenuItem')).join('')}`
     : ''
 }
 ${btn('Como instalar', 'Experience.install()', 'link')}`,
    )
  }
  function guide(i, n) {
    const [t, ...a] = guides[i]
    pop(
      t,
      `<p>Passo ${n + 1} de ${a.length}</p><strong class="exTeach">${a[n]}</strong>${n < a.length - 1 ? btn('Próximo', 'Experience.guide(' + i + ',' + (n + 1) + ')') : btn('Reiniciar', 'Experience.guide(' + i + ',0)')}${n ? btn('Anterior', 'Experience.guide(' + i + ',' + (n - 1) + ')', 'pill') : ''}${btn('Sair do tutorial', 'dlg.close()', 'link')}`,
    )
  }
  function install() {
    const apple =
      /iPhone|iPad/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    pop(
      'Instalar a HERA',
      `<p>${apple ? 'No Safari, abra Compartilhar e selecione Adicionar à Tela de Início. Se disponível, ative Abrir como App. Toque em Adicionar.' : 'No menu do navegador, procure Instalar aplicativo ou Adicionar à tela inicial. No iPhone, use Compartilhar no Safari.'}</p><p>Você pode continuar pelo navegador. A HERA precisa de conexão para acessar a conta.</p>`,
    )
  }
  function profile() {
    const colors = ['Bordô', 'Azul', 'Rosa', 'Original']
    const palette = current().palette
    return card(
      '<h2>Escolha suas cores</h2><div class="between">' +
        colors
          .map((name, i) =>
            btn(
              img('t' + i, '') + name,
              'prefAction(0,' + i + ')',
              'theme' + (palette === legacy[i] ? ' on" aria-pressed="true' : '" aria-pressed="false'),
            ),
          )
          .join('') +
        '</div><div class="row wrap">' +
        btn('Aparência e temas', 'Experience.personalize(&quot;colors&quot;)', 'pill', 6) +
        btn('Acessibilidade e modo', 'Experience.personalize()', 'pill', 17) +
        btn('Ajuda e instalação', 'Experience.help()', 'link', 16) +
        '</div>',
    )
  }
  const historyPages = [0, 1, 2, 3, 4, 5, 6, 9, 10, 12]
  let returning = false
  function remember(n) {
    if (returning || s.role !== 'USER' || !historyPages.includes(n) || page === n || location.hash) return
    if (!history.state?.hera) history.replaceState({ hera: true, page }, '', location.href)
    history.pushState({ hera: true, page: n }, '', location.href)
  }
  addEventListener('popstate', (e) => {
    if (!e.state?.hera || !historyPages.includes(e.state.page) || s.role !== 'USER' || location.hash) return
    returning = true
    try {
      go(e.state.page)
    } finally {
      returning = false
    }
  })
  return {
    apply,
    changeScreen,
    enterScreen,
    track,
    motionAllowed,
    personalize,
    selectPalette,
    current,
    signup,
    auth,
    skip,
    reveal,
    header,
    help,
    guide,
    install,
    profile,
    remember,
    categories,
  }
})()
