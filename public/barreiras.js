const contributionLabels = {
  symptoms: 'Sintomas estruturados e impacto na rotina',
  waits: 'Tempos de espera e situação dos pedidos',
  barriers: 'Barreiras de acesso',
  phase: 'Fase registrada no diário',
  age: 'Faixa etária',
  place: 'Município e estado',
  dignity: 'Dignidade menstrual',
}
async function publicHealthConsent(page = 1) {
  try {
    const c = await api('contribution?page=' + page)
    const names = (a) => a.map((k) => contributionLabels[k]).join(', ') || 'Nenhuma autorização'
    pop(
      'Contribuir para a saúde pública',
      '<form class="stack" id="contribution"><p>Você decide se quer participar do observatório da HERA. Gestores veem grupos protegidos. Suas escolhas valem também para registros anteriores e podem ser revogadas a qualquer momento.</p><small>A contagem antiga por cidade e mês continua separada no perfil. A fase depende também de autorizar sintomas. Idade e município apenas detalham contribuições autorizadas. Nada disso é obrigatório.</small>' +
        Object.entries(contributionLabels)
          .map(([key, name]) => check(name, key, c.purposes.includes(key)))
          .join('') +
        '<div id="townOpt"></div><p role="alert"></p><button class="btn">Salvar autorizações</button>' +
        btn('Revogar todas do observatório', 'revokeContributions()', 'pill') +
        '<details ' +
        (page > 1 ? 'open' : '') +
        '><summary>Histórico de decisões</summary>' +
        (c.history
          .map(
            (h) =>
              '<p>' +
              susTime(h.at) +
              ' · v' +
              h.version +
              ' · ' +
              esc(h.policy) +
              '</p><small>' +
              names(h.purposes) +
              '</small>',
          )
          .join('') || 'Sem decisões anteriores.') +
        susPager({ page, size: 10, total: c.version }, (p) => 'publicHealthConsent(' + p + ')') +
        '</details></form>',
    )
    const f = $('#contribution'),
      town = $('#townOpt')
    f.dataset.version = c.version
    let list
    async function place() {
      town.hidden = !f.elements.place.checked
      if (town.hidden || list) return
      town.textContent = 'Consultando municípios…'
      try {
        const { cities } = await api('sus/cities')
        list = cities.map((t) => ({ ...t, label: t.name + ' · ' + t.uf }))
        town.innerHTML =
          field(
            'Município para as estatísticas',
            'town',
            list.find((t) => t.id === c.municipality)?.label || '',
            'text',
            'list="townCodes" autocomplete="off"',
          ) + '<datalist id="townCodes"></datalist>'
        const suggest = () => {
          const q = clean(f.elements.town.value)
          town.querySelector('datalist').innerHTML = list
            .filter((t) => clean(t.label).includes(q))
            .slice(0, 60)
            .map((t) => '<option value="' + esc(t.label) + '"></option>')
            .join('')
        }
        f.elements.town.oninput = suggest
        suggest()
      } catch {
        town.textContent = 'Municípios indisponíveis. Você pode desmarcar esta opção.'
      }
    }
    f.elements.place.onchange = place
    place()
    f.onsubmit = (e) => {
      e.preventDefault()
      const purposes = Object.keys(contributionLabels).filter((k) => f.elements[k].checked)
      const municipality = purposes.includes('place')
        ? list?.find((t) => clean(t.label) === clean(f.elements.town.value.trim()))?.id
        : null
      if (municipality === undefined)
        return (f.querySelector('[role=alert]').textContent = 'Escolha o município com UF na lista.')
      saveContribution(f, purposes, municipality)
    }
  } catch (e) {
    toast(e.message)
  }
}
function revokeContributions() {
  saveContribution($('#contribution'), [], null)
}
async function saveContribution(f, purposes, municipality) {
  try {
    await api('contribution', { version: Number(f.dataset.version), purposes, municipality })
    if (f.isConnected) {
      dlg.close()
      toast('Autorizações atualizadas.')
    }
  } catch (e) {
    f.querySelector('[role=alert]').textContent = e.message
  }
}
const barrierChoices = [
  'Dificuldade financeira',
  'Transporte',
  'Distância da unidade',
  'Impossibilidade de faltar ao trabalho',
  'Falta de alguém para cuidar dos filhos',
  'Dificuldade de contato',
  'Falta de documentação',
  'Tempo de espera',
  'Indisponibilidade de atendimento',
  'Dificuldade de acessibilidade',
  'Dificuldade de acesso digital',
  'Outras dificuldades',
  'Não encontrei dificuldades',
  'Prefiro não responder',
]
const extraQuestions = [
  'Precisou procurar atendimento particular?',
  'Precisou se deslocar para outro município?',
  'Precisou faltar ao trabalho ou aos estudos?',
  'Precisou interromper a busca pelo atendimento?',
  'Precisou adiar algum exame?',
]
const dignityQuestions = [
  'Teve dificuldade de acesso a absorventes?',
  'Teve dificuldade financeira para comprar os produtos?',
  'Conhece o Programa Dignidade Menstrual?',
  'Teve dificuldade para obter os produtos do programa?',
  'Gostaria de apoio para acessar os produtos?',
]
const barrierButton = (id) => btn('HERA Barreiras', "answerSurvey('" + id + "')", 'pill', 5)
async function answerSurvey(stepId) {
  const path = stepId ? 'sus/barrier' : 'dignity'
  try {
    const x = await api(path + (stepId ? '?stepId=' + stepId : ''))
    const qs = stepId ? extraQuestions : dignityQuestions
    pop(
      stepId ? 'HERA Barreiras' : 'Dignidade menstrual',
      '<form id="survey" class="stack"><p>Responder é opcional. O uso em estatísticas depende das suas autorizações no perfil.</p>' +
        (stepId
          ? '<h3>Você encontrou alguma dificuldade para conseguir atendimento?</h3><small>Marque as opções que se aplicam a esta etapa.</small>' +
            barrierChoices.map((t, i) => check(t, 'b' + i, x.choices.includes(i))).join('')
          : '<small>Registro de ' + x.month + ' · Não é uma solicitação de benefício ou doação.</small>') +
        '<div class="stack" id="extraQuestions"><h3>Perguntas opcionais</h3>' +
        qs
          .map((q, i) => sel(q, 'q' + i, ['Pular', 'Sim', 'Não', 'Prefiro não responder'], x.answers[i]))
          .join('') +
        '</div>' +
        '<p role="alert"></p><button class="btn">Salvar respostas</button>' +
        (stepId && !x.removed
          ? '<button type="button" class="pill" id="removeBarrier">Excluir respostas</button>'
          : '') +
        '</form>',
    )
    const f = $('#survey'),
      checks = [...f.querySelectorAll('input')]
    const sync = () => {
      if (stepId) f.querySelector('#extraQuestions').hidden = checks[13].checked
    }
    checks.forEach(
      (box, i) =>
        (box.onchange = () => {
          if (box.checked)
            checks.forEach((b, j) => {
              if (i !== j && (i >= 12 || j >= 12)) b.checked = false
            })
          sync()
        }),
    )
    sync()
    async function submit(removed) {
      const answers = qs.map((_, i) => {
        const a = f.elements['q' + i].value
        return a === 'Pular' || removed || checks[13]?.checked ? '' : a
      })
      const body = { version: x.version, answers }
      if (stepId) {
        const choices = removed ? [] : checks.flatMap((b, i) => (b.checked ? [i] : []))
        if (!removed && !choices.length)
          return (f.querySelector('[role=alert]').textContent = 'Escolha uma resposta ou feche sem salvar.')
        Object.assign(body, { stepId, choices, removed })
      }
      try {
        await api(path, body)
        if (f.isConnected) {
          dlg.close()
          toast(removed ? 'Respostas excluídas.' : 'Respostas salvas.')
          if (stepId) {
            const report = document.querySelector('[data-sus-report="' + stepId + '"]')
            if (report) report.hidden = removed && report.dataset.waiting !== 'true'
            if (!removed) Net.barriers(stepId, body.choices)
          }
        }
      } catch (e) {
        f.querySelector('[role=alert]').textContent = e.message
      }
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      submit(false)
    }
    if ($('#removeBarrier'))
      $('#removeBarrier').onclick = () => {
        if (confirm('Excluir as respostas desta etapa?')) submit(true)
      }
  } catch (e) {
    toast(e.message)
  }
}
