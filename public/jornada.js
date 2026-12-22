const susPrograms = [
  [
    'Meu SUS Digital',
    'Veja como consultar os registros que a rede enviou ao aplicativo oficial.',
    'composicao/seidigi/meususdigital/perguntas-e-respostas/cidadao/',
  ],
  [
    'Dignidade Menstrual',
    'Confira os critérios do programa e como obter a autorização para retirar absorventes em farmácias credenciadas.',
    'composicao/saps/dignidade-menstrual',
  ],
  [
    'Farmácia Popular',
    'Consulte a lista de produtos, os documentos exigidos e as farmácias participantes.',
    'composicao/sectics/farmacia-popular',
  ],
  [
    'Saúde da mulher',
    'Conheça os cuidados oferecidos nas diferentes fases da vida e converse com a equipe da sua unidade.',
    'assuntos/saude-de-a-a-z/s/saude-da-mulher',
  ],
  [
    'Planejamento reprodutivo',
    'Conheça os métodos contraceptivos e leve suas dúvidas e preferências à equipe de saúde.',
    'assuntos/saude-de-a-a-z/s/saude-da-mulher/saude-sexual-e-reprodutiva/contracepcao',
  ],
  [
    'Pré-natal',
    'Saiba como iniciar o acompanhamento da gestação e o que conversar nas consultas.',
    'assuntos/saude-de-a-a-z/g/gravidez/pre-natal/pre-natal/',
  ],
  [
    'Saúde mental',
    'Entenda o acolhimento nos Centros de Atenção Psicossocial (CAPS) e como buscar apoio.',
    'composicao/saes/desmad/raps/caps/caps',
  ],
  [
    'Atenção básica',
    'Conheça a atenção primária e confirme com a rede municipal qual unidade acompanha seu endereço.',
    'composicao/saps/atencao-primaria',
  ],
]
function susRights() {
  pop(
    'Direitos e programas',
    '<p>Consulte os requisitos diretamente nos canais oficiais. A HERA não solicita sua senha gov.br nem garante benefícios ou vagas.</p>' +
      susPrograms
        .map(
          ([name, description, path]) =>
            '<details><summary>' +
            name +
            '</summary><p>' +
            description +
            '</p>' +
            outbound('Consultar ' + name, 'https://www.gov.br/saude/pt-br/' + path) +
            '</details>',
        )
        .join('') +
      '<small>Ministério da Saúde · Fontes consultadas em 19/12/2026</small>' +
      link('Acesso a absorventes', 'need()'),
  )
}
const susStates = ['Ativa', 'Finalizada', 'Arquivada']
const susDate = (d) => fmt(d.slice(0, 10))
const susTime = (d) =>
  new Date(d).toLocaleString('pt-BR', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' })
const susArea = (label, k, v = '', max = 1200) =>
  '<label>' +
  label +
  '<textarea name="' +
  k +
  '" maxlength="' +
  max +
  '" spellcheck="false" autocomplete="off">' +
  esc(v) +
  '</textarea></label>'
const susWhere = (x) => [x.specialty, x.unit].filter(Boolean).map(esc).join(' · ')
const susNote =
  '<small>Registros pessoais atualizados por você. Não há sincronização com o SUS, posição oficial na fila ou previsão de atendimento.</small>'
function homeJourney() {
  return card(
    '<div class="homeSusMotif" aria-hidden="true"><span></span><span></span><span></span>' +
      ic(22) +
      '</div>' +
      '<div class="stack homeSusText"><h2>Jornada SUS</h2>' +
      '<div id="homeJourneyStatus" aria-live="polite"><p>Consultando suas jornadas…</p></div>' +
      '<div class="row wrap homeSusActions">' +
      btn('Ver minha jornada', 'go(10)', 'btn', 24) +
      link('Preparar consulta', 'prepare()') +
      '</div></div>',
    'homeSus',
  )
}
async function loadHomeJourney() {
  const status = $('#homeJourneyStatus')
  if (!status) return
  try {
    const { items } = await api('sus/journeys?status=Ativa')
    if (!status.isConnected) return
    const latest = items[0]
    status.innerHTML = latest
      ? '<p><strong>' +
        esc(latest.title) +
        '</strong></p><p>' +
        esc(latest.detail.next || latest.upcoming?.name || 'Registre o próximo passo') +
        '</p><small>Informações registradas por você</small>'
      : '<p>Nenhuma jornada ativa. Abra a Jornada SUS para registrar seu próximo passo.</p>'
  } catch {
    if (status.isConnected) status.innerHTML = '<p>Não foi possível consultar suas jornadas agora.</p>'
  }
}
function journey() {
  return (
    title(
      'Minha jornada SUS',
      'Organize as etapas do seu atendimento, da primeira anotação ao retorno.',
      btn('Encontrar unidade', 'findUnits()', 'btn', 21),
    ) +
    '<div class="stack susPage">' +
    '<div role="navigation" aria-label="Ferramentas do SUS" class="susMenu">' +
    btn('Jornadas', 'loadJourneys()', 'pill', 1) +
    btn('Minha espera', 'loadWaits()', 'pill', 20) +
    btn('Dignidade menstrual', 'answerSurvey()', 'pill', 5) +
    btn('Direitos e programas', 'susRights()', 'pill', 4) +
    btn('Passaporte', 'prepare()', 'pill', 19) +
    '</div>' +
    '<div id="susContent" class="stack" tabindex="-1"></div>' +
    '<div class="grid">' +
    tracking() +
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
        '<small>Lista geral. Cada jornada também pode ter sua própria lista de preparo.</small>' +
        link('Preparar consulta', 'prepare()'),
    ) +
    medicationPanel() +
    card(
      '<h2>Meus registros</h2><p>Veja sua evolução e escolha os dados que quer levar à consulta.</p>' +
        btn('Abrir HERA Care e HERA AI', 'go(12)', 'pill', 11) +
        link('Exames do HERA Vision', 'go(4)') +
        outbound('Abrir Meu SUS Digital', meus) +
        outbound('Como escolher entre UBS e UPA', when),
    ) +
    '</div></div>'
  )
}
async function susLoad(path, draw) {
  const node = $('#susContent')
  if (!node) return
  const token = (node.token = Symbol())
  node.innerHTML = '<div class="careLoading" role="status">Consultando seus registros…</div>'
  try {
    const data = await api('sus/' + path)
    if (!node.isConnected || node.token !== token) return
    node.current = null
    node.reportSteps = data.steps || data.items || []
    node.innerHTML = draw(data, node)
    Experience.enterScreen(node)
    if (node.getBoundingClientRect().top < 0) node.scrollIntoView()
    const heading = node.querySelector('h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  } catch (e) {
    if (node.isConnected && node.token === token)
      node.innerHTML = card(
        '<p role="alert">' + esc(e.message) + '</p>' + btn('Voltar às jornadas', 'loadJourneys()', 'pill'),
      )
  }
}
function susPager({ page, size, total }, fn) {
  return total > size
    ? '<div class="between">' +
        (page > 1 ? btn('Anterior', fn(page - 1), 'pill') : '') +
        '<small>' +
        page +
        ' / ' +
        Math.ceil(total / size) +
        '</small>' +
        (page * size < total ? btn('Próxima', fn(page + 1), 'pill') : '') +
        '</div>'
    : ''
}
function loadJourneys(filter = 0, p = 1) {
  return susLoad('journeys?page=' + p + '&status=' + susStates[filter], (data) => {
    const intro = card(
      '<div class="susHero"><div class="stack mini"><h2>Organize seu atendimento</h2><p>Acompanhe consultas, exames e encaminhamentos em uma linha do tempo.</p>' +
        btn('Nova jornada', 'journeyEditor(false)', 'btn', 7) +
        '</div>' +
        img('pasta', 'susArt') +
        '</div>' +
        susNote,
      'stack susIntro',
    )
    return (
      (data.items.length ? '' : intro) +
      '<div class="between wrap"><h2>Minhas jornadas</h2>' +
      tabs(['Ativas', 'Finalizadas', 'Arquivadas'], filter, 'loadJourneys') +
      '</div>' +
      (data.items.length
        ? '<div class="grid">' +
          data.items
            .map((j) =>
              card(
                '<div class="between wrap"><span class="tag">' +
                  j.status +
                  '</span><small>' +
                  careQty(j.count, 'etapa') +
                  '</small></div><h3>' +
                  esc(j.title) +
                  '</h3><small>' +
                  susWhere(j.detail) +
                  '</small>' +
                  '<progress aria-label="Etapas encerradas" max="' +
                  Math.max(1, j.count) +
                  '" value="' +
                  (j.count - j.open) +
                  '"></progress><small>' +
                  (j.count - j.open) +
                  ' de ' +
                  j.count +
                  ' etapas encerradas</small>' +
                  (filter === 0
                    ? '<div class="soft stack mini"><b>Próxima ação</b>' +
                      esc(j.detail.next || j.upcoming?.name || 'Registre o próximo passo') +
                      (j.upcoming?.reminder
                        ? '<small>Lembrete · ' +
                          susDate(j.upcoming.reminder) +
                          ' · ' +
                          esc(j.upcoming.name) +
                          '</small>'
                        : '') +
                      (j.upcoming?.scheduled
                        ? '<small>Agendamento · ' + susDate(j.upcoming.scheduled) + '</small>'
                        : '') +
                      '</div>'
                    : '') +
                  btn('Abrir jornada', "openJourney('" + j.id + "')", 'pill', 1),
              ),
            )
            .join('') +
          '</div>'
        : card(
            '<h3>' +
              ['Comece quando precisar', 'Nenhuma jornada finalizada', 'Nenhuma jornada arquivada'][filter] +
              '</h3><p>' +
              (filter
                ? 'Use as opções da jornada para mudar a situação.'
                : 'Crie uma jornada para cada necessidade. Os acompanhamentos rápidos continuam abaixo.') +
              '</p>',
          )) +
      susPager(data, (n) => 'loadJourneys(' + filter + ',' + n + ')') +
      (data.items.length ? intro : '')
    )
  })
}
const currentSus = () => $('#susContent')?.current
const susVersion = (j) => ({ id: j.id, version: j.version })
function susForm(t, html, submit, label = 'Salvar') {
  pop(
    t,
    '<form class="stack susForm">' +
      html +
      '<p role="alert"></p><button class="btn">' +
      label +
      '</button></form>',
  )
  const f = dlg.querySelector('form')
  f.onsubmit = async (e) => {
    e.preventDefault()
    const b = f.querySelector('button.btn')
    if (b.disabled) return
    b.disabled = true
    try {
      await saving
      if (dirty) throw Error('Aguarde a sincronização dos seus registros.')
      const result = await submit(Object.fromEntries(new FormData(f)), f)
      if (!f.isConnected || !dlg.open) return
      dlg.close()
      await openJourney(result.id)
    } catch (err) {
      f.querySelector('[role=alert]').textContent = err.message
    } finally {
      b.disabled = false
    }
  }
}
function journeyEditor(edit = true, legacyIndex = -1) {
  const legacy = s.follow[legacyIndex]
  const j = edit ? currentSus() : null,
    d =
      j?.detail ||
      (legacy
        ? { note: [legacy.kind, fmt(legacy.date), legacy.status, legacy.place].filter(Boolean).join(' · ') }
        : {})
  const item = (x = {}) =>
    '<div class="susTask row"><input type="checkbox" aria-label="Item concluído" ' +
    (x.done ? 'checked' : '') +
    '><input maxlength="160" aria-label="Item da lista" value="' +
    esc(x.text) +
    '" placeholder="Ex. Separar documentos">' +
    btn(ic(8), 'this.parentNode.remove()', 'icon" aria-label="Retirar item') +
    '</div>'
  susForm(
    j ? 'Editar jornada' : 'Nova jornada',
    (legacy
      ? '<small>Confira a cópia. O registro rápido será mantido. Informe as datas na etapa correspondente.</small>'
      : '') +
      field('Título', 'title', j?.title || legacy?.name, 'text', 'maxlength="100" required') +
      field('Especialidade', 'specialty', d.specialty, 'text', 'maxlength="100"') +
      field('Unidade', 'unit', d.unit, 'text', 'maxlength="160"') +
      field('Próxima ação', 'next', d.next, 'text', 'maxlength="240"') +
      susArea('Observações privadas', 'note', d.note) +
      '<details><summary>Associar sintomas e exames</summary><small>Estes vínculos não são exportados automaticamente.</small><div class="aiItems">' +
      (s.events
        .map((e) => check(fmt(e.date) + ' · ' + esc(e.type), 'ev' + e.id, d.eventIds?.includes(e.id)))
        .join('') || '<p>Sem registros no diário.</p>') +
      '</div><div class="aiItems">' +
      (s.exams
        .map((e, i) =>
          check(
            fmt(e.date) + ' · ' + esc(e.name + ' ' + e.value + ' ' + e.unit),
            'ex' + i,
            d.examKeys?.includes(e.stableId),
          ),
        )
        .join('') || '<p>Sem exames confirmados.</p>') +
      '</div></details>' +
      '<h3>Lista de preparo</h3><div class="stack mini" id="susTasks">' +
      (d.checklist || []).map(item).join('') +
      '</div><button type="button" id="susAdd" class="pill">Novo item</button>',
    (x, f) =>
      api('sus/journeys', {
        ...(j ? susVersion(j) : {}),
        title: x.title,
        unit: x.unit,
        specialty: x.specialty,
        note: x.note,
        next: x.next,
        revision,
        eventIds: s.events.filter((e) => x['ev' + e.id]).map((e) => e.id),
        examKeys: s.exams.filter((_, i) => x['ex' + i]).map((e) => e.stableId),
        checklist: [...f.querySelectorAll('.susTask')]
          .map((row) => ({ text: row.children[1].value.trim(), done: row.children[0].checked }))
          .filter((t) => t.text),
      }),
  )
  $('#susAdd').onclick = () => {
    if ($('#susTasks').children.length < 40) {
      $('#susTasks').insertAdjacentHTML('beforeend', item())
      $('#susTasks').lastChild.children[1].focus()
    }
  }
}
function susStatus(status) {
  const j = currentSus()
  susForm(
    'Alterar situação',
    '<p>' +
      esc(j.title) +
      ' · ' +
      status +
      '</p><p>Apenas jornadas ativas participam de Minha espera. Você poderá reabrir esta jornada.</p>',
    () => api('sus/status', { ...susVersion(j), status }),
    'Confirmar',
  )
}
function susTimeline(j) {
  const active = j.status === 'Ativa'
  return (
    '<h2>Linha do tempo</h2>' +
    (j.steps.length
      ? '<ol class="susLine">' +
        j.steps
          .map((v, i) => {
            const a = v.detail.after,
              parent = j.steps.find((x) => x.id === v.detail.from)
            const after = a
              ? [
                  ['Orientações recebidas', a.guidance],
                  ['Exames solicitados', a.exams],
                  ['Encaminhamentos', a.referral],
                  ['Medicamentos prescritos informados', a.prescribed],
                  ['Pendências', a.pending],
                  ['Retorno', a.returnDate ? fmt(a.returnDate) : ''],
                ]
                  .filter((x) => x[1])
                  .map(([t, val]) => '<p><b>' + t + '</b> · ' + esc(val) + '</p>')
                  .join('')
              : ''
            return (
              '<li><span class="icon">' +
              ic(v.kind === 'Exame' ? 12 : v.attended ? 5 : 1) +
              '</span>' +
              card(
                '<small>' +
                  fmt(v.requested) +
                  ' · ' +
                  v.kind +
                  '</small><h3>' +
                  esc(v.name) +
                  '</h3><b>' +
                  v.status +
                  '</b>' +
                  (parent ? '<small>Após ' + esc(parent.name) + '</small>' : '') +
                  susStepDates(v) +
                  barrierButton(v.id) +
                  susReportButton(v, active) +
                  calendarButton(v, active) +
                  (active && !v.closed && !v.attended
                    ? ['appointment', 'request', 'task']
                        .map((k, i) =>
                          btn(
                            ['Compartilhar compromisso', 'Pedir companhia', 'Dividir tarefa'][i],
                            "Net.sus('" + v.id + "','" + k + "','" + (v.scheduled || '') + "')",
                            'pill',
                          ),
                        )
                        .join('')
                    : '') +
                  (v.detail.note ? '<p>' + esc(v.detail.note) + '</p>' : '') +
                  (after ? '<details><summary>Após a consulta</summary>' + after + '</details>' : '') +
                  (active
                    ? '<div class="row wrap">' +
                      btn('Editar etapa', 'stepEditor(' + i + ')', 'pill') +
                      (['Consulta', 'Retorno'].includes(v.kind)
                        ? link('Após a consulta', 'stepEditor(' + i + ',true)')
                        : '') +
                      '</div>' +
                      (v.attended
                        ? '<div class="row wrap">' +
                          ['Exame', 'Encaminhamento', 'Retorno']
                            .map((k) =>
                              link('Criar ' + k.toLowerCase(), 'stepEditor(-1,false,' + i + ",'" + k + "')"),
                            )
                            .join('') +
                          '</div>'
                        : '')
                    : ''),
              ) +
              '</li>'
            )
          })
          .join('') +
        '</ol>'
      : card('<p>Registre a necessidade inicial ou uma solicitação que já fez.</p>'))
  )
}
function susStepDates(v) {
  return (
    '<small>' +
    susWhere(v) +
    '</small>' +
    [
      ['Agendamento', v.scheduled],
      ['Atendimento', v.attended],
      [v.outcome, v.closed],
      ['Lembrete pessoal', v.reminder],
    ]
      .filter((x) => x[1])
      .map(([label, d]) => '<p>' + label + ' · ' + fmt(d) + '</p>')
      .join('') +
    susRightNotice(v.overdueRight) +
    '<small>Atualizado em ' +
    susTime(v.updatedAt) +
    '</small>'
  )
}
function susRightNotice(rule) {
  if (!rule) return ''
  return (
    '<div class="soft"><strong>Prazo informado ultrapassado</strong><p>' +
    careQty(rule.elapsed, 'dia') +
    ' desde ' +
    fmt(rule.start) +
    ', conforme a data que você informou.</p><p>' +
    esc(rule.description) +
    ' <a href="' +
    esc(rule.source) +
    '" target="_blank" rel="noopener noreferrer">Consultar a lei</a>.</p>' +
    '<p>Confirme as datas e a orientação com sua equipe de saúde. Você pode procurar a UBS, ligar para a Ouvidoria do SUS no <a href="tel:136">136</a> ou buscar a Defensoria Pública.</p></div>'
  )
}
function linkedRecords(j) {
  const events = s.events.filter((e) => j.detail.eventIds.includes(e.id))
  const exams = s.exams.flatMap((e, i) => (j.detail.examKeys.includes(e.stableId) ? [i] : []))
  return { events, exams }
}
function openJourney(id, p = 1) {
  return susLoad('journeys/' + id + '?page=' + p, (j, node) => {
    node.current = j
    const d = j.detail,
      active = j.status === 'Ativa'
    const { events, exams } = linkedRecords(j)
    return (
      '<div class="between wrap">' +
      link('Todas as jornadas', 'loadJourneys()') +
      '<span class="tag">' +
      j.status +
      '</span></div>' +
      card(
        '<div class="between wrap"><h2>' +
          esc(j.title) +
          '</h2>' +
          (active ? link('Editar jornada', 'journeyEditor()') : '') +
          '</div><small>' +
          susWhere(d) +
          '</small>' +
          (d.next ? '<div class="soft"><b>Próxima ação</b><p>' + esc(d.next) + '</p></div>' : '') +
          (d.note
            ? '<details><summary>Observações privadas</summary><p>' + esc(d.note) + '</p></details>'
            : '') +
          (active ? btn('Registrar etapa', 'stepEditor()', 'btn', 7) : '') +
          susNote,
      ) +
      '<div class="grid"><div class="stack">' +
      susTimeline(j) +
      '</div><div class="stack">' +
      card(
        '<h2>Preparo para consulta</h2>' +
          (d.checklist.length
            ? d.checklist
                .map((t) => '<p>' + (t.done ? '✓ Concluído' : 'Pendente') + ' · ' + esc(t.text) + '</p>')
                .join('')
            : '<small>Crie uma lista na edição da jornada.</small>') +
          (active ? link('Editar lista de preparo', 'journeyEditor()') : '') +
          '<details><summary>Registros associados (' +
          (events.length + exams.length) +
          ')</summary>' +
          events.map((v) => '<p>' + fmt(v.date) + ' · ' + esc(v.type) + '</p>').join('') +
          exams
            .map(
              (i) =>
                '<p>' +
                fmt(s.exams[i].date) +
                ' · ' +
                esc(s.exams[i].name + ' ' + s.exams[i].value + ' ' + s.exams[i].unit) +
                '</p>',
            )
            .join('') +
          '</details>' +
          (events.length + exams.length < d.eventIds.length + d.examKeys.length
            ? '<small>Um vínculo não está mais disponível. Confira antes de editar.</small>'
            : '') +
          '<small>Os itens associados serão marcados para revisão. Escolha os detalhes que deseja levar.</small>' +
          btn('Revisar no Passaporte', 'susPrepare(false)', 'btn', 4) +
          btn('Preparar com HERA AI', 'susPrepare(true)', 'pill', 11) +
          link('Abrir HERA Vision', 'go(4)'),
      ) +
      card(
        '<h2>Histórico de alterações</h2>' +
          j.changes
            .map(
              (c) =>
                '<p>' +
                esc(c.description) +
                '<br><small>' +
                susTime(c.at) +
                ' · versão ' +
                c.version +
                '</small></p>',
            )
            .join('') +
          susPager({ ...j, total: j.version }, (n) => "openJourney('" + j.id + "'," + n + ')') +
          '<div class="row wrap">' +
          susStates
            .map((st, i) =>
              st === j.status
                ? ''
                : btn(['Reabrir', 'Finalizar', 'Arquivar'][i], "susStatus('" + st + "')", 'pill'),
            )
            .join('') +
          '</div>',
      ) +
      '</div></div>'
    )
  })
}
function susPrepare(ai) {
  const { events, exams } = linkedRecords(currentSus())
  if (!ai) {
    start = ''
    end = today
    sym = ''
    options = {}
    chosen = events.map((e) => e.id)
    examIds = exams
    return go(9)
  }
  go(12, { events, exams })
}
async function susCare({ events, exams }) {
  const dates = [...events.map((e) => e.date), ...exams.map((i) => s.exams[i].date)].sort()
  if (dates.length) {
    $('#carePeriod').value = 'custom'
    careChoose('custom')
    $('[name=careStart]').value = dates[0]
    Experience.syncDate($('[name=careStart]'))
  }
  const node = $('#careData')
  await loadCare()
  if (!node.isConnected || !$('#heraAI')) return
  $('#heraAI').scrollIntoView()
  if (!$('#aiGoal')) return
  $('#aiGoal').value = 'consultation'
  for (const name of [...events.map((e) => 'aiE' + e.id), ...exams.map((i) => 'aiX' + i)]) {
    const box = $('#aiSelection [name="' + name + '"]')
    if (box) box.checked = true
  }
  $('#aiGoal').focus()
}
function stepEditor(index = -1, post = false, origin = -1, kind = 'Necessidade') {
  const j = currentSus(),
    v = j.steps[index],
    parent = j.steps[origin],
    base = v || parent || j.detail
  const after = v?.detail.after || {},
    source = parent?.detail.after
  const when = parent?.attended || v?.requested || today
  const scheduledAt = v?.scheduled || (kind === 'Retorno' ? source?.returnDate : '') || ''
  const title =
    v?.name ||
    ({ Exame: source?.exams, Encaminhamento: source?.referral, Retorno: 'Retorno' }[kind] || '').slice(0, 100)
  susForm(
    post ? 'Após a consulta' : v ? 'Editar etapa' : 'Registrar etapa',
    sel(
      'Tipo de etapa',
      'kind',
      ['Necessidade', 'Consulta', 'Encaminhamento', 'Exame', 'Retorno', 'Tratamento'],
      v?.kind || kind,
    ) +
      field('Descrição', 'name', title, 'text', 'required maxlength="100"') +
      field('Especialidade', 'specialty', base.specialty, 'text', 'maxlength="100"') +
      field('Unidade', 'unit', base.unit, 'text', 'maxlength="160"') +
      field('Data do pedido', 'requested', when, 'date', 'required max="' + today + '"') +
      '<fieldset class="stack" id="susLegal"><legend>Prazos legais no SUS</legend>' +
      '<small>Preencha apenas com informações do seu pedido ou laudo. A HERA usa as datas que você informa. A orientação oficial vem da equipe de saúde.</small>' +
      '<label><input type="checkbox" name="oncologyRequest"' +
      (v?.detail.legal?.oncologyRequest ? ' checked' : '') +
      '> O pedido médico fundamentado indica suspeita principal de câncer e solicita exames para esclarecer o diagnóstico.</label>' +
      field(
        'Data do diagnóstico no laudo patológico, para o primeiro tratamento',
        'pathologyDate',
        v?.detail.legal?.pathologyDate || '',
        'date',
        'max="' + today + '"',
      ) +
      '</fieldset>' +
      field('Lembrete pessoal', 'reminder', v?.reminder || '', 'date') +
      '<small>O lembrete aparece na jornada.</small>' +
      '<details class="stack" id="susProgress"' +
      (post || scheduledAt || v?.attended || v?.closed ? ' open' : '') +
      '><summary>Já agendou, realizou ou encerrou?</summary>' +
      field('Agendamento informado', 'scheduled', scheduledAt, 'date') +
      field(
        'Data de realização',
        'attended',
        v?.attended || (post ? today : ''),
        'date',
        'max="' + today + '"',
      ) +
      sel(
        'Encerramento sem atendimento',
        'outcome',
        ['Não se aplica', 'Cancelada', 'Interrompida'],
        post ? 'Não se aplica' : v?.outcome,
      ) +
      field('Data de encerramento', 'closed', v?.closed || '', 'date', 'max="' + today + '"') +
      '<small>Preencha a realização somente depois do atendimento. Ela encerra a espera e retira o lembrete.</small>' +
      '</details>' +
      susArea('Observações privadas', 'note', v?.detail.note) +
      '<fieldset class="stack" id="afterCare"><legend>Após a consulta</legend><small>Registre somente o que recebeu da equipe. A HERA não gera prescrições.</small>' +
      susArea('Orientações recebidas', 'guidance', after.guidance) +
      susArea('Exames solicitados', 'exams', after.exams, 600) +
      susArea('Encaminhamentos recebidos', 'referral', after.referral, 600) +
      susArea('Medicamentos prescritos conforme seu relato', 'prescribed', after.prescribed, 600) +
      field('Data do retorno', 'returnDate', after.returnDate || '', 'date') +
      susArea('Pendências', 'pending', after.pending, 600) +
      '</fieldset>',
    (x, f) => {
      const outcome = x.outcome === 'Não se aplica' || x.kind === 'Necessidade' ? null : x.outcome
      const attended = outcome ? null : x.attended || null
      const detail = {
        guidance: x.guidance,
        exams: x.exams,
        referral: x.referral,
        prescribed: x.prescribed,
        returnDate: x.returnDate || null,
        pending: x.pending,
      }
      const hasAfter = Object.values(detail).some(Boolean)
      if (hasAfter && $('#afterCare').hidden)
        throw Error(
          'Para manter as informações após a consulta, informe a realização de uma consulta ou retorno.',
        )
      return api('sus/steps', {
        ...susVersion(j),
        stepId: v?.id,
        from: parent?.id || v?.detail.from,
        kind: x.kind,
        name: x.name,
        specialty: x.specialty,
        unit: x.unit,
        requested: x.requested,
        scheduled: x.kind === 'Necessidade' ? null : x.scheduled || null,
        attended,
        closed: outcome ? x.closed : null,
        outcome,
        reminder: attended || outcome ? null : x.reminder || null,
        note: x.note,
        legal: {
          oncologyRequest: ['Exame', 'Encaminhamento'].includes(x.kind) && f.elements.oncologyRequest.checked,
          pathologyDate: x.kind === 'Tratamento' ? x.pathologyDate || null : null,
        },
        after: hasAfter ? detail : undefined,
      })
    },
  )
  const f = dlg.querySelector('form'),
    el = f.elements
  function toggle() {
    el.scheduled.closest('.exDateField').hidden = el.kind.value === 'Necessidade'
    const initial = el.kind.value === 'Necessidade',
      closed = !initial && el.outcome.value !== 'Não se aplica'
    el.outcome.closest('label').hidden = initial
    el.closed.closest('.exDateField').hidden = !closed
    el.closed.closest('.exDateField').querySelector('[data-date-display]').required = closed
    el.attended.closest('.exDateField').hidden = closed
    el.reminder.closest('.exDateField').hidden = !!el.attended.value || closed
    const exam = ['Exame', 'Encaminhamento'].includes(el.kind.value)
    const treatment = el.kind.value === 'Tratamento'
    $('#susLegal').hidden = !exam && !treatment
    el.oncologyRequest.closest('label').hidden = !exam
    el.pathologyDate.closest('.exDateField').hidden = !treatment
    $('#afterCare').hidden = closed || !el.attended.value || !['Consulta', 'Retorno'].includes(el.kind.value)
  }
  f.oninput = toggle
  toggle()
  if (post) el.attended.closest('.exDateField').querySelector('[data-date-display]').focus()
}
function susReportButton(step, active) {
  const waiting = active && step.days !== null && !step.closed && !step.attended
  return (
    '<button type="button" class="pill" data-sus-report="' +
    esc(step.id) +
    '" data-waiting="' +
    waiting +
    '" onclick="openSusReport(this)"' +
    (waiting || step.hasBarrier ? '' : ' hidden') +
    '>Preparar relato para a ouvidoria</button>'
  )
}
async function openSusReport(button) {
  const step = $('#susContent')?.reportSteps.find((item) => item.id === button.dataset.susReport)
  if (!step) return
  try {
    const barrier = await api('sus/barrier?stepId=' + encodeURIComponent(step.id))
    if (!button.isConnected || dlg.open) return
    if (barrier.removed && button.dataset.waiting !== 'true') {
      button.hidden = true
      return toast('Não há barreira ativa nesta etapa.')
    }
    const choices = barrier.removed ? [] : barrier.choices.filter((i) => i < 12)
    const rule = step.overdueRight
    const draft = [
      'Solicito orientação sobre uma etapa do meu atendimento no SUS.',
      'Tipo de pedido: ' + step.kind,
      step.specialty && 'Especialidade: ' + step.specialty,
      step.unit && 'Unidade: ' + step.unit,
      'Data do pedido: ' + fmt(step.requested),
      step.days !== null && 'Espera registrada: ' + careQty(step.days, 'dia'),
      choices.length && 'Barreiras informadas: ' + choices.map((i) => barrierChoices[i]).join(', '),
      rule && 'Prazo de referência: ' + rule.description + ' Fonte: ' + rule.source,
    ]
      .filter(Boolean)
      .join('\n')
    const note = step.detail?.note
    pop(
      'Preparar relato para a ouvidoria',
      '<div class="stack" id="susReport"><p>Revise as informações que você registrou e edite o relato antes de copiar. A HERA não envia o texto.</p>' +
        susArea('Relato editável', 'report', draft, 8000) +
        (note
          ? check('Incluir observação privada desta etapa', 'includeReportNote', false) +
            '<div id="susReportNote" hidden>' +
            susArea('Observação opcional', 'reportNote', note) +
            '</div>'
          : '') +
        '<button type="button" class="btn" id="copySusReport">Copiar texto</button><p role="status"></p>' +
        '<p><a href="tel:136">Disque Saúde 136</a> · <a href="https://falabr.cgu.gov.br/" target="_blank" rel="noopener noreferrer">Fala.BR</a></p></div>',
    )
    const report = $('#susReport')
    const optional = report.querySelector('[name=includeReportNote]')
    if (optional)
      optional.onchange = () => {
        $('#susReportNote').hidden = !optional.checked
      }
    $('#copySusReport').onclick = async () => {
      const area = report.querySelector('[name=report]')
      const extra = optional?.checked ? report.querySelector('[name=reportNote]').value.trim() : ''
      const status = report.querySelector('[role=status]')
      try {
        await navigator.clipboard.writeText(area.value + (extra ? '\n\nObservação: ' + extra : ''))
        status.textContent = 'Texto copiado.'
      } catch {
        area.focus()
        area.select()
        status.textContent = 'A cópia automática está indisponível. Copie o texto selecionado manualmente.'
      }
    }
  } catch (e) {
    toast(e.message)
  }
}
function loadWaits(page = 1) {
  return susLoad(
    'waits?page=' + page,
    (d) =>
      card(
        '<h2>Minha espera</h2>' +
          susNote +
          '<div class="susStats">' +
          [
            [d.waiting, 'Em espera'],
            [d.completed, 'Realizados'],
            [d.longest ?? '—', 'Maior espera atual em dias'],
          ]
            .map(([n, t]) => '<div class="soft"><b>' + n + '</b><small>' + t + '</small></div>')
            .join('') +
          '</div><small>Encerradas sem atendimento · ' +
          d.ended +
          '</small><small>Somente jornadas ativas. Contamos dias corridos da solicitação até hoje, o atendimento ou o encerramento. O dia do pedido começa em zero.</small>',
      ) +
      (d.items.length
        ? '<div class="grid">' +
          d.items
            .map((v) =>
              card(
                '<small>' +
                  esc(v.title) +
                  ' · ' +
                  v.kind +
                  '</small><h3>' +
                  esc(v.name) +
                  '</h3><div class="between wrap"><span class="tag">' +
                  v.status +
                  '</span><b>' +
                  careQty(v.days, 'dia') +
                  ' de espera</b></div><p>Solicitação · ' +
                  fmt(v.requested) +
                  '</p>' +
                  susStepDates(v) +
                  barrierButton(v.id) +
                  susReportButton(v, true) +
                  calendarButton(v, true) +
                  (!v.closed && !v.attended
                    ? ['appointment', 'request', 'task']
                        .map((k, i) =>
                          btn(
                            ['Compartilhar compromisso', 'Pedir companhia', 'Dividir tarefa'][i],
                            "Net.sus('" + v.id + "','" + k + "','" + (v.scheduled || '') + "')",
                            'pill',
                          ),
                        )
                        .join('')
                    : '') +
                  btn('Ver jornada', "openJourney('" + v.journeyId + "')", 'pill'),
              ),
            )
            .join('') +
          '</div>'
        : card(
            '<h3>Sem solicitações em jornadas ativas</h3><p>Registre a data de uma consulta, exame, encaminhamento ou retorno na linha do tempo.</p>' +
              link('Minhas jornadas', 'loadJourneys()'),
          )) +
      susPager(d, (n) => 'loadWaits(' + n + ')'),
  )
}
