// O navegador só conversa com a API da HERA. Cada prévia pertence ao cartão em tela.
function aiPanel(period) {
  const inside = (e) => period.start <= e.date && e.date <= period.end
  const events = s.events.filter(inside).sort(sortDate)
  const exams = s.exams
    .map((e, i) =>
      inside(e) ? check(fmt(e.date) + ' · ' + esc(e.name + ' · ' + e.value + ' ' + e.unit), 'aiX' + i) : '',
    )
    .join('')
  return card(
    '<div id="heraAI" class="stack"><div class="careWelcome"><div><b class="kicker">Escrita local</b><h2>HERA AI</h2>' +
      '<small id="aiHealth" role="status">Verificando disponibilidade…</small></div>' +
      img('hearts', 'careFlower') +
      '</div>' +
      '<p>Escolha o que quer contar. Você revisa o texto antes de levá-lo à consulta.</p><b>' +
      careDates(period) +
      '</b>' +
      (!events.length && !exams
        ? '<p>Escolha um período com registros ou adicione um episódio para começar.</p>'
        : '<div class="stack" id="aiSelection" onchange="aiReset()"><label>O que deseja fazer?<select id="aiGoal">' +
          '<option value="summary">Gerar meu resumo</option><option value="consultation">Preparar minha consulta</option><option value="explain">Entender meus registros</option></select></label>' +
          (events.length
            ? '<h3>Episódios</h3><div class="aiItems">' +
              events.map((e) => check(fmt(e.date) + ' · ' + esc(e.type), 'aiE' + e.id)).join('') +
              '</div><b>Detalhes opcionais</b>' +
              check('Intensidade da dor', 'aiPain') +
              check('Duração', 'aiDuration') +
              check('Impacto na rotina', 'aiImpact')
            : '') +
          (exams ? '<h3>Exames confirmados</h3><div class="aiItems">' + exams + '</div>' : '') +
          '</div>' +
          '<small>Somente os itens marcados. Nenhum relato livre, nota privada, imagem ou documento original é enviado ao modelo.</small>' +
          btn('Conferir seleção', 'aiPreview()', 'pill') +
          '<div class="stack" id="aiStep" aria-live="polite"></div>') +
      '</div>',
  )
}
async function aiHealth() {
  const node = $('#aiHealth')
  if (!node) return
  const state = await api('ai/health').catch(() => null)
  node.textContent = state?.available
    ? 'IA local disponível'
    : 'IA indisponível · O resumo por regras continua disponível.'
}
function aiReset(message = '') {
  const node = $('#aiStep')
  if (!node) return
  node.controller?.abort()
  node.controller = null
  node.generating = false
  node.preview = null
  node.textContent = message
}
function aiCurrent(node, controller) {
  return node.isConnected && node.controller === controller && !controller.signal.aborted
}
function aiFail(node, controller, error) {
  if (aiCurrent(node, controller)) aiReset(error.message)
}
async function aiPreview() {
  aiReset()
  const node = $('#aiStep'),
    controller = (node.controller = new AbortController())
  const selected = (k) => $('#aiSelection [name="' + k + '"]')?.checked
  const selection = {
    goal: $('#aiGoal').value,
    revision,
    ...$('#careData').period,
    eventIds: s.events.filter((e) => selected('aiE' + e.id)).map((e) => e.id),
    examPositions: s.exams.flatMap((e, i) => (selected('aiX' + i) ? [i] : [])),
    fields: ['Pain', 'Impact', 'Duration'].filter((k) => selected('ai' + k)).map((k) => k.toLowerCase()),
  }
  if (!selection.eventIds.length && !selection.examPositions.length)
    return aiReset('Marque pelo menos um episódio ou exame.')
  if (selection.eventIds.length > 100 || selection.examPositions.length > 100)
    return aiReset('Escolha até 100 episódios e até 100 resultados de exames por vez.')
  if (dirty) return aiReset('Aguarde a sincronização do diário.')
  node.innerHTML = '<span role="status">Preparando a prévia…</span>'
  try {
    const data = await api('ai/preview', selection, 'POST', controller.signal)
    if (!aiCurrent(node, controller)) return
    const labels = {
      registros: 'Registros',
      dias: 'Dias',
      diasEmComum: 'Dias em comum do par mais frequente',
      avaliacoes: 'Avaliações de dor',
      duracoes: 'Durações',
      respostasSobreRotina: 'Respostas sobre a rotina',
      resultados: 'Resultados',
    }
    node.preview = { selection, data }
    const goal = $('#aiGoal').selectedOptions[0].textContent
    node.innerHTML =
      '<h3>Prévia dos dados selecionados</h3><div class="aiItems soft">' +
      data.records.map((v) => '<p>' + esc(v) + '</p>').join('') +
      '</div>' +
      '<small>O modelo local recebe o objetivo e as contagens abaixo. A HERA insere datas, rótulos e valores após validar o texto.</small><b>' +
      Object.entries(data.facts)
        .map(([k, n]) => esc(labels[k]) + ' · ' + n)
        .join(' / ') +
      '</b>' +
      (data.insufficient ? '<p>Sem dados comparáveis. Será usado o resumo por regras.</p>' : '') +
      '<label class="row"><input type="checkbox" id="aiConsent" onchange="aiConsentChanged(this)">Autorizo esta geração local com a seleção acima. Se a IA não responder, aceito o resumo por regras.</label>' +
      '<button type="button" class="btn" id="aiGenerate" disabled onclick="aiGenerateDraft()">' +
      esc(goal) +
      '</button>' +
      '<div id="aiProgress" role="status"></div><div class="stack" id="aiResult"></div>'
  } catch (err) {
    aiFail(node, controller, err)
  }
}
function aiConsentChanged(box) {
  if (!box.checked && $('#aiStep').generating) return aiReset('Geração cancelada.')
  $('#aiGenerate').disabled = !box.checked
}
async function aiGenerateDraft() {
  const node = $('#aiStep')
  if (!$('#aiConsent').checked || $('#aiGenerate').disabled) return
  const { selection, data } = node.preview
  const controller = (node.controller = new AbortController())
  node.generating = true
  $('#aiGenerate').disabled = true
  $('#aiProgress').innerHTML =
    '<div class="aiWorking">Preparando seu texto…</div>' +
    btn('Cancelar', "aiReset('Geração cancelada.')", 'pill')
  try {
    const result = await api(
      'ai/generate',
      { ...selection, ticket: data.ticket, expires: data.expires, consent: true },
      'POST',
      controller.signal,
    )
    if (!aiCurrent(node, controller)) return
    const generated = result.source === 'ollama'
    const messages = {
      insufficient: 'Faltam dados para comparar.',
      limit: 'Limite de gerações atingido.',
      busy: 'O modelo está ocupado.',
      timeout: 'O tempo de espera terminou.',
      invalid: 'Não foi possível verificar a resposta.',
      offline: 'IA local indisponível.',
    }
    node.generating = false
    $('#aiConsent').checked = false
    $('#aiConsent').disabled = true
    $('#aiProgress').textContent = generated
      ? 'Rascunho gerado por IA local · Revise antes de usar.'
      : (messages[result.reason] || 'IA indisponível.') + ' Resumo por regras do HERA Care.'
    $('#aiResult').innerHTML =
      '<label>Seu rascunho editável<textarea id="aiText" autocomplete="off" spellcheck="false"></textarea></label>' +
      '<small>Confira os registros na prévia. O rascunho não é salvo na conta. Alterar a seleção ou sair da tela descarta o texto.</small>' +
      btn('Levar ao Passaporte', 'aiPassport()', 'btn', 4) +
      link('Descartar', 'aiReset()')
    node.generated = generated
    $('#aiText').value = result.text
    $('#aiText').focus()
  } catch (err) {
    aiFail(node, controller, err)
  }
}
function aiPassport() {
  const text = $('#aiText').value.trim(),
    node = $('#aiStep')
  if (!text) return toast('Revise seu texto antes de continuar.')
  const x = node.preview.selection
  if (dirty || revision !== x.revision) return aiReset('Seus dados mudaram. Refaça a prévia.')
  const origin = node.generated ? 'Rascunho gerado por IA local' : 'Resumo por regras do HERA Care'
  carePrepare()
  for (const name of [
    ...x.eventIds.map((i) => 'e' + i),
    ...x.examPositions.map((i) => 'x' + i),
    ...x.fields,
  ]) {
    const box = $('main [name="' + name + '"]')
    if (box) box.checked = true
  }
  updateReport()
  editPassportDraft('HERA | Passaporte de saúde\n' + origin + '\n' + careDates(x) + '\n\n' + text)
}
