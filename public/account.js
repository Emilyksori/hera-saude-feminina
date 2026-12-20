const zone = 'America/Sao_Paulo'
function localDay() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date())
}
function greeting() {
  let h = Number(
    new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: zone }).format(
      new Date(),
    ),
  )
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}
function emptySettings() {
  return {
    order: [0, 1, 2],
    cycle: null,
    method: 'Não informado',
    since: '',
    due: '',
    delivery: '',
    prep: {},
    plan: 0,
    saved: [],
    tasks: [false, false, false],
    blocks: [0, 1, 2, 3],
  }
}
const uploads = new Map()
let approvedVision,
  revision,
  previous,
  saving = Promise.resolve(),
  dirty = false,
  authStep = 0,
  registration = {}
async function api(path, body, method = body ? 'POST' : 'GET', signal) {
  const r = await fetch('/api/' + path, {
    signal,
    method,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'X-Hera': '1',
      ...(s.userId ? { 'X-Hera-User': s.userId } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) {
    if (r.status === 401 && s.userId && path !== 'password' && path !== 'account') location.reload()
    throw Error(data.error || 'Conexão indisponível. Tente novamente.')
  }
  return data
}
function snapshot() {
  const { name, nick, city, birth, photo, theme, goals, mode, insights } = s
  const settings = Object.fromEntries(Object.keys(emptySettings()).map((k) => [k, s[k]]))
  const fields = [
    'events',
    'periods',
    'exams',
    'docs',
    'visits',
    'follow',
    'intimate',
    'phaseLog',
    'devices',
    'measurements',
    'donations',
    'campaigns',
    'medications',
  ]
  return structuredClone({
    profile: { name, nick, city, birth, photo },
    preferences: { theme, goals, mode, settings },
    insights,
    ...Object.fromEntries(fields.map((k) => [k, s[k]])),
  })
}
function save() {
  const approval = approvedVision
  const data = snapshot(),
    userId = s.userId
  dirty = true
  saving = saving
    .then(async () => {
      const delta = Object.fromEntries(
        Object.entries(data).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(previous[k])),
      )
      if (Object.keys(delta).length) {
        if (delta.docs || delta.exams) {
          if (approval !== JSON.stringify([data.docs, data.exams]))
            throw Error('Revise os exames antes de salvar.')
          delta.visionReviewed = true
        }
        const pending = data.docs.find((d) => uploads.has(d.attachmentId))?.attachmentId
        if (pending) delta.upload = { id: pending, jpeg: uploads.get(pending) }
        const result = await api('state', { userId, revision, ...delta }, 'PATCH')
        if (pending) uploads.delete(pending)
        revision = result.revision
        previous = data
        if (approvedVision === approval && delta.visionReviewed) approvedVision = undefined
      }
      dirty = JSON.stringify(data) !== JSON.stringify(snapshot())
      $('#syncError')?.remove()
      return true
    })
    .catch((err) => {
      dirty = true
      $('#syncError')?.remove()
      document.body.insertAdjacentHTML(
        'beforeend',
        '<div id="syncError" role="alert" class="urgent">Alterações não salvas. ' +
          esc(err.message) +
          ' ' +
          link('Tentar novamente', 'save()') +
          link('Recarregar do servidor', 'location.reload()') +
          '</div>',
      )
      return false
    })
  return saving
}
addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault()
    e.returnValue = true
  }
})
addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
async function bootstrap() {
  try {
    const data = await api('state')
    if (['ADMIN', 'MANAGER'].includes(data.role)) {
      s = data
      page = 11
      return render()
    }
    const { preferences: p, profile: person, ...rest } = data
    s = { ...rest, ...person, ...p, ...p.settings }
    s.exams.forEach((e, i) => {
      e.stableId = data.examKeys[i]
    })
    revision = data.revision
    previous = snapshot()
    if (s.role === 'COMPANION') page = 8
    await loadSupport().catch(() => toast('Rede de apoio indisponível.'))
    render()
  } catch (err) {
    authScreen(0)
    if (err.message !== 'Credenciais ou sessão inválidas.') toast(err.message)
  }
}
function authScreen(i = 0) {
  authStep = i
  if (i === 0 || i === 1) registration = {}
  document.body.dataset.theme = registration.theme ?? 2
  $('header').innerHTML = '<div class="bar">' + btn(logo + 'HERA', 'authScreen(0)', 'brand') + '</div>'
  const choices = (arr, k, radio = false) =>
    arr
      .map(
        (t, j) =>
          '<label class="row soft"><input type="' +
          (radio ? 'radio' : 'checkbox') +
          '" name="' +
          k +
          '" value="' +
          j +
          '" ' +
          (radio && j === 0 ? 'checked' : '') +
          '>' +
          t +
          '</label>',
      )
      .join('')
  const email = field('E-mail', 'email', '', 'email', 'required maxlength="120" autocomplete="email"')
  const pass = field(
    'Senha de 12 a 128 caracteres',
    'password',
    '',
    'password',
    'required minlength="12" maxlength="128" autocomplete="' + (i === 1 ? 'current' : 'new') + '-password"',
  )
  const screens = [
    [
      'Bem-vinda à HERA',
      '<p>Além do ciclo. Organize seu diário e prepare sua consulta no SUS.</p>' +
        img('pasta', 'art device') +
        btn('Criar conta', 'authScreen(2)') +
        btn('Entrar', 'authScreen(1)', 'pill') +
        (location.protocol === 'https:'
          ? '<a class="link" href="/#demo">Explorar HERA Insights com dados sintéticos</a>'
          : ''),
    ],
    [
      'Entrar',
      email +
        pass +
        (location.protocol === 'https:'
          ? '<p>Recuperação por e-mail indisponível neste protótipo.</p>'
          : link('Esqueci minha senha', 'authScreen(8)')),
    ],
    ['Criar conta', email + pass + sel('Tipo de conta', 'role', ['Titular', 'Acompanhante'])],
    [
      'Dados pessoais',
      field('Nome completo', 'name', '', 'text', 'required maxlength="55"') +
        field('Como prefere ser chamada?', 'nick', '', 'text', 'required maxlength="22"') +
        field('Nascimento (opcional)', 'birth', '', 'date', 'max="' + today + '"') +
        field('Cidade (opcional)', 'city', '', 'text', 'maxlength="70"'),
    ],
    ['Meus objetivos', choices(goals, 'goals')],
    ['Minha fase', choices(phases, 'mode', true)],
    [
      'Escolha suas cores',
      '<div class="pair">' +
        ['Bordô escuro', 'Azul', 'Rosa', 'Original']
          .map(
            (t, j) =>
              '<label>' +
              img('t' + j, 'device') +
              '<span><input type="radio" name="theme" value="' +
              j +
              '" onchange="document.body.dataset.theme=this.value" ' +
              (j === 2 ? 'checked' : '') +
              '>' +
              t +
              '</span></label>',
          )
          .join('') +
        '</div>',
    ],
    [
      'Privacidade',
      '<p>Seus registros ficam na conta. Compartilhe apenas os itens desejados. A HERA não faz diagnóstico ou triagem e não está integrada ao SUS. Versão em avaliação, use apenas dados de teste.</p>' +
        check(
          'Aceito armazenar meus registros para uso pessoal na HERA. Posso excluir minha conta.',
          'accepted',
        ).replace('<input', '<input required') +
        check(
          'Autorizo contar minha participação no diário por cidade e mês no painel agregado. Posso revogar no perfil.',
          'insights',
        ),
    ],
    ['Recuperar senha', email],
    ['Redefinir senha', pass],
  ]
  const [label, body] = screens[i]
  main.innerHTML =
    '<div class="auth stack">' +
    title(label, i >= 2 && i <= 7 ? 'Etapa ' + i + ' de 8' : '') +
    card(
      i
        ? '<form class="stack" onsubmit="event.preventDefault();submitAuth(this)">' +
            body +
            '<button class="btn">' +
            (i === 1 || i === 7 ? 'Entrar' : 'Continuar') +
            '</button>' +
            link('Voltar ao início', 'authScreen(0)') +
            '</form>'
        : body,
    ) +
    '</div>'
}
async function submitAuth(f) {
  const form = new FormData(f),
    x = Object.fromEntries(form)
  const submit = f.querySelector('button:not([type])')
  submit.disabled = true
  try {
    if (authStep === 1) await api('login', x)
    else if (authStep === 8) {
      await api('forgot', x)
      authScreen(1)
      return toast('Se a conta existir, confira seu e-mail.')
    } else if (authStep === 9) {
      await api('reset', { token: location.hash.slice(7), ...x })
      history.replaceState(null, '', '/')
      return authScreen(1)
    } else {
      if (authStep === 2) registration = { ...x, role: x.role === 'Titular' ? 'USER' : 'COMPANION' }
      if (authStep === 3) registration.profile = { ...x, photo: '' }
      if (authStep === 4) registration.goals = form.getAll('goals').map(Number)
      if (authStep === 5) registration.mode = Number(x.mode)
      if (authStep === 6) registration.theme = Number(x.theme)
      if (authStep < 7) return authScreen(authStep + 1)
      const { theme, mode, goals, ...data } = registration
      await api('register', {
        ...data,
        preferences: { theme, mode, goals, settings: emptySettings() },
        accepted: !!x.accepted,
        insights: !!x.insights,
      })
    }
    registration = {}
    await bootstrap()
  } catch (e) {
    toast(e.message)
  } finally {
    submit.disabled = false
  }
}
async function leave(path = 'logout', body = {}) {
  try {
    await saving
    if (dirty) return toast('Salve ou recarregue antes de sair.')
    await api(path, body, path === 'account' ? 'DELETE' : 'POST')
    location.replace('/')
  } catch (e) {
    dlg.close()
    toast(e.message)
  }
}
function securityPanel() {
  pop(
    'Minha conta',
    form(
      field('Senha atual', 'current', '', 'password', 'required') +
        field('Nova senha', 'password', '', 'password', 'minlength="12" maxlength="128" required'),
      'changePassword',
      'Trocar senha e sair',
    ) +
      link('Excluir conta', 'deletePrompt()') +
      btn('Sair', 'leave()', 'pill'),
  )
}
function changePassword(x) {
  leave('password', x)
}
function deletePrompt() {
  pop(
    'Excluir minha conta',
    form(
      '<p>Esta ação apaga definitivamente seus registros e vínculos.</p>' +
        field('Confirme sua senha', 'password', '', 'password', 'required'),
      'deleteAccount',
      'Excluir definitivamente',
    ),
  )
}
function deleteAccount(x) {
  leave('account', x)
}
setInterval(() => {
  if (localDay() !== today && !dirty && !dlg.open) location.reload()
}, 60000)

// Reinício de desenvolvimento somente quando não há formulário ou escrita em curso.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  fetch('/healthz')
    .then((response) => {
      if (response.headers.get('x-hera-watch') !== '1') return
      const updates = new EventSource('/_dev/reload')
      updates.onmessage = () => {
        if (!dirty && !dlg.open && !document.querySelector('main form')) location.reload()
        else toast('Código atualizado. Recarregue após salvar.')
      }
    })
    .catch(() => {})
}
