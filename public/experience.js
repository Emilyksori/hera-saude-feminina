// Preferências da titular e da pessoa acompanhante usam o estado da conta.
const Experience = (() => {
  const premium = [
    ['Eclipse', 'dark'],
    ['Amora', 'dark'],
    ['Aurora', 'dark'],
    ['Pérola', 'light'],
    ['Íris', 'light'],
    ['Terracota', 'light'],
  ]
  const firstPremium = 12
  const premiumTheme = (i) => premium[i - firstPremium]
  // Preserve the intent of saved colors when an account still uses an earlier palette ID.
  const legacyPalettes = [15, 13, 16, 12, 14, 16, 17, 17, 16, 13, 12, 12]
  const paletteId = (i) => premiumTheme(i) ? i : legacyPalettes[i] ?? firstPremium
  const base = (i) => ({
    palette: i,
    appearance: premiumTheme(i)[1],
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
  const insightsThemeKey = 'hera.insights.appearance'
  function insightsAppearance() {
    try {
      const stored = JSON.parse(localStorage.getItem(insightsThemeKey))
      if (Number.isInteger(stored?.palette)) return base(paletteId(stored.palette))
    } catch {
      // O painel também funciona quando o navegador restringe o armazenamento.
    }
    return base(firstPremium)
  }
  let guest = base(firstPremium),
    insights = insightsAppearance()
  const current = () => {
    if (document.body.classList.contains('manager')) return insights
    if (!s.userId) return guest
    if (!s.experience) return base(firstPremium)
    const palette = paletteId(s.experience.palette)
    return { ...s.experience, palette, appearance: premiumTheme(palette)[1] }
  }
  const artMotion = matchMedia(
    '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)',
  )
  function apply(x = current()) {
    const palette = paletteId(x.palette)
    const body = document.body
    body.dataset.palette = palette
    body.dataset.heraTheme = palette
    body.dataset.look = premiumTheme(palette)[1]
    body.dataset.ease = x.essential ? 'essential' : 'full'
    body.dataset.motion = x.essential ? 'off' : x.motion
    if (body.dataset.motion === 'off') stopScreenAnimations()
    body.dataset.theme = 3
    body.style.setProperty('--touch', x.touch || x.essential ? '56px' : '48px')
    document.documentElement.style.fontSize =
      Math.max([100, 112.5, 125, 137.5][x.text], x.essential ? 125 : 100) + '%'
    const pageColor = getComputedStyle(body).getPropertyValue('--color-background').trim()
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', pageColor)
  }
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
    return (
      !document.hidden && (fromPointer || input !== 'keyboard') && !reducedMotion.matches && motion !== 'off'
    )
  }

  const motionStyle = getComputedStyle(document.documentElement)
  const motion = {
    fast: parseFloat(motionStyle.getPropertyValue('--motion-fast')),
    normal: parseFloat(motionStyle.getPropertyValue('--motion-normal')),
    enter: parseFloat(motionStyle.getPropertyValue('--motion-enter')),
    exit: parseFloat(motionStyle.getPropertyValue('--motion-exit')),
    distance: parseFloat(motionStyle.getPropertyValue('--motion-distance')),
    easing: motionStyle.getPropertyValue('--motion-ease-out').trim(),
  }
  const screenAnimations = new Map()
  function stopScreenAnimations() {
    for (const animation of screenAnimations.values()) animation.cancel()
    screenAnimations.clear()
    $('#routeProgress')?.getAnimations().forEach((animation) => animation.cancel())
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) stopScreenAnimations()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopScreenAnimations()
  })
  function enterScreen(
    node,
    frames = [{ translate: '0 8px' }, { translate: '0 0' }],
    duration = motion.normal,
  ) {
    if (!node?.isConnected || !node.animate || !motionAllowed()) return
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (screenAnimations.has(parent)) return
    }
    screenAnimations.get(node)?.cancel()
    const animation = node.animate(frames, { duration, easing: motion.easing })
    animation.id = 'hera-screen'
    screenAnimations.set(node, animation)
    const clear = () => {
      if (screenAnimations.get(node) === animation) screenAnimations.delete(node)
    }
    animation.finished.then(clear, clear)
  }

  function arrive(fromAuth, fromBoot, direction) {
    const auth = main.querySelector(':scope > .exAuth')
    const distance = document.body.dataset.motion === 'gentle' ? motion.distance / 2 : motion.distance
    if (!auth) {
      const offset = direction < 0 ? -distance : distance
      enterScreen(
        main.querySelector(':scope > #insBody') || main,
        [{ translate: `0 ${offset}px`, opacity: fromBoot ? 0.84 : 1 }, { translate: '0', opacity: 1 }],
        direction < 0 ? motion.exit : motion.normal,
      )
      if (fromBoot) enterScreen($('header .brand svg'), [{ scale: '.84' }, { scale: '1' }], 290)
      return
    }
    const step = Number(auth.dataset.authStep)
    const backward =
      fromAuth != null &&
      (step === 0 ||
        (fromAuth === 8 && step === 1) ||
        (steps.includes(step) && steps.includes(fromAuth) && steps.indexOf(step) < steps.indexOf(fromAuth)))
    const offset = backward ? -distance : distance
    enterScreen(
      auth.querySelector('.exSheet'),
      [{ translate: `0 ${offset}px`, opacity: fromBoot ? 0.84 : 1 }, { translate: '0', opacity: 1 }],
      backward ? motion.normal : motion.enter,
    )
  }

  let collecting, activeScreen
  function track(promise) {
    if (promise?.then && collecting) collecting.push(promise)
    return promise
  }
  function changeScreen(show, focus = true, direction = 1) {
    const pending = []
    const meter = $('#routeProgress')
    const auth = main.querySelector(':scope > .exAuth')
    const fromAuth = auth ? Number(auth.dataset.authStep) : null
    const fromBoot = booting()
    activeScreen = collecting = pending
    stopScreenAnimations()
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

    const animated = motionAllowed() && typeof meter.animate === 'function'
    if (animated) arrive(fromAuth, fromBoot, direction)
    if (animated && pending.length) {
      meter.animate(
        [
          { opacity: 0, transform: 'scaleX(.08)' },
          { opacity: 1, transform: 'scaleX(.22)', offset: 0.22 },
          { opacity: 1, transform: 'scaleX(.72)' },
        ],
        { duration: motion.enter, delay: 100, easing: motion.easing, fill: 'both' },
      )
    }
    meter.classList.toggle('isWaiting', pending.length > 0)
    Promise.allSettled(pending).then(() => {
      if (pending !== activeScreen) return
      main.setAttribute('aria-busy', 'false')
      meter.classList.remove('isWaiting')
      if (!pending.length) return
      const start = getComputedStyle(meter).transform
      const wasVisible = Number(getComputedStyle(meter).opacity) > 0
      meter.getAnimations().forEach((animation) => animation.cancel())
      if (animated && wasVisible && motionAllowed())
        meter.animate(
          [
            { opacity: 1, transform: start },
            { opacity: 1, transform: 'scaleX(1)', offset: 0.62 },
            { opacity: 0, transform: 'scaleX(1)' },
          ],
          { duration: motion.exit, easing: motion.easing },
        )
    })
  }

  const choose = (t, k, values, v) =>
    `<label>${t}<select name="${k}">${Object.entries(values)
      .map(([id, n]) => `<option value="${id}" ${String(v) === id ? 'selected' : ''}>${n}</option>`)
      .join('')}</select></label>`
  const swatches = (x) =>
    `<div class="exSwatches premiumSwatches">${premium.map(([name], index) => {
      const i = firstPremium + index
      return `<label class="exPalette" data-hera-theme="${i}"><input type="radio" name="palette" value="${i}" ${i === x.palette ? 'checked' : ''}><span class="exSample" aria-hidden="true"><i></i><b></b><b></b><b></b><b></b><b></b></span><span>${name}</span></label>`
    }).join('')}</div>`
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
    const x = structuredClone(current())
    const auth = !!s.userId,
      owner = auth && s.role === 'USER',
      manager = document.body.classList.contains('manager')
    pop(
      manager ? 'Aparência do Observatório' : auth ? 'Seu jeito de usar' : 'Acessibilidade',
      `<form class="stack exPersonal"><details ${section === 'access' ? 'open' : ''}><summary>Acessibilidade e modo</summary>${modeChoices(x)}${choose('Tamanho das letras', 'text', ['Padrão', 'Médio', 'Grande', 'Extra grande'], x.text)}${control('Botões maiores', 'touch', x.touch)}${choose('Movimento', 'motion', { full: 'Completo', gentle: 'Suave', off: 'Sem animação' }, x.motion)}</details>
 <details ${section === 'colors' ? 'open' : ''}><summary>Aparência e temas</summary>${swatches(x)}</details>
 ${owner ? `<details><summary>Faixa para dicas de uso</summary>${choose('Faixa opcional', 'age', ['Prefiro não informar', 'Até 17 anos', '18 a 39 anos', '40 a 59 anos', '60 anos ou mais'], x.interests[0] || 0)}</details><details><summary>Aparelhos que utilizo</summary>${gear(x)}<small>É uma preferência. O cadastro dos aparelhos fica em Dispositivos.</small></details>` : ''}
 <div class="exSticky"><p role="alert"></p><button class="btn" type="submit">Salvar preferências</button>${btn('Cancelar', 'dlg.close()', 'pill')}</div></form>`,
    )
    const f = dlg.querySelector('form')
    function read() {
      const data = new FormData(f)
      const palette = paletteId(+data.get('palette'))
      Object.assign(x, {
        appearance: premiumTheme(palette)[1],
        palette,
        essential: data.get('experienceMode') === '1',
        motion: data.get('motion'),
        text: +data.get('text'),
        touch: data.has('touch'),
      })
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
      () => apply(),
      { once: true },
    )
    f.onsubmit = async (e) => {
      e.preventDefault()
      read()
      if (manager) {
        insights = x
        try {
          localStorage.setItem(insightsThemeKey, JSON.stringify({ palette: x.palette, appearance: x.appearance }))
        } catch {
          // A aparência permanece disponível na sessão atual.
        }
        dlg.close()
        apply()
      } else if (auth) {
        s.experience = x
        s.theme = 3
        dlg.close()
        if (!document.querySelector('.exSettings')) render()
        if (await save()) toast('Preferências salvas.')
      } else {
        guest = x
        registration.experience = x
        dlg.close()
        apply()
      }
    }
  }
  const defaultShortcuts = [0, 1, 2]
  function shortcutOrder() {
    const shortcuts = current().shortcuts
    return shortcuts.length === 3 && shortcuts.every((item, position) => item === defaultShortcuts[position])
      ? s.order
      : shortcuts
  }
  function setShortcuts(shortcuts) {
    if (shortcuts.length === 3 && shortcuts.every((item) => defaultShortcuts.includes(item)))
      s.order = shortcuts
    s.experience = { ...current(), shortcuts }
  }
  function customizeHome() {
    if (s.role !== 'USER') return
    const settings = current()
    pop(
      'Personalizar meu início',
      `<form class="stack exCustomizeHome">
      <fieldset><legend>O que aparece no Início</legend>${control('Como você está hoje?', 'showFeelings', settings.showFeelings)}${control('Meus indicadores', 'showHealth', settings.showHealth)}</fieldset>
      <h3>Atalhos favoritos</h3><p>Marque de um a cinco atalhos. Use as setas ou arraste para mudar a ordem. Exames, Jornada SUS e Passaporte já têm acesso no Início. O atalho Sentimentos aparece quando o registro rápido está desativado.</p>
      <ol class="exShortcutOrder"></ol>
      <div class="exSticky"><p role="alert"></p><button class="btn">Salvar organização</button>${btn('Restaurar padrão', '', 'pill exHomeReset')}</div></form>`,
    )
    const form = dlg.querySelector('.exCustomizeHome')
    const list = form.querySelector('.exShortcutOrder')
    const show = (selected) => {
      const order = selected.concat(homeShortcuts.map((_, i) => i).filter((i) => !selected.includes(i)))
      list.innerHTML = order
        .map((i) => {
          const [label] = homeShortcuts[i]
          return `<li class="exShortcutRow" draggable="true"><label><input name="shortcut" type="checkbox" value="${i}" ${selected.includes(i) ? 'checked' : ''}>${label}</label><div class="exReorder"><button type="button" data-move="up" aria-label="Subir ${label}">↑</button><button type="button" data-move="down" aria-label="Descer ${label}">↓</button></div></li>`
        })
        .join('')
    }
    show(shortcutOrder())
    function reorder(row, target, after) {
      const oldOffset = row.offsetTop
      if (after) target.after(row)
      else target.before(row)
      Experience.enterScreen(
        row,
        [{ translate: '0 ' + (oldOffset - row.offsetTop) + 'px' }, { translate: '0' }],
        175,
      )
    }
    let dragging
    list.ondragstart = (event) => {
      dragging = event.target.closest('.exShortcutRow')
      if (!dragging) return
      event.dataTransfer.setData('text/plain', dragging.querySelector('input').value)
      event.dataTransfer.effectAllowed = 'move'
    }
    list.ondragover = (event) => {
      if (dragging) event.preventDefault()
    }
    list.ondragend = () => {
      dragging = undefined
    }
    list.ondrop = (event) => {
      if (!dragging) return
      event.preventDefault()
      const target = event.target.closest('.exShortcutRow')
      if (target && target !== dragging)
        reorder(
          dragging,
          target,
          Boolean(dragging.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING),
        )
      dragging = undefined
    }
    form.onclick = (event) => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.classList.contains('exHomeReset')) {
        form.elements.showFeelings.checked = true
        form.elements.showHealth.checked = true
        form.querySelector('[role=alert]').textContent = ''
        show(defaultShortcuts)
      } else if (button.dataset.move) {
        const row = button.closest('.exShortcutRow')
        const down = button.dataset.move === 'down'
        const target = down ? row.nextElementSibling : row.previousElementSibling
        if (target) reorder(row, target, down)
        button.focus({ preventScroll: true })
      }
    }
    form.onsubmit = (event) => {
      event.preventDefault()
      const data = new FormData(form)
      const shortcuts = data.getAll('shortcut').map(Number)
      if (shortcuts.length < 1 || shortcuts.length > 5) {
        form.querySelector('[role=alert]').textContent = 'Marque de um a cinco atalhos para continuar.'
        return
      }
      setShortcuts(shortcuts)
      Object.assign(s.experience, {
        showFeelings: data.has('showFeelings'),
        showHealth: data.has('showHealth'),
      })
      finish('Organização do Início salva.')
    }
  }
  function registerPanel() {
    pop(
      'Registrar',
      '<div class="exMenu">' +
        menuItems([
          ['Sentimento', 'Feelings.panel()', 5],
          ['Sintoma', 'edit()', 7],
          ...(predictions() ? [['Menstruação', 'period()', 1]] : []),
          ['Medição', 'deviceQuickRecord()', 3],
          ['Medicamento', 'openMedication()', 11],
          ['Exame', 'captureDoc()', 4],
          ['Solicitar ajuda', 'Net.assist()', 16],
        ]) +
        '</div>',
    )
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
      if (
        event.pointerType !== 'mouse' ||
        !artMotion.matches ||
        motion === 'off' ||
        document.hidden ||
        ![0, 1].includes(authStep)
      )
        return reset()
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
    const previousArt = main.querySelector('.exAuth > .exArt')
    const enteredEmail = main.querySelector('#onboard [name=email]')?.value
    if (enteredEmail !== undefined) registration.email = enteredEmail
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
      '<small id="requirements" aria-live="polite">Use de 12 a 128 caracteres. Você pode usar uma frase com espaços.</small>'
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
          btn('Já tenho uma conta', 'authScreen(1)', 'pill')
        break
      case 1:
        name = 'Entre na sua conta'
        content = email + pass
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
        content = '<p>Informe o e-mail da sua conta para solicitar um link de recuperação.</p>' + email
        break
      case 9:
        name = 'Redefinir senha'
        content = pass
        break
    }
    const stage = index > 0
    main.innerHTML = `<section class="exAuth exAuthSplit ${welcome ? 'exWelcome' : i === 1 ? 'exLogin' : stage ? 'exGuide' : ''}" data-auth-step="${i}">
 ${previousArt ? '<div class="exArt"></div>' : '<div class="exArt"><img src="juntas.webp" width="1000" height="1000" alt="Quatro mulheres em diferentes fases da vida, entre flores e folhagens."></div>'}
 <div class="exSheet stack">
 ${welcome ? '' : '<div class="exAuthBrand">' + logo + 'HERA <span>Além do Ciclo</span></div>'}
 ${welcome ? '' : btn('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 6-6 6 6 6"/></svg>Voltar', 'authScreen(' + (index > 0 ? steps[index - 1] : i === 8 ? 1 : 0) + ')', 'link exBack')}
 ${index >= 0 ? `<div class="exProgress"><span>Passo ${index + 1} de ${steps.length}</span><progress value="${index + 1}" max="${steps.length}" aria-label="Progresso do cadastro"></progress></div>` : ''}
 <h1 tabindex="-1">${welcome ? logo : ''}${name}</h1>
 ${welcome ? content : `<form class="stack" id="onboard">${content}<p role="alert"></p><button type="submit" class="btn">${i === 1 ? 'Entrar' : i === 7 ? 'Começar a usar' : i === 8 ? 'Enviar link' : 'Continuar'}</button>${optional ? btn('Pular esta etapa', 'Experience.skip()', 'link') : ''}</form>`}
 ${i === 1 ? '<div class="exAuthRegister">' + btn('Criar minha conta', 'authScreen(2)', 'link') + btn('Esqueci minha senha', 'authScreen(8)', 'link exRecover') + '</div><a class="link exInsightsLink" href="/#demo">' + ic(11) + 'HERA Insights</a>' : ''}
 ${btn(ic(13) + ' Acessibilidade', 'Experience.personalize()', 'link exAccessibility')}
 ${welcome && !installed() ? btn('Instalar HERA', 'Experience.install()', 'link') : ''}</div></section>`
    const art = main.querySelector('.exArt')
    if (previousArt) {
      previousArt.querySelector('img').style.removeProperty('transform')
      art.replaceWith(previousArt)
    } else followPointer(art)
    scrollTo(0, 0)
    if (!welcome) main.querySelector('h1').focus({ preventScroll: true })
    const f = $('#onboard')
    if (!f) return
    f.onsubmit = (e) => {
      e.preventDefault()
      submitAuth(f)
    }
    f.oninput = () => {
      if (i === 3) registration.profile = { nick: f.elements.nick.value, name: f.elements.name.value }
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
        theme: 3,
        mode,
        goals: goalIds,
        settings: { ...emptySettings(), experience: p },
      },
    })
    return true
  }

  function navItem(label, icon, call, current, primary = false) {
    return `<button type="button" class="exNavItem${primary ? ' exNavPrimary' : ''}" ${current ? 'aria-current="page"' : ''} onclick="${call}"><span class="exNavIcon">${ic(icon)}</span><span>${label}</span></button>`
  }
  const accountPanel = (companion) => `<details class="exAccount"><summary aria-label="Menu da conta">${avatar(36)}</summary><div class="exAccountPanel" role="group" aria-label="Opções da conta">${menuItems([
    ['Configurações', companion ? 'navigateAlex(4)' : 'go(6)', 6],
    ['Aparência e temas', 'Experience.personalize(&quot;colors&quot;)', 3],
    ['Segurança e acesso', 'securityPanel()', 4],
    ['Ajuda nesta tela', 'Experience.help()', 16],
    ...(!installed() ? [['Instalar HERA', 'Experience.install()', 14]] : []),
    ['Sair', 'leave()', 8],
  ])}</div></details>`
  document.addEventListener('click', (event) => {
    const panel = document.querySelector('.exAccount[open]')
    if (!panel) return
    if (!panel.contains(event.target)) panel.open = false
    else if (event.target.closest('.exAccountPanel button')) {
      panel.querySelector('summary').focus({ preventScroll: true })
      panel.open = false
    }
  }, true)
  document.addEventListener('keydown', (event) => {
    const panel = document.querySelector('.exAccount[open]')
    if (event.key !== 'Escape' || !panel || dlg.open) return
    panel.open = false
    panel.querySelector('summary').focus()
  })
  function header(companion = false, notices = '') {
    const header = $('header')
    const previous = header.querySelector('.exNav')
    const navName = companion ? 'Acompanhante' : 'Principal'
    const oldPosition =
      previous?.getAttribute('aria-label') === navName ? Number(previous.dataset.position) : -1
    const destinations = [[0, 'Início', 0], [1, 'Ciclo', 9], [10, 'SUS', 22], [4, 'Exames', 4], [2, 'Bloom', 23]]
    const position = companion ? sub : destinations.findIndex(([route]) => route === page)
    const activeIcon = [0, 16, 15, 17, 18][position]
    const nav = companion
      ? sections.map((label, i) =>
          navItem(label, [0, 16, 15, 17, 18][i], 'navigateAlex(' + i + ')', i === sub),
        )
      : destinations.map(([route, label, icon]) =>
          navItem(label, icon, 'go(' + route + ')', page === route, route === 10),
        )
    const open = previous?.getAttribute('aria-label') === navName && header.querySelector('.exAccount[open]')
    if (open && oldPosition === position && open.contains(document.activeElement)) return
    const controls = companion
      ? notices + accountPanel(true)
      : btn('Apoio', 'go(5)', 'pill exSupport', 5) +
        '<div class="exProfile">' +
        btn(ic(6), 'go(6)', 'icon" aria-label="Configurações') +
        accountPanel(false) +
        '</div>'
    header.innerHTML = `<div class="bar exBar">
      ${btn(logo + '<span>hera<span>.</span></span>', companion ? 'navigateAlex(0)' : 'go(0)', 'brand" aria-label="HERA, início')}
      <nav aria-label="${navName}" class="exNav" data-position="${position}">${nav.join('')}${companion && position >= 0 ? '<span class="exNavMarker" aria-hidden="true">' + ic(activeIcon) + '</span>' : ''}</nav>
      <div class="exTools">${controls}</div>
    </div>`
    const dock = header.querySelector('.exNav')
    if (companion && position >= 0) {
      const center = (slot) => `${slot * 20 + 10}%`
      dock.style.setProperty('--ex-dock-x', center(position))
      if (
        oldPosition >= 0 &&
        position !== oldPosition &&
        matchMedia('(max-width: 830px)').matches &&
        motionAllowed()
      )
        enterScreen(
          dock,
          [{ '--ex-dock-x': center(oldPosition) }, { '--ex-dock-x': center(position) }],
          motion.normal,
        )
    }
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
      `<p>${p[page] || 'Confira as opções desta tela.'}</p>${current().interests[0] === 4 ? '<p>Se quiser uma tela mais simples e letras maiores, experimente o modo Essencial.</p>' : ''}
 ${btn('Aumentar letras ou mudar de modo', 'Experience.personalize()', 'pill')}
 ${
   s.role === 'USER'
     ? `<div class="exMenu">${menuItems([
         ['Minha rede de apoio', 'go(5)', 13],
         ['Encontrar unidade', 'findUnits()', 21],
       ])}</div><h3>Me ensine a utilizar</h3><div class="exHelpTopics">${(topicOrder[page] || []).concat(guides.map((_, i) => i).filter((i) => !topicOrder[page]?.includes(i))).map((i) => btn(guides[i][0], 'Experience.guide(' + i + ',0)', 'exMenuItem')).join('')}</div>`
     : ''
 }
 ${btn('Como instalar', 'Experience.install()', 'link')}`,
    )
  }
  const topicOrder = { 0: [2, 5], 1: [2], 3: [0, 1], 4: [3], 5: [6, 7], 9: [5], 10: [4, 5], 12: [5, 2] }
  function guide(i, n) {
    const [t, ...a] = guides[i]
    pop(
      t,
      `<div class="exProgress"><span>Passo ${n + 1} de ${a.length}</span><progress max="${a.length}" value="${n + 1}" aria-label="Progresso do tutorial"></progress></div><p class="exTeach" tabindex="-1">${a[n]}</p><div class="row wrap">${n < a.length - 1 ? btn('Próximo', 'Experience.guide(' + i + ',' + (n + 1) + ')') : btn('Reiniciar', 'Experience.guide(' + i + ',0)')}${n ? btn('Anterior', 'Experience.guide(' + i + ',' + (n - 1) + ')', 'pill') : ''}${btn('Sair do tutorial', 'Experience.help()', 'link')}</div>`,
    )
    dlg.querySelector('.exTeach').focus({ preventScroll: true })
  }
  document.addEventListener('toggle', (event) => {
    const disclosure = event.target
    if (!(disclosure instanceof HTMLDetailsElement) || !disclosure.open || !disclosure.closest('main, dialog')) return
    if (!('oldState' in event) || event.oldState !== 'closed') return
    const body = disclosure.querySelector(':scope > :not(summary)')
    enterScreen(body, [{ opacity: 0.68 }, { opacity: 1 }], motion.fast)
  }, true)
  let installPrompt
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installPrompt = event
  })
  window.addEventListener('appinstalled', () => {
    installPrompt = null
    if (s.userId) render()
    else if (document.body.classList.contains('exGuest')) authScreen(authStep)
  })
  async function install() {
    if (installed()) return toast('A HERA já está instalada neste aparelho.')
    if (installPrompt) {
      const prompt = installPrompt
      installPrompt = null
      try {
        await prompt.prompt()
        return
      } catch {
        // Continue com as instruções disponíveis para o navegador.
      }
    }
    const apple = /iPhone|iPad/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    pop('Instalar HERA', apple ?
      '<ol class="exInstallSteps"><li><span aria-hidden="true">' + ic(14) + '</span><div>Abra a HERA no Safari e toque em <strong>Compartilhar</strong>.</div></li>' +
      '<li><span aria-hidden="true">' + ic(7) + '</span><div>Selecione <strong>Adicionar à Tela de Início</strong>. Ative <strong>Abrir como App</strong> se aparecer.</div></li>' +
      '<li><img src="hera-favicon-32.png" alt="" width="32" height="32"><div>Toque em <strong>Adicionar</strong> e procure a flor da HERA na tela de início.</div></li></ol>' :
      '<p>No menu do navegador, procure <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.</p>' +
      '<p>No iPhone, use <strong>Compartilhar</strong> no Safari e selecione <strong>Adicionar à Tela de Início</strong>.</p>')
  }
  function profile() {
    return card(
      '<h2>Experiência</h2><div class="exSettingsActions">' +
        menuItems([
          ['Aparência e temas', 'Experience.personalize(&quot;colors&quot;)', 6],
          ['Acessibilidade e modo', 'Experience.personalize()', 17],
          ['Ajuda e instalação', 'Experience.help()', 16],
        ]) + '</div>', 'stack exSettingsPreferences',
    )
  }
  const bootTemplate = main.querySelector(':scope > .exBoot').cloneNode(true)
  let bootStarted = performance.now()
  const booting = () => Boolean(main.querySelector(':scope > .exBoot'))

  function openBoot(message) {
    const screen = bootTemplate.cloneNode(true)
    screen.querySelector('p').textContent = message
    main.replaceChildren(screen)
    main.setAttribute('aria-busy', 'true')
    bootStarted = performance.now()
  }

  async function waitForBoot() {
    if (!booting() || !motionAllowed(true)) return
    const remaining = Math.max(0, 2200 - (performance.now() - bootStarted))
    if (remaining) await new Promise((resolve) => setTimeout(resolve, remaining))
  }
  function upload(title, description, attributes, icon) {
    return `<label class="exUpload">${ic(icon)}<span><b>${title}</b><small aria-hidden="true">${description}</small></span><input aria-label="${title}" type="file" ${attributes}></label>`
  }
  function displayFor(input) {
    return input.closest('.exDateField')?.querySelector('[data-date-display]')
  }
  function validateDate(input) {
    const display = displayFor(input)
    if (!display) return false
    const type = input.closest('.exDateField').dataset.dateType
    const message = display.value && !input.value ? 'Informe uma data válida no formato ' + display.placeholder + '.'
      : input.min && input.value && input.value < input.min ? 'Informe uma data a partir de ' + dateInBrazil(input.min, type) + '.'
      : input.max && input.value && input.value > input.max ? 'Informe uma data até ' + dateInBrazil(input.max, type) + '.'
      : ''
    display.setCustomValidity(message)
    return display.validity.valid
  }
  function syncDate(input) {
    const display = displayFor(input)
    if (!display) return
    display.value = dateInBrazil(input.value, input.closest('.exDateField').dataset.dateType)
    validateDate(input)
  }
  function readDate(display, commit = false) {
    const wrapper = display.closest('.exDateField')
    const input = wrapper.querySelector('[data-date-value]')
    const isMonth = wrapper.dataset.dateType === 'month'
    const hasTime = wrapper.dataset.dateType === 'datetime-local'
    const digits = display.value.replace(/\D/g, '').slice(0, isMonth ? 6 : hasTime ? 12 : 8)
    const groups = isMonth ? [2, 4] : hasTime ? [2, 2, 4, 2, 2] : [2, 2, 4]
    const parts = []
    let next = 0
    for (const size of groups) {
      parts.push(digits.slice(next, next + size))
      next += size
    }
    const [first, second, year, hour, minute] = parts
    const dateText = parts.slice(0, isMonth ? 2 : 3).filter(Boolean).join('/')
    const timeText = [hour, minute].filter(Boolean).join(':')
    const formatted = dateText + (timeText ? ' ' + timeText : '')
    if (display.value !== formatted) {
      const before = display.value.slice(0, display.selectionStart).replace(/\D/g, '').length
      display.value = formatted
      let position = 0, remaining = before
      while (position < formatted.length && remaining > 0)
        if (/\d/.test(formatted[position++])) remaining--
      display.setSelectionRange(position, position)
    }
    const day = isMonth ? second + '-' + first + '-01' : year + '-' + second + '-' + first
    const parsed = new Date(day + 'T00:00:00Z')
    const complete = digits.length === next && Number.isFinite(+parsed) && iso(parsed) === day &&
      (!hasTime || (+hour < 24 && +minute < 60))
    const previous = input.value
    input.value = complete ? (isMonth ? day.slice(0, 7) : hasTime ? day + 'T' + timeText : day) : ''
    if (previous !== input.value) input.dispatchEvent(new Event('input', { bubbles: true }))
    if (validateDate(input) && commit) input.dispatchEvent(new Event('change', { bubbles: true }))
  }
  function calendar(trigger) {
    const wrapper = trigger.closest('.exDateField')
    const input = wrapper.querySelector('[data-date-value]')
    if (input.disabled || input.readOnly) return
    const existing = wrapper.querySelector('.exDateCalendar')
    if (existing) return existing.closeCalendar()
    const calendarPanel = document.createElement('div')
    calendarPanel.className = 'exDateCalendar'
    calendarPanel.setAttribute('role', 'group')
    calendarPanel.setAttribute('aria-label', 'Escolher uma data')
    wrapper.append(calendarPanel)
    trigger.setAttribute('aria-expanded', 'true')
    const initial = (input.value || (input.max && today > input.max ? input.max : input.min && today < input.min ? input.min : today)).slice(0, 10)
    const date = new Date(initial.slice(0, 7) + '-01T00:00:00Z')
    const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    const close = () => {
      calendarPanel.remove()
      trigger.setAttribute('aria-expanded', 'false')
      trigger.focus({ preventScroll: true })
    }
    calendarPanel.closeCalendar = close
    const drawDays = () => {
      const month = date.toISOString().slice(0, 7)
      const end = new Date(date)
      end.setUTCMonth(end.getUTCMonth() + 1, 0)
      const dayButtons = Array.from({ length: end.getUTCDate() }, (_, index) => {
        const day = index + 1
        const value = month + '-' + String(day).padStart(2, '0')
        const disabled = (input.min && value < input.min.slice(0, 10)) || (input.max && value > input.max.slice(0, 10))
        return `<button type="button" data-date="${value}" aria-label="${fmt(value)}" aria-pressed="${value === input.value.slice(0, 10)}" ${disabled ? 'disabled' : ''}>${day}</button>`
      }).join('')
      calendarPanel.innerHTML = `<div class="exDateTop"><button type="button" data-month="-1" aria-label="Mês anterior">‹</button><strong aria-live="polite">${monthLabel.format(date)}</strong><button type="button" data-month="1" aria-label="Próximo mês">›</button></div><div class="exDateGrid">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((name) => '<span aria-hidden="true">' + name + '</span>').join('')}${'<span aria-hidden="true"></span>'.repeat(date.getUTCDay())}${dayButtons}</div>`
    }
    calendarPanel.onclick = (event) => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.dataset.month) {
        date.setUTCMonth(date.getUTCMonth() + Number(button.dataset.month))
        drawDays()
        calendarPanel.querySelector('[data-month="' + button.dataset.month + '"]').focus({ preventScroll: true })
      } else if (button.dataset.date) {
        const time = wrapper.dataset.dateType === 'datetime-local' ? 'T' + (input.value.split('T')[1] || '00:00') : ''
        input.value = button.dataset.date + time
        syncDate(input)
        input.dispatchEvent(new Event('input', { bubbles: true }))
        close()
        input.dispatchEvent(new Event('change', { bubbles: true }))
      }
    }
    wrapper.onkeydown = (event) => {
      if (event.key !== 'Escape' || !calendarPanel.isConnected) return
      event.preventDefault()
      event.stopPropagation()
      close()
    }
    drawDays()
    calendarPanel.querySelector('[aria-pressed=true]:not(:disabled), [data-month]')?.focus({ preventScroll: true })
    enterScreen(calendarPanel, [{ translate: '0 -5px', opacity: 0.75 }, { translate: '0', opacity: 1 }], motion.fast)
  }
  const tourPages = [
    ['Bem-vinda à HERA', 'Sua saúde, sua história, seu jeito de cuidar.'],
    ['Seu dia, do seu jeito', 'Use o Início para registrar como se sente e acompanhe sua fase na barra de navegação.'],
    ['Cuidado que você escolhe', 'Em Apoio, você escolhe com quem compartilhar. Em Configurações, ajuste as cores e o tamanho das letras.'],
  ]
  function tour(i = 0) {
    const companion = s.role === 'COMPANION'
    const [heading, text] = companion && i === 1
      ? ['Cuidar começa com escutar', 'Use Hoje e Pedidos para acompanhar o que for compartilhado com você.']
      : companion && i === 2
        ? ['Seu espaço de apoio', 'Explore Carinho e Guia e ajuste a aparência no Perfil.']
        : tourPages[i]
    const last = i === tourPages.length - 1
    pop(heading, `<section class="exTour"><img src="juntas.webp" width="1000" height="1000" alt=""><div class="exTourContent stack"><div class="exProgress"><span>Passo ${i + 1} de ${tourPages.length}</span><progress max="${tourPages.length}" value="${i + 1}" aria-label="Progresso da introdução"></progress></div><p>${text}</p>${btn(last ? 'Começar a usar a HERA' : 'Continuar', last ? 'dlg.close()' : 'Experience.tour(' + (i + 1) + ')')}
    <div class="row wrap">${i ? link('Voltar', 'Experience.tour(' + (i - 1) + ')') : ''}${last ? '' : link('Pular introdução', 'dlg.close()')}</div></div></section>`)
  }
  const historyPages = [0, 1, 2, 3, 4, 5, 6, 9, 10, 12]
  let returning = 0,
    historyPosition = history.state?.position || 0
  function remember(n) {
    if (returning) return returning
    if (s.role !== 'USER' || !historyPages.includes(n) || page === n || location.hash) return 1
    if (!history.state?.hera || history.state.page !== page)
      history.replaceState({ hera: true, page, position: historyPosition }, '', location.href)
    history.pushState({ hera: true, page: n, position: ++historyPosition }, '', location.href)
    return 1
  }
  addEventListener('popstate', (e) => {
    if (!e.state?.hera || !historyPages.includes(e.state.page) || s.role !== 'USER' || location.hash) return
    const position = e.state.position ?? historyPosition - 1
    returning = position < historyPosition ? -1 : 1
    historyPosition = position
    try {
      go(e.state.page)
    } finally {
      returning = 0
    }
  })
  return {
    apply,
    changeScreen,
    enterScreen,
    track,
    motionAllowed,
    personalize,
    shortcutOrder,
    setShortcuts,
    customizeHome,
    registerPanel,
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
    openBoot,
    waitForBoot,
    booting,
    tour,
    upload,
    calendar,
    readDate,
    syncDate,
    validateDate,
    remember,
    categories,
  }
})()
