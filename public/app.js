const $ = (s) => document.querySelector(s),
  dlg = $('dialog'),
  main = $('main'),
  today = localDay(),
  day = 86400000,
  iso = (t) => new Date(t).toISOString().slice(0, 10),
  add = (d, n) => iso(Date.parse(d) + day * n),
  fmt = (d) => d.split('-').reverse().join('/'),
  esc = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;'),
  num = (x) => Number(x).toLocaleString('pt-BR'),
  days = (a) => new Set(a.map((e) => e.date)).size,
  months = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(
    ' ',
  )
const paths = [
  'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15h1m4 0h1',
  'M12 22v-7C4 15 2 11 2 6c6 0 10 2 10 9 0-8 3-12 10-12 0 7-3 11-10 11',
  'M8 6h8q3 0 3 3v6q0 3-3 3H8q-3 0-3-3V9q0-3 3-3M8 6l1-4h6l1 4M8 18l1 4h6l1-4',
  'M6 3h9l5 5v13H5V3zM14 3v6h6M9 13h7M9 17h5',
  'M12 21S2 15 2 8q1-9 10-3 9-6 10 3 0 7-10 13z',
  'M10 2h4l1 3 3 1 3 0 1 4-2 2 2 3-2 4-3-1-2 1-1 3h-4l-1-3-3-1-2 1-2-4 2-3-2-2 1-4h3l3-1z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  'M12 4v16M4 12h16',
  'M5 5l14 14M19 5 5 19',
  'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12z',
  'M12 2C9 7 5 10 5 14a7 7 0 1 0 14 0c0-4-4-8-7-12z',
  'M3 12h5l3-8 4 16 2-8h5',
  'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  'M9 4a4 4 0 1 0 .01 0M2 21q0-6 7-6t7 6M16 5q6 4 0 7M18 15q4 1 4 6',
  'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6m2-3h14',
]
const ic = (i) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="' +
    paths[i] +
    '"/></svg>',
  logo =
    '<svg viewBox="0 0 40 40">' +
    [0, 90, 180, 270]
      .map(
        (a, i) =>
          '<path fill="var(--' +
          (i % 2 ? 'a' : 'b') +
          ')" transform="rotate(' +
          a +
          ' 20 20)" d="M19 19Q3 20 3 10C3 -2 22 0 19 19"/>',
      )
      .join('') +
    '</svg>'
const btn = (t, f, c = 'btn', i) =>
    '<button type="button" class="' +
    c +
    '" onclick="' +
    f +
    '">' +
    (i != null ? ic(i) : '') +
    t +
    '</button>',
  link = (t, f) => btn(t, f, 'link'),
  card = (s, c = 'stack') => '<section class="card ' + c + '">' + s + '</section>',
  title = (t, s = '', a = '') =>
    '<div class="between heading"><div><h1>' + t + '</h1><p>' + s + '</p></div>' + a + '</div>',
  head = (t, a = '') => '<div class="between section"><h2>' + t + '</h2>' + a + '</div>',
  img = (n, c = 'art device') => '<img alt="" class="' + c + '" src="' + n + '.webp">',
  tabs = (a, v, f) =>
    '<div class="tabs">' +
    a.map((n, i) => btn(n, f + '(' + i + ')', v === i ? 'on' : '')).join('') +
    '</div>',
  field = (t, k, v = '', type = 'text', attrs = '') =>
    ['date', 'month', 'datetime-local'].includes(type) ? dateField(t, k, v, type, attrs) : '<label>' +
    t +
    '<input name="' +
    k +
    '" type="' +
    type +
    '" value="' +
    esc(v) +
    '" ' +
    attrs +
    '></label>',
  sel = (t, k, a, v) =>
    '<label>' +
    t +
    '<select name="' +
    k +
    '">' +
    a.map((x) => '<option ' + (v === x ? 'selected' : '') + '>' + esc(x) + '</option>').join('') +
    '</select></label>',
  check = (t, k, v = false) =>
    '<label class="row"><input type="checkbox" name="' +
    k +
    '" ' +
    (v ? 'checked' : '') +
    '>' +
    t +
    '</label>',
  form = (s, f, t = 'Salvar') =>
    '<form class="stack" onsubmit="event.preventDefault();' +
    f +
    '(Object.fromEntries(new FormData(this)))">' +
    s +
    '<button type="submit" class="btn">' +
    t +
    '</button></form>',
  hint = '<small>Em avaliação. Use dados de teste. Sem diagnóstico ou triagem.</small>'
function dateField(label, name, value, type, attrs) {
  const format = type === 'month' ? 'MM/AAAA' : type === 'datetime-local' ? 'DD/MM/AAAA HH:MM' : 'DD/MM/AAAA'
  return '<div class="exDateField" data-date-type="' + type + '"><label>' + label +
    '<input type="text" lang="pt-BR" inputmode="numeric" autocomplete="off" data-date-display="' + esc(name) + '" ' +
    'placeholder="' + format + '" value="' + esc(dateInBrazil(value, type)) + '" ' +
    (/(?:^|\s)required(?:\s|$)/.test(attrs) ? 'required ' : '') +
    (type === 'month' ? 'onkeydown="if(event.key===&quot;Enter&quot;){event.preventDefault();Experience.readDate(this,true);this.reportValidity()}" ' : '') +
    'oninput="Experience.readDate(this)" onchange="Experience.readDate(this,true)"></label>' +
    '<input hidden data-date-value name="' + esc(name) + '" type="' + type + '" value="' + esc(value) + '" ' +
    attrs.replace(/(?:^|\s)required(?=\s|$)/g, ' ') + '>' +
    (type === 'month' ? '' : btn(ic(1), 'Experience.calendar(this)', 'exDateTrigger" aria-label="Abrir calendário de ' + esc(label) + '" aria-expanded="false')) +
    '</div>'
}
function dateInBrazil(value, type) {
  if (!value) return ''
  const [date, time] = value.split('T')
  return fmt(date) + (type === 'datetime-local' && time ? ' ' + time.slice(0, 5) : '')
}
let timer
function toast(t) {
  clearTimeout(timer)
  const message = $('aside')
  const opening = !message.textContent
  message.textContent = t
  if (opening) Experience.enterScreen(message, [{ translate: '0 5px' }, { translate: '0' }], 160)
  timer = setTimeout(() => (message.textContent = ''), 3100)
}
function pop(t, s) {
  const alreadyOpen = dlg.open
  dlg.innerHTML =
    head(t, btn(ic(8), 'dlg.close()', 'icon" aria-label="Fechar')) + '<div class="stack">' + s + '</div>'
  dlg.setAttribute('aria-label', dlg.querySelector('h2')?.textContent || 'Detalhes')
  if (alreadyOpen) dlg.querySelector('.section button')?.focus({ preventScroll: true })
  else dlg.showModal()
  dlg.scrollTop = 0
  Experience.enterScreen(dlg.querySelector(':scope > .stack'))
}
dlg.onclick = (e) => {
  if (e.target === dlg && e.clientX < dlg.getBoundingClientRect().left) dlg.close()
}
const names = ['Início', 'Ciclo', 'Bloom', 'Dispositivos', 'Exames', 'Apoio'],
  goals = [
    'Saúde geral',
    'Saúde menstrual',
    'Condições crônicas',
    'Planejamento reprodutivo',
    'Gestação',
    'Pós-parto',
    'Menopausa',
    'Sono e bem-estar','Saúde emocional',
  ],
  types = [
    'Dor pélvica',
    'Cólica',
    'Dor de cabeça',
    'Cansaço',
    'Náusea',
    'Inchaço',
    'Sem dor',
    'Menstruação',
  ],
  devices = [
    'Relógio',
    'Anel',
    'Sensor de glicose',
    'Medidor de pressão',
    'Balança inteligente',
    'Biossensor hormonal',
  ]

let s = {},
  page = 0,
  view = 0,
  start = '',
  end = today,
  sym = '',
  month = today.slice(0, 7),
  selected = '',
  chosen = [],
  examIds = [],
  options = {},
  question = '',
  pendingPhoto,
  historyTab = 0,
  source = 0
function avatar(size = 43) {
  return (
    '<img class="photo" style="width:' +
    size +
    'px;height:' +
    size +
    'px" alt="Perfil" src="' +
    esc(s.photo || (page === 8 ? 'alex.webp' : 'avatar.webp')) +
    '">'
  )
}
function go(p, careSelection, journalView) {
  const direction = Experience.remember(p)
  Net.route(p)
  if (p === 8) sub = 0
  if (p === 1 && page !== 1) {
    view = 0
    selected = ''
    ringDate = today
    month = today.slice(0, 7)
  }
  if (journalView !== undefined) view = journalView
  page = p
  dlg.close()
  Experience.changeScreen(() => render(careSelection), true, direction)
  scrollTo(0, 0)
}
async function finish(t) {
  dlg.close()
  render()
  if (await save()) toast(t)
}
function render(careSelection) {
  aiReset()
  document.body.classList.toggle('companion', page === 8)
  document.body.dataset.page=page
  if(page!==11)Experience.apply()
  if (page === 8) return renderCompanion()
  document.body.classList.toggle('manager', page === 11)
  if (page === 11) return management()
  names[1] = phase()
  Experience.header()
  main.innerHTML =
    [
      home,
      cyclePage,
      bloom,
      connect,
      clinical,
      bond,
      settings,
      settings,
      null,
      report,
      journey,
      management,
      carePage,
    ][page]() +
    '<div class="foot">HERA • Em avaliação, use dados de teste. Sem diagnóstico ou integração oficial com o SUS · ' +
    link('Ajuda nesta tela', 'Experience.help()') +
    link('Minha conta', 'securityPanel()') +
    link('Sair', 'leave()') +
    '</div>'
  if (page === 6 || page === 7) connectMunicipalityInput(main, $('#prefs [name=city]'))
  const footer = main.querySelector('.foot')
  if (page === 12)
    footer.insertAdjacentHTML('beforebegin', '<details class="card"><summary>Resumo do diário por mês</summary>' + careChart() + '</details>')
  if (page === 10) footer.insertAdjacentHTML('beforebegin', reminderPanel())
  if (page === 5 && relationships.length) footer.insertAdjacentHTML('beforebegin', supportHome())
  if (page === 0) Experience.track(loadHomeJourney())
  if (page === 9) updateReport()
  if (page === 12) Experience.track(careSelection ? susCare(careSelection) : loadCare())
  if (page === 10) Experience.track(loadJourneys())
}

function cycleDay() {
  return Math.round((Date.parse(today) - Date.parse(s.periods.at(-1))) / day) + 1
}
function dial(big = false) {
  let d = cycleDay(),
    n = Math.min(90, Math.max(s.cycle, d))
  return (
    '<div role="button" tabindex="0" aria-label="Dia ' + d + ' do ciclo. Abrir o círculo do ciclo" onclick="go(1)" onkeydown="if([&quot;Enter&quot;,&quot; &quot;].includes(event.key)){event.preventDefault();go(1)}" class="dial ' +
    (big ? 'large' : '') +
    '">' +
    Array.from(
      { length: n },
      (_, i) =>
        '<i class="' +
        (i + 1 === d ? 'point' : '') +
        '" style="left:' +
        ((i + 1 === d ? 44 : 48.5) + 45 * Math.sin((i * 2 * Math.PI) / n)) +
        '%;top:' +
        ((i + 1 === d ? 44 : 48.5) - 45 * Math.cos((i * 2 * Math.PI) / n)) +
        '%">' +
        (big && n <= 35 ? i + 1 : '') +
        '</i>',
    ).join('') +
    '<div><strong>Dia ' +
    d +
    '</strong> do ciclo</div></div>'
  )
}
const next = () => (s.periods.length && s.cycle ? add(s.periods.at(-1), s.cycle) : ''),
  pred = () =>
    !canPredict()
      ? 'Registre dois inícios e a duração habitual'
      : next() < today
        ? 'Previsão anterior em ' + fmt(next())
        : 'Prevista para ' + fmt(next()).slice(0, 5)
const canPredict = () => s.periods.length >= 2 && !!s.cycle

function spark(a, i) {
  if (a.length < 2) return '<span class="tag">Laudo</span>'
  let l = Math.min(...a),
    h = Math.max(...a),
    x = (j) => (j * 148) / (a.length - 1),
    y = (j) => 42 - ((a[j] - l) * 34) / (h - l || 1),
    p = 'M0 ' + y(0)
  for (let j = 1; j < a.length; j++) {
    let mid = (x(j) + x(j - 1)) / 2
    p += ' C' + mid + ' ' + y(j - 1) + ' ' + mid + ' ' + y(j) + ' ' + x(j) + ' ' + y(j)
  }
  return (
    '<svg class="spark" viewBox="0 0 156 56" preserveAspectRatio="none"><defs><linearGradient id="g' +
    i +
    '" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="' +
    p +
    'V56H0Z" fill="url(#g' +
    i +
    ')"/><path d="' +
    p +
    '" stroke="currentColor" stroke-width="2.5" fill="none"/><circle cx="148" cy="' +
    y(a.length - 1) +
    '" r="4" fill="currentColor"/></svg>'
  )
}

function sortDate(a, b) {
  return b.date.localeCompare(a.date)
}

function edit(id) {
  let e = s.events.find((x) => x.id === id) || {
    date: page === 1 ? selected || ringDate : today,
    type: types[0],
  }
  pop(
    id ? 'Editar registro' : 'Registrar sintomas',
    form(
      hint +
        '<input type="hidden" name="id" value="' +
        (id || '') +
        '">' +
        field('Data', 'date', e.date, 'date', 'required max="' + today + '"') +
        '<div class="exFormCue">' + sel('Sintoma', 'type', types, e.type) + ic(11) + '</div>' +
        sel(
          'Fase deste registro',
          'phase',
          ['Não informada', ...carePhases],
          carePhases[id ? e.phase : s.mode] || 'Não informada',
        ) +
        BodyMap.fields(e) +
        freeText(e.text) +
        '<div class="pair">' +
        '<div class="exPain">' +
        field('Dor de 0 a 10', 'pain', e.pain, 'number', 'min="0" max="10"') +
        '<input type="range" min="0" max="10" step="1" aria-label="Escala visual de intensidade">' +
        '<div class="between"><small>0 · Sem dor</small><small>10 · Dor máxima</small></div></div>' +
        field('Duração em horas', 'duration', e.duration, 'number', 'min="0" step=".1"') +
        '<div class="exFlow">' +
        sel('Fluxo', 'flow', ['Não informado', 'Leve', 'Moderado', 'Intenso'], e.flow) +
        '<svg aria-hidden="true" viewBox="0 0 58 20">' + [0, 21, 42].map((x) =>
          '<path transform="translate(' + x + ' 0)" d="M8 2C7 5 2 8 2 12a6 6 0 0 0 12 0c0-4-5-7-6-10Z"/>',
        ).join('') + '</svg></div>' +
        sel('Humor', 'mood', ['Não informado', 'Feliz', 'Calma', 'Irritada', 'Triste', 'Ansiosa'], e.mood) +
        '</div>' +
        sel(
          'Impacto na rotina',
          'impact',
          ['Não informado', 'Sem impacto', 'Trabalho interrompido', 'Faltei à aula', 'Precisei descansar'],
          e.impact,
        ) +
        field('Nota privada', 'note', e.note, 'text', 'maxlength="250"'),
      'record',
      'Salvar registro',
    ) + (id ? link('Excluir registro', 'removeEvent(' + id + ')') : ''),
  )
  let t = $('[name=type]'),
    p = $('[name=pain]')
  const scale = t.form.querySelector('.exPain input[type=range]')
  const syncPain = () => {
    scale.value = p.value || '0'
    scale.setAttribute('aria-valuetext', p.value === '' ? 'Intensidade ainda não informada' : p.value + ' de 10')
  }
  scale.oninput = () => {
    p.value = scale.value
    syncPain()
  }
  p.oninput = syncPain
  t.onchange = () => {
    t.closest('.exFormCue').querySelector('svg').outerHTML = ic([11, 11, 2, 9, 12, 11, 5, 10][t.selectedIndex])
    p.required = types.indexOf(t.value) < 3
    p.readOnly = t.value === 'Sem dor'
    if (p.readOnly) p.value = 0
    scale.disabled = p.readOnly
    syncPain()
  }
  t.onchange()
  const flow = t.form.elements.flow
  const syncFlow = () => {
    const drops = flow.closest('.exFlow').querySelectorAll('svg path')
    drops.forEach((drop, i) => drop.classList.toggle('filled', i < flow.selectedIndex))
  }
  flow.addEventListener('change', syncFlow)
  syncFlow()
  BodyMap.bind(t.form)
}
function record(e) {
  if (!dlg.open) return
  e.phase = carePhases.includes(e.phase) ? carePhases.indexOf(e.phase) : null
  e.id = +e.id || Date.now()
  e.regions = Array.from(dlg.querySelectorAll('[name=bodyRegion]:checked'), (input) => input.value)
  delete e.bodyRegion
  if (e.frequency === "Não informada") e.frequency = ""
  s.events = s.events.filter((a) => a.id !== e.id).concat(e)
  ringDate = e.date
  selected = view === 2 ? e.date : ''
  if (page === 1) {
    month = e.date.slice(0, 7)
    if (e.date < start || e.date > end || (sym && sym !== e.type)) {
      start = ''
      end = today
      sym = ''
    }
  }
  finish('Registro salvo')
}
function removeEvent(id) {
  if (confirm('Excluir este registro do diário?')) {
    s.events = s.events.filter((e) => e.id !== id)
    finish('Registro excluído')
  }
}
function openHistory() {
  start = ''
  end = today
  sym = ''
  selected = ''
  go(1, undefined, 1)
}
function changeView(v) {
  if (v === 0 && selected) ringDate = selected
  if (v === 2) month = ringDate.slice(0, 7)
  view = v
  selected = ''
  Experience.changeScreen(render, false)
}
function filtered() {
  return s.events
    .filter((e) => (!start || e.date >= start) && e.date <= end && (!sym || e.type === sym))
    .sort(sortDate)
}
function eventList(a) {
  return (
    a
      .map(
        (e) =>
          '<button class="between line wide" onclick="edit(' +
          e.id +
          ')"><div class="stack mini"><b>' +
          esc(e.type) +
          (e.pain !== '' ? ' · ' + e.pain + '/10' : '') +
          '</b><small>' +
          fmt(e.date) +
          (e.duration ? ' · ' + e.duration + ' h' : '') +
          ' · ' +
          e.impact +
          '</small></div><span class="link">Editar</span></button>',
      )
      .join('') || '<p>Sem registro neste período.</p>'
  )
}
function counts(a) {
  return (
    a.length +
    ' episódios · ' +
    days(a) +
    ' dias registrados · ' +
    days(a.filter((e) => !['Sem impacto', 'Não informado'].includes(e.impact))) +
    ' dias com impacto'
  )
}
function calendar() {
  let d = month + '-01',
    m = new Date(d),
    n = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0)).getUTCDate()
  return (
    '<div class="between">' +
    btn('Anterior', 'stepMonth(-1)', 'pill') +
    '<b>' +
    months[m.getUTCMonth()] +
    ' ' +
    m.getUTCFullYear() +
    '</b>' +
    btn('Próximo', 'stepMonth(1)', 'pill') +
    '</div><div class="calendar">' +
    Array.from('DSTQQSS')
      .map((t) => '<b>' + t + '</b>')
      .join('') +
    '<div style="display:contents"></div>' +
    '<i></i>'.repeat(m.getUTCDay()) +
    Array.from({ length: n }, (_, j) => {
      let day = add(d, j)
      return (
        '<button class="' +
        (selected === day ? 'sel' : filtered().some((e) => e.date === day) ? 'has' : '') +
        '" onclick="pickDay(' +
        j +
        ')" ' +
        (day > today ? 'disabled' : '') +
        '>' +
        (j + 1) +
        (s.intimate[day] ? ' ♥' : s.periods.includes(day) ? ' •' : '') +
        '</button>'
      )
    }).join('') +
    '</div><small>Fundo colorido indica registro. ♥ indica relação. O ponto marca o início da menstruação.</small>' +
    (selected
      ? '<h3>' +
        fmt(selected) +
        '</h3>' +
        intimacy(selected) +
        eventList(filtered().filter((e) => e.date === selected)) +
        btn('Registrar neste dia', 'edit()', 'pill')
      : '<p>Escolha um dia para consultar o diário.</p>')
  )
}
function stepMonth(n) {
  let d = new Date(month + '-01')
  d.setUTCMonth(d.getUTCMonth() + n)
  month = iso(d).slice(0, 7)
  selected = ''
  render()
}
function pickDay(j) {
  selected = add(month + '-01', j)
  render()
}
function period() {
  pop(
    'Registrar menstruação',
    form(
      field('Primeiro dia de fluxo', 'date', today, 'date', 'required max="' + today + '"') +
        field(
          'Duração habitual do ciclo em dias',
          'cycle',
          s.cycle || '',
          'number',
          'required min="15" max="90"',
        ),
      'setPeriod',
      'Registrar',
    ) +
      '<h3>Inícios registrados</h3>' +
      s.periods
        .map(
          (d, i) =>
            '<div class="between">' +
            fmt(d) +
            (s.periods.length > 0 ? link('Remover', 'delPeriod(' + i + ')') : '') +
            '</div>',
        )
        .join(''),
  )
}
function setPeriod(x) {
  ringDate = today
  s.periods = [...new Set([...s.periods, x.date])].sort()
  s.cycle = +x.cycle
  finish('Ciclo atualizado')
}
function delPeriod(i) {
  if (confirm('Remover essa data?')) {
    s.periods.splice(i, 1)
    finish('Data removida')
  }
}
function filters() {
  return form(
    '<div class="pair">' +
      field('De', 'start', start, 'date', 'max="' + today + '"') +
      field('Até', 'end', end, 'date', 'max="' + today + '" required') +
      '</div>' +
      sel('Sintoma', 'sym', ['Todos', ...types], sym || 'Todos') +
      '<small id="error"></small>',
    'applyFilter',
    'Aplicar filtros',
  )
}
function applyFilter(x) {
  if (x.start > x.end) {
    $('#error').textContent = 'A data final deve vir depois do início.'
    return
  }
  start = x.start
  end = x.end
  sym = x.sym === 'Todos' ? '' : x.sym
  month = (start || end).slice(0, 7)
  selected = ''
  if (page === 9) prepare()
  else render()
}
function cyclePage() {
  if (!view && [1, 2, 3].includes(s.mode)) return Life14.view()
  if (!view) return daily()
  let a = filtered()
  return (
    dayTitle() +
    dayTabs() +
    '<br><div class="grid">' +
    '<div class="stack">' +
    card('<h2>Filtrar diário</h2>' + filters() + link('Limpar filtros', 'openHistory()')) +
    card(
      '<h3>Resumo do período</h3><p>' +
        counts(a) +
        '</p>' +
        [...new Set(a.map((e) => e.date.slice(0, 7)))]
          .map(
            (m) =>
              '<div class="between"><b>' +
              months[+m.slice(5) - 1] +
              ' ' +
              m.slice(0, 4) +
              '</b><span>' +
              a.filter((e) => e.date.startsWith(m)).length +
              ' episódios</span></div>',
          )
          .join('') +
        '<small>Trabalho interrompido em ' +
        days(a.filter((e) => e.impact === 'Trabalho interrompido')) +
        ' dias.</small>' +
        btn('Preparar consulta', 'prepare()'),
    ) +
    '</div>' +
    card(view === 2 ? calendar() : '<h2>Registros</h2>' + eventList(a)) +
    '</div>'
  )
}

function changeTimeline(i) {
  historyTab = i
  Experience.changeScreen(render, false)
  $('.exTimelineFilters [aria-pressed=true]')?.focus({ preventScroll: true })
}
function timelineEntries(entries) {
  return entries.map((e) =>
    '<button type="button" class="line row exTimelineEntry" onclick="' + e.f + '">' +
      '<span class="icon" aria-hidden="true">' + ic([0, 4, 5, 1, 4][e.t]) + '</span>' +
      '<span>' + esc(e.label) + '<br> <small>' + fmt(e.date) + '</small></span></button>',
  ).join('')
}
function clinical() {
  let a = [
    ...s.docs.map((x, i) => ({
      date: x.date,
      t: 4,
      label: x.category + ' · ' + x.name,
      f: 'openDoc(' + i + ')',
    })),
    ...s.exams.map((e, i) => ({ date: e.date, t: 1, label: e.name, f: 'exam(' + i + ')' })),
    ...s.events.map((e) => ({ date: e.date, t: 2, label: e.type, f: 'edit(' + e.id + ')' })),
    ...s.visits.map((v, i) => ({ date: v, t: 3, label: 'Consulta na UBS', f: 'visit(' + i + ')' })),
  ]
    .filter((e) => !historyTab || historyTab === e.t)
    .sort(sortDate)
  const recentLimit = 5
  const older = a.slice(recentLimit)
  return (
    title(
      'Meus exames',
      'Laudos, sintomas e consultas em uma linha do tempo.',
      btn('Escanear documento', 'captureDoc()', 'btn', 14),
    ) +
    '<div class="grid examsLayout">' +
    card(
      '<div class="stack"><h2>Digitalizar exame</h2>' +
        '<p>Leia o laudo no dispositivo e escolha quais resultados guardar.</p>' +
        btn('Câmera, imagem ou PDF', 'captureDoc()', 'btn', 14) +
        link('Digitar resultado', 'scan()') +
        '</div><div class="scannerArt" aria-hidden="true"><span></span>' + ic(4) + '</div>',
      'scannerCard',
    ) +
    card(
      '<h2>Linha do tempo</h2>' +
        '<label>Buscar<input type="search" oninput="searchTimeline(this.value)"></label>' +
        '<div class="tabs exTimelineFilters" role="group" aria-label="Filtrar tipos de registro">' +
        ['Tudo', 'Exames', 'Sintomas', 'Consultas', 'Documentos'].map((label, i) =>
          btn(label, 'changeTimeline(' + i + ')', (historyTab === i ? 'on' : '') + '" aria-pressed="' + (historyTab === i)),
        ).join('') + '</div>' +
        (a.length
          ? '<div class="exTimelineItems">' + timelineEntries(a.slice(0, recentLimit)) + '</div>' +
            (older.length
              ? '<details class="exTimelineOlder exRecordDisclosure"><summary>Registros anteriores <small>(' + older.length +
                ')</small></summary><div class="exTimelineItems">' + timelineEntries(older) + '</div></details>'
              : '') +
            '<p class="exTimelineEmpty" role="status" hidden>Nenhum registro encontrado.</p>'
          : '<p>Sem registros nesta categoria.</p>'),
      'stack exTimeline',
    ) +
    '<div class="stack">' +
    visionChart() +
    feelingForm() +
    card(
      '<h2>Consulta na UBS</h2><p>Organize o que você quer contar sobre os sintomas e o impacto na rotina.</p>' +
        btn('Preparar consulta', 'prepare()', 'btn', 4) +
        link('Registrar consulta', 'visit(-1)'),
    ) +
    '</div></div>'
  )
}
function visit(i) {
  pop(
    'Consulta na UBS',
    form(
      field('Data', 'date', s.visits[i] || today, 'date', 'required max="' + today + '"') +
        '<input type="hidden" name="index" value="' +
        i +
        '">',
      'saveVisit',
    ) + (i >= 0 ? link('Excluir consulta', 'removeVisit(' + i + ')') : ''),
  )
}
function saveVisit(x) {
  if (+x.index < 0) s.visits.push(x.date)
  else s.visits[x.index] = x.date
  finish('Consulta salva')
}
function exam(i) {
  let e = s.exams[i]
  pop(
    e.name ? esc(e.name) : 'Laudo',
    '<small>' +
      fmt(e.date) +
      ' · ' +
      visionSource(e) +
      '</small><h2>' +
      esc(e.value + '\u00a0' + e.unit) +
      '</h2>' +
      (e.readValue && (e.readValue !== e.value || e.readUnit !== e.unit)
        ? '<small>Leitura original · ' + esc(e.readValue + ' ' + e.readUnit) + '</small>'
        : '') +
      (e.ref ? '<p>Referência do laboratório · ' + esc(e.ref) + '</p>' : '') +
      (e.documentId
        ? link('Ver documento de origem', 'openDoc(' + s.docs.findIndex((d) => d.id === e.documentId) + ')')
        : '') +
      btn('Editar resultado', 'scan(' + i + ')') +
      btn('Excluir exame', 'deleteExam(' + i + ')', 'pill'),
  )
}
function deleteExam(i) {
  if (confirm('Excluir este resultado?')) {
    s.exams.splice(i, 1)
    finishVision('Exame excluído')
  }
}
function scan(index = -1) {
  let item = s.exams[index] || { date: today }
  pop(
    'Conferir exame',
    form(
      '<input type="hidden" name="index" value="' +
        index +
        '">' +
        field('Exame', 'name', item.name, 'text', 'required maxlength="65"') +
        field('Data', 'date', item.date, 'date', 'required max="' + today + '"') +
        '<div class="pair">' +
        resultInputs(item) +
        '</div>' +
        field('Referência', 'ref', item.ref, 'text', 'maxlength="160"') +
        '<label class="row"><input type="checkbox" required>Conferi o valor e a unidade no laudo</label>',
      'saveExam',
      'Confirmar resultado',
    ),
  )
}

function saveExam({ index, ...x }) {
  if (!x.name.trim() || !x.unit.trim()) return alert('Informe o marcador e a unidade.')
  if (
    s.exams.some((e, i) => i !== +index && VisionParser.same(e, x)) &&
    !confirm('Possível duplicidade. Salvar mesmo assim?')
  )
    return
  s.exams[index < 0 ? s.exams.length : +index] = { origin: 'manual', ...s.exams[index], ...x }
  historyTab = 1
  finishVision('Laudo confirmado')
}
function removeVisit(i) {
  if (confirm('Excluir consulta?')) {
    s.visits.splice(i, 1)
    finish('Consulta excluída')
  }
}
function searchTimeline(value) {
  const query = clean(value.trim())
  const results = $('.exTimelineEmpty')
  if (!results) return
  const older = $('.exTimelineOlder')
  let matches = 0
  for (const entry of document.querySelectorAll('.exTimelineEntry')) {
    entry.hidden = !clean(entry.textContent).includes(query)
    if (!entry.hidden) matches++
  }
  results.hidden = matches > 0
  if (!older) return
  const previous = older.dataset.openBeforeSearch
  if (query) {
    if (previous === undefined) older.dataset.openBeforeSearch = String(older.open)
    const olderMatches = older.querySelectorAll('.exTimelineEntry:not([hidden])').length
    older.hidden = olderMatches === 0
    older.open = olderMatches > 0
    older.querySelector('summary small').textContent = '(' + olderMatches + ')'
  } else {
    if (previous !== undefined) older.open = previous === 'true'
    delete older.dataset.openBeforeSearch
    older.hidden = false
    older.querySelector('summary small').textContent = '(' + older.querySelectorAll('.exTimelineEntry').length + ')'
  }
}
function prepare() {
  if (page !== 1 && page !== 9) {
    start = ''
    end = today
    sym = ''
  }
  chosen = filtered().map((e) => e.id)
  examIds = []
  options = { pain: true, impact: true, duration: true }
  question = ''
  go(9)
}
function report() {
  let a = filtered()
  return (
    title(
      'Passaporte de saúde',
      'Selecione o que levar à consulta. Só os itens da prévia entram no PDF.',
      btn('Minha jornada SUS', 'go(10)', 'pill'),
    ) +
    '<div class="grid">' +
    card(
      '<h2>Período e registros</h2><details><summary>Filtrar período e sintoma</summary>' +
        filters() +
        '</details><small>Aplicar filtros reinicia a seleção.</small><div class="between">' +
        link('Todos os episódios', 'markAll(true)') +
        link('Limpar episódios', 'markAll(false)') +
        '</div><div id="episodes" class="stack">' +
        (a.map((e) => check(fmt(e.date) + ' · ' + e.type, 'e' + e.id, chosen.includes(e.id))).join('') ||
          'Nenhum episódio. Você pode levar perguntas ou registrar sintomas no diário.') +
        '</div><h3>Exames confirmados</h3>' +
        s.exams
          .map((e, i) =>
            e.date > end || e.date < start
              ? ''
              : check(
                  esc(e.name + ' · ' + e.value + ' ' + e.unit) + ' · ' + fmt(e.date),
                  'x' + i,
                  examIds.includes(i),
                ),
          )
          .join('') +
        docChecks() +
        Life14.passportOptions(start, end) +
        devicesView('passport') +
        '<h3>Medicamentos registrados</h3>' +
        (s.medications
          .map((m, i) =>
            m.date >= start && m.date <= end ? check(esc(m.name) + ' · ' + fmt(m.date), 'med' + i) : '',
          )
          .join('') || '<small>Nenhum neste período.</small>'),
    ) +
    '<div class="stack">' +
    card(
      '<h2>Campos do resumo</h2>' + check('Incluir meu nome preferido no PDF', 'identity') +
        '<label>Objetivo da consulta<textarea id="consultationGoal" maxlength="350" rows="2"></textarea></label><div class="pair">' +
        Object.entries({
          frequency: 'Frequência por sintoma',
          pain: 'Intensidade',
          duration: 'Duração',
          impact: 'Impacto',
          flow: 'Fluxo',
          mood: 'Humor',
          description: 'Relatos escritos',
        })
          .map(([k, t]) => check(t, k, options[k]))
          .join('') +
        '</div><label>Medicamentos que desejo informar<textarea maxlength="400" id="meds" placeholder="Preencha apenas se quiser">' +
        '' +
        '</textarea></label>' +
        link('Incluir medicamentos cadastrados', 'includeMeds()') +
        '<label>Alergias que desejo informar<textarea id="allergies" maxlength="400" autocomplete="off" spellcheck="false"></textarea></label><label>Outras informações relevantes<textarea id="moreInfo" maxlength="800" autocomplete="off" spellcheck="false"></textarea></label>' +
        '<label>Perguntas para a consulta<textarea maxlength="800" id="question" placeholder="O que devo observar até o retorno?"></textarea></label><small>Conte quando os sintomas começaram e como afetaram sua rotina. O HERA não realiza triagem nem diagnóstico.</small>',
    ) +
    card(
      '<h2>Prévia do PDF</h2><div id="summaries"></div><div id="preview" style="white-space:pre-wrap" class="soft"></div>' +
        btn('Gerar resumo editável', 'generateConsultation(this)', 'pill') +
        '<div id="draftArea" aria-live="polite"></div>' +
        '<small>O PDF funciona sem internet e ficará salvo no aparelho. Evite baixar em dispositivos compartilhados. Após o uso, remova o arquivo e esvazie a lixeira.</small>' +
        '<div id="passControls">' +
        btn('Baixar PDF', 'pdf()', 'btn', 4) +
        '</div>',
    ) +
    '</div></div>'
  )
}
function markAll(v) {
  document.querySelectorAll('#episodes input').forEach((e) => (e.checked = v))
  updateReport()
}
main.oninput = (e) => {
  if (page === 9 && e.target.id !== 'consultationDraft') updateReport()
}
function updateReport() {
  clearConsultation()
  let has = (k) => $('main [name="' + k + '"]')?.checked,
    events = filtered().filter((e) => has('e' + e.id)),
    recordedDays = days(events),
    lines = [
      'HERA | Passaporte de saúde',
      'Registro pessoal · Sem vínculo oficial com o SUS',
      ...(has('identity') ? ['Identificação · ' + s.nick] : []),
      ...($('#consultationGoal').value.trim() ? ['Objetivo · ' + $('#consultationGoal').value.trim()] : []),
      'Período: ' + (start ? fmt(start) : 'início do diário') + ' até ' + fmt(end),
      'Registros: ' +
        events.length +
        ' em ' +
        recordedDays +
        (recordedDays === 1 ? ' dia' : ' dias') +
        (has('impact')
          ? ' | Dias com impacto: ' +
            days(events.filter((e) => !['Sem impacto', 'Não informado'].includes(e.impact)))
          : ''),
      '',
    ]
  extendPass(lines, events, has)
  if (events.length) lines.push('', 'Histórico dos sintomas')
  for (let e of events) {
    lines.push(
      [
        fmt(e.date),
        e.type,
        has('description') ? e.text : '',
        has('pain') && e.pain !== '' ? 'Dor ' + e.pain + '/10' : '',
        has('duration') && e.duration ? e.duration + ' h' : '',
        has('impact') ? e.impact : '',
        has('flow') ? 'Fluxo: ' + (e.flow || 'Não informado') : '',
        has('mood') ? 'Humor: ' + (e.mood || 'Não informado') : '',
      ]
        .filter(Boolean)
        .join(' | '),
    )
  }
  const measurements = []
  deviceLines(measurements, has)
  if (measurements.length) lines.push('', ...measurements)
  if (s.exams.some((_, i) => has('x' + i))) lines.push('', 'Exames')
  s.exams.forEach((e, i) => {
    if (has('x' + i))
      lines.push(
        fmt(e.date) +
          ' | ' +
          e.name +
          ' | ' +
          e.value +
          ' ' +
          e.unit +
          (e.ref ? ' | Ref. do laboratório ' + e.ref : ''),
      )
  })
  const documents = s.docs.flatMap((d, i) => has('doc' + i) ?
    [[d.category, fmt(d.date), d.name, d.structured ? '' : d.text].filter(Boolean).join(' | ')] : [])
  if (documents.length) lines.push('', 'Documentos', ...documents)
  const medicines = s.medications.flatMap((m, i) => has('med' + i) ?
    [[fmt(m.date), m.name, m.concentration, m.presentation, m.dose, m.frequency].filter(Boolean).join(' | ')] : [])
  const reported = $('#meds').value.trim()
  if (reported) medicines.push(reported)
  if (medicines.length) lines.push('', 'Medicamentos informados', ...medicines)
  const allergies = $('#allergies').value.trim()
  if (allergies) lines.push('', 'Alergias informadas', allergies)
  const phasesSelected = Life14.passportLines(has, start, end)
  if (phasesSelected.length) lines.push('', 'Registros das fases da vida', ...phasesSelected)
  let q = $('#question').value.trim()
  if (q) lines.push('', 'Perguntas', q)
  const other = $('#moreInfo').value.trim()
  if (other) lines.push('', 'Observações para consulta', other)
  lines.push('', 'Relato pessoal. Sem triagem ou diagnóstico.')
  $('#preview').textContent = lines.join('\n')
}
function pdf() {
  const draft = $('#consultationDraft')
  if (draft) {
    if (!draft.value.trim()) return toast('Revise o resumo antes de baixar.')
    pdfBars = []
  } else updateReport()
  const preview = draft ? draft.value : $('#preview').textContent
  downloadReportPdf(preview, 'HERA_Passaporte.pdf', pageBrand, !!pdfBars.length)
}
function pdfText(text) {
  return text.normalize('NFC')
    .replaceAll('μ', 'µ')
    .replaceAll('≤', '<=')
    .replaceAll('≥', '>=')
    .replaceAll('—', '-')
    .replace(/[^\x20-\xff]/gu, '?')
    .replace(/[()\\]/g, (x) => '\\' + x)
}
function personalPdfBrand(label, index, pages, footer = 'Registro pessoal · Sem vínculo oficial com o SUS') {
  const generated = new Intl.DateTimeFormat('pt-BR', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' }).format(new Date())
  return '0.27 0.08 0.17 rg BT /F1 17 Tf 85 756 Td (HERA  |  ' + pdfText(label) + ') Tj ET\n' +
    'BT /F1 10 Tf 85 736 Td (Gerado em ' + pdfText(generated) + ' - horário de Brasília) Tj ET\n' +
    'BT /F1 10 Tf 85 57 Td (' + pdfText(footer) + ') Tj ET\n' +
    'BT /F1 10 Tf 491 57 Td (' + (index + 1) + ' de ' + pages + ') Tj ET\n'
}
function downloadReportPdf(preview, filename, brand, withBars = false) {
  const measure = document.createElement('canvas').getContext('2d')
  measure.font = '12px Arial, sans-serif'
  const lines = preview.split('\n').flatMap((line) => {
    const wrapped = ['']
    for (const character of line) {
      const last = wrapped.length - 1
      const expanded = wrapped[last] + character
      if (measure.measureText(expanded).width <= 447) wrapped[last] = expanded
      else {
        const split = wrapped[last].lastIndexOf(' ')
        if (split > 0) {
          wrapped.push((wrapped[last].slice(split + 1) + character).trimStart())
          wrapped[last] = wrapped[last].slice(0, split)
        } else wrapped.push(character)
      }
    }
    return wrapped
  })
  const pages = [lines.splice(0, withBars ? 31 : 35)]
  while (lines.length) pages.push(lines.splice(0, 35))
  let objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [' +
      pages.map((_, i) => 4 + i * 2 + ' 0 R').join(' ') +
      '] /Count ' +
      pages.length +
      ' >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  ]
  for (let [i, p] of pages.entries()) {
    let content =
      brand(i, pages.length) +
      'BT /F1 12 Tf 0.27 0.08 0.17 rg 85 ' +
      (!i && withBars ? 640 : 704) +
      ' Td 18 TL\n' +
      p.map((line) => '(' + pdfText(line) + ') Tj T*')
        .join('\n') +
      '\nET\n'
    objs.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ' +
        (5 + i * 2) +
        ' 0 R >>',
      '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream',
    )
  }
  let file = '%PDF-1.4\n',
    offset = []
  objs.forEach((o, i) => {
    offset.push(file.length)
    file += i + 1 + ' 0 obj\n' + o + '\nendobj\n'
  })
  let start = file.length
  file +=
    'xref\n0 ' +
    (objs.length + 1) +
    '\n0000000000 65535 f \n' +
    offset.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' +
    (objs.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    start +
    '\n%%EOF'
  let a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([Uint8Array.from(file, (c) => c.charCodeAt(0))], { type: 'application/pdf' }),
  )
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}

const asks = [
    'Você pode ir comigo à consulta?',
    'Quero companhia hoje.',
    'Preciso de um tempo sozinha.',
    'Pode me ajudar nas tarefas?',
  ],
  tips = [
    'Pergunte o horário e combine o transporte.',
    'Pergunte se ela quer conversar ou só ficar junto.',
    'Respeite o espaço dela e combine quando voltar a conversar.',
    'Ofereça ajuda com uma tarefa específica.',
  ],
  phrases = [
    'Posso te acompanhar. Qual é o horário?',
    'Estou aqui com você. O que seria bom agora?',
    'Tudo bem, vou respeitar seu tempo.',
    'Posso cuidar do jantar hoje?',
  ]

function goal(i) {
  s.goals = s.goals.includes(i) ? s.goals.filter((j) => j !== i) : s.goals.concat(i)
  save()
  render()
}
function prioritize(i) {
  const shortcuts = [i, ...Experience.shortcutOrder().filter((x) => x !== i)]
  Experience.setShortcuts(shortcuts)
  save()
  render()
}
function restorePhoto() {
  pendingPhoto = ''
  $('main .photo').src = page === 8 ? 'alex.webp' : 'avatar.webp'
}
async function readPhoto(el) {
  if (!el.files[0]) return
  try {
    let im = await createImageBitmap(el.files[0]),
      c = document.createElement('canvas'),
      a = Math.min(im.width, im.height)
    c.width = c.height = 256
    c.getContext('2d').drawImage(im, (im.width - a) / 2, (im.height - a) / 2, a, a, 0, 0, 256, 256)
    im.close()
    pendingPhoto = c.toDataURL('image/jpeg', 0.85)
    $('main .photo').src = pendingPhoto
  } catch {
    alert('Escolha uma imagem PNG ou JPEG válida.')
  }
}

const phases = ['Ciclo', 'Gestação', 'Pós-parto', 'Menopausa', 'Diário'],
  phase = () => phases[s.mode],
  predictions = () => s.mode === 0

let ringDate = today
types.push(
  'Tosse com sangue',
  'Dor súbita no peito',
  'Tosse',
  'Febre',
  'Ondas de calor',
  'Suor noturno',
  'Insônia',
  'Ressecamento vaginal',
  'Sensibilidade nos seios',
  'Dor lombar',
  'Corrimento',
  'Azia',
  'Alteração no apetite',
  'Ansiedade',
  'Relato livre',
)
const clean = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function freeText(v) {
  return (
    '<label>O que você está sentindo?<textarea rows="3" maxlength="450" name="text" placeholder="Descreva os sintomas e quando começaram.">' +
    esc(v) +
    '</textarea></label>'
  )
}

function feelingForm() {
  return card(
    '<h2>Como você está hoje?</h2>' +
      form(
        freeText('').replace('<textarea', '<textarea required') +
          '<small>O relato fica no diário. Você escolhe se deseja incluí-lo no PDF.</small>',
        'noteToday',
        'Salvar relato',
      ),
  )
}
function noteToday(x) {
  if (!x.text.trim()) return toast('Escreva o que está sentindo.')
  let e = {
    ...x,
    type: 'Relato livre',
    phase: s.mode,
    date: today,
    pain: '',
    duration: '',
    mood: 'Não informado',
    flow: 'Não informado',
    note: '',
    impact: 'Não informado',
    id: Date.now(),
  }
  s.events.push(e)
  historyTab = 0
  finish('Relato salvo no diário')
}

const wishes = [
  'Flores e plantas',
  'Livros ou mangás',
  'Doces e lanches',
  'Cuidados pessoais',
  'Um jantar',
  'Passeio a dois',
  'Carta ou bilhete',
  'Tempo de qualidade',
  'Ajuda em casa',
  'Um presente feito à mão',
]
function wishForm() {
  return (
    '<details open><summary>Gestos e presentes que eu gostaria</summary><div class="stack"><div class="pair">' +
    wishes.map((w, i) => check(w, 'w' + i)).join('') +
    '</div>' +
    field(
      'Preferências, detalhes e o que evitar',
      'gifts',
      '',
      'text',
      'maxlength="250" placeholder="Ex. tulipas, chocolate amargo, sem perfume"',
    ) +
    sel('Faixa de valor', 'budget', [
      'Sem preferência',
      'Sem gastar',
      'Até R$ 30',
      'R$ 30 a R$ 80',
      'Acima de R$ 80',
    ]) +
    '<small>Marque “Ideias de presentes” abaixo para compartilhar estas escolhas.</small></div></details>'
  )
}
const guides = [
  [
    'Como acolher sem tentar resolver tudo',
    'Pergunte se ela quer ser ouvida, receber ajuda prática ou ter um tempo sozinha. Combine uma tarefa concreta e respeite a resposta.',
  ],
  [
    'Ciclo e dor',
    'A experiência muda de pessoa para pessoa. Evite atribuir emoções ao ciclo. Se a dor atrapalha a rotina, ofereça companhia para buscar atendimento e pergunte se ela quer ajuda para anotar dúvidas.',
  ],
  [
    'Intimidade, consentimento e prevenção',
    'Conversem sobre limites e proteção antes de cada relação. Consentimento pode mudar a qualquer instante. O DIU não protege contra ISTs. O preservativo ajuda a prevenir essas infecções.',
  ],
  [
    'Gestação e pós-parto',
    'Pergunte se ela quer companhia no pré-natal. Divida tarefas diárias, organize refeições e combine horários de descanso. Respeite a decisão dela sobre visitas.',
  ],
  [
    'Menopausa e sono',
    'Ondas de calor, suor noturno e mudanças no sono podem ocorrer. Pergunte se ajustar a temperatura do quarto ou dividir tarefas ajudaria. Evite pressionar por intimidade.',
  ],
  [
    'Privacidade e confiança',
    'Uma informação compartilhada hoje não é permissão permanente. Não encaminhe mensagens, fotos ou dados pessoais. Se o acesso terminar, respeite a decisão.',
  ],
]
function learn() {
  return (
    '<br><div class="grid">' +
    card(
      '<h2>Guia para acompanhar</h2><small>Conteúdo geral, independente dos dados compartilhados.</small>' +
        guides
          .map(
            ([t, b], i) =>
              '<details><summary>' +
              t +
              '</summary><p>' +
              b +
              '</p>' +
              (i === 2 || i === 4
                ? '<a target="_blank" rel="noopener" href="' +
                  (i === 2
                    ? 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/i/ist/prevencao'
                    : 'https://bvsms.saude.gov.br/climaterio/') +
                  '">Ministério da Saúde</a>'
                : '') +
              '</details>',
          )
          .join(''),
    ) +
    card(
      '<h2>Pequenos gestos de hoje</h2>' +
        [
          'Perguntar como ela prefere ser apoiada',
          'Combinar uma tarefa que posso assumir',
          'Reservar tempo para conversar sem distrações',
        ]
          .map((t, i) =>
            check(t, 'action' + i, s.tasks[i]).replace(
              '<input',
              '<input onchange="s.tasks[' + i + ']=this.checked;save()"',
            ),
          )
          .join('') +
        '<h3>Uma forma de começar</h3><p class="soft">“Você quer que eu fique aqui com você, faça alguma coisa ou te dê um tempo?”</p>',
    ) +
    '</div>'
  )
}

const phaseTitles = ['Meu ciclo', 'Minha gestação', 'Meu pós-parto', 'Climatério e menopausa', 'Meu diário']
function dayTitle() {
  return title(phaseTitles[s.mode], 'Seus registros, dia a dia.', btn('Mudar fase', 'go(6)', 'pill', 6))
}
function dayTabs() {
  return tabs(['Meu dia', 'Histórico', 'Calendário'], view, 'changeView')
}
const dateShort = (d) => fmt(d).slice(0, 5)
function datePick(d) {
  ringDate = d
  selected = ''
  render()
}
function selectPoint(i) {
  datePick(add(ringStart, i))
  $('.wheel .picked')?.focus({ preventScroll: true })
}
let ringStart
function moonShape(index, size) {
  const angle = index / size
  if (angle < .22) return 'moonWaxing'
  if (angle < .47) return 'moonCrescent'
  if (angle < .73) return 'moonFull'
  return 'moonQuiet'
}
function wheel(fertileStart, fertileEnd) {
  const recordedStart = s.periods.filter((x) => x <= ringDate).at(-1)
  let base = recordedStart || ringDate,
    n = Math.max(s.cycle, 1 + Math.round((Date.parse(ringDate) - Date.parse(base)) / day)),
    d = 1 + Math.round((Date.parse(ringDate) - Date.parse(base)) / day)
  let offset = Math.floor((d - 1) / 32) * 32
  ringStart = add(base, offset)
  let size = Math.min(32, n - offset)
  const inWindow = (date) => fertileStart && date >= fertileStart && date <= fertileEnd
  let dayLabel = ''
  if (s.periods.includes(ringDate)) dayLabel = 'Início do fluxo registrado'
  else if (fertileStart && recordedStart === s.periods.at(-1) && ringDate < next()) {
    dayLabel = inWindow(ringDate) ? 'Janela fértil estimada' :
      ringDate < fertileStart ? 'Antes da janela estimada' : 'Após a janela estimada'
  }
  return (
    '<div class="wheel lunarWheel" role="group" aria-label="Dias do ciclo"><div class="hub">' +
    '<small class="lunarStatus">' + (dayLabel || (ringDate === today ? 'Hoje' : dateShort(ringDate))) + '</small>' +
    (recordedStart ? '<strong>' + d + '</strong><span>dia do ciclo</span>' : '<span>Sem início registrado até esta data</span>') +
    btn('Editar registro', 'period()', 'link" aria-label="Editar registro da menstruação') + '</div>' +
    Array.from({ length: size }, (_, j) => {
      let date = add(ringStart, j),
        angle = (j * 2 * Math.PI) / size
      return (
        '<button style="left:' +
        (50 + 43 * Math.sin(angle)) +
        '%;top:' +
        (50 - 43 * Math.cos(angle)) +
        '%" class="pointDay ' + moonShape(j, size) + ' ' +
        (date === ringDate ? 'picked ' : '') +
        (s.events.some((e) => e.date === date) ? 'logged' : '') +
        (s.periods.includes(date) ? ' lunarFlow' : inWindow(date) ? ' lunarEstimate' : date > today ? ' lunarFuture' : '') +
        '" ' + (date === today ? 'aria-current="date" ' : '') +
        'aria-pressed="' + (date === ringDate) + '" aria-label="Dia ' +
        (j + offset + 1) +
        ' em ' +
        fmt(date) +
        (s.periods.includes(date) ? ', início do fluxo registrado' : inWindow(date) ? ', janela fértil estimada' : '') +
        (s.events.some((e) => e.date === date) ? ', com sintomas registrados' : '') +
        (s.intimate[date] ? ', com registro de intimidade' : '') +
        '" onclick="selectPoint(' +
        j +
        ')">' +
        '<span class="cycleMoon" aria-hidden="true"></span>' +
        (s.intimate[date] ? '<em aria-hidden="true">♥</em>' : '') +
        '</button>'
      )
    }).join('') +
    '</div>'
  )
}

function selectCycleDate(date) {
  datePick(date)
  $('.cycleWeekDay[aria-pressed=true]')?.focus({ preventScroll: true })
}
function stepCycleWeek(direction) {
  const target = add(ringDate, direction * 7)
  selectCycleDate(target > today ? today : target < '2020-01-01' ? '2020-01-01' : target)
}
function cycleWeek() {
  const weekday = (new Date(ringDate).getUTCDay() + 6) % 7
  const monday = add(ringDate, -weekday)
  const sunday = add(monday, 6)
  const weekdays = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
  return (
    '<section class="cycleWeek" aria-label="Calendário semanal"><div class="cycleWeekHeader">' +
    `<button type="button" class="cycleWeekArrow" aria-label="Semana anterior" onclick="stepCycleWeek(-1)" ${monday < '2020-01-01' ? 'disabled' : ''}>‹</button>` +
    '<div><b>' + dateShort(monday) + ' a ' + dateShort(sunday) + '</b>' +
    '<div class="cycleWeekLinks">' + link('Hoje', 'selectCycleDate(today)') + link('Mês', 'changeView(2)') + '</div></div>' +
    `<button type="button" class="cycleWeekArrow" aria-label="Próxima semana" onclick="stepCycleWeek(1)" ${sunday >= today ? 'disabled' : ''}>›</button>` +
    '</div><div class="cycleWeekDays">' + weekdays.map((name, i) => {
      const date = add(monday, i)
      const label = Number(date.slice(-2)) + ' de ' + months[Number(date.slice(5, 7)) - 1] + ' de ' + date.slice(0, 4)
      return '<div><small aria-hidden="true">' + name + '</small><button type="button" class="cycleWeekDay" aria-label="' + label +
        '" aria-pressed="' + (date === ringDate) + '" ' +
        (date === today ? 'aria-current="date" ' : '') +
        (date > today || date < '2020-01-01' ? 'disabled ' : '') +
        `onclick="selectCycleDate('${date}')"><span>` + Number(date.slice(-2)) + '</span></button></div>'
    }).join('') + '</div></section>'
  )
}

function cycleRhythm() {
  const curves = [
    ['Estrogênio', 'M0 123C42 122 69 113 95 88S131 28 155 33S185 105 220 107S281 99 360 82'],
    ['Progesterona', 'M0 126C89 126 130 124 164 108S219 52 250 40S297 62 320 98S343 102 360 117'],
    ['LH', 'M0 127C101 127 134 123 151 103S170 54 180 25S204 102 223 116S281 126 360 126'],
  ]
  return (
    '<figure class="cycleRhythm"><figcaption><h2>Ritmo hormonal</h2><small>Modelo ilustrativo</small></figcaption>' +
    '<svg class="cyclePlot" viewBox="0 0 360 132" aria-hidden="true">' +
    '<defs>' + curves.map((_, i) => '<linearGradient id="cycleFill' + i +
      '" x2="0" y2="1"><stop class="cycleInk' + i + '" stop-color="currentColor" stop-opacity=".49"/><stop offset="1" class="cycleInk' + i +
      '" stop-color="currentColor" stop-opacity=".025"/></linearGradient>').join('') + '</defs>' +
    '<path class="cycleGrid" d="M0 29H360M0 61H360M0 93H360M0 128H360"/>' +
    curves.map(([, path], i) => '<path fill="url(#cycleFill' + i + ')" d="' + path + 'V132H0Z"/><path class="cycleInk' +
      i + '" d="' + path + '" fill="none" stroke="currentColor" stroke-width="1.7" vector-effect="non-scaling-stroke"/>').join('') +
    '</svg><ul class="cyclePlotLegend">' + curves.map(([label], i) =>
      '<li class="cycleInk' + i + '"><i aria-hidden="true"></i><span>' + label + '</span></li>').join('') +
    '</ul><p>Curvas educativas. Não representam medidas hormonais individuais.</p></figure>'
  )
}

function cycleForecast() {
  const predicted = canPredict() ? next() : ''
  const remaining = predicted ? Math.round((Date.parse(predicted) - Date.parse(today)) / day) : null
  const forecast = remaining == null || remaining < 0 ? pred() :
    remaining === 0 ? 'Hoje' : remaining === 1 ? 'Em 1 dia' : 'Em ' + remaining + ' dias'
  return '<div class="cycleForecast"><h2>Próxima menstruação estimada</h2><p>' + forecast + '</p>' +
    (predicted && remaining >= 0 ? '<small>' + fmt(predicted) + '</small>' : '') + '</div>'
}

const methods = [
  'Não informado',
  'Nenhum',
  'DIU de cobre',
  'DIU hormonal',
  'Implante',
  'Pílula',
  'Preservativo',
  'Injetável',
  'Anel vaginal',
  'Adesivo',
  'Outro',
]
function method() {
  pop(
    'Meu método',
    form(
      '<div class="exFormCue">' + sel('Método habitual', 'method', methods, s.method) + ic(4) + '</div>' +
        field('Início do uso (opcional)', 'since', s.since, 'date', 'max="' + today + '"') +
        '<small>O método habitual é independente do uso de preservativo em cada relação. Esse dado fica fora do PDF e da rede de apoio.</small>',
      'saveMethod',
    ),
  )
  const choice = dlg.querySelector('[name=method]')
  const sync = () => {
    choice.closest('.exFormCue').querySelector('svg').outerHTML = ic([4, 4, 2, 2, 12, 12, 5, 12, 9, 4, 4][choice.selectedIndex])
  }
  choice.addEventListener('change', sync)
  sync()
}
function saveMethod(x) {
  Object.assign(s, x)
  finish('Método atualizado')
}
function intimacy(d) {
  let r = s.intimate[d]
  return (
    '<div class="soft stack mini"><div class="between"><b>♥ Intimidade</b>' +
    link(r ? 'Alterar' : 'Registrar', 'sexForm(' + Date.parse(d) + ')') +
    '</div><small>' +
    (r ? esc(r.protection + ' · ' + r.method) : 'Sem relação registrada') +
    '</small></div>'
  )
}
let sexDate
function sexForm(time) {
  sexDate = iso(time)
  let r = s.intimate[sexDate]
  pop(
    '♥ Registrar relação',
    form(
      '<h3>' +
        fmt(sexDate) +
        '</h3>' +
        sel(
          'Proteção na relação',
          'protection',
          ['Com preservativo', 'Sem preservativo', 'Falha no preservativo', 'Prefiro não informar'],
          r?.protection || 'Prefiro não informar',
        ) +
        sel('Método no dia', 'method', methods, r?.method || s.method) +
        '<small>Este registro é privado e não aparece no relatório ou no painel de ' +
        'apoio' +
        '.</small>',
      'saveSex',
      'Salvar coração',
    ) + (r ? link('Remover coração', 'delSex()') : ''),
  )
}
function saveSex(x) {
  s.intimate[sexDate] = x
  finish('Registro privado salvo')
}
function delSex() {
  delete s.intimate[sexDate]
  finish('Coração removido')
}
function stageInfo(d) {
  let x = s.mode === 1 ? s.due : s.delivery
  if (!x || ![1, 2].includes(s.mode)) return phaseTitles[s.mode]
  let n = Math.round((Date.parse(d) - Date.parse(x)) / day) + (s.mode === 1 ? 280 : 0)
  return n < 0
    ? 'Antes do período informado'
    : s.mode === 1
      ? Math.floor(n / 7) + ' semanas e ' + (n % 7) + ' dias'
      : n + ' dias após o parto'
}
const diaryFields = [
  [],
  ['Enjoos', 'Movimentos percebidos', 'Dúvidas do pré-natal'],
  ['Recuperação', 'Alimentação do bebê', 'Rede de apoio'],
  ['Ondas de calor', 'Suor noturno', 'Qualidade do sono', 'Conforto íntimo'],
  ['Energia', 'Sono', 'Humor'],
]
function lifePanel() {
  let f = diaryFields[s.mode],
    v = s.phaseLog[s.mode + ringDate] || {}
  return card(
    '<div class="phaseBanner phase' +
      s.mode +
      '"><div class="icon">' +
      ic([1, 5, 13, 9, 4][s.mode]) +
      '</div><h2>' +
      stageInfo(ringDate) +
      '</h2><p>' +
      [
        '',
        'Semanas estimadas pela data provável do parto.',
        'Acompanhe sua recuperação.',
        'Observe as mudanças no seu bem-estar.',
        'Um espaço para descrever seu dia.',
      ][s.mode] +
      '</p></div>' +
      ([1, 2].includes(s.mode)
        ? form(
            field(
              s.mode === 1 ? 'Data provável do parto' : 'Data do parto',
              s.mode === 1 ? 'due' : 'delivery',
              s.mode === 1 ? s.due : s.delivery,
              'date',
              s.mode === 1
                ? 'required min="' + today + '" max="' + add(today, 280) + '"'
                : 'required max="' + today + '"',
            ),
            'saveDates',
            'Atualizar data',
          )
        : '') +
      form(
        f.map((t, i) => {
          const input = field(t, 'f' + i, v['f' + i], 'text', 'maxlength="160"')
          if (!t.toLowerCase().includes('sono')) return input
          return '<div class="exFormCue">' + input + ic(9) + '</div>'
        }).join('') +
          '<small>Notas privadas desta fase para ' +
          fmt(ringDate) +
          '.</small>',
        'logPhase',
        'Salvar meu dia',
      ),
  )
}
function saveDates(x) {
  Object.assign(s, x)
  finish('Data salva')
}
function logPhase(x) {
  s.phaseLog[s.mode + ringDate] = x
  finish('Anotações salvas')
}
function symptomsForDay() {
  const events = s.events.filter((e) => e.date === ringDate)
  return (
    (events.map((e) =>
      '<div class="stack mini">' + eventList([e]) + '<small>' +
      esc([
        e.flow !== 'Não informado' ? 'Fluxo ' + e.flow : '',
        e.mood !== 'Não informado' ? e.mood : '',
        e.text,
        e.note,
      ].filter(Boolean).join(' · ')) + '</small></div>',
    ).join('') || '<p>Sem sintomas registrados nesta data.</p>') +
    btn('Registrar sintomas', 'edit()', 'btn', 7)
  )
}
function contraceptionCard() {
  return card(
    '<div class="between"><h3>Contracepção</h3>' + link('Editar método', 'method()') +
    '</div><p>' + esc(s.method) + (s.since ? ' · desde ' + fmt(s.since) : '') +
    '</p><small>Informação privada</small>',
  )
}
function cycleToday() {
  const estimate = canPredict() && ['Não informado', 'Nenhum', 'Preservativo'].includes(s.method) && next() > today
    ? add(next(), -14) : ''
  const start = estimate ? add(estimate, -5) : ''
  const end = estimate ? add(estimate, 1) : ''
  return '<div class="cycleToday"><h1>Meu ciclo</h1><div class="cycleSummary">' +
    (s.periods.length ? wheel(start, end) :
      '<div class="lunarEmpty cycleEmpty"><span class="lunarEmblem" aria-hidden="true">' + ic(9) +
      '</span><h2>Seu círculo começa aqui</h2><p>Registre o primeiro dia de fluxo para abrir o círculo.</p>' +
      btn('Registrar menstruação', 'period()', 'btn', 7) + '</div>') +
    cycleForecast() + '</div><div class="cycleDetails">' + cycleWeek() + cycleRhythm() +
    '<small class="cycleMoonNote">As luas são símbolos visuais. O anel acompanha os dias do seu ciclo.</small>' +
    '<details class="cycleEstimate"><summary>Janela fértil estimada</summary><p>' +
    (estimate ? dateShort(start) + ' a ' + dateShort(end) : 'Previsão pausada') +
    '</p><small>Estimativa de calendário. Não confirma ovulação nem indica dias seguros.</small></details></div>' +
    '<section class="cycleRecords" aria-labelledby="cycleRecordsTitle"><div class="between"><h2 id="cycleRecordsTitle">Registros de ' +
    dateShort(ringDate) + '</h2>' + link('Histórico', 'openHistory()') + '</div>' +
    contraceptionCard() +
    (ringDate > today ? '<p>Data futura. Você poderá registrar sintomas e intimidade neste dia.</p>' :
      intimacy(ringDate) + card('<h3>Sintomas do dia</h3>' + symptomsForDay())) +
    '</section></div>'
}
function daily() {
  if (predictions()) return cycleToday()
  return (
    dayTitle() + dayTabs() + '<br><div class="grid cycleLayout"><div class="stack">' + lifePanel() +
    '</div><div class="stack">' +
    card(
      '<div class="between"><h2>' + fmt(ringDate) + '</h2>' +
      '<div class="row wrap">' + link('Hoje', 'datePick(today)') + link('Sentimentos', 'Feelings.panel()') + '</div>' +
      '</div>' + field('Escolher dia', 'journalDate', ringDate, 'date', 'min="2020-01-01" max="' + today + '" onchange="if(this.value&&this.validity.valid)datePick(this.value)"') +
      (ringDate > today ? '<p>Data futura. Você poderá registrar sintomas neste dia.</p>' :
        '<h3>Sintomas do dia</h3>' + symptomsForDay() + intimacy(ringDate)),
    ) + contraceptionCard() + '</div></div>'
  )
}
function personalFields(user) {
  return card(
    '<div class="row">' +
      '<img class="photo exProfilePhoto" width="80" height="80" src="' +
      esc(user.photo || (page === 8 ? 'alex.webp' : 'avatar.webp')) +
      '" alt="Foto de perfil">' +
      '<div><h2>' +
      esc(user.name) +
      '</h2>' +
      link('Restaurar foto', 'restorePhoto()') +
      '</div></div>' + Experience.upload('Alterar foto', 'JPG, PNG ou WEBP', 'accept="image/png,image/jpeg,image/webp" onchange="readPhoto(this)"', 14) +
      field('Nome completo', 'name', user.name, 'text', 'required maxlength="55"') +
      field('Como prefere que a gente te chame?', 'nick', user.nick, 'text', 'required maxlength="22"') +
      field('E-mail', 'email', user.email, 'email', 'required readonly') +
      field('Nascimento', 'birth', user.birth, 'date', 'max="' + today + '"') +
      field('Cidade', 'city', user.city, 'text', 'maxlength="70"') +
      (user.role === 'USER' ? municipalityInputChoices() : '') +
      hint,
  )
}
function settings() {
  pendingPhoto = s.photo
  return (
    title('Perfil e configurações', '', btn('Voltar ao início', 'go(0)', 'pill')) +
    '<form class="stack exSettings" id="prefs" onsubmit="event.preventDefault();if(storeProfile())go(0)">' +
    Experience.profile() + '<div class="grid exSettingsColumns"><div class="stack">' +
    personalFields(s) +
    card(
      '<h2>Privacidade e permissões</h2>' +
        check('Autorizar contagem agregada por cidade e mês', 'insights', s.insights) +
        btn('Contribuir para a saúde pública', 'publicHealthConsent()', 'pill', 5) +
        link('Segurança e acesso', 'securityPanel()') +
        link('Sair', 'leave()'),
    ) +
    '</div><div class="stack">' +
    card(
      '<h2>Minha fase</h2>' +
        tabs(phases, s.mode, 'switchMode') +
        '<small>Os registros permanecem ao mudar de fase. As previsões menstruais aparecem apenas em Ciclo.</small>',
    ) +
    card(
      '<h2>Meus objetivos</h2><div class="tabs">' +
        goals
          .map((n, i) =>
            btn(
              (s.goals.includes(i) ? '✓ ' : '') + n,
              'prefAction(goal,' + i + ')',
              s.goals.includes(i) ? 'on' : '',
            ),
          )
          .join('') +
        '</div>',
    ) +
    card(
      '<h2>Meus atalhos</h2>' +
        (s.role === 'USER' ? btn('Personalizar meu início', 'Experience.customizeHome()', 'pill', 6) : '') +
        Experience.shortcutOrder()
          .map(
            (x, i) =>
              '<div class="between line"><b>' +
              homeShortcuts[x][0] +
              '</b>' +
              (!i ? '<small>Primeiro</small>' : link('Priorizar', 'prefAction(prioritize,' + x + ')')) +
              '</div>',
          )
          .join(''),
    ) +
    '</div></div><button class="btn">Salvar alterações</button></form>'
  )
}
function storeProfile() {
  let f = $('#prefs')
  if (!f.reportValidity()) return false
  const { insights, ...data } = Object.fromEntries(new FormData(f))
  Object.assign(s, data, { insights: s.role === 'USER' ? !!insights : s.insights, photo: pendingPhoto })
  save()
  return true
}
function prefAction(action, i) {
  if (storeProfile()) action(i)
}
function switchMode(i) {
  if (!storeProfile()) return
  s.mode = i
  save()
  render()
  toast('Fase atualizada · ' + phase())
}

paths.push(
  'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6-4 12 8c6-12 11 0 0 0',
  'M4 4h16q2 0 2 3v8q0 3-3 3h-9l-6 4v-4q-2 0-2-3V7q0-3 2-3z',
  'M3 4q6-1 9 2 3-3 9-2v16q-6-1-9 1-3-2-9-1zM12 6v15',
  'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
)

let sub = 0,
  giftFilter = 0
const sections = ['Hoje', 'Pedidos', 'Carinho', 'Guia', 'Perfil'],
  blocks = ['Como ela está', 'Pedido de hoje', 'Saúde compartilhada', 'Ideias de presentes'],
  alexGoals = ['Apoio emocional', 'Ajuda prática', 'Aprender sobre saúde', 'Momentos a dois']

function navigateAlex(i) {
  sub = i
  giftFilter = 0
  dlg.close()
  Experience.changeScreen(render)
  scrollTo(0, 0)
}

function glassHead(i, t) {
  return '<div class="row"><span class="icon glass">' + ic(i) + '</span><h2>' + t + '</h2></div>'
}
function infoCard(i, t, v, action = '') {
  return card(
    '<div class="row"><span class="icon glass">' +
      ic(i) +
      '</span><div class="stack mini"><h2>' +
      t +
      '</h2><p>' +
      esc(v) +
      '</p></div></div>' +
      action,
    'stack blush',
  )
}
function noAccess() {
  return infoCard(
    5,
    'Sem acesso ativo',
    'Quando houver um novo pedido, ele aparecerá aqui. O guia e as sugestões gerais seguem disponíveis.',
    btn('Abrir guia', 'navigateAlex(3)', 'pill'),
  )
}

const giftNames = [
  'Tulipas',
  'Livro',
  'Doces',
  'Kit de cuidado',
  'Jantar',
  'Piquenique',
  'Carta',
  'Café a dois',
  'Ajuda em casa',
  'Amigurumi',
]
const ideas = [
  'Escolha as flores favoritas dela e escreva um bilhete.',
  'Procure o próximo volume de uma série que ela acompanha.',
  'Escolha um doce de que ela goste e confira possíveis restrições.',
  'Monte um kit com itens que ela já usa.',
  'Prepare o prato favorito dela e cuide da cozinha depois.',
  'Escolha um parque tranquilo e leve uma cesta com lanches.',
  'Conte uma lembrança que fez você sorrir esta semana.',
  'Reserve meia hora para conversar sem olhar o celular.',
  'Assuma uma tarefa inteira, do planejamento à organização final.',
  'Faça ou encomende uma versão de crochê do bichinho favorito dela.',
]
function giftTile(i) {
  return btn(
    img('gift' + i, '') + '<span>' + giftNames[i] + (s.saved.includes(i) ? ' ♥' : '') + '</span>',
    'giftDetail(' + i + ')',
    'giftTile',
  )
}
function giftOverview(r) {
  let items = r?.choices?.length ? r.choices.slice(0, 2) : [0, 1]
  return card(
    '<div class="between">' +
      glassHead(15, blocks[3]) +
      link('Ver mais', 'navigateAlex(2)') +
      '</div>' +
      (r?.choices?.length ? '' : '<small>Sugestões gerais</small>') +
      '<div class="pair">' +
      items.map(giftTile).join('') +
      '</div>',
    'stack blush',
  )
}
function giftDetail(i) {
  pop(
    giftNames[i],
    img('gift' + i, 'giftLarge') +
      '<p>' +
      ideas[i] +
      '</p>' +
      btn(
        s.saved.includes(i) ? 'Remover dos favoritos' : 'Salvar nos favoritos',
        'favorite(' + i + ')',
        'btn',
        5,
      ),
  )
}
function favorite(i) {
  let a = s
  a.saved = a.saved.includes(i) ? a.saved.filter((x) => x !== i) : a.saved.concat(i)
  finish('Favoritos atualizados')
}
function filterGifts(i) {
  giftFilter = i
  render()
}
function alexGifts() {
  let r = current(),
    list = [giftNames.map((_, i) => i), r?.choices || [], s.saved][giftFilter]
  return (
    title('Presentes e gestos', 'Escolha uma ideia para ver detalhes e guardar nos favoritos.') +
    '<div class="stack">' +
    (r?.gifts ? card('<h3>Preferências de ' + esc(r.nick) + '</h3><p>' + esc(r.gifts) + '</p>') : '') +
    tabs(['Todas as ideias', 'Compartilhadas', 'Favoritos'], giftFilter, 'filterGifts') +
    '<div class="giftShelf">' +
    (list.length
      ? list.map(giftTile).join('')
      : card(
          giftFilter === 1 ? 'Nenhuma categoria compartilhada.' : 'Salve uma ideia para encontrá-la aqui.',
        )) +
    '</div></div>'
  )
}

function home() {
  const experience = Experience.current()
  const hasCycle = predictions() && s.periods.length > 0
  const stage = stageInfo(today)
  const hasStage = stage !== phaseTitles[s.mode]
  const phaseCard = hasCycle || hasStage
    ? card(
        '<div class="stack"><h3>' + esc(hasCycle ? 'Meu ciclo' : phaseTitles[s.mode]) + '</h3>' +
          (hasCycle && canPredict() ? '<p>' + pred() + '</p>' : hasStage ? '<p>' + esc(stage) + '</p>' : '') +
          link(hasCycle ? 'Ver meu ciclo' : 'Abrir meu dia', 'go(1)') + '</div>' +
          (hasCycle ? dial() : ''),
        'homeCycle',
      )
    : ''
  return (
    '<div class="stack home home14">' +
    '<div class="homeTop"><div class="homeGreeting"><time datetime="' + today + '">' +
    new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: zone }).format(new Date(today + 'T12:00:00Z')) +
    '</time><h1>' + greeting() + ', <em>' + esc(s.nick) + '!</em></h1></div>' +
    Net.homeBox() + '</div>' +
    '<div class="homeLead">' + homeJourney() +
    (experience.showFeelings ? Feelings.quick() : '') +
    '</div>' +
    (experience.showHealth
      ? '<section class="homeHealth" aria-labelledby="homeHealthTitle"><h2 id="homeHealthTitle">Minha saúde</h2><div class="homeHealthCards">' +
        phaseCard + devicesView('home', phaseCard ? 2 : 3) + '</div></section>'
      : '') +
    quickLinks(experience) +
    '</div>'
  )
}
function readings() {
  const rows = [
    ...s.measurements,
    ...s.exams.map((e) => ({ ...e, source: 'Exame · ' + visionSource(e) })),
  ].sort((a, b) => sortDate(a, b) || (b.time || '').localeCompare(a.time || ''))
  const series = new Map()
  for (const e of rows) {
    const key = JSON.stringify([e.name, e.source, e.unit])
    if (!series.has(key)) series.set(key, [])
    series.get(key).push(e)
  }
  const charts = [...series.values()]
    .filter((list) => list.length > 1 && !list[0].source.startsWith('Exame · '))
    .map((list) => {
      const e = list[0]
      return card(
        '<strong>' +
          esc(e.name + ' · ' + e.unit) +
          '</strong>' +
          spark(
            [...list].reverse().map((m) => Number(m.value.replace(',', '.'))),
            rows.indexOf(e),
          ) +
          '<small>' +
          esc(e.source) +
          ' · ' +
          fmt(list.at(-1).date) +
          ' a ' +
          fmt(e.date) +
          '</small>',
        'metric',
      )
    })
    .join('')
  return (
    charts +
      rows
        .map(
          (e) =>
            '<div class="stack line"><b>' +
            esc(e.name) +
            ' · ' +
            esc(e.value + '\u00a0' + e.unit) +
            '</b><small>' +
            esc(e.source) +
            ' · ' +
            fmt(e.date) +
            ' · ' +
            (e.time || 'Horário não informado') +
            '</small></div>',
        )
        .join('') || '<p>Sem medições registradas.</p>'
  )
}
function medicationPanel() {
  const groups = [false, true].map((archived) => s.medications.map((row, i) => {
    if (Boolean(row.archived) !== archived) return ''
    const latest = row.pickups?.slice().sort(sortDate)[0]
    const prescriptionIndex = row.prescriptionDocument ? s.docs.findIndex((doc) => doc.id === row.prescriptionDocument) : -1
    const reminders = [row.nextPickup && 'Próxima retirada informada · ' + fmt(row.nextPickup),
      row.times && 'Horários informados · ' + row.times].filter(Boolean)
    return '<details class="life14-record"><summary><strong>' + esc(row.name) + '</strong></summary><div class="stack">' +
      '<p>' + esc([row.concentration, row.presentation, row.dose, row.frequency].filter(Boolean).join(' · ')) + '</p>' +
      reminders.map((line) => '<p>' + esc(line) + '</p>').join('') +
      (row.stock ? '<p>Quantidade informada · ' + esc(row.stock) + '</p>' : '') +
      (latest ? '<p>Última retirada registrada · ' + fmt(latest.date) + '</p>' : '') +
      (prescriptionIndex >= 0 ? btn('Abrir receita associada', 'openDoc(' + prescriptionIndex + ')', 'pill') : '') +
      '<div class="row wrap">' + btn('Editar', 'openMedication(' + i + ')', 'pill') +
      (archived ? '' : btn('Registrar retirada', 'openPickup(' + i + ')', 'pill')) +
      btn(archived ? 'Reativar' : 'Arquivar', 'archiveMedication(' + i + ')', 'pill') + '</div>' +
      (row.pickups?.length ? '<details><summary>Histórico de retiradas</summary>' + row.pickups.slice().sort(sortDate)
        .map((entry) => '<p>' + fmt(entry.date) + ' · ' + esc([entry.quantity, entry.unit].filter(Boolean).join(' · ')) + '</p>').join('') +
        '</details>' : '') + '</div></details>'
  }).join(''))
  return card(
    '<h2>Meus medicamentos</h2><p>Organize a orientação que já recebeu e acompanhe as retiradas.</p>' +
    groups[0] + (groups[1] ? '<details><summary>Medicamentos arquivados</summary>' + groups[1] + '</details>' : '') +
    '<div class="row wrap">' + btn('Adicionar medicamento', 'openMedication()', 'btn', 7) +
    '<a href="https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular" target="_blank" rel="noopener noreferrer">Farmácia Popular</a></div>' +
    btn('Buscar Farmácia Popular por município', 'findPharmacies()', 'pill') + municipalityMedicationLink(s.city),
  )
}
function medicationForm(index) {
  const row = s.medications[index] || {}
  const textFields = [
    ['Concentração informada', 'concentration', 80], ['Forma farmacêutica', 'presentation', 80],
    ['Dosagem conforme orientação recebida', 'dose', 100], ['Frequência', 'frequency', 100],
    ['Horários informados', 'times', 100], ['Quantidade disponível informada', 'stock', 60],
    ['Unidade de retirada', 'unit', 100], ['Referência da receita', 'prescription', 100],
  ]
  const documents = s.docs.filter((doc) => /^[a-f0-9-]{36}$/i.test(doc.id || ''))
  const prescription = documents.length ? '<label>Receita associada no HERA Vision<select name="prescriptionDocument"><option value="">Sem documento associado</option>' +
    documents.map((doc) => '<option value="' + esc(doc.id) + '"' + (row.prescriptionDocument === doc.id ? ' selected' : '') +
      '>' + esc(doc.name) + ' · ' + fmt(doc.date) + '</option>').join('') + '</select></label>' : ''
  return form(field('Nome informado', 'name', row.name, 'text', 'maxlength="65" required') +
    prescription + textFields.map(([label, key, length]) => field(label, key, row[key], 'text', 'maxlength="' + length + '"')).join('') +
    field('Data inicial', 'start', row.start, 'date') + field('Data final', 'end', row.end, 'date') +
    field('Próxima retirada informada', 'nextPickup', row.nextPickup, 'date') +
    '<label>Observações privadas<textarea name="note" maxlength="350" rows="3">' + esc(row.note) + '</textarea></label>',
    'saveMedication.bind(null,' + (index ?? 'null') + ')', 'Salvar medicamento')
}
function openMedication(index) {
  pop(index == null ? 'Adicionar medicamento' : 'Editar medicamento', medicationForm(index))
}
function saveMedication(index, data) {
  if (data.end && data.start && data.end < data.start) return toast('A data final deve ser igual ou posterior à inicial.')
  const old = s.medications[index]
  const row = { date: today, ...old, ...data, name: data.name.trim() }
  if (!row.name) return toast('Informe o nome do medicamento.')
  if (old) s.medications[index] = row
  else s.medications.push(row)
  return finish('Medicamento salvo')
}
function archiveMedication(index) {
  const row = s.medications[index]
  if (!row) return
  row.archived = !row.archived
  return finish(row.archived ? 'Medicamento arquivado' : 'Medicamento reativado')
}
function openPickup(index) {
  const row = s.medications[index]
  if (!row) return
  pop('Registrar retirada', form(field('Data da retirada', 'date', today, 'date', 'required max="' + today + '"') +
    field('Quantidade retirada', 'quantity', '', 'text', 'maxlength="60"') + field('Unidade', 'unit', row.unit, 'text', 'maxlength="100"') +
    field('Próxima retirada informada', 'nextPickup', row.nextPickup, 'date'),
    'savePickup.bind(null,' + index + ')', 'Salvar retirada'))
}
function savePickup(index, { date, quantity, unit, nextPickup }) {
  const row = s.medications[index]
  if (!row) return
  if (row.pickups?.length >= 200) return toast('O limite de retiradas deste registro foi atingido.')
  row.pickups = [...(row.pickups || []), { date, quantity, unit }]
  row.nextPickup = nextPickup
  return finish('Retirada registrada')
}
function includeMeds() {
  s.medications.forEach((m, i) => {
    const box = $('main [name=med' + i + ']')
    if (box) box.checked = true
  })
  updateReport()
}
