// Private, explicit emotional check-ins. The support check-in has its own consent flow.
const Feelings = (() => {
  const shapes = [
    [
      'Sol',
      'Feliz',
      'ffe589',
      'ffae34',
      'M50 7Q55 7 60 21L75 15Q82 15 79 32Q101 35 87 49Q104 65 79 67Q83 88 62 79Q50 104 40 79Q17 91 21 68Q-3 65 13 50Q-3 34 21 32Q15 9 39 21Q44 7 50 7Z',
    ],
    [
      'Nuvem',
      'Triste',
      'cbefff',
      '72b7ed',
      'M25 73C-2 74 0 43 18 41C19 26 31 20 41 22C55 1 81 19 78 37C105 40 98 74 76 73Z',
    ],
    ['Lua', 'Cansada', 'e8d9ff', 'ae8aeb', 'M65 10C7 1 -4 77 42 86Q74 96 92 62C49 80 37 22 65 10Z'],
    [
      'Cacto',
      'Irritada',
      'ffae9f',
      'ed6e61',
      'M31 85V68Q6 67 7 42C7 27 22 26 22 41Q21 52 31 51V28C31 3 70 3 70 28V44Q79 44 79 32C79 19 94 21 94 32Q95 59 70 61V85Q50 92 31 85Z',
    ],
    [
      'Onda',
      'Ansiosa',
      '9ff2ef',
      '20b8c6',
      'M8 72C34 65 15 28 52 16Q81 7 93 38Q72 29 74 48Q78 63 91 60Q86 84 53 84Q21 85 8 72Z',
    ],
    [
      'Tulipa',
      'Carinhosa',
      'ffbfd6',
      'f7769c',
      'M14 24Q14 18 36 30Q52 -4 63 30Q88 9 86 26Q95 77 53 81Q10 77 14 24Z',
    ],
    ['Folha', 'Tranquila', 'd2ed9a', '70c695', 'M25 77Q6 36 47 23L81 8C108 64 61 106 25 77Z'],
    [
      'Faísca',
      'Animada',
      'ffda80',
      'ff8540',
      'M45 12Q48 1 54 15L65 35L89 43Q104 47 88 54L65 64L53 90Q49 98 44 86L34 64L9 53Q-2 48 12 42L34 34Z',
    ],
    ['Bolha', 'Confusa', 'cdfafa', '56d7cf', 'M81 26C106 65 66 99 33 81C-8 64 11 6 48 13Q72 12 81 26Z'],
    [
      'Pedrinha',
      'Indisposta',
      'cbd8ed',
      '8999bc',
      'M11 66Q7 46 25 30Q42 16 69 28Q86 34 92 62Q96 79 77 82L31 85Q11 85 11 66Z',
    ],
  ]
  const options = [
    'Estou sentindo alguma dor',
    'Preciso descansar',
    'Quero companhia',
    'Quero conversar',
    'Gostaria de ajuda',
    'Apenas registrar',
  ]
  let serial = 0,
    index = 0
  const star = '<path fill="#f6a63b" d="M9 0Q9 9 18 9Q9 9 9 18Q9 9 0 9Q9 9 9 0Z"/>'
  function icon(i) {
    const [, , a, b, d] = shapes[i],
      id = 'fl' + ++serial
    const [x, y] = [
      [50, 49],
      [50, 46],
      [36, 54],
      [50, 46],
      [52, 55],
      [50, 48],
      [53, 50],
      [50, 49],
      [50, 48],
      [51, 55],
    ][i]
    const eyes = [2, 6, 9].includes(i)
      ? '<path d="M-15 0q4 5 9 0M6 0q4 5 9 0"/>'
      : [0, 5, 7].includes(i)
        ? '<path d="M-15 2q4-9 9 0m12 0q5-9 9 0"/>'
        : [-10, 10]
            .map(
              (k) =>
                `<ellipse cx="${k}" cy="0" rx="2" ry="3" fill="currentColor"/><circle cx="${k}" cy="-1" r=".85" fill="white" stroke="none"/>`,
            )
            .join('')
    const mouth = [
      'M-6 8Q0 20 6 8Z',
      'M-4 11Q0 5 4 11',
      'M-2 11a2.5 4 0 1 1 .01 0',
      'M-4 10Q0 6 4 10',
      'M-6 9q2-4 5 0t5 0',
      'M-5 8q5 7 10 0',
      'M-4 8q4 5 8 0',
      'M-5 7Q0 19 5 7Z',
      'M-3 10q4-4 7-1',
      'M-4 9h8',
    ][i]
    const deco = [
      '<g transform="translate(78 4)">' + star + '</g>',
      '<path d="M25 74q-8 11 0 11t0-11" fill="#469ce1"/><path d="M49 82q-7 9 0 9t0-9" fill="#83bfe7"/><path d="M73 74q-8 11 0 11t0-11" fill="#469ce1"/>',
      '<g transform="translate(61 21)">' + star + '</g>',
      '<path d="M45 16l-3-6m12 5 2-7M18 33l-2-6" stroke="#c4483b" fill="none" stroke-width="3"/>',
      '<path d="M56 20q27-5 32 12M8 69q13-3 16-13" stroke="#fff" fill="none" stroke-width="4"/>',
      '<path d="M50 87S26 74 37 66Q44 61 50 70Q59 60 65 67Q73 73 50 87Z" fill="#cb3264"/>',
      '<path d="M13 88l25-21M31 74l-3-16M66 34l12-15" stroke="#539656" stroke-width="3" fill="none"/>',
      '<g transform="translate(9 12)">' + star + '</g><g transform="translate(75 70)">' + star + '</g>',
      '<g stroke="white" fill="#87dfda" stroke-width="2"><circle cx="82" cy="15" r="8"/><circle cx="68" cy="7" r="4"/></g>',
      '<path d="M28 37l10-5m22 0 7 3" stroke="#859ab6" stroke-width="4" stroke-linecap="round"/>',
    ][i]
    return `<svg class="feelIcon feel${i}" data-feeling="${i}" aria-hidden="true" viewBox="0 0 100 100"><defs><radialGradient id="${id}" cx=".32" cy=".21" r=".84"><stop stop-color="#${a}"/><stop offset="1" stop-color="#${b}"/></radialGradient></defs>
 <ellipse cx="50" cy="92" rx="29" ry="4" fill="#371942" opacity=".1"/><g class="character"><path d="${d}" fill="url(#${id})" stroke="#${b}" stroke-width="1.6"/>
 <path d="M${x - 17} ${y - 14}q2-6 7-7" opacity=".6" stroke="white" stroke-linecap="round" stroke-width="4" fill="none"/>
 <g class="feelingAccent">${deco}</g><g transform="translate(${x} ${y})" stroke="#48243a" color="#48243a" stroke-linecap="round" stroke-width="2.5" fill="none">
 <g opacity=".48" stroke="none" fill="#f56774"><ellipse cx="-14" cy="7" rx="5" ry="3"/><ellipse cx="14" cy="7" rx="5" ry="3"/></g>
 <g class="feelingEyes">${eyes}</g><path class="feelingMouth" d="${mouth}" fill="${[0, 2, 7].includes(i) ? '#92364b' : 'none'}"/>
 ${i === 3 ? '<path d="M-15-9l9 4m12 0 9-4"/>' : i === 8 ? '<path d="M-16-8l8-1m14-3q6-5 10 1"/>' : ''}
 </g>${[0, 5, 7, 8, 9].includes(i) ? `<path d="M25 62q1 12 13 11M75 62q-1 12-13 11" stroke="#${b}" stroke-width="8" stroke-linecap="round" fill="none"/>` : ''}
 </g></svg>`
  }
  const effects = [
    ['.feelingMouth', [{ scale: '.78 .55' }, { scale: '1.17 1.13' }, { scale: '1' }], 280],
    [
      '.feelingAccent > path',
      [{ translate: '0 -8px', opacity: 0 }, { opacity: 1, offset: 0.38 }, { translate: '0 12px', opacity: 0.08 }],
      360,
    ],
    ['.character', [{ rotate: '0deg' }, { rotate: '-8deg', translate: '0 3px' }, { rotate: '0deg' }], 340],
    ['.character', [{ rotate: '0deg' }, { rotate: '-5deg', scale: '1.05 .95' }, { rotate: '0deg' }], 270],
    [
      '.character',
      [
        { rotate: '0deg' },
        { rotate: '-6deg', translate: '-3px -2px' },
        { rotate: '5deg', translate: '2px' },
        { rotate: '0deg' },
      ],
      320,
    ],
    [
      '.feelingAccent',
      [{ scale: '.85' }, { scale: '1.26', translate: '0 -5px' }, { scale: '1', translate: '0 0' }],
      320,
    ],
    ['.character', [{ rotate: '0deg' }, { rotate: '8deg', translate: '0 -2px' }, { rotate: '0deg' }], 350],
    [
      '.feelingAccent > g',
      [{ opacity: 0.55, scale: '.85' }, { opacity: 1, scale: '1.35' }, { scale: '1' }],
      300,
    ],
    ['.feelingAccent', [{ scale: '1' }, { scale: '1.16', translate: '2px -6px' }, { scale: '1' }], 340],
    ['.character', [{ scale: '1' }, { scale: '1.06 .91', translate: '0 4px' }, { scale: '1' }], 280],
  ]
  const expressions = [
    [
      '.character',
      [
        { translate: '0 2px', scale: '1.04 .96' },
        { translate: '0 -6px', scale: '.98 1.04' },
        { translate: '0', scale: '1' },
      ],
    ],
    ['.feelingEyes', [{ scale: '1' }, { scale: '1 .2' }, { scale: '1' }]],
    ['.feelingMouth', [{ scale: '1 .65' }, { scale: '1 1.3' }, { scale: '1' }]],
    ['.feelingAccent', [{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '0deg' }]],
    ['.feelingMouth', [{ scale: '1' }, { scale: '1.15 .75' }, { scale: '1' }]],
    ['.character', [{ rotate: '0deg' }, { rotate: '3deg' }, { rotate: '0deg' }]],
    ['.feelingEyes', [{ scale: '1' }, { scale: '1 .7' }, { scale: '1' }]],
    ['.character', [{ translate: '0 2px' }, { translate: '0 -8px' }, { translate: '0' }]],
    ['.character', [{ rotate: '0deg' }, { rotate: '-7deg', scale: '1.04 .96' }, { rotate: '0deg' }]],
    ['.feelingEyes', [{ scale: '1' }, { scale: '1 .5' }, { scale: '1' }]],
  ]
  function play(svg, fromPointer = false) {
    if (!svg || document.hidden || !Experience.motionAllowed(fromPointer)) return
    const index = Number(svg.dataset.feeling)
    const [selector, frames, duration] = effects[index]
    const [feature, expression] = expressions[index]
    const short = document.body.dataset.motion === 'gentle'
    for (const [target, path] of [
      [selector, frames],
      [feature, expression],
    ]) {
      svg.querySelectorAll(target).forEach((part, i) => {
        part.getAnimations().forEach((animation) => animation.cancel())
        part.animate(path, {
          duration: short ? duration * 0.78 : duration,
          delay: (short ? 25 : 42) * i,
          easing: 'cubic-bezier(.23,1,.32,1)',
        }).id = 'hera-feeling'
      })
    }
  }
  document.addEventListener('pointerover', (event) => {
    const tile = event.target.closest('.exEmotion, .feelGrid label')
    if (event.pointerType === 'mouse' && tile && !tile.contains(event.relatedTarget))
      play(tile.querySelector('.feelIcon'), true)
  })
  const stop = () =>
    document.querySelectorAll('.feelIcon').forEach((svg) =>
      svg
        .getAnimations({ subtree: true })
        .filter((animation) => animation.id === 'hera-feeling')
        .forEach((animation) => animation.cancel()),
    )
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    if (event.matches) stop()
  })
  const wrap = (i) => (i + 10) % 10
  function stage() {
    return [-1, 0, 1]
      .map((n) => {
        const k = wrap(index + n)
        return btn(
          icon(k) + '<span>' + shapes[k][1] + '</span>',
          'Feelings.open(' + k + ', &quot;&quot;, event.detail > 0)',
          'exEmotion ' + (n ? 'side' : 'center'),
        )
      })
      .join('')
  }
  function move(n, animate = false) {
    index = wrap(index + n)
    const row = $('#faces')
    row.innerHTML = stage()
    $('#feelingSelection').textContent = shapes[index][1]
    if (animate && Experience.motionAllowed()) {
      Experience.enterScreen(row, [{ translate: (n > 0 ? '11px' : '-11px') + ' 0' }, { translate: '0' }], 175)
      play(row.querySelector('.center .feelIcon'))
    }
  }
  function gesture(row) {
    let touch,
      swiped = false
    row.onpointerdown = (event) => {
      if (!event.isPrimary) return
      swiped = false
      if (event.pointerType !== 'mouse')
        touch = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp }
    }
    row.onpointermove = (event) => {
      if (touch?.id !== event.pointerId) return
      const x = event.clientX - touch.x
      if (!swiped && Math.abs(x) > 10 && Math.abs(x) > Math.abs(event.clientY - touch.y)) {
        swiped = true
        row.setPointerCapture(event.pointerId)
      }
      if (swiped && Experience.motionAllowed()) {
        const offset = Math.min(Math.abs(x) * 0.35, 24) * Math.sign(x)
        for (const tile of row.children) tile.style.translate = offset + 'px 0'
      }
    }
    const clear = () => {
      touch = undefined
      for (const tile of row.children) tile.style.removeProperty('translate')
    }
    row.onpointercancel = clear
    row.onpointerup = (event) => {
      if (touch?.id !== event.pointerId) return
      const x = event.clientX - touch.x
      const velocity = Math.abs(x) / Math.max(1, event.timeStamp - touch.time)
      clear()
      if (swiped && (Math.abs(x) >= 45 || (Math.abs(x) >= 20 && velocity > 0.42))) move(x > 0 ? -1 : 1, true)
    }
    row.addEventListener(
      'click',
      (event) => {
        if (!swiped || event.detail === 0) return
        swiped = false
        event.stopPropagation()
      },
      true,
    )
  }
  function carousel() {
    queueMicrotask(() => {
      const el = $('#faces')
      if (!el) return
      gesture(el)
      el.onkeydown = (e) => {
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
          el.querySelector('.center').focus()
        }
      }
    })
    return `<section class="exMood"><div class="between"><h2>Como você está hoje?</h2>${btn('Ver todos', 'Feelings.open()', 'link')}</div><div id="faces">${stage()}</div><div class="faceNav"><button aria-label="Sentimento anterior" onclick="Feelings.move(-1, event.detail > 0)">‹</button>${btn('Registrar sentimento', 'Feelings.openCurrent(event.detail > 0)')}<button aria-label="Próximo sentimento" onclick="Feelings.move(1, event.detail > 0)">›</button></div><span class="exSrOnly" id="feelingSelection" role="status">${shapes[index][1]}</span></section>`
  }
  const values = (v) => (v ? v.split(',').map(Number).filter(Number.isInteger) : [])
  function open(chosen = -1, key = '', animate = false) {
    const old = s.phaseLog[key] || {}
    const marked = key ? values(old.f0) : [chosen]
    pop(
      key ? 'Editar sentimento' : 'Como estou hoje',
      `<form class="stack" id="feelForm"><p>Marque um ou mais sentimentos. Este registro é privado.</p><div class="feelGrid">${shapes.map(([n, t], i) => `<label title="${n}"><input type="checkbox" name="emotion" value="${i}" ${marked.includes(i) ? 'checked' : ''}>${icon(i)}<span>${t}</span></label>`).join('')}</div>
 ${field('Outro sentimento', 'other', old.f1, 'text', 'maxlength="120"')}<fieldset><legend>Quer me contar um pouco mais?</legend>${options.map((t, i) => `<label class="row"><input type="checkbox" name="need" value="${i}" ${values(old.f2).includes(i) ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>
 <small>Nada será enviado à sua rede. Para solicitar ajuda, abra Apoio e selecione Preciso de ajuda.</small><p role="alert"></p><button class="btn">Confirmar registro</button></form>${btn('Histórico emocional', 'Feelings.history()', 'link')}`,
    )
    if (animate && chosen >= 0) play($('dialog .feelIcon[data-feeling="' + chosen + '"]'))
    const f = $('#feelForm')
    f.onchange = (e) => {
      if (e.target.name === 'emotion' && e.target.checked)
        play(e.target.closest('label').querySelector('.feelIcon'))
      if (e.target.name === 'need' && e.target.checked)
        for (const c of f.elements.need) if ((c.value === '5') !== (e.target.value === '5')) c.checked = false
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      const data = new FormData(f),
        ids = data.getAll('emotion'),
        other = data.get('other').trim()
      if (!ids.length && !other) {
        f.querySelector('[role=alert]').textContent = 'Escolha um sentimento ou escreva o seu.'
        return
      }
      const time = new Date().toLocaleTimeString('pt-BR', {
        timeZone: zone,
        hour: '2-digit',
        minute: '2-digit',
      })
      s.phaseLog[key || 'e' + Date.now() + ':' + today] = {
        f0: ids.join(','),
        f1: other,
        f2: data.getAll('need').join(','),
        f3: old.f3 || time,
      }
      index = 0
      finish('Sentimento salvo no histórico privado')
    }
  }
  function history() {
    const items = Object.entries(s.phaseLog)
      .filter(([k]) => /^e\d+:/.test(k))
      .sort(([a], [b]) => b.localeCompare(a))
    pop(
      'Histórico emocional',
      btn('Registrar sentimento', 'Feelings.open()') +
        (items
          .map(
            ([k, v]) =>
              `<article class="line"><small>${fmt(k.slice(-10))} · ${esc(v.f3)}</small><h3>${esc([...values(v.f0).map((j) => shapes[j]?.[1]), v.f1].filter(Boolean).join(', '))}</h3><p>${values(
                v.f2,
              )
                .map((j) => options[j])
                .filter(Boolean)
                .join(
                  ' · ',
                )}</p>${btn('Editar sentimento', "Feelings.open(-1,'" + esc(k) + "')", 'link')}</article>`,
          )
          .join('') || '<p>Quando quiser, registre como foi seu dia.</p>'),
    )
  }
  return {
    panel: () => pop('Sentimentos', carousel() + link('Histórico emocional', 'Feelings.history()')),
    quick: () =>
      '<div class="exFeelingQuick"><div class="between"><h2>Como você está hoje?</h2>' +
      link('Ver todos', 'Feelings.panel()') +
      '</div><div class="exFeelingChoices">' +
      [0, 1, 6]
        .map((i) =>
          btn(
            icon(i) + '<span>' + shapes[i][1] + '</span>',
            'Feelings.open(' + i + ', &quot;&quot;, event.detail > 0)',
            'exEmotion',
          ),
        )
        .join('') +
      '</div></div>',
    open,
    openCurrent: (animate = false) => open(index, '', animate),
    history,
    move,
  }
})()
