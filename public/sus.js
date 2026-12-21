paths.push(
  'M3 21V5h18v16H3M9 21v-5h6v5M12 7v6m-3-3h6',
  'M3 20h18M5 16v-5h3v5zM11 16V4h3v12zM17 16V8h3v8z',
  'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  'M12 7v10m-5-5h10M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z',
  'M12 12C3 12 3 2 8 3c3 0 4 4 4 9 0-9 10-9 9-4 0 3-4 4-9 4 9 0 9 10 4 9-3 0-4-4-4-9 0 9-10 9-9 4 0-3 4-4 9-4Z',
  'M6 18 18 6M8 6h10v10',
)
const outbound = (name, url) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + url + '">' + name + '</a>'

const meus = 'https://meususdigital.saude.gov.br/login',
  faq = 'https://www.gov.br/saude/pt-br/composicao/saps/dignidade-menstrual/faq/',
  pharma =
    'https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular/publicacoes/farmacias_credenciadas_pfpb_atualizada.xlsx/view',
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
const homeShortcuts = [
  ['Dispositivos', 3, 'go(3)'],
  ['Diário', 1, 'openHistory()'],
  ['Meus registros', 4, 'go(4)'],
  ['Registrar sintomas', 7, 'edit()'],
  ['Passaporte de saúde', 4, 'prepare()'],
  ['Sentimentos', 5, 'Feelings.panel()'],
  ['HERA Care', 11, 'go(12)'],
  ['Jornada no SUS', 19, 'go(10)'],
  ['Registrar medição', 3, 'deviceQuickRecord()'],
]
function quickLinks(experience) {
  const favorites = Experience.shortcutOrder().filter((i) =>
    i !== 2 && i !== 4 && i !== 7 && (i !== 5 || !experience.showFeelings))
  const shortcuts = experience.essential ? [...new Set([3, 8, ...favorites])] : favorites
  return (
    '<section class="homeActions" aria-labelledby="homeActionsTitle"><h2 id="homeActionsTitle">Ações rápidas</h2>' +
    '<div class="shortcuts">' +
    [
      ...(experience.essential ? [] : [['Registrar', 7, 'Experience.registerPanel()']]),
      ...shortcuts.map((i) => homeShortcuts[i]),
      ...(experience.essential ? [['Mais registros', 7, 'Experience.registerPanel()']] : []),
    ].map(([label, icon, action]) =>
      btn(ic(icon) + '<span>' + label + '</span>', action, 'shortcut')).join('') +
    '</div><div class="row wrap homeLinks">' +
    (favorites.includes(0) ? '' : link('Dispositivos', 'go(3)')) +
    (favorites.includes(6) ? '' : link('HERA Care', 'go(12)')) +
    link('Personalizar meu início', 'Experience.customizeHome()') +
    '</div></section>'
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
  examIds = []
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
  if (has('frequency')) {
    const types = new Set(
      a.map((e) => e.type).filter((t) => !['', 'Relato livre', 'Menstruação', 'Sem dor'].includes(t.trim())),
    )
    for (const t of types) {
      const matches = a.filter((e) => e.type === t)
      more.push(t + ' | Episódios: ' + matches.length + ' | Dias: ' + days(matches))
    }
  }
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
  lines.push(...more, '')
  $('#summaries').innerHTML = graph.length
    ? '<b>Evolução dos registros selecionados</b>' + bars(graph)
    : '<small>Sem episódios selecionados.</small>'
}
const steps = [
  'Documento com foto e CPF, se disponíveis',
  'Cartão SUS ou Meu SUS Digital, se disponível',
  'Exames, receitas e encaminhamentos anteriores',
  'Medicamentos em uso e perguntas para a equipe',
]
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
    '<div class="between wrap"><h2>Acompanhamentos rápidos</h2>' +
      btn('Adicionar', 'trackForm()', 'pill', 7) +
      '</div><small>Registros avulsos. Para acompanhar os dias de espera, crie uma jornada e informe a data do pedido.</small>' +
      tracks()
        .map(
          (d) =>
            '<button class="line stack mini" onclick="trackForm(' +
            d.i +
            ')"><b>' +
            esc(d.name) +
            '</b><small>' +
            esc(d.kind) +
            ' · ' +
            fmt(d.date) +
            ' · ' +
            d.status +
            '</small>' +
            esc(d.place) +
            '</button>' +
            link('Usar como início de jornada', 'journeyEditor(false,' + d.i + ')'),
        )
        .join(''),
  )
}
function reminderPanel() {
  const d = tracks().find((x) => x.status !== 'Concluído')
  const pickups = s.medications.filter((row) => !row.archived && row.nextPickup && row.nextPickup <= add(today, 7))
    .sort((a, b) => a.nextPickup.localeCompare(b.nextPickup))
  const appointment = d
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
  const medication = pickups.length ? card(
    '<h3>Retiradas informadas</h3><ul>' + pickups.map((row) => '<li>' + esc(row.name) + ' · ' +
      fmt(row.nextPickup) + (row.nextPickup < today ? ' · data já passou' : '') + '</li>').join('') + '</ul>',
  ) : ''
  return appointment + medication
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
      btn('Localizar UBS', 'findUnits(&quot;UBS&quot;)', 'pill'),
  )
}

let pdfBars = []
function pageBrand(i, n) {
  let stream = personalPdfBrand('Passaporte de saúde', i, n)
  if (i || !pdfBars.length) return stream
  let subset = pdfBars.slice(-12),
    max = Math.max(1, ...subset.map((a) => a[1])),
    w = 453 / subset.length
  stream +=
    'BT /F1 11 Tf 85 700 Td (' +
    (pdfBars.devices || 'Episódios selecionados por mês com registro') +
    (pdfBars.length > 12 ? ' - últimos 12 meses com registro' : '') +
    ') Tj ET\n'
  subset.forEach(([m, v], k) => {
    let x = 85 + k * w,
      h = (23 * v) / max
    stream +=
      '0.81 0.1 0.36 rg ' +
      x +
      ' 664 ' +
      Math.min(64, w - 6) +
      ' ' +
      h +
      ' re f\n0.24 0.12 0.18 rg BT /F1 9 Tf ' +
      x +
      ' ' +
      (668 + h) +
      ' Td (' +
      v +
      ') Tj ET\nBT /F1 9 Tf ' +
      x +
      ' 651 Td (' +
      m +
      ') Tj ET\n'
  })
  return stream
}
