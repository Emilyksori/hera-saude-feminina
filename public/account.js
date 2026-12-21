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
    experience: undefined,
    life: undefined,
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
async function bootstrap(entry = '') {
  try {
    const data = await api('state')
    if (['ADMIN', 'MANAGER'].includes(data.role)) {
      s = data
      page = 11
      await Experience.waitForBoot()
      return Experience.changeScreen(render, false)
    }
    const { preferences: p, profile: person, ...rest } = data
    s = { ...rest, ...person, ...p, ...p.settings }
    s.exams.forEach((e, i) => {
      e.stableId = data.examKeys[i]
    })
    document.body.classList.remove('exGuest')
    Experience.apply()
    revision = data.revision
    previous = snapshot()
    if (s.role === 'COMPANION') page = 8
    await Net.init().catch(() => toast('Rede de apoio indisponível.'))
    await Experience.waitForBoot()
    Experience.changeScreen(render, Boolean(entry))
    Net.ready()
    if (entry === 'signup' && !location.hash) Experience.tour()
  } catch (err) {
    await Experience.waitForBoot()
    authScreen(0)
    if (err.message !== 'Credenciais ou sessão inválidas.') toast(err.message)
  }
}
function authScreen(i = 0) {
  Experience.changeScreen(() => Experience.auth(i), false)
}
async function submitAuth(f){
 const button=f.querySelector('[type=submit]')
 if(button.disabled)return
 const form=new FormData(f),x=Object.fromEntries(form)
 delete x.repeat
 const i=authStep
 button.disabled=true
 f.setAttribute('aria-busy','true')
 const label=button.textContent
 button.textContent='Aguarde…'
 try{
 const entry = i === 1 ? 'login' : i === 7 ? 'signup' : ''
 if(i===1)await api('login',x)
 else if(i===8){await api('forgot',x);authScreen(1);return toast('Se a conta existir, confira seu e-mail.')}
 else if(i===9){await api('reset',{token:location.hash.slice(7),...x});history.replaceState(null,'','/');return authScreen(1)}
 else if(!await Experience.signup(i,form,x))return
 registration={}
 if(entry)Experience.openBoot(entry === 'signup' ? 'Preparando sua conta…' : 'Abrindo sua conta…')
 await bootstrap(entry)
 }catch(err){f.querySelector('[role=alert]').textContent=err.message}
 finally{button.disabled=false;button.textContent=label;f.removeAttribute('aria-busy')}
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
