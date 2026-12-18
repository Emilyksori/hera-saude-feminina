paths.push(
  'M3 21V5h18v16H3M9 21v-5h6v5M12 7v6m-3-3h6',
  'M3 20h18M5 16v-5h3v5zM11 16V4h3v12zM17 16V8h3v8z',
  'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
)
const outbound = (name, url) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + url + '">' + name + '</a>'

const meus = 'https://meususdigital.saude.gov.br/login',
  faq = 'https://www.gov.br/saude/pt-br/composicao/saps/dignidade-menstrual/faq/',
  pharma =
    'https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular/publicacoes/farmacias_credenciadas_pfpb_atualizada.xlsx/view',
  ubs = 'https://saude.sorocaba.sp.gov.br/destaques/unidades-basicas-de-saude/',
  upa = 'https://saude.sorocaba.sp.gov.br/destaques/pronto-atendimento-odontologico/',
  hospital = 'https://saude.sorocaba.sp.gov.br/wp-content/uploads/2026/01/planodetrabalhosantalucinda.pdf',
  when =
    'https://www.gov.br/saude/pt-br/assuntos/noticias/2025/outubro/ubs-ou-upa-saiba-quando-procurar-a-unidade-mais-proxima-de-voce'
const painItems = (a) => a.filter((e) => Number(e.pain) > 0),
  impacted = (a) => a.filter((e) => !['Sem impacto', 'Não informado', ''].includes(e.impact)),
  avgPain = (a) => {
    let v = a.filter((e) => e.pain !== '' && e.pain != null)
    return v.length
      ? (v.reduce((r, e) => r + Number(e.pain), 0) / v.length).toFixed(1).replace('.', ',') + '/10'
      : 'Sem escala'
  },
  monthsOf = (a) => [...new Set(a.map((e) => e.date.slice(0, 7)))].sort(),
  shortMonth = (m) => months[Number(m.slice(5)) - 1].slice(0, 3) + '/' + m.slice(2, 4)
function careTop(side) {
  return (
    '<div class="top">' +
    card(
      '<div class="stack"><b class="kicker">Minha jornada no SUS</b><h2>Passaporte de saúde</h2><p>Escolha os sintomas, exames e dúvidas que quer levar à UBS.</p><div class="row wrap">' +
        btn('Preparar consulta', 'prepare()', 'btn', 4) +
        link('Ver jornada', 'go(10)') +
        '</div></div>' +
        img('pasta', 'art'),
      'passport',
    ) +
    side +
    '</div>'
  )
}
function quickLinks() {
  let shortcuts = [
    ['Dispositivos', 3, 'go(3)'],
    ['Diário', 1, 'openHistory()'],
    ['Meus registros', 4, 'go(4)'],
  ]
  return (
    '<div class="shortcuts">' +
    [
      ['Encontrar unidade', 21, 'findUnits()'],
      ...s.order.map((i) => shortcuts[i]),
      ['Rede de apoio', 5, 'go(5)'],
      ['Perfil', 6, 'go(6)'],
    ]
      .map(([t, i, f]) => btn('<span class="icon">' + ic(i) + '</span>' + t, f, 'shortcut'))
      .join('') +
    '</div>'
  )
}
function bars(data) {
  let max = Math.max(...data.map((d) => d[1]), 1)
  return (
    '<div class="barbox">' +
    data
      .map(
        ([n, v]) =>
          '<div><b>' +
          num(v) +
          '</b><i style="height:' +
          Math.max(2, (v * 67) / max) +
          'px"></i><small>' +
          esc(n) +
          '</small></div>',
      )
      .join('') +
    '</div>'
  )
}
let careRange = 3
function rangeList(n) {
  return Array.from({ length: n }, (_, j) =>
    iso(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - n + j, 1)).slice(0, 7),
  )
}
function careSelect(i) {
  careRange = [3, 6, 12][i]
  render()
}
function careChart() {
  let mm = rangeList(careRange),
    a = s.events.filter((e) => mm.includes(e.date.slice(0, 7))),
    pain = painItems(a),
    repeat = monthsOf(pain).length,
    impact = days(impacted(a)),
    work = days(a.filter((e) => e.impact === 'Trabalho interrompido'))
  return card(
    '<div class="between wrap">' +
      glassHead(11, 'HERA Care') +
      tabs(['3 meses', '6 meses', '12 meses'], [3, 6, 12].indexOf(careRange), 'careSelect') +
      '</div><div class="grid analysis"><div class="stack"><h3>' +
      (repeat > 1
        ? 'Você registrou dor em ' + repeat + ' meses diferentes'
        : a.length
          ? 'Seu diário no período'
          : 'Comece um diário de sintomas') +
      '</h3><p>' +
      (a.length
        ? days(pain) +
          ' dias com dor e ' +
          impact +
          ' com impacto na rotina. ' +
          (work
            ? 'Em ' +
              work +
              (work === 1 ? ' dia, você interrompeu' : ' dias, você interrompeu') +
              ' o trabalho. '
            : '') +
          (repeat > 1 || impact
            ? 'Leve esses registros à equipe da sua UBS para conversar sobre o que mudou.'
            : '')
        : 'Anote quando o sintoma começou e como interferiu no dia.') +
      '</p><div class="row wrap">' +
      btn('Ver análise completa', 'go(12)', 'btn') +
      link('Conferir datas', 'reviewDates()') +
      btn('Preparar resumo', 'carePass()', 'pill') +
      '</div></div><div class="stack mini"><b>Episódios registrados por mês</b>' +
      bars(mm.map((m) => [shortMonth(m), a.filter((e) => e.date.startsWith(m)).length])) +
      '<small>Zero indica ausência de registros. Resumo por regras, sem diagnóstico.</small></div></div>',
  )
}
function reviewDates() {
  let mm = rangeList(careRange)
  pop(
    'Registros do período',
    eventList(s.events.filter((e) => mm.includes(e.date.slice(0, 7))).sort(sortDate)),
  )
}
function carePass() {
  start = rangeList(careRange)[0] + '-01'
  end = today
  sym = ''
  chosen = filtered().map((e) => e.id)
  options = { pain: true, impact: true, duration: true }
  go(9)
}
function docChecks() {
  return (
    '<h3>Outros documentos</h3>' +
    (s.docs
      .map((d, i) =>
        d.date >= start && d.date <= end
          ? check(
              esc(d.name) +
                ' · ' +
                fmt(d.date) +
                (d.structured ? ' · título, categoria e data' : ' · inclui o texto'),
              'doc' + i,
            )
          : '',
      )
      .join('') || '<small>Adicione documentos em Exames.</small>')
  )
}
function extendPass(lines, a, has) {
  let mm = monthsOf(a),
    graph = mm.map((m) => [shortMonth(m), a.filter((e) => e.date.startsWith(m)).length])
  pdfBars = graph
  let more = []
  if (has('pain'))
    more.push('Dias com dor: ' + days(painItems(a)) + ' | Intensidade média informada: ' + avgPain(a))
  if (has('impact'))
    more.push('Dias de trabalho interrompido: ' + days(a.filter((e) => e.impact === 'Trabalho interrompido')))
  if (has('flow'))
    more.push(
      'Dias com fluxo anotado: ' + days(a.filter((e) => ['Leve', 'Moderado', 'Intenso'].includes(e.flow))),
    )
  more.push('Exames selecionados: ' + s.exams.filter((e, i) => has('x' + i)).length)
  if (graph.length) more.push('Registros por mês: ' + graph.map(([m, v]) => m + ' (' + v + ')').join(', '))
  if ($('#meds').value.trim()) more.push('Medicamentos relatados: ' + $('#meds').value.trim())
  s.docs.forEach((d, i) => {
    if (has('doc' + i))
      more.push(d.category + ' - ' + fmt(d.date) + ' - ' + d.name + (d.structured ? '' : ' - ' + d.text))
  })
  lines.push(...more, '')
  $('#summaries').innerHTML = graph.length
    ? '<b>Evolução dos registros selecionados</b>' + bars(graph)
    : '<small>Sem episódios selecionados.</small>'
}
const places = [
  ['UBS', 'UBS Márcia Mendes', 'Rua José Augusto Rabello Júnior, 91', ubs],
  ['UBS', 'UBS Simus', 'Alameda dos Lírios, 327', ubs],
  ['UBS', 'UBS São Guilherme', 'Rua Belmiro Moreira Soares, 11', ubs],
  ['UPA', 'UPA Zona Leste', 'Rua Cel. Nogueira Padilha, 2585', upa],
  ['UPA', 'UPA Éden', 'Rua Miguel José Gimenez, 4235', upa],
  ['UPA', 'UPA Zona Oeste', 'Av. General Carneiro, 1670', upa],
  ['Hospital', 'Hospital Santa Lucinda', 'Rua Cláudio Manoel da Costa, 57', hospital],
  ['Maternidade', 'Maternidade do Hospital Santa Lucinda', 'Rua Cláudio Manoel da Costa, 57', hospital],
]
const unitTypes = ['UBS', 'UPA', 'Hospital', 'Maternidade'],
  serviceText = [
    'Atendimento de rotina, acompanhamento de sintomas, prevenção e pré-natal. Confirme qual UBS atende seu endereço.',
    'Atendimento de urgência que precisa de avaliação imediata. Em situação de emergência, ligue para o SAMU 192.',
    'Atendimento hospitalar. Serviços e acesso por encaminhamento variam. Confirme com a rede local.',
    'Para o parto, confirme a maternidade de referência com a equipe do pré-natal.',
  ]
let unitType = 0
function findUnits() {
  pop(
    'Onde buscar atendimento?',
    tabs(unitTypes, unitType, 'switchUnit') +
      '<p>' +
      serviceText[unitType] +
      '</p>' +
      field(
        'Cidade ou bairro para busca no mapa',
        'local',
        s.city || 'Sorocaba, SP',
        'text',
        'id="area" oninput="locations()" maxlength="70"',
      ) +
      '<div id="locations" class="stack"></div><small>Ao abrir o mapa, a busca será enviada ao Google e poderá incluir serviços privados. Confirme a referência, o horário e o acesso pelo SUS. O HERA não consulta vagas.</small>' +
      outbound('Rede de saúde no Meu SUS Digital', meus) +
      outbound('UBS ou UPA? Ministério da Saúde', when),
  )
  locations()
}
function switchUnit(i) {
  let a = $('#area').value
  unitType = i
  findUnits()
  $('#area').value = a
  locations()
}
function mapLink(q) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)
}
function locations() {
  let q = $('#area').value.trim(),
    t = unitTypes[unitType]
  $('#locations').innerHTML =
    outbound('Buscar ' + t + ' no mapa', mapLink(t + ' SUS ' + q)) +
    (clean(q).includes('sorocaba')
      ? '<b>Exemplos em Sorocaba, SP</b>' +
        places
          .filter((x) => x[0] === t)
          .map(
            ([k, n, a, u]) =>
              '<div class="soft stack mini"><b>' +
              n +
              '</b>' +
              a +
              '<div class="row">' +
              outbound('Abrir mapa', mapLink(n + ' ' + a + ' Sorocaba SP')) +
              outbound(k === 'UPA' ? 'Endereços do atendimento odontológico' : 'Fonte municipal', u) +
              '</div></div>',
          )
          .join('')
      : '')
}
const steps = [
  'Documento com foto e CPF, se disponíveis',
  'Cartão SUS ou Meu SUS Digital, se disponível',
  'Exames, receitas e encaminhamentos anteriores',
  'Medicamentos em uso e perguntas para a equipe',
]
function journey() {
  return (
    title(
      'Minha jornada SUS',
      'Organize sua próxima consulta e acompanhe os retornos.',
      btn('Encontrar unidade', 'findUnits()', 'btn', 21),
    ) +
    '<div class="stack home">' +
    careTop(
      card(
        '<h2>Antes de sair</h2>' +
          steps
            .map((t, i) =>
              check(t, 'step' + i, s.prep[i]).replace(
                '<input',
                '<input onchange="s.prep[' + i + ']=this.checked;save()"',
              ),
            )
            .join('') +
          '<small>Lista sugerida. Confirme as orientações da unidade.</small>',
      ),
    ).replace(link('Ver jornada', 'go(10)'), '') +
    '<div class="grid">' +
    tracking() +
    medicationPanel() +
    card(
      '<h2>Serviços e orientações</h2>' +
        unitTypes
          .map(
            (t, i) =>
              '<details><summary>' +
              t +
              '</summary><p>' +
              serviceText[i] +
              '</p>' +
              link('Procurar unidade', 'unitType=' + i + ';findUnits()') +
              '</details>',
          )
          .join('') +
        outbound('Abrir Meu SUS Digital', meus) +
        outbound('Como escolher entre UBS e UPA', when) +
        link('Dignidade Menstrual', 'need()'),
    ) +
    '</div>' +
    careChart() +
    '</div>'
  )
}
const statusList = ['Aguardando', 'Agendado', 'Concluído']
function trackForm(i = -1) {
  let d = s.follow[i] || {}
  pop(
    'Acompanhamento pessoal',
    form(
      '<input type="hidden" name="i" value="' +
        i +
        '">' +
        sel('Tipo', 'kind', ['Consulta', 'Encaminhamento', 'Exame', 'Retorno'], d.kind) +
        field('Descrição', 'name', d.name, 'text', 'required maxlength="65"') +
        sel('Situação informada por você', 'status', statusList, d.status) +
        field('Data de atendimento ou lembrete', 'date', d.date || today, 'date', 'required') +
        field('Unidade e observações', 'place', d.place, 'text', 'maxlength="120"') +
        '<small>Lembretes aparecem no HERA ao abrir o painel. Nenhuma consulta será agendada no SUS.</small>',
      'storeTrack',
    ) + (i >= 0 ? link('Excluir acompanhamento', 'dropTrack(' + i + ')') : ''),
  )
}
function storeTrack({ i, ...x }) {
  s.follow[i < 0 ? s.follow.length : +i] = x
  finish('Acompanhamento atualizado')
}
function dropTrack(i) {
  if (confirm('Excluir o acompanhamento pessoal?')) {
    s.follow.splice(i, 1)
    finish('Acompanhamento removido')
  }
}
function tracks() {
  return s.follow.map((x, i) => ({ ...x, i })).sort((a, b) => a.date.localeCompare(b.date))
}
function tracking() {
  return card(
    '<div class="between wrap"><h2>Consultas e encaminhamentos</h2>' +
      btn('Adicionar', 'trackForm()', 'pill', 7) +
      '</div><small>Informações pessoais, sem conexão com a fila oficial.</small>' +
      tracks()
        .map(
          (d) =>
            '<button class="line stack mini" onclick="trackForm(' +
            d.i +
            ')"><b>' +
            esc(d.name) +
            '</b><small>' +
            d.kind +
            ' · ' +
            fmt(d.date) +
            ' · ' +
            d.status +
            '</small>' +
            esc(d.place) +
            '</button>',
        )
        .join(''),
  )
}
function reminderPanel() {
  let d = tracks().find((x) => x.status !== 'Concluído')
  return d
    ? card(
        '<div class="row"><span class="icon">' +
          ic(1) +
          '</span><div><h3>' +
          esc(d.name) +
          '</h3><small>' +
          fmt(d.date) +
          ' · ' +
          d.status +
          ' · Lembrete pessoal</small></div></div>' +
          btn('Ver jornada', 'go(10)', 'pill'),
        'between wrap',
      )
    : ''
}
function need() {
  pop(
    'Acesso a absorventes',
    '<h3>Programa Dignidade Menstrual</h3><p>Confira os critérios do programa federal. Quem tem direito pode obter a autorização pelo Meu SUS Digital ou com apoio de uma UBS.</p><p>Leve a autorização digital ou impressa e documento oficial com foto e CPF a uma Farmácia Popular credenciada. Confirme a disponibilidade antes de sair.</p>' +
      outbound(
        'Consultar quem tem direito',
        'https://sisaps.saude.gov.br/sistemas/dignidademenstrual/docs/manual/beneficiarias/',
      ) +
      outbound('Abrir Meu SUS Digital', meus) +
      outbound('Lista oficial de farmácias credenciadas', pharma) +
      outbound('Perguntas frequentes do Ministério da Saúde', faq) +
      btn('Localizar UBS', 'unitType=0;findUnits()', 'pill'),
  )
}

let pdfBars = []
function pageBrand(i, n) {
  let stream =
    '0.99 0.92 0.95 rg 0 772 595 70 re f\n0.55 0.04 0.23 rg BT /F1 20 Tf 42 799 Td (HERA    |    Passaporte de saúde) Tj ET\n'
  stream +=
    '0.36 0.2 0.3 rg BT /F1 10 Tf 42 35 Td (Registro pessoal    /    Sem vínculo oficial com o SUS) Tj ET\nBT /F1 10 Tf 510 35 Td (' +
    (i + 1) +
    ' de ' +
    n +
    ') Tj ET\n'
  if (i || !pdfBars.length) return stream
  let subset = pdfBars.slice(-12),
    max = Math.max(...subset.map((a) => a[1])),
    w = 510 / subset.length
  stream +=
    'BT /F1 11 Tf 42 746 Td (Episódios selecionados por mês com registro' +
    (pdfBars.length > 12 ? ' - últimos 12 meses com registro' : '') +
    ') Tj ET\n'
  subset.forEach(([m, v], k) => {
    let x = 42 + k * w,
      h = (42 * v) / max
    stream +=
      '0.81 0.1 0.36 rg ' +
      x +
      ' 680 ' +
      Math.min(64, w - 6) +
      ' ' +
      h +
      ' re f\n0.24 0.12 0.18 rg BT /F1 9 Tf ' +
      x +
      ' ' +
      (685 + h) +
      ' Td (' +
      v +
      ') Tj ET\nBT /F1 9 Tf ' +
      x +
      ' 665 Td (' +
      m +
      ') Tj ET\n'
  })
  return stream
}
