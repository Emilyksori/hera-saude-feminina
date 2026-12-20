let relationships = []
const activeLink = (r) => r.request && Date.parse(r.until) > Date.now()
function current() {
  const r = relationships.find(activeLink)
  return r ? { ...r.request, nick: r.nick } : null
}
async function loadSupport() {
  if (!['USER', 'COMPANION'].includes(s.role)) return
  relationships = await api('support')
}
async function refreshSupport() {
  try {
    await Net.refresh(true)
  } catch (e) {
    toast(e.message)
  }
}
function supportHome() {
  const latest = relationships.find(activeLink)
  return card(
    '<h2>Minha rede de apoio</h2><p>' +
      esc(latest?.response || latest?.request.ask || 'Você escolhe o que compartilhar.') +
      '</p>' +
      btn('Gerenciar apoio', 'go(5)', 'pill'),
    'stack support',
  )
}
async function updateLink(body, invite = false) {
  try {
    await api(invite ? 'support/invite' : 'support', body)
    dlg.close()
    await refreshSupport()
    toast('Rede atualizada')
  } catch (e) {
    dlg.close()
    toast(e.message)
  }
}
function invitePartner(x) {
  updateLink(x, true)
}
function act(id, version, action, extra = {}) {
  return updateLink({ id, version, action, ...extra })
}
function shares(x) {
  return (
    '<div class="soft stack"><h3>' +
    esc(x.ask) +
    '</h3>' +
    [x.feeling, x.energy != null ? 'Energia · ' + x.energy + '%' : '', x.sleep, x.heart, x.gifts]
      .filter(Boolean)
      .map((v) => '<p>' + esc(v) + '</p>')
      .join('') +
    '</div>'
  )
}
function links() {
  return (
    relationships
      .map((r, i) => {
        const action = (t) => "act('" + r.id + "'," + r.version + ",'" + t + "')"
        let body = {
          PENDING: 'Convite pendente',
          ACCEPTED: 'Convite aceito',
          DECLINED: 'Convite recusado',
          REVOKED: 'Acesso revogado',
        }[r.status]
        if (r.status === 'PENDING' && !r.mine)
          body += btn('Aceitar', action('accept')) + link('Recusar', action('decline'))
        if (r.status === 'ACCEPTED') {
          if (activeLink(r))
            body +=
              shares(r.request) +
              '<small>Até ' +
              new Date(r.until).toLocaleString('pt-BR', { timeZone: zone }) +
              ' · Brasília</small>' +
              (r.response ? '<p>Resposta · ' + esc(r.response) + '</p>' : '') +
              (!r.mine ? btn('Responder', 'reply(' + i + ')') : '')
          if (r.mine)
            body +=
              btn('Pedir apoio', 'askSupport(' + i + ')') +
              '<button class="pill" data-net="policy" data-arg="' +
              r.id +
              '">Ativar permissões individuais</button>'
        }
        if (['ACCEPTED', 'PENDING'].includes(r.status)) body += link('Revogar acesso', action('revoke'))
        return card('<h2>' + esc(r.nick) + '</h2>' + body, 'stack blush')
      })
      .join('') || noAccess()
  )
}
function bond() {
  return Net.panel()
}
function linkFields(r) {
  return (
    '<input type="hidden" name="id" value="' +
    r.id +
    '"><input type="hidden" name="version" value="' +
    r.version +
    '">'
  )
}
function askSupport(i) {
  pop(
    'Pedir apoio',
    form(
      linkFields(relationships[i]) +
        sel('Pedido', 'ask', asks) +
        sel('Validade', 'time', ['1 minuto', '1 hora', '24 horas']) +
        field('Como me sinto', 'feeling', '', 'text', 'maxlength="100"') +
        field('Energia (%)', 'energy', '', 'number', 'min="0" max="100"') +
        wishForm() +
        '<h3>Compartilhar também</h3>' +
        check('Como estou me sentindo', 'feel') +
        check('Energia', 'showEnergy') +
        check('Ideias de presentes', 'gift') +
        s.measurements
          .map((m, j) =>
            ['Sono', 'Batimentos'].includes(m.name)
              ? check(esc(m.name + ' ' + m.value + ' ' + m.unit + ' ' + fmt(m.date)), 'reading' + j)
              : '',
          )
          .join(''),
      'review',
      'Conferir pedido',
    ),
  )
}
let reviewed
function review(x) {
  const request = { ask: x.ask }
  if (x.feel) request.feeling = x.feeling
  if (x.showEnergy && x.energy !== '') request.energy = +x.energy
  if (x.gift) {
    request.choices = wishes.map((_, i) => i).filter((i) => x['w' + i])
    request.gifts = [...request.choices.map((i) => wishes[i]), x.gifts, x.budget].filter(Boolean).join(' · ')
  }
  s.measurements.forEach((m, j) => {
    if (x['reading' + j])
      request[m.name === 'Sono' ? 'sleep' : 'heart'] =
        m.name + ' · ' + m.value + ' ' + m.unit + ' · ' + fmt(m.date) + ' ' + m.time + ' · ' + m.source
  })
  reviewed = {
    id: x.id,
    version: +x.version,
    action: 'share',
    request,
    minutes: { '1 minuto': 1, '1 hora': 60, '24 horas': 1440 }[x.time],
  }
  pop('O que será compartilhado', shares(request) + btn('Compartilhar por ' + x.time, 'updateLink(reviewed)'))
}
function reply(i) {
  const r = relationships[i]
  pop(
    'Responder',
    form(
      linkFields(r) + field('Mensagem', 'message', r.response || '', 'text', 'required maxlength="180"'),
      'sendReply',
      'Enviar resposta',
    ),
  )
}
function sendReply(x) {
  act(x.id, +x.version, 'reply', { message: x.message })
}
function renderCompanion() {
  Net.companion()
}
