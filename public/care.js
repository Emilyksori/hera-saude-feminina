const carePhases = ['Ciclo', 'Gestação', 'Pós-parto', 'Menopausa', 'Saúde geral']
const careNumber = (n) => (n === null ? 'sem dados' : String(n).replace('.', ','))
const careDelta = (n) => (n === null ? 'sem comparação' : (n > 0 ? '+' : '') + careNumber(n))
const careDates = (w) => fmt(w.start) + ' a ' + fmt(w.end)
const careQty = (n, singular, plural = singular + 's') => n + ' ' + (n === 1 ? singular : plural)
const careCounts = (m) => careQty(m.episodes, 'episódio') + ' em ' + careQty(m.days, 'dia')
let careLinks = []
function carePage() {
  return (
    title('HERA Care', 'Seu diário, ao longo do tempo.', btn('Início', 'go(0)', 'pill', 0)) +
    '<div class="stack care">' +
    btn("Analisar indicadores dos aparelhos", "deviceHistory()", "pill") +
    card(
      '<form class="careFilters" onsubmit="event.preventDefault();loadCare()">' +
        '<label>Período<select id="carePeriod" onchange="careChoose(this.value)">' +
        [
          ['7d', '7 dias'],
          ['30d', '30 dias'],
          ['90d', '90 dias'],
          ['6m', '6 meses'],
          ['12m', '12 meses'],
          ['custom', 'Personalizado'],
        ]
          .map(
            ([k, t]) =>
              '<option value="' + k + '" ' + (k === '30d' ? 'selected' : '') + '>' + t + '</option>',
          )
          .join('') +
        '</select></label><div id="careCustom" hidden>' +
        field('De', 'careStart', add(today, -29), 'date', 'required max="' + today + '"') +
        field('Até', 'careEnd', today, 'date', 'required max="' + today + '"') +
        '<button class="btn">Aplicar</button></div></form>',
    ) +
    '<div id="careData" aria-live="polite"></div></div>'
  )
}
function careChoose(value) {
  $('#careCustom').hidden = value !== 'custom'
  if (value !== 'custom') loadCare()
}
async function loadCare() {
  aiReset()
  const node = $('#careData'),
    range = $('#carePeriod').value
  const params = new URLSearchParams(
    range === 'custom' ? { start: $('[name=careStart]').value, end: $('[name=careEnd]').value } : { range },
  )
  const token = (node.requestId = (node.requestId || 0) + 1)
  node.innerHTML = '<div class="careLoading" role="status">Organizando seus registros…</div>'
  try {
    await Promise.resolve()
    await saving
    if (dirty) throw Error('Há alterações por salvar. Confira a conexão e tente novamente.')
    const data = await api('care/summary?' + params)
    if (!node.isConnected || token !== node.requestId) return
    if (data.revision !== revision || dirty) throw Error('Seus registros mudaram. Recarregue a página.')
    node.innerHTML = careContent(data)
    Experience.enterScreen(node)
    aiHealth()
  } catch (err) {
    if (token === node.requestId)
      node.innerHTML = card(
        '<p role="alert">' + esc(err.message) + '</p>' + btn('Tentar novamente', 'loadCare()', 'pill'),
      )
  }
}
function careShow(index) {
  const ids = new Set(careLinks[index])
  pop('Registros associados', eventList(s.events.filter((e) => ids.has(e.id)).sort(sortDate)))
}
function careRecords(m, label = 'Ver registros') {
  return m.ids.length ? link(label, 'careShow(' + (careLinks.push(m.ids) - 1) + ')') : ''
}
function careBar(m, label, value, max, unit = '') {
  return btn(
    '<span>' +
      esc(label) +
      '</span><b>' +
      careNumber(value) +
      unit +
      '</b><span class="careTrack"><i style="width:' +
      (100 * value) / max +
      '%"></i></span>',
    'careShow(' + (careLinks.push(m.ids) - 1) + ')',
    'careBar',
  )
}
function careFold(name, text) {
  return '<details><summary>' + esc(name) + '</summary><div class="stack mini">' + text + '</div></details>'
}
function careFrequencies(list) {
  return list
    .map(
      (f) =>
        '<div>' +
        careBar(f, f.name + ' · ' + careQty(f.days, 'dia'), f.episodes, list[0].episodes, ' reg.') +
        '<small>' +
        f.months.map((m) => shortMonth(m.label) + ' · ' + m.episodes).join(' / ') +
        '</small></div>',
    )
    .join('')
}
function careContent(data) {
  careLinks = []
  const { now: m, window: w, todayMetrics: d, symptoms: a, trends: t, cycle: c, exams } = data
  const dates = careDates(w.current)
  function panel(title, body, how, source = 'Diário', count = careCounts(m)) {
    return card(
      '<h2>' +
        title +
        '</h2>' +
        body +
        careFold(
          'Como foi calculado',
          '<small>' + source + ' · ' + dates + ' · ' + count + '</small><p>' + how + '</p>',
        ),
    )
  }
  const hero = card(
    '<div class="careWelcome"><div><b class="kicker">' +
      carePhases[data.mode] +
      '</b><h2>Minha saúde hoje</h2><p>' +
      (!d
        ? 'Hoje está fora do período selecionado.'
        : d.episodes
          ? fmt(data.today) + ' · ' + careCounts(d)
          : 'Ainda não há registros de hoje.') +
      '</p>' +
      (d ? careRecords(d, 'Conferir hoje') : '') +
      '</div>' +
      img('flower', 'careFlower') +
      '</div>' +
      '<b>' +
      dates +
      '</b><p>' +
      (m.episodes
        ? careCounts(m)
        : 'Seu diário está vazio neste período. Você pode começar com um relato ou ampliar o período.') +
      '</p>' +
      '<small>Fonte · Diário. Cada registro conta como um episódio. Dias sem anotações não indicam ausência de sintomas.</small>' +
      '<div class="row wrap">' +
      btn('Registrar sintomas', 'edit()', 'pill') +
      careRecords(m) +
      link('Preparar minha consulta', 'carePrepare()') +
      '</div>',
  )
  const change = panel(
    'O que mudou recentemente',
    '<p>Comparação com ' +
      careDates(w.previous) +
      ' · ' +
      careCounts(t.previous) +
      '</p>' +
      (t.available
        ? '<b>Episódios ' +
          careDelta(t.episodes) +
          ' · Dias ' +
          careDelta(t.days) +
          '</b><p>Média de dor · ' +
          careDelta(t.pain) +
          '</p>' +
          t.changes
            .map((x) =>
              careFold(
                x.name,
                '<p>' +
                  'Atual · ' +
                  x.now.episodes +
                  ' / Anterior · ' +
                  x.before.episodes +
                  '</p><p>Variação de registros · ' +
                  careDelta(x.change) +
                  '<br>Média de dor · ' +
                  careDelta(x.pain) +
                  '</p>' +
                  careRecords(x.now, 'Atuais') +
                  careRecords(x.before, 'Anteriores'),
              ),
            )
            .join('')
        : '<p>Faltam registros em um dos períodos para comparar.</p>') +
      careRecords(m, 'Período atual') +
      careRecords(t.previous, 'Período anterior'),
    'Subtraímos o período anterior do atual, com ' +
      careQty(w.length, 'dia') +
      ' em cada um. Só comparamos sintomas e médias com dados nos dois períodos. A frequência de anotações também pode mudar.',
  )
  const symptoms = panel(
    'Meus sintomas mais frequentes',
    '<p>' +
      careCounts(a) +
      ' com sintoma identificado</p>' +
      (careFrequencies(a.frequency) || '<p>Suas anotações aparecerão aqui, agrupadas por sintoma.</p>') +
      careFold(
        'No mesmo dia',
        a.limited
          ? 'Muitos pares. Selecione um período menor.'
          : a.together
              .map((p) => careRecords(p, p.types.map(esc).join(' + ') + ' · ' + careQty(p.days, 'dia')))
              .join('') || '<p>Sem pares registrados.</p>',
      ) +
      careFold(
        'Por fase da vida',
        a.phases
          .map(
            (p) =>
              '<b>' +
              (carePhases[p.phase] || 'Fase não informada') +
              ' · ' +
              careCounts(p) +
              '</b>' +
              careFrequencies(p.frequency),
          )
          .join('') || 'Sem registros.',
      ),
    'Contamos episódios e datas distintas por sintoma e por mês. Sem dor, menstruação e relatos livres ficam fora desta contagem. Toque nas barras para ver as datas. Um par no mesmo dia não prova simultaneidade nem causa. Usamos a fase salva em cada registro.',
  )
  const pain = panel(
    'Evolução da intensidade da dor',
    m.pain.n
      ? '<p>Média <b>' +
          careNumber(m.pain.mean) +
          '/10</b> · Máxima <b>' +
          m.pain.max +
          '/10</b> · ' +
          careQty(m.pain.n, 'avaliação', 'avaliações') +
          '</p><div class="careScroll">' +
          t.daily
            .filter((v) => v.n)
            .map((v) => careBar(v, fmt(v.date) + ' · ' + v.n + ' aval.', v.pain, 10, '/10'))
            .join('') +
          '</div>'
      : '<p>Registre uma intensidade de 0 a 10 para acompanhar as médias diárias.</p>',
    'Somamos as intensidades preenchidas e dividimos pela quantidade de avaliações, inclusive zero. Cada barra mostra a média daquela data. O maior valor individual define a máxima.',
  )
  const impact = panel(
    'Impacto na minha rotina',
    (m.impact.n
      ? '<p>' +
        careQty(m.impact.n, 'resposta') +
        ' · ' +
        careQty(m.impact.days, 'dia') +
        ' com impacto registrado</p>' +
        careRecords(m.impact) +
        '<p>Trabalho interrompido · ' +
        careQty(m.impact.work.days, 'dia') +
        '</p>' +
        careRecords(m.impact.work) +
        '<p>Falta à aula · ' +
        careQty(m.impact.school.days, 'dia') +
        '</p>' +
        careRecords(m.impact.school)
      : '<p>Você pode informar o impacto ao registrar um sintoma.</p>') +
      (m.duration.n
        ? '<p>Duração média · ' +
          careNumber(m.duration.mean) +
          ' h em ' +
          careQty(m.duration.n, 'registro') +
          '. Soma · ' +
          careNumber(m.duration.total) +
          ' h.</p>'
        : '<small>Sem duração informada.</small>') +
      t.months
        .map((v) =>
          careFold(
            shortMonth(v.label),
            '<p>' +
              careCounts(v) +
              ' · ' +
              (v.impact.n ? careQty(v.impact.days, 'dia') + ' com impacto' : 'impacto não informado') +
              ' · Dor média ' +
              careNumber(v.pain.mean) +
              '</p>' +
              careRecords(v),
          ),
        )
        .join(''),
    'Contamos datas distintas com impacto declarado por categoria. A duração média divide as horas pelas durações informadas. Episódios podem se sobrepor.',
  )
  const cycle = c
    ? panel(
        'Meu ciclo e meus sintomas',
        '<p>Método informado · ' +
          esc(c.method || 'Não informado') +
          (c.since ? ' desde ' + fmt(c.since) : '') +
          '. Os registros podem abranger mudanças de método.</p>' +
          (c.completed
            ? '<b>' +
              careQty(c.completed, 'ciclo concluído', 'ciclos concluídos') +
              ' · em dias</b><p>Média ' +
              careNumber(c.mean) +
              ' · Mediana ' +
              careNumber(c.median) +
              ' · Variação ' +
              careNumber(c.variation) +
              '</p>'
            : '<p>Precisamos de dois inícios registrados no período para medir um ciclo.</p>') +
          c.history
            .map((v) =>
              careFold(
                'Início em ' + fmt(v.start) + ' · ' + (v.length ? careQty(v.length, 'dia') : 'em aberto'),
                '<p>' +
                  careCounts(v) +
                  ' · Dor média ' +
                  careNumber(v.pain.mean) +
                  ' · Mudança ' +
                  careDelta(v.change) +
                  ' · ' +
                  (v.impact.n ? careQty(v.impact.days, 'dia') + ' com impacto' : 'impacto não informado') +
                  '</p>' +
                  (v.methodTiming
                    ? '<small>' +
                      {
                        before: 'Antes da data de início do método informado.',
                        after: 'Início do ciclo na data ou após o início informado do método.',
                        during: 'A data de início do método está neste ciclo.',
                      }[v.methodTiming] +
                      '</small>'
                    : '') +
                  careFrequencies(v.frequency) +
                  careRecords(v),
              ),
            )
            .join('') +
          careFold(
            'Perto do início da menstruação',
            careFrequencies(c.near.frequency) || 'Sem registros próximos.',
          ) +
          '<small>Não estimamos ovulação. O calendário não é um método contraceptivo.</small>',
        'Intervalos entre inícios consecutivos, até a véspera do próximo. Usamos média, mediana e diferença entre maior e menor duração. Comparamos médias de dor de ciclos concluídos consecutivos. Proximidade inclui até 3 dias antes ou depois de cada início, sem duplicar episódios.',
        'Calendário e diário',
        careQty(c.history.length, 'início') + ' · ' + careCounts(m),
      )
    : ''
  const results = panel(
    'Evolução dos exames',
    exams
      .map((g) =>
        careFold(
          g.name + ' · ' + g.history[0].value + ' ' + g.unit + ' · ' + fmt(g.history[0].date),
          visionPlot(g.history.map((r) => s.exams[r.position])) +
            g.history
              .map(
                (r) =>
                  '<div><b>' +
                  fmt(r.date) +
                  '</b><p>' +
                  (r.delta === null
                    ? 'Sem comparação segura.'
                    : 'Mudança ' +
                      careDelta(r.delta) +
                      ' ' +
                      esc(r.unit) +
                      ' · Diferença absoluta ' +
                      careNumber(r.absolute) +
                      ' ' +
                      esc(r.unit) +
                      (r.percent === null
                        ? ' · Percentual indisponível'
                        : ' · ' + careDelta(r.percent) + '%')) +
                  '</p>' +
                  '</div>',
              )
              .join(''),
        ),
      )
      .join('') || '<p>Confirme um resultado no HERA Vision para vê-lo aqui.</p>',
    'Comparamos resultados consecutivos do mesmo marcador e unidade idêntica em datas sem ambiguidade. Mudança é o valor mais recente menos o anterior. Usamos o módulo para a diferença absoluta e dividimos a mudança pelo anterior para o percentual, exceto quando ele é zero.',
    'HERA Vision',
    exams.reduce((n, g) => n + g.history.length, 0) + ' resultados',
  )
  const prepare = card(
    '<h2>Preparar minha consulta</h2><p>Escolha o que levar, escreva suas perguntas e revise o resumo no Passaporte de saúde.</p>' +
      btn('Escolher registros', 'carePrepare()', 'btn', 4) +
      '<small>A ausência de alertas não garante que esteja tudo bem. Para acompanhamento, procure sua ' +
      outbound('UBS', when) +
      '. Em uma emergência, ligue para o ' +
      outbound('SAMU 192', 'https://www.gov.br/saude/pt-br/composicao/saes/samu-192') +
      '. Orientações do Ministério da Saúde.</small>',
  )
  $('#careData').period = w.current
  return (
    '<div class="careColumns"><div class="stack">' +
    hero +
    aiPanel(w.current) +
    symptoms +
    impact +
    cycle +
    '</div><div class="stack">' +
    change +
    pain +
    results +
    prepare +
    '</div></div>'
  )
}
function carePrepare() {
  const period = $('#careData').period
  start = period.start
  end = period.end
  sym = ''
  chosen = []
  examIds = []
  options = {}
  go(9)
}

function clearConsultation() {
  const area = $('#draftArea')
  area.requestId = (area.requestId || 0) + 1
  area.replaceChildren()
  $('#preview').hidden = false
  $('#summaries').hidden = false
  $('#passControls button').disabled = false
}
async function generateConsultation(button) {
  const checked = (k) => $('main [name="' + k + '"]')?.checked
  const positions = (items, key) => items.flatMap((_, i) => (checked(key + i) ? [i] : []))
  const area = $('#draftArea')
  clearConsultation()
  const token = area.requestId
  button.disabled = true
  $('#passControls button').disabled = true
  area.textContent = 'Preparando seu resumo…'
  try {
    await saving
    if (!area.isConnected || area.requestId !== token) return
    if (dirty) throw Error('Aguarde a sincronização dos registros.')
    const data = await api('care/consultation-summary', {
      revision,
      start: start || undefined,
      end,
      eventIds: filtered()
        .filter((e) => checked('e' + e.id))
        .map((e) => e.id),
      examPositions: positions(s.exams, 'x'),
      docPositions: positions(s.docs, 'doc'),
      medicationPositions: positions(s.medications, 'med'),
      fields: ['pain', 'duration', 'impact', 'mood', 'flow', 'description', 'note'].filter(checked),
      frequency: !!checked('frequency'),
      allergies: $('#allergies').value,
      info: $('#moreInfo').value,
      meds: $('#meds').value,
      question: $('#question').value,
    })
    if (!area.isConnected || area.requestId !== token) return
    editPassportDraft(data.text)
  } catch (err) {
    if (area.requestId === token) area.textContent = err.message
  } finally {
    button.disabled = false
    if (area.isConnected && area.requestId === token) $('#passControls button').disabled = false
  }
}

function editPassportDraft(text) {
  const area = $('#draftArea')
  $('#preview').hidden = true
  $('#summaries').hidden = true
  area.innerHTML =
    '<label>Revise e edite o texto do PDF<textarea id="consultationDraft" autocomplete="off" spellcheck="false"></textarea></label><small>Alterar a seleção ou gerar novamente descarta as edições.</small>' +
    link('Voltar à prévia simples', 'updateReport()')
  $('#consultationDraft').value = text
  $('#consultationDraft').focus()
}
