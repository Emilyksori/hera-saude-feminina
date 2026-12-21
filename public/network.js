// Dados de rede são uma projeção efêmera. Nunca entram em s, no diário ou no Passaporte.
const Net = (() => {
  const flags = {
    mood: 'Estado emocional',
    needs: 'Necessidades do dia',
    requests: 'Pedidos de ajuda',
    tasks: 'Tarefas',
    preferences: 'Preferências pessoais',
    wishes: 'Lista de desejos',
    moments: 'Cápsulas de carinho',
    calendar: 'Calendário compartilhado',
    visits: 'Consultas selecionadas do SUS',
    results: 'Exames selecionados',
    period: 'Informações menstruais',
    phase: 'Fase da vida',
    pregnancy: 'Gestação',
    sleep: 'Sono',
    energy: 'Energia',
    glucose: 'Glicose',
    pressure: 'Pressão arterial',
    heart: 'Frequência cardíaca',
    other: 'Outros indicadores',
    alerts: 'Alertas de saúde simulados',
    help: 'Pedidos de emergência manuais',
    profile: 'Ficha de emergência',
    preferred: 'Nome preferido',
    age: 'Idade',
    contacts: 'Contatos de emergência',
    allergies: 'Alergias',
    conditions: 'Condições de saúde',
    medication: 'Medicamentos',
    insulin: 'Uso de insulina',
    pregnant: 'Gestação na ficha',
    details: 'Informações relevantes',
    plan: 'Plano do profissional de saúde',
    latest: 'Últimas medições autorizadas',
  }
  const fields = Object.keys(flags).slice(Object.keys(flags).indexOf('preferred'), -1)
  for (const [code, label] of Object.entries(deviceLabels)) {
    flags['last_' + code] = label + ' · última leitura'
    flags['past_' + code] = label + ' · anteriores'
  }
  const types = {
    check: 'Como estou hoje',
    request: 'Pedido',
    task: 'Tarefa',
    appointment: 'Compromisso',
    help: 'Pedido de assistência',
    wish: 'Lista de desejos',
    preference: 'Preferências',
    moment: 'Cápsula de carinho',
    profile: 'Ficha de emergência',
    measurement: 'Medição',
    historical: 'Exame histórico',
    period: flags.period,
    phase: flags.phase,
    pregnancy: flags.pregnancy,
    privacy: 'Privacidade',
    response: 'Resposta',
    invite: 'Convite',
    simulation: 'Simulação',
    reading: 'Medição',
    exam: 'Exame selecionado',
  }
  const labels = {
    sent: 'Enviado',
    received: 'Recebido pelo aplicativo',
    seen: 'Visualizado',
    accepted: 'Aceito',
    going: 'A caminho',
    call: 'Vai ligar',
    later: 'Outro horário',
    refused: 'Recusado',
    custom: 'Resposta personalizada',
    started: 'Em andamento',
    done: 'Concluído',
    cancelled: 'Cancelado',
    deleted: 'Excluído',
    expired: 'Expirado',
    open: 'Criado',
    updated: 'Atualizado',
    removed: 'Acesso retirado',
    revoke: 'Vínculo revogado',
    resume: 'Retomado',
    pause: 'Pausado',
    policy: 'Permissões atualizadas',
    join: 'Participação confirmada',
    leave: 'Sessão encerrada',
    offer: 'Convite para simulação',
    assist: 'Assistência simulada confirmada',
    close: 'Simulação encerrada',
  }
  const ties = ['Mãe', 'Pai', 'Irmã', 'Irmão', 'Parceiro', 'Parceira', 'Amiga', 'Amigo', 'Filho', 'Filha', 'Cuidador', 'Cuidadora', 'Outro vínculo']
  const sharingPresets = {
    'Companhia': ['mood', 'needs'],
    'Apoio cotidiano': ['requests', 'tasks'],
    'Apoio à saúde': ['requests', 'calendar'],
    'Personalizado': [],
  }
  const moods = [
    'Feliz',
    'Tranquila',
    'Sensível',
    'Cansada',
    'Triste',
    'Ansiosa',
    'Irritada',
    'Sobrecarregada',
    'Com dor',
    'Desanimada',
    'Animada',
    'Preciso de apoio',
    'Outro sentimento',
  ]
  const needs = [
    'Companhia',
    'Um abraço',
    'Conversar',
    'Descansar',
    'Ficar sozinha',
    'Ajuda nas tarefas',
    'Ajuda com alimentação',
    'Sair um pouco',
    'Acompanhamento em consulta',
    'Transporte',
    'Uma surpresa',
    'Apenas ser ouvida',
    'Outro pedido',
  ]
  const help = [
    'Preciso que você me ligue',
    'Não estou me sentindo bem',
    'Preciso de transporte',
    'Preciso de companhia para buscar atendimento',
    'Preciso conversar',
    'Preciso de ajuda agora',
  ]
  const requests = [
    'Companhia',
    'Transporte',
    'Conversa',
    'Apoio emocional',
    'Ajuda doméstica',
    'Alimentação',
    'Busca de medicamentos',
    'Acompanhamento em consulta',
    'Cuidados com crianças',
    'Ajuda personalizada',
  ]
  const tasks = [
    'Buscar medicamentos',
    'Preparar uma refeição',
    'Acompanhar consulta',
    'Ajudar com transporte',
    'Cuidar das crianças',
    'Organizar documentos',
    'Fazer compras',
    'Ajudar nas tarefas domésticas',
    'Outra tarefa',
  ]
  const wishKinds = [
    'Flores',
    'Livros',
    'Roupas',
    'Acessórios',
    'Cosméticos',
    'Tecnologia',
    'Hobbies',
    'Alimentos',
    'Restaurantes',
    'Viagens',
    'Experiências',
    'Presentes artesanais',
    'Pequenos gestos',
    'Outros',
  ]
  let customBudget = '', giftCategory = '', giftOccasion = ''
  const giftIdeas = [
    { label: 'Preparar uma refeição', category: 'Gestos de cuidado', occasion: 'Dia a dia', cost: 0, preference: 'Comidas', detail: 'Combine o prato e confirme as restrições que a pessoa decidiu compartilhar.' },
    { label: 'Organizar uma tarde de leitura', category: 'Experiências', occasion: 'Dia a dia', cost: 0, preference: 'Livros', detail: 'Use um livro emprestado ou que a pessoa já tenha. Combine quanto tempo ela quer reservar.' },
    { label: 'Dividir uma tarefa', category: 'Gestos de cuidado', occasion: 'Dia a dia', cost: 0, detail: 'Ofereça uma tarefa inteira, como organizar os documentos ou buscar uma compra.' },
    { label: 'Combinar companhia ou transporte', category: 'Gestos de cuidado', occasion: 'Consulta', cost: 0, detail: 'Pergunte o horário e se a pessoa prefere companhia durante ou depois da consulta.' },
    { label: 'Escrever uma mensagem à mão', category: 'Gestos de cuidado', occasion: 'Celebração', cost: 0, preference: 'Forma favorita de receber carinho', detail: 'Escolha uma lembrança e diga por que ela foi importante.' },
    { label: 'Passear em um lugar de que gosta', category: 'Experiências', occasion: 'Celebração', cost: 0, preference: 'Lugares', detail: 'Combine antes e planeje um trajeto confortável para a pessoa.' },
    { label: 'Escolher flores', category: 'Presentes', occasion: 'Celebração', cost: 30, preference: 'Flores', detail: 'Confirme a variedade e o preço antes de decidir.' },
    { label: 'Uma lembrança de vocês dois', category: 'Experiências', occasion: 'Celebração', cost: 0, partner: true, detail: 'Relembrem um encontro marcante juntos, se ela quiser.' },
  ]
  const partnerTies = ['Parceiro', 'Parceira', 'Namorado ou namorada', 'Marido ou esposa', 'Companheiro ou companheira']
  const favorites = [
    'Comidas',
    'Doces',
    'Bebidas',
    'Flores',
    'Cores',
    'Filmes',
    'Séries',
    'Livros',
    'Hobbies',
    'Música',
    'Experiências',
    'Presentes desejados',
    'Restrições que quero compartilhar',
    'Necessidades do dia',
    'Restaurantes',
    'Lugares',
    'Atividades',
    'Não gosto',
    'Forma favorita de receber carinho',
  ]
  const envelopes = [
    'Abra quando estiver triste',
    'Abra quando sentir saudade',
    'Abra antes de uma consulta',
    'Abra quando precisar de coragem',
    'Abra quando tiver um dia difícil',
    'Abra quando precisar de um abraço',
    'Abra quando quiser sorrir',
  ]
  const scenarios = {
    target: 'Na meta fictícia',
    low: 'Glicose baixa',
    veryLow: 'Glicose muito baixa',
    high: 'Glicose elevada',
    falling: 'Queda rápida',
    offline: 'Sensor desconectado',
    old: 'Medição desatualizada',
    severe: 'Alteração grave com necessidade de auxílio',
  }
  const warning = 'SIMULAÇÃO — Dados sintéticos. Nenhum serviço de emergência foi acionado.'
  const emergency =
    '<div class="netUrgent"><b>A rede não substitui serviços de emergência.</b> Em uma emergência real, busque socorro sem esperar resposta. <a href="tel:192">Abrir discador · SAMU 192</a></div>'
  const host = location.hash.match(/^#convite=([a-f0-9]{24})$/i)
  let pending = host?.[1]
  if (pending) history.replaceState(null, '', '/')
  window.addEventListener('hashchange', () => {
    const invite = location.hash.match(/^#convite=([a-f0-9]{24})$/i)
    if (!invite) return
    history.replaceState(null, '', '/')
    if (s?.userId) inspect(invite[1]).catch((e) => toast(errorText(e)))
    else pending = invite[1]
  })
  const empty = () => ({ links: [], items: [], alerts: [], notices: [], codes: [], prefs: {} })
  let feed = empty(),
    focus = '',
    generation = 0,
    busy = false,
    offline = false,
    nPage = 1,
    section = 0,
    filter = '',
    lastNotice = '',
    calendar = '',
    budget = '',
    audible
  const stamp = (x) =>
    new Date(x).toLocaleString('pt-BR', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' })
  const idOf = (id) => feed.links.find((l) => l.id === id)
  const nick = (id) => esc(idOf(id)?.nick || 'Vínculo encerrado')
  const me = () => feed.links.filter((l) => l.mine && l.active)
  const attended = () => feed.links.filter((l) => !l.mine && l.managed && l.status === 'ACCEPTED')
  const action = (t, op, arg = '', c = 'pill', icon) =>
    `<button type="button" class="${c}" data-net="${op}" data-arg="${esc(arg)}">${icon != null ? ic(icon) : ''}${esc(t)}</button>`
  const primary = (t, op, arg, icon) => action(t, op, arg, 'btn', icon)
  const row = (...parts) => '<div class="row wrap netRow">' + parts.join('') + '</div>'
  const stack = (x) => '<div class="stack net">' + x + '</div>'
  const box = (heading, content, cls = '') => card('<h2>' + heading + '</h2>' + content, 'stack net ' + cls)
  const picture = (l) => {
    if (partnerTies.includes(l?.relation))
      return 'hearts'
    return l?.relation?.startsWith('Cuidador') ? 'pasta' : 'flower'
  }
  const chips = (a) => row(...a.map((v) => '<span class="tag">' + esc(v) + '</span>'))
  const select = (label, name, options, value) =>
    `<label>${esc(label)}<select name="${name}">${Object.entries(options)
      .map(
        ([k, v]) => `<option value="${esc(k)}" ${String(value) === k ? 'selected' : ''}>${esc(v)}</option>`,
      )
      .join('')}</select></label>`
  const validity = (until, short = false) => {
    const keep = Date.parse(until) > Date.now()
    return select(
      'Validade',
      'minutes',
      {
        ...(!short ? { 0: 'Até eu revogar', 10080: '7 dias', 43200: '30 dias' } : {}),
        15: '15 minutos',
        60: 'Uma hora',
        1440: '24 horas',
        ...(keep ? { keep: 'Manter até ' + stamp(until) } : {}),
      },
      keep ? 'keep' : short || until ? 60 : 0,
    )
  }
  const note = (label, k, value = '', lim = 500) =>
    `<label>${label}<textarea name="${k}" maxlength="${lim}">${esc(value)}</textarea></label>`
  const picker = (name, choices, checked = [], art = false) =>
    '<div class="netPick">' +
    choices
      .map(
        (t, i) =>
          `<label><input type="checkbox" name="${name}" value="${esc(t)}" ${checked.includes(t) ? 'checked' : ''}>${art ? ic([5, 1, 18, 3, 13, 16, 9, 8, 4, 2, 0, 5, 17][i % 13]) : ''}${esc(t)}</label>`,
      )
      .join('') +
    '</div>'
  const errorText = (e) =>
    !navigator.onLine || e instanceof TypeError ? 'Sem conexão. Não há confirmação de envio.' : e.message
  function show(t, body, submit, send = 'Salvar') {
    pop(
      esc(t),
      stack(
        submit
          ? `<form class="stack" id="netForm">${body}<p role="alert"></p><button class="btn" type="submit">${send}</button></form>`
          : body,
      ),
    )
    dlg.dataset.network = '1'
    const form = $('#netForm')
    if (form)
      form.onsubmit = async (e) => {
        e.preventDefault()
        const btn = form.querySelector('[type=submit]')
        if (btn.disabled) return
        btn.disabled = true
        const fd = new FormData(form)
        try {
          await submit(Object.fromEntries(fd), fd)
        } catch (err) {
          form.querySelector('[role=alert]').textContent = errorText(err)
          toast(errorText(err))
        } finally {
          btn.disabled = false
        }
      }
  }
  dlg.addEventListener('close', () => {
    if (!dlg.open && dlg.dataset.network) {
      delete dlg.dataset.network
      dlg.replaceChildren()
    }
  })
  const rest = (path, payload) => api('network/' + path, payload)
  const noticeBtn = () =>
    action(
      'Avisos' + (feed.notices.some((n) => !n.seen && !feed.prefs?.muted?.includes(n.category)) ? ' •' : ''),
      'notices',
      '',
      'pill',
      16,
    )
  const call = (x) => (x ? 'ATIVO' : 'PAUSADO')
  function cue() {
    const n = feed.notices[0]
    if (!n || lastNotice === n.id) return
    if (lastNotice && !n.seen && !feed.prefs?.muted?.includes(n.category)) {
      if (feed.prefs?.vibrate && navigator.vibrate) navigator.vibrate(90)
      if (feed.prefs?.sound && audible?.state === 'running') {
        const osc = audible.createOscillator(),
          g = audible.createGain()
        g.gain.value = 0.035
        osc.connect(g).connect(audible.destination)
        osc.start()
        osc.stop(audible.currentTime + 0.16)
      }
      toast('Sua rede tem uma atualização.')
    }
    lastNotice = n.id
  }
  function drop() {
    generation++
    feed = empty()
    relationships = []
    reviewed = undefined
    if (dlg.dataset.network || page === 8) {
      dlg.close()
      dlg.replaceChildren()
    }
    if ([5, 8].includes(page) && !Experience.booting()) main.replaceChildren()
  }
  function route(p) {
    if (p !== 8 && focus) {
      drop()
      focus = ''
      nPage = 1
      setTimeout(() => refresh(true), 0)
    }
    if (p === 0 && page !== 0) {
      nPage = 1
      setTimeout(() => refresh(true), 0)
    }
    if (p === 5) {
      section = 0
      nPage = 1
      setTimeout(() => refresh(true), 0)
    }
  }
  async function switchTo(id) {
    drop()
    focus = id
    nPage = 1
    calendar = ''
    budget = ''
    filter = ''
    sub = 0
    page = 8
    $('header').replaceChildren()
    if (!Experience.booting()) main.innerHTML = '<p role="status">Abrindo rede…</p>'
    await refresh(true)
    if (page === 8 && focus === id && !Experience.booting()) Experience.enterScreen(main.firstElementChild)
  }
  async function refresh(force = false) {
    if (!s.userId || !['COMPANION', 'USER'].includes(s.role)) return
    if ((busy || document.hidden) && !force) return
    const run = ++generation
    busy = true
    try {
      const summary = ![5, 8].includes(page) && !focus
      const url = 'network?page=' + nPage + (focus ? '&link=' + focus : summary ? '&summary=1' : '')
      const next = await api(url, undefined, 'GET', AbortSignal.timeout?.(9000))
      if (run !== generation) return
      const old =
        !focus && [5, 8].includes(page) && next.links.some((l) => !l.managed) ? await api('support') : []
      if (run !== generation) return
      if (
        page === 8 &&
        focus &&
        !next.links.some((l) => l.id === focus && l.managed && l.status === 'ACCEPTED')
      )
        return switchTo('')
      if (page === 8 && !focus) {
        const first = next.links.find((l) => !l.mine && l.managed && l.status === 'ACCEPTED')
        if (first) return switchTo(first.id)
      }
      const diff =
        JSON.stringify(next) !== JSON.stringify(feed) ||
        JSON.stringify(old) !== JSON.stringify(relationships) ||
        offline
      const lost = feed.links.some(
        (l) => l.active && !next.links.find((y) => y.id === l.id && y.active && y.version === l.version),
      )
      const gone = feed.items.some(
        (a) => !next.items.find((b) => b.id === a.id && b.status === a.status && b.changed === a.changed),
      )
      const expired = feed.alerts.some((a) => !next.alerts.some((b) => a.id === b.id && b.link === a.link))
      feed = next
      relationships = old
      offline = false
      if ((lost || gone || expired) && dlg.dataset.network) {
        dlg.close()
        dlg.replaceChildren()
      }
      if (diff || force) {
        if (
          [5, 8].includes(page) && !Experience.booting() &&
          !(page === 8 && sub === 4 && !force) &&
          !(document.activeElement?.closest('main form') && !lost && !force)
        )
          render()
        if (page === 0 && $('#networkHome')) $('#networkHome').outerHTML = homeBox()
        cue()
      }
      if (focus && idOf(focus)?.active) {
        for (const e of next.items.filter((r) => !r.received && r.status === 'open' && !r.body.fromPartner)) {
          if (run !== generation) break
          await rest('reply', { op: 'received', link: focus, id: e.id, version: e.version }).catch(() => {})
        }
        for (const a of next.alerts.filter((a) => !a.received && !a.closed)) {
          if (run !== generation) break
          await rest('training', { op: 'received', id: a.id, links: [focus] }).catch(() => {})
        }
      }
    } catch (e) {
      if (run !== generation) return
      offline = true
      drop()
      if ([5, 8].includes(page) && !Experience.booting()) render()
      if ($('#networkHome')) $('#networkHome').outerHTML = homeBox()
    } finally {
      busy = false
    }
  }
  async function init() {
    await refresh(true)
  }
  function ready() {
    if (pending) {
      const code = pending
      pending = ''
      setTimeout(() => inspect(code).catch((e) => toast(errorText(e))), 0)
    }
  }
  async function change(path, body, message = 'Rede atualizada') {
    const person = focus
    const result = await rest(path, body)
    if (person !== focus) return
    if (dlg.open) dlg.close()
    await refresh(true)
    toast(message)
    return result
  }
  const status = () =>
    offline
      ? '<div class="netUrgent" role="alert">Comunicação indisponível. Nenhum recebimento pode ser confirmado. ' +
        action('Reconectar', 'refresh') +
        '</div>'
      : ''
  const helpBtn = () => primary('Preciso de ajuda', 'compose', 'help', 5)
  function homeBox() {
    const open = feed.items.filter((r) => r.body.kind === 'help' && r.status === 'open' && !isExpired(r))
    return `<div id="networkHome" class="stack net" ${offline || open.length ? 'data-attention' : ''}>${status()}${open.map((r) => tile(r, true)).join('')}${row(action('Preciso de ajuda', 'compose', 'help', 'pill', 5), noticeBtn())}</div>`
  }
  const wait = () => action('Atualizar', 'refresh')
  const perms = (l = {}) =>
    `<p>O vínculo não concede acesso automático. Só escolhas marcadas e registros enviados a esta pessoa poderão ser vistos.</p>${sel('Vínculo', 'relation', ties, ties.includes(l.relation) ? l.relation : 'Outro vínculo')}${field('Outro vínculo personalizado', 'custom', l.relation && !ties.includes(l.relation) ? l.relation : '', 'text', 'maxlength="48"')}<div class="netPick">${Object.entries(
      flags,
    )
      .map(
        ([k, v]) =>
          (k === 'last_heart'
            ? '<b>Dispositivos · compartilha também leituras futuras enquanto autorizado. Anteriores inclui até 20 registros, sem a última leitura.</b>'
            : '') +
          (k === 'preferred' ? '<b>Campos da ficha · ative também Ficha de emergência</b>' : '') +
          `<label><input type="checkbox" name="scope" value="${k}" ${l.scopes?.includes(k) ? 'checked' : ''}>${v}</label>`,
      )
      .join(
        '',
      )}</div><small>Autorizar alertas não libera a glicose. O painel não monitora sua saúde. Localização não é coletada.</small>`
  function startInvite(replace = '') {
    show(
      'Quem você deseja convidar?',
      '<p>Passo 1 de 2 · Escolha o vínculo.</p><fieldset class="netInviteChoices"><legend>Vínculo</legend><div class="netInviteOptions">' +
        ties.map((relation, i) => '<label><input type="radio" name="relation" value="' + esc(relation) + '" required>' + ic(i % 4 === 0 ? 13 : 5) + esc(relation) + '</label>').join('') +
        '</div></fieldset>' + field('Se escolher outro vínculo, descreva aqui', 'custom', '', 'text', 'maxlength="48"'),
      (data) => {
        const relation = data.relation === ties.at(-1) ? data.custom.trim() : data.relation
        if (!relation) throw Error('Informe o vínculo personalizado.')
        return policy('', replace, relation)
      },
      'Continuar',
    )
  }
  function invitePresets() {
    return '<p>Passo 2 de 2 · Escolha um modelo e revise as permissões individuais.</p><fieldset class="netInviteChoices"><legend>Modelos de compartilhamento</legend><div class="netInviteOptions">' +
      Object.entries(sharingPresets).map(([label, scopes]) => '<label><input type="radio" name="sharePreset" value="' + esc(label) + '" ' +
        (label === 'Personalizado' ? 'checked' : '') + '><span><strong>' + label + '</strong><small>' +
        (scopes.length ? scopes.map((scope) => flags[scope]).join(' · ') : 'Escolha cada permissão diretamente.') +
        '</small></span></label>').join('') + '</div></fieldset>'
  }
  document.addEventListener('change', (event) => {
    const input = event.target
    if (!input.matches('dialog [name="sharePreset"]')) return
    const scopes = sharingPresets[input.value] || []
    if (input.value === 'Personalizado') return
    input.form.querySelectorAll('[name="scope"]').forEach((check) => {
      check.checked = scopes.includes(check.value)
    })
  })
  function policy(id, replace, chosen) {
    const l = idOf(id)
    if (!l && !chosen) return startInvite(replace)
    show(
      l ? 'Central de privacidade' : 'O que deseja compartilhar?',
      (l ? `<b>${esc(l.nick)} · ${esc(l.identity || l.relation)}</b>` : '') +
        (l ? '' : invitePresets()) + perms(l || { relation: chosen }) +
        (l
          ? validity(l.expires) +
            check('Conferi a identidade e autorizo as escolhas acima', 'verified', false).replace(
              'type="checkbox"',
              'type="checkbox" required',
            )
          : '<small>O código é de uso único e expira em 24 horas.</small>'),
      async (x, f) => {
        const relation = x.relation === ties.at(-1) ? x.custom.trim() : x.relation
        if (!relation) throw Error('Informe o vínculo personalizado.')
        const data = { relation, scopes: f.getAll('scope') }
        if (l)
          return change('access', {
            op: 'policy',
            id,
            version: l.version,
            verified: true,
            minutes: x.minutes === 'keep' ? 'keep' : +x.minutes || null,
            ...data,
          })
        const invite = await rest('connect', { op: 'create', ...data, replace: replace || undefined })
        await refresh(true)
        show(
          'Seu convite',
          `<p>Entregue só à pessoa escolhida. Confirme a identidade depois do aceite.</p><img class="netQR" src="${esc(invite.qr)}" alt="QR do convite"><b class="netCode">${invite.code}</b><label>Link de uso único<input readonly value="${esc(invite.url)}"></label>${action('Copiar link', 'copy')}${navigator.share ? action('Compartilhar convite', 'shareInvite') : ''}<a href="https://wa.me/?text=${encodeURIComponent(invite.url)}" target="_blank" rel="noopener noreferrer">Compartilhar pelo WhatsApp</a><small>Até ${stamp(invite.expires)} · o código não será exibido de novo.</small>`,
        )
      },
      l ? 'Confirmar permissões' : 'Gerar convite',
    )
  }
  async function inspect(code) {
    const v = await rest('connect', { op: 'inspect', code })
    show(
      'Convite de ' + v.nick,
      `<p>${esc(v.relation)} · até ${stamp(v.expires)}</p>${chips(v.scopes.map((k) => flags[k]))}<p>Ao aceitar, você mostra seu apelido e e-mail à titular para ela conferir a identidade. A liberação depende da confirmação dela.</p>`,
      async () => {
        const { id } = await rest('connect', { op: 'accept', code, agree: true })
        dlg.close()
        await switchTo(id)
      },
      'Aceitar convite',
    )
  }
  function connection(l) {
    if (l.status === 'REVOKED' || l.status === 'DECLINED') return ''
    if (!l.mine) return ''
    const tools = l.confirmed
      ? row(
          action('Permissões', 'policy', l.id),
          action(l.paused ? 'Retomar' : 'Pausar', l.paused ? 'resume' : 'pause', l.id),
          l.active ? action('Prévia', 'preview', l.id) : '',
        )
      : primary('Confirmar identidade', 'policy', l.id)
    return box(
      esc(l.nick),
      `<small>${esc(l.relation)} · ${!l.confirmed ? 'Aguarda sua confirmação' : l.paused ? 'Pausado' : !l.active ? 'Expirado' : l.expires ? 'Até ' + stamp(l.expires) : 'Até revogar'}</small>${chips(l.scopes.map((k) => flags[k]))}${tools}${trainingTools(l)}${action('Revogar vínculo', 'revoke', l.id, 'link')}`,
    )
  }
  function trainingTools(l) {
    if (!feed.training || !l?.active || !l.scopes.includes('alerts')) return ''
    const live = Date.parse(l.joined) > Date.now(),
      offered = Date.parse(l.offer) > Date.now()
    if (!l.mine && !offered && !live) return ''
    return (
      '<div class="netSim"><b>Laboratório · HERA Alerta</b><p>' +
      warning +
      '</p>' +
      (live
        ? row(
            l.mine ? primary('Simular evento', 'simulate', l.id) : '<b>Sessão autorizada</b>',
            action('Sair da simulação', 'leave', l.id),
          )
        : l.mine
          ? offered
            ? 'Aguardando aceite. ' + action('Cancelar sessão', 'leave', l.id)
            : action('Convidar para simulação', 'offer', l.id)
          : offered
            ? action('Aceitar simulação', 'join', l.id)
            : 'Sem sessão ativa.') +
      '</div>'
    )
  }
  function choosePerson() {
    const people = attended()
    return people.length
      ? select(
          'Pessoa acompanhada',
          'netPerson',
          Object.fromEntries(people.map((l) => [l.id, l.nick + ' · ' + l.relation])),
          focus,
        )
      : ''
  }
  function entry() {
    return row(
      action('Usar código', 'code', '', 'pill', 17),
      ...(page === 8 ? [] : attended().map((l) => action('Acompanhar ' + l.nick, 'switch', l.id))),
    )
  }
  function panel() {
    const mine = feed.links.filter((l) => l.mine && l.managed)
    const actions = [
      ['check', 'Check-in'],
      ['request', 'Criar pedido'],
      ['task', 'Nova tarefa'],
      ['appointment', 'Compartilhar compromisso'],
      ['reading', 'Compartilhar medição'],
      ['exam', 'Selecionar exame'],
      ['profile', 'Ficha de emergência'],
      ['preference', 'Preferências'],
      ['wish', 'Novo desejo'],
      ['moment', 'Nova cápsula'],
      ['phase', 'Fase da vida'],
      ['period', 'Ciclo'],
      ['pregnancy', 'Gestação'],
    ]
    const nav = ['Pessoas', 'Hoje', 'Pedidos e agenda', 'Saúde', 'Meu universo', 'Histórico']
    const sets = [
      [],
      ['check', 'help'],
      ['request', 'task', 'appointment'],
      ['profile', 'measurement', 'historical', 'phase', 'period', 'pregnancy'],
      ['wish', 'moment', 'preference'],
      Object.keys(types),
    ]
    const all = feed.items.filter((r) => sets[section].includes(r.body.kind))
    const create = (i) =>
      row(
        ...actions
          .filter(([kind]) => sets[i].includes({ reading: 'measurement', exam: 'historical' }[kind] || kind))
          .map(([kind, t]) => action(t, 'compose', kind)),
      )
    const invites = feed.codes
      .map((c) =>
        box(
          'Convite pendente',
          `<p>${esc(c.relation)} · até ${stamp(c.expires)}</p>${row(action('Regenerar', 'regenerate', c.id), action('Cancelar convite', 'cancelCode', c.id))}`,
        ),
      )
      .join('')
    const list = mine.map(connection).join('')
    return stack(
      `<div class="netHero"> <div><b>HERA SUPPORT</b><h1>Minha rede de apoio</h1><p>Você escolhe quem participa e o que quer dividir.</p>${row(primary('Adicionar pessoa', 'policy', '', 7), noticeBtn())}</div>${img('hearts', '')}</div>${status()}${row(helpBtn(), action('Como estou hoje', 'compose', 'check', 'pill', 16), action('Criar pedido', 'compose', 'request', 'pill', 17))}${entry()}<div class="netTabs">${nav.map((v, i) => action(v, 'tab', i, i === section ? 'btn' : 'pill')).join('')}</div>` +
        (!section
          ? `<div class="grid">${invites + list}</div>${!list && !invites ? box('Um primeiro passo', '<p>Gere um convite e combine o que compartilhar. As permissões começam desligadas.</p>') : ''}${mine.length || feed.codes.length ? action('Revogar todos os acessos', 'all', '', 'link') : ''}`
          : (section !== 5
              ? create(section)
              : box(
                  'Consultas recentes à rede',
                  (feed.access || [])
                    .map((a) => '<p>' + nick(a.action.slice(13)) + ' · ' + stamp(a.at) + '</p>')
                    .join('') || 'Nenhuma consulta registrada.',
                )) +
            (section === 2 ? agenda(all) : '') +
            (all.length
              ? '<div class="grid">' + all.map((r) => tile(r, true)).join('') + '</div>'
              : '<p>Não há registros nesta seção.</p>') +
            pages()) +
        (section === 0 ? legacy() : '') +
        trainingCards() +
        wait(),
    )
  }
  function legacy() {
    return (
      '<details class="netLegacy" ' +
      (!feed.links.some((l) => l.managed) ? 'open' : '') +
      '><summary>Convite por e-mail e apoio pontual</summary><div class="grid">' +
      card(
        '<h2>Convidar acompanhante</h2>' +
          form(
            field('E-mail da conta acompanhante', 'email', '', 'email', 'required') +
              '<small>Convite direto para conta acompanhante. Apenas pedidos individuais revisados, sem acesso recorrente.</small>',
            'invitePartner',
            'Enviar convite',
          ),
      ) +
      (relationships.length ? links() : '') +
      '</div></details>'
    )
  }
  const pages = () =>
    row(
      nPage > 1 ? action('Anterior', 'page', nPage - 1) : '',
      feed.more || feed.notices.length === 30 ? action('Próxima página', 'page', nPage + 1) : '',
    )

  function recipients(kind, item, step) {
    const keys = {
      check: ['mood', 'needs'],
      appointment: ['calendar'],
      request: ['requests'],
      task: ['tasks'],
      profile: ['profile'],
      preference: ['preferences'],
      wish: ['wishes'],
      moment: ['moments'],
      reading: ['sleep', 'energy', 'glucose', 'pressure', 'heart', 'other'],
      exam: ['results'],
    }[kind] || [kind]
    const choices = (page === 8 ? [idOf(focus)] : me()).filter(
      (l) =>
        l?.active &&
        l.scopes.some((k) => keys.includes(k)) &&
        (!(step && kind === 'appointment') || l.scopes.includes('visits')),
    )
    if (!choices.length)
      return '<p>Nenhuma pessoa autorizada para esta opção. Confira a Central de privacidade.</p>'
    return (
      '<fieldset><legend>Quem poderá ver</legend>' +
      choices
        .map(
          (l) =>
            `<label class="netChoice"><input type="${['task', 'moment'].includes(kind) ? 'radio' : 'checkbox'}" name="links" value="${l.id}" ${item?.deliveries?.some((d) => d.link === l.id) ? 'checked' : ''}>${esc(l.nick)} · ${esc(l.relation)}<small>${l.scopes
              .filter(
                (k) => keys.includes(k) || (kind === 'profile' && (fields.includes(k) || k === 'latest')),
              )
              .map((k) => flags[k])
              .join(' · ')}</small></label>`,
        )
        .join('') +
      '</fieldset>'
    )
  }
  async function resize(file) {
    if (!file?.size) return
    if (file.size > 5000000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      throw Error('Escolha uma foto JPEG, PNG ou WebP de até 5 MB.')
    const bitmap = await createImageBitmap(file)
    const c = document.createElement('canvas'),
      scale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height))
    c.width = bitmap.width * scale
    c.height = bitmap.height * scale
    c.getContext('2d').drawImage(bitmap, 0, 0, c.width, c.height)
    bitmap.close()
    const photo = c.toDataURL('image/jpeg', 0.75)
    if (photo.length > 180000) throw Error('Escolha uma imagem menor.')
    return photo
  }
  function compose(kind, item, seed = {}) {
    const b = item?.body || seed,
      id = item?.id || crypto.randomUUID()
    const single = ['request', 'appointment', 'task'].includes(kind)
    const name = field('Título', 'title', b.title, 'text', 'maxlength="110" required')
    const priority = sel(
      'Prioridade que você escolheu',
      'priority',
      ['Normal', 'Importante', 'Alta'],
      b.priority,
    )
    const details = note('Descrição', 'description', b.description)
    const comment = note('Observações autorizadas', 'observation', b.observation)
    let html = ''
    if (kind === 'check')
      html =
        '<h3>Como você está se sentindo hoje?</h3>' +
        picker('mood', moods, b.mood, true) +
        note('Outro sentimento', 'feeling', b.feeling, 110) +
        '<h3>O que você gostaria de receber hoje?</h3>' +
        picker('needs', needs, b.needs, true) +
        note('Outro pedido', 'want', b.want, 110)
    if (kind === 'help')
      html =
        emergency +
        status() +
        sel('O que você precisa?', 'title', help) +
        '<small>Registro manual. Não envia medições, localização ou ficha. O aplicativo precisa estar aberto para receber atualizações.</small>'
    if (single)
      html =
        (b.step
          ? '<p>Ligado à etapa escolhida. Não envia a resposta de Barreiras, motivo, especialidade ou endereço. Um compromisso vinculado acompanha mudanças da data no SUS.</p>'
          : '') +
        sel(
          'Categoria',
          'category',
          kind === 'request'
            ? requests
            : kind === 'task'
              ? tasks
              : ['Compromisso', 'Consulta', 'Exame', 'Retorno', 'Pré-natal', 'Transporte', 'Lembrete'],
          b.category,
        ) +
        name +
        details +
        field('Data', 'date', b.date || (b.step ? '' : today), 'date', 'required') +
        field('Horário de Brasília', 'time', b.time, 'time') +
        priority +
        comment
    if (kind === 'wish')
      html =
        sel('Categoria', 'category', wishKinds, b.category) +
        name +
        details +
        field('Link externo HTTPS', 'url', b.url, 'url', 'maxlength="500"') +
        field('Preço opcional em reais', 'price', b.price, 'number', 'min="0" step=".01"') +
        priority +
        comment +
        Experience.upload('Foto opcional', 'Use apenas imagens sem dados pessoais', 'name="photo" accept="image/jpeg,image/png,image/webp"', 14)
    if (kind === 'preference') html = sel('Preferência', 'category', favorites, b.category) + details
    if (kind === 'moment')
      html =
        sel('Cápsula', 'category', envelopes) +
        name +
        note('Escreva uma mensagem', 'description') +
        select('Envelope', 'envelope', ['Rosa', 'Azul', 'Lavanda', 'Sálvia'], 0) +
        field('Disponível a partir de · Brasília', 'opens', '', 'datetime-local') +
        '<small>Deixe a data vazia para disponibilizar agora.</small>'
    if (kind === 'profile')
      html =
        '<p>Ficha voluntária. Informe somente dados que quer dividir. Cada pessoa verá apenas os campos que você autorizou para ela.</p>' +
        fields.map((k) => note(flags[k], k, b.fields?.[k])).join('') +
        check('Incluir últimas medições manuais autorizadas, inclusive futuras', 'latest', b.latest)
    if (['phase', 'period', 'pregnancy'].includes(kind))
      html = note('Somente o que deseja informar, sem acesso ao seu diário', 'description', b.description)
    if (['exam', 'reading'].includes(kind)) {
      const data = kind === 'exam' ? s.exams : s.measurements
      if (!data.length)
        return show(types[kind], '<p>Você ainda não tem registros nesta área. Nenhum valor será gerado.</p>')
      html =
        select(
          'Escolha um registro',
          'position',
          data.map((v) => [v.name, v.value, v.unit, fmt(v.date), v.time].filter(Boolean).join(' · ')),
          0,
        ) + '<p>Compartilha apenas este registro histórico ou manual. Não gera alerta de saúde.</p>'
    }
    html +=
      recipients(kind, item, b.step) +
      validity(item?.expires, kind === 'help' || kind === 'check') +
      '<small>Confira o conteúdo e os destinatários antes de autorizar. Horários em São Paulo.</small>'
    show(
      types[kind],
      html,
      async (x, f) => {
        const links = f.getAll('links')
        if (!links.length) throw Error('Escolha ao menos uma pessoa com permissão.')
        const body = { kind }
        if (kind === 'check')
          Object.assign(body, {
            mood: f.getAll('mood'),
            needs: f.getAll('needs'),
            feeling: x.feeling,
            want: x.want,
          })
        if (kind === 'help') body.title = x.title
        if (single || kind === 'wish' || kind === 'moment')
          Object.assign(body, { title: x.title, category: x.category, description: x.description })
        if (single || kind === 'wish')
          Object.assign(body, { observation: x.observation, priority: x.priority })
        if (single) Object.assign(body, { date: x.date, time: x.time || undefined, step: b.step })
        if (kind === 'wish')
          Object.assign(body, {
            photo: (await resize(x.photo)) || b.photo,
            url: x.url || undefined,
            price: x.price === '' ? undefined : +x.price,
          })
        if (kind === 'preference') Object.assign(body, { category: x.category, description: x.description })
        if (kind === 'moment')
          Object.assign(body, {
            opens: x.opens ? new Date(x.opens + '-03:00').toISOString() : new Date().toISOString(),
            envelope: +x.envelope,
          })
        if (kind === 'profile')
          Object.assign(body, {
            fields: Object.fromEntries(fields.filter((k) => x[k]).map((k) => [k, x[k]])),
            latest: !!x.latest,
          })
        if (['phase', 'period', 'pregnancy'].includes(kind)) body.description = x.description
        if (kind === 'exam') body.result = s.exams[+x.position].stableId
        if (kind === 'reading') Object.assign(body, { position: +x.position, revision })
        const message = ['help', 'request'].includes(kind)
          ? 'Pedido registrado. Aguardando resposta.'
          : 'Registro salvo na rede.'
        await change(
          'items',
          {
            id,
            links,
            body,
            minutes: x.minutes === 'keep' ? 'keep' : +x.minutes || null,
            version: item?.version,
          },
          message,
        )
        if (page === 5) {
          section =
            { check: 1, help: 1, request: 2, task: 2, appointment: 2, preference: 4, wish: 4, moment: 4 }[
              kind
            ] || 3
          render()
        }
      },
      kind === 'help' ? 'Enviar pedido de ajuda' : item ? 'Atualizar compartilhamento' : 'Autorizar e enviar',
    )
  }
  function sus(step, mode, date) {
    if (mode === 'barrier') return
    const seed = { step, date: date || (mode === 'appointment' ? '' : today) }
    if (mode === 'appointment') seed.title = 'Tenho um compromisso de saúde e gostaria da sua companhia.'
    if (mode === 'request') seed.category = 'Acompanhamento em consulta'
    compose(mode, null, seed)
  }
  function barriers(step, choices) {
    const options = []
    if (choices.includes(1)) options.push('Transporte')
    if (choices.includes(4)) options.push('Cuidados com crianças')
    if (!options.length) return
    show(
      'Uma ajuda com essa etapa?',
      '<p>Se quiser, prepare um pedido. Você revisa antes de enviar. Sua resposta de Barreiras fica privada.</p>' +
        options
          .map((k) =>
            action(
              k === 'Transporte' ? 'Pedir ajuda com transporte' : 'Pedir ajuda com as crianças',
              'barrier',
              step + '|' + k,
            ),
          )
          .join('') +
        action('Agora não', 'dismiss'),
    )
  }
  function isExpired(r) {
    return r.expires && Date.parse(r.expires) <= Date.now()
  }
  const measure = (b) =>
    `<div class="netMeasure"><b>${esc(b.name)}</b><strong>${esc(b.value)} ${esc(b.unit)}</strong><small>${esc(b.source)} · ${fmt(b.date)} ${esc(b.time || '· horário não informado')}</small><small>Registro histórico, sem monitoramento.</small></div>`
  const authorizedReadings = (rows) =>
    rows?.length
      ? box(
          'Indicadores autorizados',
          rows
            .map((r) =>
              measure({
                ...r,
                name: deviceLabels[r.indicator],
                value: r.value + (r.second ? '/' + r.second : '') + (r.stage ? ' · ' + r.stage : ''),
              }),
            )
            .join(''),
        )
      : ''
  const getItem = (id) => feed.items.find((r) => r.id === id)
  const recordState = (d) =>
    labels[d.state !== 'sent' ? d.state : d.seen ? 'seen' : d.received ? 'received' : 'sent']
  function tile(r, mine = false, preview = false) {
    const b = r.body,
      k = b.kind,
      expired = isExpired(r),
      outgoing = mine ? !b.fromPartner : !!b.fromPartner
    const closed = r.status !== 'open' || expired
    const content = []
    if (k === 'check') {
      if (b.mood?.length || b.feeling) content.push(chips(b.mood) + esc(b.feeling))
      if (b.needs?.length || b.want)
        content.push('<b>O que gostaria de receber</b>' + chips(b.needs) + esc(b.want))
    }
    if (b.kind === 'profile' && b.fields) {
      content.push(
        '<small>Dados informados pela titular · atualização ' +
          stamp(r.changed) +
          '</small>' +
          Object.entries(b.fields)
            .map(([k, v]) => '<p><b>' + flags[k] + '</b> · ' + esc(v) + '</p>')
            .join(''),
      )
      if (Array.isArray(b.latest)) content.push(b.latest.map(measure).join(''))
    }
    if (b.name && b.value != null) content.push(measure(b))
    if (b.category) content.push(chips([b.category, b.priority].filter(Boolean)))
    if (b.date && !b.name) content.push('<b>' + fmt(b.date) + ' ' + esc(b.time) + '</b>')
    if (k === 'moment' && b.title) {
      content.push(
        `<div class="netEnvelope env${b.envelope}">${ic(16)}</div>` +
          '<small>Disponível em ' +
          stamp(b.opens) +
          '</small>',
      )
      if (!preview && Date.parse(b.opens) <= Date.now())
        content.push(
          row(
            action('Abrir mensagem', 'open', r.id),
            !outgoing ? action(r.favorite ? 'Remover dos favoritos' : 'Favoritar', 'favorite', r.id) : '',
          ),
        )
    } else {
      if (b.description) content.push('<p>' + esc(b.description) + '</p>')
      if (b.observation) content.push('<small>' + esc(b.observation) + '</small>')
    }
    if (k === 'wish' && b.title) {
      content.unshift(
        b.photo
          ? `<img class="netWish" alt="Foto da lista" src="${esc(b.photo)}">`
          : img('gift' + Math.max(0, wishKinds.indexOf(b.category) % 10), 'netWish'),
      )
      if (b.price != null)
        content.push('<b>' + b.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '</b>')
      if (b.url)
        content.push(
          `<a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Visitar link externo · ${esc(new URL(b.url).hostname)}</a>`,
        )
      if (!mine && !preview && !closed)
        content.push(
          r.state === 'reserved'
            ? action('Liberar reserva', 'release', r.id)
            : r.reserved
              ? 'Já reservado'
              : action('Reservar surpresa', 'reserve', r.id),
        )
    }
    if (outgoing && r.deliveries && k !== 'wish') {
      for (const d of r.deliveries) {
        const pending =
          ['request', 'help', 'appointment', 'task'].includes(k) && d.state === 'sent' && !closed
        content.push(
          `<div class="soft"><b>${nick(d.link)} · ${recordState(d)}</b>${d.answer ? '<p>' + esc(d.answer) + '</p>' : ''}${pending ? '<p>Aguardando resposta</p>' : ''}${d.received ? '<small>Recebido em ' + stamp(d.received) + '</small>' : '<small>Sem confirmação de recebimento</small>'}${d.seen ? '<br><small>Visualizado em ' + stamp(d.seen) + '</small>' : ''}</div>`,
        )
      }
    }
    if (!preview && !closed && !outgoing && k !== 'moment' && k !== 'wish') {
      if (['request', 'task', 'appointment', 'help'].includes(k)) {
        if (r.state !== 'sent')
          content.push('<p>' + recordState(r) + (r.answer ? ' · ' + esc(r.answer) : '') + '</p>')
        if (r.state !== 'done')
          content.push(
            row(
              r.state === 'sent'
                ? primary(k === 'appointment' ? 'Confirmar presença' : 'Posso ajudar', 'accept', r.id)
                : '',
              action(r.state === 'sent' ? 'Outras respostas' : 'Atualizar resposta', 'respond', r.id),
            ),
          )
      }
      if (!r.seen) content.push(action('Marcar como visto', 'seen', r.id, 'link'))
    }
    if (!preview && !closed && outgoing) {
      content.push(
        row(
          ...(mine && !['reading', 'measurement', 'historical', 'moment', 'help'].includes(k)
            ? [action('Editar', 'edit', r.id)]
            : []),
          ['request', 'task', 'appointment', 'help'].includes(k) ? action('Concluir', 'finish', r.id) : '',
          action(k === 'moment' ? 'Excluir mensagem' : 'Encerrar envio', 'cancel', r.id, 'link'),
        ),
      )
    }
    if (k === 'appointment' && mine && !closed) content.push(action('Pedir companhia', 'accompany', r.id))
    return `<article id="net-${r.id}" class="card stack net netTile ${k === 'help' ? 'netPriority' : ''}"><small>${b.title ? types[k] + ' · ' : ''}${stamp(r.created)}</small><h3>${esc(b.title || types[k])}</h3>${closed ? '<b>' + labels[expired ? 'expired' : r.status] + '</b>' : ''}${content.join('')}${r.expires ? '<small>Validade · ' + stamp(r.expires) + '</small>' : ''}</article>`
  }
  function agenda(items) {
    const entries = items.filter(
      (r) =>
        r.body.date &&
        ['appointment', 'task', 'request'].includes(r.body.kind) &&
        r.status !== 'cancelled' &&
        !isExpired(r),
    )
    if (!entries.length) return ''
    const m = calendar || entries[0].body.date.slice(0, 7),
      base = m + '-01',
      n = new Date(base).getUTCDay()
    return box(
      'Agenda compartilhada',
      row(
        action('Anterior', 'month', add(base, -1).slice(0, 7)),
        '<b>' + m.split('-').reverse().join('/') + '</b>',
        action('Seguinte', 'month', add(base, 32).slice(0, 7)),
      ) +
        '<div class="netCalendar">' +
        ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((k) => '<b>' + k + '</b>').join('') +
        '<span></span>'.repeat(n) +
        Array.from({ length: 31 }, (_, i) => {
          const d = add(base, i),
            list = entries.filter((r) => r.body.date === d)
          return !d.startsWith(m)
            ? ''
            : list.length
              ? action(i + 1 + ' •', 'day', d, 'pill')
              : '<span>' + (i + 1) + '</span>'
        }).join('') +
        '</div><small>• Há um registro nessa data. Agenda pessoal, sem agendamento oficial.</small>',
    )
  }
  function response(r) {
    show(
      'Como você pode ajudar?',
      select('Resposta', 'state', {
        accepted: 'Posso ajudar',
        going: 'Estou a caminho',
        call: 'Posso te ligar',
        later: 'Consigo em outro horário',
        refused: 'Não consigo agora',
        custom: 'Resposta personalizada',
        started: 'Em andamento',
        ...(['accepted', 'going', 'call', 'started'].includes(r.state) ? { done: 'Concluído' } : {}),
      }) + note('Mensagem ou sugestão de horário', 'message'),
      (x) => replyTo(r, 'answer', x),
      'Enviar resposta',
    )
  }
  const replyTo = (r, op, extra = {}) =>
    change('reply', { id: r.id, link: r.link || r.deliveries[0].link, version: r.version, op, ...extra })

  function simulate(link) {
    const options = Object.fromEntries(
      me()
        .filter((l) => l.id !== link && Date.parse(l.joined) > Date.now())
        .map((l) => [l.id, l.nick]),
    )
    const id = crypto.randomUUID()
    show(
      'HERA Alerta · laboratório',
      '<b>' +
        warning +
        '</b><p>Adulto fictício com diabetes. Sem monitoramento médico, sensores reais ou chamadas.</p>' +
        select('Cenário sintético', 'scenario', scenarios) +
        select('Contato secundário após 30 s sem assistência', 'secondary', {
          '': 'Não escalar',
          ...options,
        }),
      (x) =>
        change(
          'training',
          {
            op: 'start',
            id,
            links: [link, ...(x.secondary ? [x.secondary] : [])],
            secondary: x.secondary || undefined,
            scenario: x.scenario,
          },
          'Simulação registrada.',
        ),
      'Simular leitura',
    )
  }
  function trainingCards() {
    if (!feed.training) return ''
    return feed.alerts
      .map((a) => {
        const r = a.reading
        const code = r?.education
        const headline = a.closed
          ? 'Encerrado'
          : a.waiting
            ? 'Em espera'
            : a.assisted
              ? 'Assistência confirmada'
              : !r
                ? 'Evento simulado'
                : code === 'severe'
                  ? 'Pode precisar de ajuda imediata'
                  : ['level1', 'level2'].includes(code)
                    ? 'Pode precisar de ajuda'
                    : 'Leitura do cenário'
        const situation = {
          level2:
            'Abaixo de 54 mg/dL · hipoglicemia clinicamente importante (nível 2). O número isolado não define nível 3.',
          level1: 'Abaixo de 70 mg/dL · alerta do cenário (nível 1).',
          unknown: 'Sem leitura válida e atual. Não é possível avaliar o cenário.',
          severe: 'Alteração grave que exige ajuda. A emergência independe do valor de glicose.',
          noLowFlag:
            a.scenario === 'high'
              ? 'Valor elevado no cenário fictício. Não há um limiar universal de emergência.'
              : 'Meta individual fictícia. Este cenário não estabelece limites universais.',
        }[code]
        const key = a.id + '|' + a.link
        const body =
          `<b class="netWarn">${warning}</b><h3>${nick(a.link)} · ${headline}</h3>` +
          (r
            ? `<b>${scenarios[a.scenario]}</b>${r.value === null ? '<p>Não há leitura.</p>' : '<strong>' + r.value + ' ' + r.unit + ' · ' + r.trend + '</strong>'}<small>${stamp(r.measured)} · Sensor simulado · ${r.validity === 'stale' ? 'Dado antigo' : 'Cenário educativo'}</small><p>${situation}</p>`
            : '<p>Alerta demonstrativo sem acesso à medição.</p>') +
          (code === 'severe'
            ? '<p>Em uma emergência real, acione o SAMU 192. Em caso de inconsciência, convulsão ou dificuldade para engolir, não dê nada pela boca.</p>'
            : '') +
          `<small>${a.assisted ? 'Assistência simulada · ' + stamp(a.assisted) : a.seen ? 'Visualizado · ' + stamp(a.seen) : a.received ? 'Recebido · ' + stamp(a.received) : 'Sem confirmação de entrega'}</small>` +
          (!a.closed
            ? row(
                focus
                  ? !a.assisted
                    ? primary('Confirmar que estou ajudando', 'assist', key)
                    : ''
                  : action('Encerrar evento', 'close', key),
                focus
                  ? action('Verificar e simular contato', 'contact', key)
                  : action('Nova medição', 'simulate', a.link),
                focus && feed.items.some((r) => r.body.kind === 'profile')
                  ? action('Ficha autorizada', 'profileView')
                  : '',
                action('Orientações educativas', 'trainingInfo'),
              )
            : '')
        return box('HERA ALERTA', body, 'netSim')
      })
      .join('')
  }
  function companion() {
    const l = idOf(focus),
      active = l?.active
    Experience.header(true, noticeBtn())
    const back = s.role === 'USER' ? action('Meu espaço pessoal', 'back') : ''
    const banner = `<div class="netHero"><div><b>HERA SUPPORT</b><h1>Olá, ${esc(s.nick)}!</h1><p>${active ? 'Você faz parte da rede de apoio de ' + esc(l.nick) + '.' : 'Cuidar começa com escutar.'}</p></div>${img(picture(l), '')}</div>`
    const items = feed.items.filter((r) => !isExpired(r))
    const inbox = items.filter((r) => ['help', 'request', 'task', 'appointment'].includes(r.body.kind))
    const space = items.some((r) => r.status === 'open' && r.body.needs?.includes('Ficar sozinha'))
    const wishes = items.filter((r) => ['wish', 'preference', 'moment'].includes(r.body.kind))
    const draw = (list) => '<div class="grid">' + list.map((r) => tile(r)).join('') + '</div>'
    const scopes = active
      ? '<details><summary>O que posso acessar</summary>' +
        chips(l.scopes.map((k) => flags[k])) +
        action('Sair desta rede', 'revoke', l.id, 'link') +
        '</details>'
      : ''
    const bond =
      l?.status === 'ACCEPTED' && !active
        ? box(
            'Compartilhamento indisponível',
            !l.confirmed
              ? 'Convite aceito. A titular ainda precisa confirmar sua identidade.'
              : l.paused
                ? 'Compartilhamento pausado.'
                : 'Prazo de acesso encerrado.',
          )
        : ''
    const order = [
      'help',
      'check',
      'request',
      'measurement',
      'historical',
      'profile',
      'appointment',
      'task',
      'phase',
      'period',
      'pregnancy',
    ]
    const nextAppointment = active && inbox.filter((entry) => entry.body.kind === 'appointment' && entry.body.date >= today && entry.status === 'open')
      .sort((a, b) => (a.body.date + (a.body.time || '')).localeCompare(b.body.date + (b.body.time || '')))[0]
    const cards = active
      ? items
          .filter((r) => r.status === 'open' && order.includes(r.body.kind))
          .sort((a, b) => order.indexOf(a.body.kind) - order.indexOf(b.body.kind))
      : []
    const suggestion = box(
      'Um gesto para hoje',
      `<div class="row">${img(space ? 'moon' : 'gift6', 'netArt')}<p>${space ? 'Foi pedido espaço. Respeite o tempo dela e evite insistir.' : 'Pergunte se há uma tarefa que você pode assumir. Combine antes de agir.'}</p></div>` +
        btn('Abrir guia', 'navigateAlex(3)', 'pill'),
    )
    const catalog = () => {
      const visible = wishes.filter(
        (r) =>
          r.body.kind !== 'wish' ||
          !budget ||
          (r.body.price != null && r.body.price <= +(budget === 'custom' ? customBudget : budget)),
      )
      const pref = visible.find(
        (r) => r.status === 'open' && r.body.kind === 'preference' && r.body.category !== 'Não gosto',
      )?.body
      const idea = visible.find((r) => r.status === 'open' && r.body.kind === 'wish' && !r.reserved)?.body
      return (
        title('Meu universo', 'Preferências compartilhadas e ideias de carinho.') +
        row(
          l?.scopes?.includes('moments') && active ? action('Nova cápsula', 'compose', 'moment') : '',
          select(
            'Orçamento',
            'netBudget',
            {
              '': 'Todos',
              0: 'Sem gastar',
              30: 'Até R$ 30',
              50: 'Até R$ 50',
              100: 'Até R$ 100',
              200: 'Até R$ 200',
              custom: 'Personalizado',
            },
            budget,
          ),
        ) +
        row(
          select('Categoria de ideias', 'netGiftCategory', { '': 'Todas', ...Object.fromEntries([...new Set(giftIdeas.map((idea) => idea.category))].map((name) => [name, name])) }, giftCategory),
          select('Ocasião', 'netGiftOccasion', { '': 'Todas', ...Object.fromEntries([...new Set(giftIdeas.map((idea) => idea.occasion))].map((name) => [name, name])) }, giftOccasion),
        ) +
        (budget === 'custom' ? field('Limite em reais', 'netCustomBudget', customBudget, 'number', 'min="0" step="1"') : '') +
        draw(visible) +
        box(
          'Uma ideia possível',
          space
            ? 'Respeite o espaço solicitado.'
            : idea
              ? 'Na lista dela, dentro do filtro escolhido, há <b>' +
                esc(idea.title) +
                '</b>. Confira os detalhes antes de reservar.'
              : pref
                ? '<p>Ela compartilhou uma preferência em ' +
                  esc(pref.category) +
                  ' · <b>' +
                  esc(pref.description) +
                  '</b>.</p> Que tal incluir esse detalhe em um bilhete feito à mão?'
                : 'Escreva um bilhete com uma lembrança especial. Não é preciso gastar.',
        ) +
        giftSuggestions(wishes, l) +
        alexGifts()
      )
    }
    main.innerHTML = stack(
      status() +
        row(back, attended().length > 1 ? choosePerson() : '') +
        (sub === 0
          ? banner +
            bond +
            trainingCards() +
            trainingTools(l) +
            (nextAppointment ? '<p class="netNext">Próximo compromisso · <strong>' + esc(nextAppointment.body.title) + '</strong> · ' +
              fmt(nextAppointment.body.date) + (nextAppointment.body.time ? ' às ' + esc(nextAppointment.body.time) : '') + '</p>' : '') +
            (active ? authorizedReadings(feed.deviceReadings) : '') +
            (!focus && relationships.length ? links() : '') +
            (cards.length
              ? draw(cards)
              : active
                ? box(
                    'Um espaço só de vocês',
                    'Quando houver algo autorizado, aparecerá aqui. Respeite o tempo de quem você acompanha.',
                  )
                : !relationships.length && !bond
                  ? noAccess()
                  : '') +
            draw(wishes.filter((r) => r.body.kind !== 'moment').slice(0, 2)) +
            suggestion +
            scopes +
            entry()
          : sub === 1
            ? title('Pedidos', 'Agenda e responsabilidades') +
              trainingCards() +
              agenda(inbox) +
              (inbox.length ? draw(inbox) : '<p>Nenhum pedido disponível.</p>') +
              (!focus && relationships.length ? links() : '')
            : sub === 2
              ? catalog()
              : sub === 3
                ? SupportGuide.view(feed.prefs?.favorites || [])
                : companionSettings()) +
        (sub < 3 ? pages() : '') +
        '<div class="foot">' +
        link('Ajuda nesta tela', 'Experience.help()') +
        link('Minha conta', 'securityPanel()') +
        '</div>',
    )
  }
  function notices() {
    const list = feed.notices.filter((n) => !filter || n.category === filter)
    show(
      'Central de notificações',
      select('Filtrar', 'netFilter', { '': 'Todas', ...types }, filter) +
        action('Preferências de avisos', 'noticePrefs') +
        (list
          .map(
            (n) =>
              `<div class="soft stack"><b>${types[n.category] || 'Rede'} · ${labels[n.action] || 'Atualização'}</b><small>${stamp(n.at)} · ${n.seen ? 'Lida' : 'Não lida'}</small>${row(!n.seen ? action('Marcar como lida', 'read', n.id) : '', action('Abrir registro', 'jump', n.id))}</div>`,
          )
          .join('') || '<p>Nenhum aviso neste filtro.</p>') +
        pages() +
        '<small>Os avisos dependem de conexão e aplicativo aberto. Sem confirmação, não presuma que outra pessoa viu o pedido.</small>',
    )
  }
  function giftSuggestions(items, connection) {
    const preferences = items.filter((item) => item.body.kind === 'preference' && item.status === 'open')
    const limit = budget === '' ? Infinity : +(budget === 'custom' ? customBudget : budget)
    const ideas = giftIdeas.filter((idea) =>
      (!idea.partner || partnerTies.includes(connection?.relation)) &&
      (!giftCategory || idea.category === giftCategory) &&
      (!giftOccasion || idea.occasion === giftOccasion) && idea.cost <= limit)
    return box('Ideias para cuidar', '<p>As faixas ajudam a planejar. Consulte preços antes de comprar.</p>' +
      (ideas.length ? ideas.map((idea) => {
        const shared = preferences.find((item) => item.body.category === idea.preference)
        return '<details><summary>' + idea.label + '</summary><p>' + idea.detail + '</p>' +
          (shared ? '<small>Preferência compartilhada · ' + esc(shared.body.description) + '</small>' : '') + '</details>'
      }).join('') : '<p>Nenhuma ideia nos filtros escolhidos.</p>'))
  }
  function companionSettings() {
    pendingPhoto = s.photo
    return title('Perfil e configurações', 'Sua conta de acompanhante', btn('Voltar ao início', 'navigateAlex(0)', 'pill')) +
      '<form class="stack exSettings" id="prefs" onsubmit="event.preventDefault();if(storeProfile())navigateAlex(0)">' +
      Experience.profile() + personalFields(s) + '<button class="btn" type="submit">Salvar alterações</button></form>' +
      card('<h2>Pessoas acompanhadas</h2>' + (relationships.length ? links() : '<p>Nenhuma pessoa vinculada.</p>')) +
      card('<h2>Conta e avisos</h2><div class="row wrap">' + action('Notificações', 'noticePrefs') +
        link('Segurança e acesso', 'securityPanel()') + link('Ajuda', 'Experience.help()') + link('Sair', 'leave()') + '</div>')
  }
  function settingsNotice() {
    const p = feed.prefs || {}
    show(
      'Preferências de avisos',
      '<p>Silenciar o aviso rápido por categoria. O histórico permanece disponível.</p>' +
        Object.entries(types)
          .map(([k, t]) => check(t, 'mute' + k, p.muted?.includes(k)))
          .join('') +
        (window.AudioContext ? check('Som neste navegador', 'sound', p.sound) : '') +
        (navigator.vibrate ? check('Vibração neste aparelho', 'vibrate', p.vibrate) : ''),
      async (x) => {
        if (x.sound && window.AudioContext) {
          audible ??= new AudioContext()
          await audible.resume()
        }
        await change('access', {
          op: 'preferences',
          muted: Object.keys(types).filter((k) => x['mute' + k]),
          favorites: p.favorites || [],
          sound: !!x.sound,
          vibrate: !!x.vibrate,
        })
      },
    )
  }
  async function handle(op, arg) {
    const l = idOf(arg),
      r = getItem(arg)
    if (op === 'compose') return compose(arg)
    if (op === 'policy') return policy(arg)
    if (op === 'regenerate') return policy('', arg)
    if (op === 'cancelCode') return change('connect', { op: 'cancel', id: arg })
    if (op === 'shareInvite') {
      await navigator.share({ title: 'Convite para a rede de apoio HERA', url: $('dialog [readonly]').value })
      return
    }
    if (op === 'copy') {
      await navigator.clipboard.writeText($('dialog [readonly]').value)
      return toast('Link copiado')
    }
    if (op === 'code')
      return show(
        'Usar convite',
        field('Código ou link', 'code', '', 'text', 'required maxlength="300" autocomplete="off"'),
        (x) => inspect(x.code.trim().split('#convite=').at(-1).toLowerCase()),
        'Conferir convite',
      )
    if (op === 'switch') return switchTo(arg)
    if (op === 'back') return go(5)
    if (op === 'refresh') return refresh(true)
    if (op === 'tab') {
      section = +arg
      nPage = 1
      Experience.changeScreen(render, false)
      return refresh(true)
    }
    if (op === 'edit' && r) return compose(r.body.kind, r)
    if (op === 'accept' && r) return replyTo(r, 'answer', { state: 'accepted' })
    if (op === 'respond' && r) return response(r)
    if (op === 'open' && r) {
      const msg = r.body.description
      if (!r.seen && (page === 8) !== !!r.body.fromPartner) await replyTo(r, 'seen')
      if (getItem(arg)?.body.description === msg)
        show(
          'HERA Moments',
          '<div class="netPaper"><h3>' + esc(r.body.title) + '</h3><p>' + esc(msg) + '</p></div>',
        )
      return
    }
    if (op === 'barrier') {
      const [step, category] = arg.split('|')
      return compose('request', null, {
        step,
        date: today,
        category,
        title: 'Gostaria de ajuda com ' + category.toLowerCase(),
      })
    }
    if (op === 'dismiss') return dlg.close()
    if (op === 'accompany' && r)
      return compose('request', null, {
        step: r.body.step,
        category: 'Acompanhamento em consulta',
        title: 'Gostaria de companhia',
        date: r.body.date,
        time: r.body.time,
      })
    if (op === 'preview') {
      const run = generation
      const data = await api('network?preview=' + arg)
      if (run !== generation) return
      return show(
        'Como aparece para ' + l.nick,
        authorizedReadings(data.deviceReadings) + data.items.map((r) => tile(r, false, true)).join('') ||
          'Sem conteúdo compartilhado no momento.',
      )
    }
    if (op === 'all' && confirm('Revogar todos os vínculos e convites que você criou?'))
      return change('access', { op, confirm: true })
    if (['revoke', 'pause', 'resume', 'offer', 'join', 'leave'].includes(op) && l) {
      if (op === 'revoke' && !confirm('Revogar este vínculo?')) return
      if (
        ['offer', 'join'].includes(op) &&
        !confirm(warning + ' Participar voluntariamente por até uma hora com esta pessoa?')
      )
        return
      return change('access', { op, id: l.id, version: l.version })
    }
    if (['favorite', 'seen', 'finish', 'cancel', 'reserve', 'release'].includes(op) && r) {
      if (op === 'cancel' && !confirm('Encerrar o compartilhamento deste registro?')) return
      return replyTo(r, op)
    }
    if (op === 'simulate') return simulate(arg)
    if (op === 'trainingInfo') return show('Orientações educativas', SupportGuide.emergency())
    if (op === 'profileView')
      return show(
        'Ficha autorizada',
        feed.items
          .filter((r) => r.body.kind === 'profile')
          .map((r) => tile(r, false, true))
          .join(''),
      )
    if (['assist', 'close', 'contact'].includes(op)) {
      const [id, link] = arg.split('|')
      await change('training', { op: op === 'contact' ? 'seen' : op, id, links: [link] }, warning)
      if (op === 'contact')
        show(
          'Contato simulado',
          '<p>' +
            warning +
            '</p><p>Imagine perguntar como a pessoa está e se há alguém com ela. Nenhum contato foi feito.</p>',
        )
      return
    }
    if (op === 'month') {
      calendar = arg
      render()
      return
    }
    if (op === 'day')
      return show(
        fmt(arg),
        feed.items
          .filter((r) => r.body.date === arg)
          .map((r) => tile(r, page !== 8, true))
          .join(''),
      )
    if (op === 'page') {
      nPage = +arg
      const open = dlg.open
      await refresh(true)
      if (open) notices()
      return
    }
    if (op === 'notices') return notices()
    if (op === 'noticePrefs') return settingsNotice()
    if (op === 'guideFav') {
      const p = feed.prefs || {},
        v = new Set(p.favorites || [])
      if (v.has(arg)) v.delete(arg)
      else v.add(arg)
      return change('access', {
        op: 'preferences',
        muted: p.muted || [],
        sound: !!p.sound,
        vibrate: !!p.vibrate,
        favorites: [...v],
      })
    }
    if (op === 'read') {
      await rest('access', { op, id: arg })
      await refresh(true)
      return notices()
    }
    if (op === 'jump') {
      const n = feed.notices.find((n) => n.id === arg)
      if (!n) return
      dlg.close()
      const relationship = idOf(n.linkId)
      if (relationship && !relationship.mine && relationship.managed) await switchTo(n.linkId)
      else if (s.role === 'USER') {
        go(5)
        section = 5
        await refresh(true)
      }
      if (n.category === 'simulation' && trainingCards()) return show('HERA Alerta', trainingCards())
      if (n.itemId && getItem(n.itemId))
        return show(types[getItem(n.itemId).body.kind], tile(getItem(n.itemId), page !== 8))
      if (n.itemId) toast('Registro indisponível nesta página ou acesso encerrado.')
    }
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-net]')
    if (!b || b.disabled) return
    b.disabled = true
    try {
      await handle(b.dataset.net, b.dataset.arg)
    } catch (e) {
      toast(errorText(e))
      if (dlg.open && $('dialog [role=alert]')) $('dialog [role=alert]').textContent = errorText(e)
    } finally {
      b.disabled = false
    }
  })
  document.addEventListener('change', (e) => {
    const { name, value } = e.target
    if (name === 'netPerson') switchTo(value)
    if (name === 'netFilter') {
      filter = value
      notices()
    }
    if (name === 'netGiftCategory' || name === 'netGiftOccasion') {
      if (name === 'netGiftCategory') giftCategory = value
      else giftOccasion = value
      render()
      document.querySelector('[name="' + name + '"]')?.focus()
    }
    if (name === 'netCustomBudget') {
      customBudget = value
      render()
      document.querySelector('[name="netCustomBudget"]')?.focus()
    }
    if (name === 'netBudget') {
      budget = value
      render()
    }
  })
  function offlineNow() {
    if (!s?.userId) return
    drop()
    offline = true
    if ([5, 8].includes(page) && !Experience.booting()) render()
    if ($('#networkHome')) $('#networkHome').outerHTML = homeBox()
  }
  window.addEventListener('offline', offlineNow)
  window.addEventListener('online', () => refresh(true))
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh(true)
    else if (page === 8 || (dlg.dataset.network && page === 5 && !$('#netForm'))) offlineNow()
  })
  setInterval(() => {
    if (
      !document.hidden &&
      navigator.onLine &&
      (page === 8 || page === 5 || page === 0 || Math.floor(Date.now() / 4000) % 4 === 0)
    )
      refresh()
  }, 4000)
  function resetDemo() {
    drop()
    focus = ''
    section = 0
    nPage = 1
    giftCategory = ''
    giftOccasion = ''
    customBudget = ''
    budget = ''
  }
  return {resetDemo,init,ready,route,refresh,panel,homeBox,companion,sus,barriers,assist:()=>compose('help')}
})()
