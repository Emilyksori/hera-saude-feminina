const Life14 = (() => {
  const prenatal = 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf/view'
  const maternal = 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/saude-materna'
  const menopause = 'https://bvsms.saude.gov.br/menopausa-e-climaterio/'
  const tabs = {
    1: ['Hoje', 'Meu bebê', 'Pré-natal', 'Preparação', 'Histórico'],
    2: ['Hoje', 'Recuperação', 'Bem-estar', 'Apoio', 'Histórico'],
    3: ['Hoje', 'Sintomas', 'Evolução', 'Minha saúde', 'Histórico'],
  }
  const kinds = {
    prenatal: ['Consulta', 'Exame solicitado', 'Exame realizado', 'Ultrassonografia', 'Vacina', 'Medicamento ou suplemento', 'Dúvida'],
    contraction: ['Contração'],
    task: ['Documentos', 'Mala da maternidade', 'Itens pessoais', 'Roupas do bebê', 'Transporte', 'Contatos', 'Organização da casa', 'Rede de apoio', 'Tarefa personalizada'],
    recovery: ['Recuperação do parto', 'Sangramento relatado', 'Desconforto', 'Sono', 'Energia', 'Alimentação', 'Medicamento', 'Consulta', 'Observação privada'],
    nutrition: ['Amamentação', 'Fórmula', 'Alimentação mista'],
    emotional: ['Consegui descansar', 'Estou me sentindo acolhida', 'Gostaria de conversar', 'Preciso de ajuda', 'Reservei um momento para mim'],
    support: ['Consulta de retorno', 'Exame', 'Orientação recebida', 'Atendimento psicológico', 'Planejamento reprodutivo', 'Encaminhamento'],
    symptom: ['Ondas de calor', 'Suor noturno', 'Insônia', 'Despertares', 'Irritabilidade', 'Tristeza', 'Ansiedade', 'Memória percebida', 'Concentração', 'Dores musculares', 'Dores articulares', 'Ressecamento', 'Desconfortos íntimos', 'Alterações urinárias', 'Alterações menstruais', 'Sangramentos', 'Energia', 'Cansaço'],
    health: ['Saúde óssea', 'Exame preventivo', 'Medicamento ou tratamento informado', 'Consulta', 'Pergunta para consulta'],
  }
  const planFields = ['Acompanhante escolhido', 'Preferências de ambiente', 'Métodos de conforto', 'Preferências de analgesia', 'Contato com o bebê', 'Amamentação', 'Necessidades especiais', 'Outras observações']
  const situations = ['Mudanças no ciclo', 'Climatério', 'Pós-menopausa', 'Histórico cirúrgico relacionado', 'Ainda não sei identificar']
  const appointments = ['Consulta', 'Consulta de retorno']
  let dayFilter = '', week = 0, tab = 0, activeKey = '', timerInterval
  const state = () => s.life || { entries: [], plan: [], situation: '', feedingHidden: false }
  const update = (data, message) => {
    s.life = { ...state(), ...data }
    return finish(message)
  }
  const rows = (group) => state().entries.filter((r) => r.phase === s.mode && (!group || r.group === group))
  const clock = () => new Intl.DateTimeFormat('pt-BR', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())
  const ref = (label, url) => '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>'
  const notes = (label, key, value = '') => '<label>' + label + '<textarea name="' + key + '" maxlength="350" rows="3">' + esc(value) + '</textarea></label>'
  const action = (label, group, kind = '') => btn(label, 'Life14.edit(\'' + group + '\',null,' + esc(JSON.stringify(kind)) + ')', 'pill', 7)
  const section = (label, html) => card('<h2>' + label + '</h2>' + html, 'stack life14-section')
  function records(list, empty = 'Nenhum registro nesta seleção.') {
    return list.slice().sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)).map((r) =>
      '<details class="life14-record"><summary><strong>' + esc(r.kind) + '</strong> <small>' + fmt(r.date) +
      (r.time ? ' · ' + esc(r.time) : '') + '</small></summary>' +
      '<div class="stack">' +
      [r.context, r.maternity ? 'Maternidade de referência · ' + r.maternity : '',
        r.professional ? 'Profissional · ' + r.professional : '', r.detail, r.minutes ? 'Duração · ' + r.minutes + ' min' : '', r.seconds ? 'Duração · ' + r.seconds + ' s' : '', r.intensity ? 'Intensidade relatada · ' + r.intensity + '/10' : '', r.sleep ? 'Interrompeu o sono' : '', r.group === 'task' ? (r.done ? 'Concluída' : 'Pendente') : ''].filter(Boolean).map((t) => '<p>' + esc(t) + '</p>').join('') +
      btn('Editar', 'Life14.edit(\'' + r.group + '\',' + r.id + ')', 'pill') + '</div></details>',
    ).join('') || '<p>' + empty + '</p>'
  }
  function edit(group, id, kind) {
    const old = rows(group).find((r) => r.id === id)
    const entry = old || { kind, date: dayFilter || today, time: clock() }
    const measurement = group === 'contraction' || group === 'symptom'
    const future = ['prenatal', 'task', 'support', 'health'].includes(group)
    const context = { prenatal: 'Unidade de saúde', nutrition: 'Lado utilizado ou preparo', symptom: 'Contexto e impacto na rotina', task: 'Tarefa e estado da preparação' }[group] || 'Contexto'
    pop(id ? 'Editar registro' : 'Novo registro', form(
      sel('Tipo de registro', 'kind', kinds[group], entry.kind || kinds[group][0]) +
      '<div class="row wrap">' + field('Data', 'date', entry.date, 'date', 'required' + (future ? '' : ' max="' + today + '"')) +
      field('Horário de Brasília', 'time', entry.time, 'time') + '</div>' +
      ((measurement || group === 'nutrition') ? field(group === 'contraction' ? 'Duração em segundos' : 'Duração em minutos', group === 'contraction' ? 'seconds' : 'minutes', entry.seconds || entry.minutes || '', 'number', 'min="1" max="86400" step="1"') : '') +
      (group === 'symptom' ? field('Intensidade relatada de 1 a 10', 'intensity', entry.intensity || '', 'number', 'min="1" max="10"') +
        check('Interrompeu o sono', 'sleep', entry.sleep) : '') +
      (group === 'task' ? check('Marcar tarefa como concluída', 'done', entry.done) : '') +
      field(context, 'context', entry.context, 'text', 'maxlength="150"') +
      (group === 'prenatal' ? field('Maternidade de referência', 'maternity', entry.maternity, 'text', 'maxlength="100"') +
        field('Profissional responsável', 'professional', entry.professional, 'text', 'maxlength="100"') : '') +
      notes('Observações privadas', 'detail', entry.detail),
      'Life14.commit.bind(null,\'' + group + '\',' + (id || 'null') + ')', 'Salvar registro'))
  }
  function commit(group, id, data) {
    if (state().entries.length >= 1500 && !id) return toast('O limite de registros pessoais desta seção foi atingido.')
    const date = data.date
    if ((!['prenatal', 'task', 'support', 'health'].includes(group) && date > today) || !kinds[group].includes(data.kind)) return
    const next = { ...data, id: id || Date.now(), phase: s.mode, group, sleep: Boolean(data.sleep),
      done: group === 'task' ? Boolean(data.done) : undefined, minutes: Number(data.minutes || 0), seconds: Number(data.seconds || 0), intensity: Number(data.intensity || 0) }
    return update({ entries: [...state().entries.filter((r) => r.id !== id), next] }, 'Registro salvo')
  }
  function plan(data) {
    return update({ plan: planFields.map((_, i) => data['p' + i]) }, 'Plano de parto atualizado')
  }
  function printPlan() {
    const text = planFields.flatMap((label, i) => state().plan[i] ? [label, state().plan[i], ''] : [])
    if (!text.length) return toast('Preencha as preferências antes de exportar.')
    downloadReportPdf(['Preferências informadas pela titular.', '', ...text].join('\n'), 'hera-plano-de-parto.pdf', (page, total) => personalPdfBrand('Plano de parto', page, total))
  }
  function printContractions() {
    const list = rows('contraction').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    const text = list.map((r) => fmt(r.date) + ' · ' + r.time + ' · ' + r.seconds + ' s')
    if (!text.length) return toast('Nenhuma contração registrada.')
    downloadReportPdf(text.join('\n'), 'hera-contracoes.pdf', (page, total) => personalPdfBrand('Registro de contrações', page, total))
  }
  function timer() {
    const start = state().timer
    if (!start) return update({ timer: { start: Date.now(), date: today, time: clock() } }, 'Cronômetro iniciado')
    if (state().entries.length >= 1500) return toast('O limite de registros pessoais desta seção foi atingido.')
    const entry = { date: start.date, time: start.time, seconds: Math.max(1, Math.round((Date.now() - start.start) / 1000)),
      id: Date.now(), group: 'contraction', phase: 1, kind: 'Contração', minutes: 0, intensity: 0, sleep: false, context: '', detail: '' }
    return update({ entries: [...state().entries, entry], timer: undefined }, 'Contração registrada')
  }
  function contractions() {
    clearInterval(timerInterval)
    const start = state().timer
    if (start) queueMicrotask(() => {
      const display = main.querySelector('#life14Timer')
      if (!display) return
      const updateTime = () => {
        if (!display.isConnected) return clearInterval(timerInterval)
        if (document.hidden) return
        const seconds = Math.max(0, Math.floor((Date.now() - start.start) / 1000))
        display.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      }
      updateTime()
      timerInterval = setInterval(updateTime, 1000)
    })
    const list = rows('contraction')
    const ordered = list.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
    const timestamp = (r) => Date.parse(r.date + 'T' + (r.time || '00:00') + ':00-03:00')
    const intervals = ordered.slice(0, 8).flatMap((r, i) => ordered[i + 1] && r.time && ordered[i + 1].time ?
      ['<li>' + fmt(r.date) + ' · ' + r.time + ' · ' + (timestamp(r) - timestamp(ordered[i + 1])) / 60000 + ' min</li>'] : [])
    return section('Contrações', '<p>O cronômetro registra a duração informada. Consulte as orientações sobre atendimento na ' +
      ref('Caderneta Brasileira da Gestante', prenatal) + '.</p><div class="row wrap">' +
      btn(state().timer ? 'Finalizar contração' : 'Iniciar contração', 'Life14.timer()') +
      action('Registro manual', 'contraction') + btn('Exportar histórico', 'Life14.printContractions()', 'pill') +
      '</div>' + (start ? '<p>Contagem iniciada às ' + esc(start.time) + ' · <output id="life14Timer" aria-label="Duração atual" aria-live="off"></output></p>' : '') +
      (intervals.length ? '<details><summary>Intervalos entre inícios registrados</summary><ul>' + intervals.join('') + '</ul></details>' : '') +
      records(ordered))
  }
  function baby() {
    const current = week || (s.due ? Math.max(1, Math.min(42, Math.floor((280 + (Date.parse(today) - Date.parse(s.due)) / day) / 7))) : 1)
    const trimester = current < 14 ? 1 : current < 28 ? 2 : 3
    const education = [
      'No primeiro trimestre formam-se as principais estruturas do corpo. Converse sobre o início do pré-natal e a data provável do parto.',
      'No segundo trimestre os movimentos podem começar a ser percebidos. Anote suas dúvidas sobre os movimentos e os exames do período.',
      'No terceiro trimestre, converse sobre a evolução da gestação e organize o transporte, a maternidade de referência e o acompanhamento.',
    ]
    return section('Desenvolvimento gestacional', '<div class="between">' +
      btn('Semana anterior', 'Life14.week(' + Math.max(1, current - 1) + ')', 'pill') + '<strong>Semana ' + current + '</strong>' +
      btn('Próxima semana', 'Life14.week(' + Math.min(42, current + 1) + ')', 'pill') + '</div><p>' + education[trimester - 1] +
      '</p><p>Informações gerais do trimestre, para conversar durante o pré-natal.</p>' + ref('Caderneta Brasileira da Gestante', prenatal) +
      action('Anotar pergunta', 'prenatal', 'Dúvida'))
  }
  function overview() {
    const elapsed = s.due && Math.round((Date.parse(today) - Date.parse(s.due)) / day) + 280
    const next = rows().filter((r) => appointments.includes(r.kind) && r.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
    const modeText = ['Seu acompanhamento, com espaço para perguntas e preferências.', 'A recuperação e o seu bem-estar merecem espaço no dia.', 'Acompanhe as mudanças que você percebe e leve suas perguntas à consulta.'][s.mode - 1]
    return '<section class="life14-hero"><div><p>' + modeText + '</p><h2>' + esc(stageInfo(today)) + '</h2>' +
      (s.mode === 1 && s.due ? '<p>Data provável do parto · ' + fmt(s.due) + '</p><progress max="280" value="' + Math.min(280, Math.max(0, elapsed)) +
        '" aria-label="Progresso gestacional estimado"></progress>' + (elapsed >= 0 ? '<p>' + (elapsed < 98 ? 1 : elapsed < 196 ? 2 : 3) + 'º trimestre estimado</p>' : '') : '') +
      (next ? '<p>Próximo acompanhamento · ' + fmt(next.date) + (next.time ? ' às ' + esc(next.time) : '') + '</p>' : '') +
      '</div><img class="life14-art" alt="" width="128" height="128" src="life-phase-' + s.mode + '.svg"></section>' +
      '<div class="row wrap">' + btn('Como estou hoje', 'Feelings.panel()', 'pill') + btn('Registrar sintomas', 'edit()', 'pill') +
      (s.mode === 2 ? btn('Preciso de ajuda', 'Net.assist()', 'pill') : '') +
      (s.mode === 3 ? action('Registrar onda de calor', 'symptom', 'Ondas de calor') : '') + '</div>' +
      (s.mode === 3 ? section('Como você descreve sua fase?', form(sel('Situação informada por você', 'situation', situations, state().situation || situations.at(-1)), 'Life14.situation', 'Salvar situação')) :
        '<details><summary>Data e anotações desta fase</summary>' + lifePanel() + '</details>') +
      devicesView('home') + '<p>' + ref(s.mode === 3 ? 'Ministério da Saúde · Menopausa e climatério' : 'Ministério da Saúde · Saúde materna', s.mode === 3 ? menopause : maternal) + '</p>'
  }
  function evolution() {
    const current = rows('symptom').filter((r) => r.date >= add(today, -29))
    const previous = rows('symptom').filter((r) => r.date < add(today, -29) && r.date >= add(today, -59))
    const daysWithSymptoms = new Set(current.map((r) => r.date)).size
    const atNight = current.filter((r) => r.time && (r.time < '06:00' || r.time >= '18:00')).length
    const withTime = current.filter((r) => r.time).length
    const counts = Object.entries(Object.groupBy(current, (row) => row.kind))
    const intensity = current.filter((r) => r.intensity)
    const average = intensity.length ? (intensity.reduce((sum, row) => sum + row.intensity, 0) / intensity.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : ''
    return section('Evolução dos registros', '<p>Últimos 30 dias · ' + current.length + ' registros em ' + daysWithSymptoms +
      ' dias. Período anterior · ' + previous.length + ' registros.</p><p>' + (withTime - atNight) + ' durante o dia · ' + atNight +
      ' à noite (18h a 6h) · ' + (current.length - withTime) + ' sem horário.</p><p>' + current.filter((r) => r.sleep).length +
      ' registros com interrupção do sono informada.</p>' + (average ? '<p>Intensidade média relatada · ' + average + '/10, em ' + intensity.length + ' registros.</p>' : '') +
      counts.map(([kind, entries]) => '<div class="life14-bar"><span>' + esc(kind) + ' · ' + entries.length + '</span><progress max="' + current.length +
        '" value="' + entries.length + '" aria-label="' + esc(kind) + '"></progress></div>').join('') + records(current))
  }
  function history() {
    const selected = rows().filter((r) => !dayFilter || r.date === dayFilter)
    return section('Histórico desta fase', field('Consultar dia', 'life14Date', dayFilter, 'date', 'onchange="Life14.filter(this.value)"') +
      btn('Todas as datas', "Life14.filter('')", 'pill') + records(selected) +
      btn('Abrir diário e registros anteriores', 'go(1,undefined,1)', 'pill') +
      (dayFilter ? eventList(s.events.filter((r) => r.date === dayFilter)) : ''))
  }
  function view() {
    const key = s.userId + ':' + s.mode
    if (key !== activeKey) {
      activeKey = key
      tab = 0
      dayFilter = ''
      week = 0
    }
    let content
    if (!tab) content = overview()
    else if (tab === 4) content = history()
    else if (s.mode === 1) {
      content = tab === 1 ? baby() : tab === 2 ?
        section('Caderneta digital', action('Adicionar ao pré-natal', 'prenatal') + records(rows('prenatal')) +
          '<div class="row wrap">' + btn('Ver exames', 'go(4)', 'pill') + btn('Minha jornada no SUS', 'go(10)', 'pill') + '</div>') :
        section('Plano de parto', '<p>Registre preferências para conversar com sua equipe.</p>' +
          form(planFields.map((label, i) => notes(label, 'p' + i, state().plan[i])).join(''), 'Life14.plan', 'Salvar plano') +
          btn('Exportar plano em PDF', 'Life14.printPlan()', 'pill')) +
        section('Checklist de preparação', action('Adicionar tarefa', 'task') + btn('Pedir ajuda à rede', 'Net.assist()', 'pill') + records(rows('task'))) + contractions()
    } else if (s.mode === 2) {
      content = tab === 1 ? section('Recuperação', '<div class="row wrap">' + action('Novo registro', 'recovery') +
        btn('Registrar dor com mapa corporal', 'edit()', 'pill') + '</div>' + records(rows('recovery')) + devicesView('home')) :
        tab === 2 ? section('Meu bem-estar', btn('Abrir HERA Feelings', 'Feelings.panel()', 'pill') + action('Registrar bem-estar', 'emotional') +
          records(rows('emotional'))) +
        section('Alimentação do bebê', btn(state().feedingHidden ? 'Mostrar seção' : 'Ocultar seção', 'Life14.toggleFeeding()', 'pill') +
          (state().feedingHidden ? '' : action('Registrar alimentação', 'nutrition') + records(rows('nutrition')))) :
        section('Apoio e acompanhamento', '<p>Combine com sua rede como dividir refeições, compras, tarefas de casa, visitas e transporte.</p>' +
          '<div class="row wrap">' + btn('Abrir rede de apoio', 'go(5)', 'pill') + btn('Pedir apoio', 'Net.assist()', 'pill') + '</div>' +
          action('Registrar acompanhamento SUS', 'support') + records(rows('support')))
    } else {
      content = tab === 1 ? section('Sintomas e sensações', '<div class="life14-symptoms">' + kinds.symptom.map((kind) => action(kind, 'symptom', kind)).join('') +
        '</div>' + records(rows('symptom').slice(-10))) : tab === 2 ? evolution() :
        section('Minha saúde', '<div class="row wrap">' + action('Adicionar registro', 'health') + btn('Preparar consulta', 'prepare()', 'pill') +
          btn('Ver exames', 'go(4)', 'pill') + '</div>' + records(rows('health')) + devicesView('home'))
    }
    return '<div class="life14 stack">' + dayTitle() + '<nav class="life14-tabs" aria-label="Navegação da fase">' + tabs[s.mode].map((label, i) =>
      '<button type="button" aria-current="' + (i === tab ? 'page' : 'false') + '" onclick="Life14.tab(' + i + ')">' + label + '</button>').join('') +
      '</nav>' + content + '</div>'
  }
  const reportRows = (start, end) => state().entries.filter((row) =>
    ['symptom', 'recovery', 'prenatal', 'health', 'support'].includes(row.group) &&
    row.date >= start && row.date <= end).sort(sortDate)
  function passportOptions(start, end) {
    const list = reportRows(start, end)
    return list.length ? '<details><summary>Registros das fases da vida</summary>' +
      list.map((row) => check(esc(row.kind) + ' · ' + fmt(row.date), 'life' + row.id)).join('') + '</details>' : ''
  }
  function passportLines(has, start, end) {
    return reportRows(start, end).filter((row) => has('life' + row.id)).map((row) =>
      [fmt(row.date), tabs[row.phase] && phaseTitles[row.phase], row.kind, row.intensity ? row.intensity + '/10' : ''].filter(Boolean).join(' | '))
  }
  return { view, edit, commit, plan, printPlan, printContractions, timer, passportOptions, passportLines,
    situation: ({ situation }) => update({ situation }, 'Situação salva'),
    toggleFeeding: () => update({ feedingHidden: !state().feedingHidden }, 'Preferência salva'),
    tab: (value) => { tab = value; Experience.changeScreen(render, false) },
    week: (value) => { week = value; render() },
    filter: (value) => { dayFilter = value; render() },
  }
})()
