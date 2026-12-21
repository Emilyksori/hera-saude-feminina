import {
  labels,
  plants,
  animals,
  gridPoint,
  hit,
  paint,
  thumb,
  arrange,
  periodLight,
  valid,
  cells,
} from './bloom-art.js'
const stages = ['Semente', 'Broto', 'Muda', 'Adulta', 'Desenvolvida']
const meanings = [
  'Dignidade menstrual',
  'Cuidado',
  'Bem-estar',
  'Acolhimento',
  'Proteção',
  'Novos começos',
  'Solidariedade',
  'Diversidade',
]
const sections = ['Meu jardim', 'Doar', 'Receber apoio', 'Coleção', 'Impacto']
const palette = ['Automático', 'Amanhecer', 'Dia', 'Entardecer', 'Noite']
const periods = ['Hoje', 'Semana', 'Mês', 'Ano', 'Tudo']
const filters = ['Plantas', 'Animais', 'Decorações', 'Ambientes', 'Conquistas']
const art = (k, n = 5) =>
  `<canvas width="180" height="180" data-art="${k}" data-stage="${n}" aria-hidden="true"></canvas>`
const productPreview = (name) => {
  const outline = {
    Absorventes: 'M9 7c0-6 10-6 10 0v3l3 2v4l-3 2v3c0 6-10 6-10 0v-3l-3-2v-4l3-2V7Z M12 8q2-3 4 0v12q-2 3-4 0V8Z',
    Medicamentos: 'M7 5h14v18H7zM14 9v8m-4-4h8',
    Sabonetes: 'M7 11h14a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a4 4 0 0 1 4-4Z M10 16h8M17 5h.1m5 2h.1',
    'Produtos de higiene': 'M10 9h8l2 5v9H8v-9zM12 9V4h7m-4 0v5M11 16h6',
    'Fraldas infantis': 'M4 6h20l-2 11-6 5h-4l-6-5Zm2 11q5-8 8-5 3-3 8 5M4 9h4m12 0h4',
    'Fraldas geriátricas': 'M4 6h20l-2 11-6 5h-4l-6-5Zm2 11q5-8 8-5 3-3 8 5M4 9h4m12 0h4',
  }[name] || 'M4 10h20v13H4zM10 10V6h8v4M4 15h20m-11-2h2v4h-2z'
  return `<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="${outline}"/></svg>`
}
const wrap = (x) => `<div class="brow">${x}</div>`
const panel = (x) => `<div class="bpanel">${x}</div>`
const button = (t, op, arg = '', cls = '') =>
  `<button type="button" class="${cls}" data-bo="${op}" data-val="${esc(arg)}">${t}</button>`
const action = (t, op, arg = '') => button(t, op, arg, 'bprimary')
const options = (a, v) => a.map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')
const bar = (v, max, label) => `<progress aria-label="${esc(label)}" value="${v}" max="${max}"></progress>`
const source = (url, t) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`
const bio = source(
  'https://educa.ibge.gov.br/jovens/materias-especiais/21592-os-biomas-brasileiros.html',
  'IBGE · Biomas do Brasil',
)
const uniso = source(
  'https://uniso.br/arquivos/pdf/manual-do-aluno.pdf#page=13',
  'Uniso · Manual 2026.2, p. 25',
)
const vital = `Farmácia Comunitária Vital Brazil · Rua Doutor Seme Stefano, 13, Jardim Vergueiro, Sorocaba/SP. Confirme antes com @fcvbsorocaba. Consulte locais de entrega e horários em ${uniso}. ${source('https://focas.uniso.br/index.php/2024/09/13/farmacia-comunitaria-vital-brazil-fornece-medicamentos-gratuitos-e-recebe-doacao-de-remedios/', 'A Uniso cita medicamentos sem refrigeração')}.`
const stamp = 'Consulte a fonte para confirmar locais de entrega e horários.'
const synthetic = 'Ambiente de demonstração — dados sintéticos.'
const dayDelta = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000)
export function range(mode, now, offset = 0) {
  const d = new Date(now),
    m = d.getUTCMonth(),
    y = d.getUTCFullYear()
  const first = (year, month) => new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
  if (mode === 0) return [add(now, offset), add(now, offset)]
  if (mode === 1) {
    const x = add(now, offset * 7 - ((d.getUTCDay() + 6) % 7))
    return [x, add(x, 6)]
  }
  if (mode === 2) return [first(y, m + offset), add(first(y, m + offset + 1), -1)]
  if (mode === 3) return [first(y + offset, 0), add(first(y + offset + 1, 0), -1)]
  return ['1900-01-01', now]
}
export async function openBloom(root) {
  let g = await api('bloom')
  if (!root.isConnected) return
  let tab = 0,
    period = 4,
    offset = 0,
    group = 0,
    draft = null,
    selection,
    undo = [],
    zoom = 1,
    busy = false,
    preview,
    frame,
    sceneObserver,
    effect,
    expanded = false,
    chart = 'Tempo'
  const categories = g.products.map((p) => p.name)
  const cleanup = new MutationObserver(() => {
    if (root.isConnected) return
    cancelAnimationFrame(frame)
    sceneObserver?.disconnect()
    cleanup.disconnect()
  })
  cleanup.observe(main, { childList: true })
  const q = (s) => root.querySelector(s)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const moving = () => g.motion && document.body.dataset.motion !== 'off' && !reducedMotion.matches
  const records = () => g.entries.filter((d) => !d.company && d.status === 'Declarada')
  const between = (d) => {
    const [a, b] = range(period, g.today, offset)
    return d >= a && d <= b
  }
  const current = () => records().filter((d) => between(d.date))
  const list = () => draft || g.items
  const item = (id) => list().find((i) => i.id === id)
  const selected = () => item(selection)
  const shown = () => {
    if (draft || period === 4) return list()
    const ids = new Set(current().map((d) => d.id))
    return g.items.filter((i) => (i.source === 'entry' ? ids.has(i.id) : between(i.earned)))
  }
  const stats = () => {
    const a = shown().filter((i) => plants.includes(i.kind))
    return [a.length, new Set(a.map((i) => i.kind)).size, current().length]
  }
  const dateLabel = () =>
    period === 4 ? 'Toda a trajetória' : range(period, g.today, offset).map(fmt).join(' – ')
  const picture = (r) =>
    r.querySelectorAll('[data-art]').forEach((c) => thumb(c, c.dataset.art, +c.dataset.stage))
  const description = (i) => esc(i.name || labels[i.kind])
  const modal = (title, body) => {
    pop(
      title,
      `<div class="bloom bmodal">${g.demo ? `<strong class="bdemo">${synthetic}</strong>` : ''}${body}<div role="alert" class="berror"></div></div>`,
    )
    const r = dlg.querySelector('.bloom')
    r.onclick = click
    picture(r)
  }
  function formBox(title, body, submit, callback) {
    modal(
      title,
      `<form class="bform">${body}<button class="bprimary" type="submit">${submit}</button></form>`,
    )
    const f = dlg.querySelector('form')
    f.onsubmit = (e) => {
      e.preventDefault()
      guard(() => callback(Object.fromEntries(new FormData(f)), f))
    }
    return f
  }
  async function guard(fn) {
    try {
      await fn()
    } catch (e) {
      const box = dlg.open ? dlg.querySelector('.berror') : q('.berror')
      if (box) {
        box.textContent = e.message
        box.scrollIntoView({ block: 'nearest' })
      }
      toast(e.message)
    }
  }
  async function save(a, msg = 'Jardim salvo', after) {
    if (busy) return
    busy = true
    try {
      const next = await api('bloom', { version: g.version, key: crypto.randomUUID(), action: a })
      if (!root.isConnected) return
      const old = g
      g = next
      const rewards = g.items.filter((i) => i.source !== 'entry' && !old.items.some((o) => o.id === i.id))
      dlg.close()
      draft = null
      selection = null
      preview = null
      undo = []
      after?.(old)
      render()
      if (rewards.length && moving())
        q('.bscene')?.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 720 })
      toast(msg + (rewards.length ? ' · Conquista + ' + rewards.map((i) => labels[i.kind]).join(', ') : ''))
    } finally {
      busy = false
    }
  }
  function render() {
    cancelAnimationFrame(frame)
    sceneObserver?.disconnect()
    root.innerHTML = `${g.demo ? `<strong class="bdemo">${synthetic}</strong>` : ''}
<div class="btop"><div><h1>HERA <em>Bloom</em></h1><span>Cada gesto de cuidado faz o Brasil florescer.</span></div>${wrap(button(ic(6) + '<span>Ajustes</span>', 'settings') + button(ic(5) + '<span>Compartilhar</span>', 'share'))}</div>
<div class="btabs">${sections.map((x, i) => button(ic([2, 15, 5, 17, 11][i]) + '<span>' + x + '</span>', 'tab', i, i === tab ? 'active' : '')).join('')}</div>
<div class="berror" role="alert"></div>
${tab === 0 || tab === 4 ? garden() : tab === 1 ? donate() : tab === 2 ? help() : collection()}
${tab === 1 ? panel(`<h3>Campanhas empresariais</h3><p>${g.entries.filter((d) => d.company && d.status === 'Declarada' && d.category === 'Absorventes' && d.unit === 'Unidades').reduce((n, d) => n + d.qty, 0)} absorventes declarados por empresas</p><small>Registros privados, sem parceria oficial ou plantas pessoais.</small>${wrap(button('Registrar campanha', 'company') + button('Ver histórico', 'companies'))}`) : ''}
${g.demo && tab === 0 && !draft && !g.entries.length ? panel('Laboratório · Escolha uma quantidade de contribuições sintéticas em uma conta vazia.' + wrap([1, 5, 10, 30, 50, 100].map((n) => button(n + ' registros', 'sample', n)).join(''))) : ''}`
    picture(root)
    if (q('.bscene')) scene()
    const cityForm = q('#bloomCityForm')
    if (cityForm) cityForm.onsubmit = (event) => {
      event.preventDefault()
      q('#bloomLocalSources').innerHTML = locationPanel(cityForm.elements.bloomCity.value.trim())
    }
  }
  function garden() {
    const nums = stats()
    const free = list().filter((i) => !i.at).length
    return `<div class="bgrid ${expanded ? 'bwide' : (tab === 0 && !draft ? 'bgarden' : '')}">
<div class="bhero">
<div class="binfo"><div><small>${esc(s.nick || s.name)} · ${g.biome}</small><h2>${esc(g.name)}</h2></div>
${!draft ? `<select aria-label="Período" id="bperiod">${options(periods, periods[period])}</select>` : ''}</div>
${period === 4 ? '' : wrap(button('Anterior', 'prev') + `<small>${dateLabel()}</small>` + (offset < 0 ? button('Próximo', 'next') : '') + button('Jardim atual', 'current'))}
<div class="bstats"><span><b>${nums[0]}</b> ${nums[0] === 1 ? 'planta' : 'plantas'}</span></div>
<div class="bview"><canvas class="bscene" width="1440" height="1020" role="img" aria-label="Ilha virtual, ${nums[0]} plantas. Use Cuidar para selecionar objetos." style="transform:scale(${zoom})"></canvas>
<div class="btools">${button(ic(14) + '<span>Expandir</span>', 'expand') + button(zoom > 1 ? '1×' : '1,4×', 'zoom')}</div><span class="blight">${periodLight(g.light)}</span></div>
${draft ? editor() : `<div class="btoolbar">${(period === 4 ? button(ic(2) + 'Editar jardim', 'edit') + button('Organizar meu jardim', 'auto') : '') + button('Cuidar', 'list') + button('Inventário · ' + free, 'inventory') + action('Quero doar', 'entry')}</div>`}
</div>
${
  !draft ? (tab === 4 ? `<div class="bside">${chartView()}${goals()}</div>` : '') : panel(
        'Organização provisória. Itens movidos à mão ficam fixados. Escolha qualquer objeto pela lista.' +
          inventory(list()),
      )
}</div>
${tab === 4 ? panel('<h2>Histórico pessoal</h2><small>Contribuições declaradas pela usuária. Sem confirmação institucional.</small>' + history(g.entries.filter((d) => !d.company && (period === 4 || between(d.date))))) : ''}`
  }
  function editor() {
    const i = selected()
    return `<div class="beditor">
<strong>${i ? 'Movendo · ' + description(i) : 'Selecione uma peça para mover'}</strong>
<small role="status" id="bstatus">Toque em um ponto ou escolha uma posição na lista.</small>
${
  i
    ? wrap(
        `<select aria-label="Destino" id="bdest">${cells
          .filter((c) => valid(list(), i, c))
          .map((c) => `<option value="${c}">Coluna ${c[0] + 1} · Linha ${c[1] + 1}</option>`)
          .join('')}</select>` +
          button('Posicionar', 'place') +
          button('Guardar', 'store') +
          button('Virar', 'flip'),
      )
    : ''
}
${wrap(action('Salvar organização', 'commit') + button('Cancelar', 'cancel') + button('Desfazer', 'undo') + button('Organizar meu jardim', 'auto') + button('Inventário', 'inventory'))}</div>`
  }
  function scene() {
    const c = q('.bscene'),
      visible = shown()
    const colors = getComputedStyle(root)
    const atmosphere = {
      sky: colors.getPropertyValue('--color-background').trim(),
      petals: colors.getPropertyValue('--color-secondary').trim(),
    }
    let placed = [],
      drag,
      last = 0
    const params = () => ({ light: periodLight(g.light), edit: !!draft, selected: selected(), preview })
    const draw = (t = performance.now()) => {
      if (effect && t - effect.start > 1450) effect = null
      placed = paint(c, visible, {
        ...params(),
        atmosphere,
        clock: moving() ? t : 0,
        effect: moving() && effect && { ...effect, t: (t - effect.start) / 1450 },
      })
    }
    const tick = (t) => {
      if (!c.isConnected) return
      if (!document.hidden && !dlg.open && t - last > 65 && moving()) {
        draw(t)
        last = t
      }
      if (
        moving() &&
        (effect || placed.some((i) => ['beija', 'borboleta', 'vagalume', 'capivara'].includes(i.kind)))
      )
        frame = requestAnimationFrame(tick)
    }
    draw()
    sceneObserver = new IntersectionObserver(([entry], observer) => {
      cancelAnimationFrame(frame)
      if (!c.isConnected) observer.disconnect()
      else if (entry.isIntersecting && moving()) frame = requestAnimationFrame(tick)
    })
    sceneObserver.observe(c)
    if (q('#bperiod'))
      q('#bperiod').onchange = (e) => {
        period = e.target.selectedIndex
        offset = 0
        render()
      }
    const point = (e) => {
      const r = c.getBoundingClientRect()
      return [((e.clientX - r.left) * 960) / r.width, ((e.clientY - r.top) * 680) / r.height]
    }
    c.classList.toggle('editing', !!draft)
    c.onpointerdown = (e) => {
      if (!draft) return
      const p = point(e),
        i = hit(placed, p)
      drag = { p, i }
      c.setPointerCapture(e.pointerId)
    }
    c.onpointermove = (e) => {
      if (!draft || !drag) return
      const p = point(e)
      if (Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]) > 12) drag.moved = true
      if (drag.moved && drag.i) selection = drag.i.id
      if (!selected()) return
      preview = gridPoint(p)
      q('#bstatus').textContent = valid(list(), selected(), preview)
        ? 'Posição livre'
        : 'Espaço ocupado ou fora da ilha'
      draw()
    }
    c.onpointercancel = () => {
      drag = null
      preview = null
      draw()
    }
    c.onpointerup = (e) => {
      const p = point(e),
        i = hit(placed, p)
      if (!draft) {
        if (i) detail(i)
        return
      }
      if (!drag) return
      drag = null
      preview = null
      if (selected()) move(gridPoint(p))
      else if (i) {
        selection = i.id
        render()
      }
    }
  }
  function edit(id) {
    if (!draft) draft = structuredClone(g.items)
    period = 4
    offset = 0
    selection = id
    tab = 0
    preview = null
  }
  function stash() {
    undo.push(structuredClone(draft))
    if (undo.length > 15) undo.shift()
  }
  function move(at) {
    const i = selected()
    if (!i) return
    if (at && !valid(draft, i, at)) {
      q('#bstatus').textContent = 'Posição inválida. Escolha um ponto livre dentro da ilha.'
      return
    }
    stash()
    i.at = at
    i.fixed = !!at
    selection = null
    render()
  }
  function inventory(items) {
    return `<div class="binventory">${items.map((i) => button(
      art(i.kind, i.stage) + `<span><strong>${description(i)}</strong><small>${i.at ? (i.fixed ? 'Fixado' : 'Posicionado') : 'Guardado'}</small></span>`,
      'detail',
      i.id,
    )).join('') || 'Nenhum item nesta seleção.'}</div>`
  }
  function detail(i) {
    const isPlant = plants.includes(i.kind)
    modal(
      labels[i.kind],
      `<div class="bportrait">${art(i.kind, i.stage)}<h3>${description(i)}</h3></div>
<p>${i.source === 'entry' ? esc(g.entries.find((d) => d.id === i.id)?.category) : i.source} · ${fmt(i.earned)}</p>
${
  isPlant
    ? `<b>${stages[i.stage - 1]} · ${meanings[plants.indexOf(i.kind)]}</b>${bar(i.progress, 100, 'Próximo estágio')}<small>${i.plant ? 'Plantio em ' + fmt(i.plant) : 'Plante para começar'} · ${i.progress}%</small>
${i.plant && !draft ? wrap(['Regar', 'Cuidar', 'Conhecer'].map((k) => (i.done.includes(k) ? `<small>${k} ✓ hoje</small>` : button(k, 'care', i.id + ':' + k))).join('') + (g.demo ? button('Acelerar', 'grow', i.id) : '')) : ''}`
    : ''
}
${wrap(action(i.at ? 'Mover' : isPlant ? 'Plantar' : 'Colocar', 'move', i.id) + (i.at ? button('Guardar', 'store', i.id) : '') + (!draft ? button('Renomear', 'rename', i.id) : ''))}`,
    )
  }
  function history(entries) {
    return (
      [...entries]
        .reverse()
        .map(
          (
            d,
          ) => `<div class="bentry"><div><b>${esc(d.company || d.category)} · ${d.qty} ${d.unit}</b><small>${fmt(d.date)} · ${d.status} ${d.company ? ' · ' + d.category : ''}</small>
${d.target ? bar(d.status === 'Declarada' ? d.qty : 0, d.target, 'Meta da campanha') + ' Meta de ' + d.target : ''}
<details><summary>Detalhes · ${d.history.length} alterações</summary>${esc(d.city)} ${esc(d.destination)} ${d.end ? 'até ' + fmt(d.end) : ''}${d.history.map((x) => `<p>${fmt(x.date)} · ${x.status} · ${x.category} · ${x.qty} ${x.unit}</p>`).join('')}</details></div>
${d.status !== 'Cancelada' ? button('Editar', 'entry', d.id) : ''}</div>`,
        )
        .join('') || 'Ainda não há registros aqui.'
    )
  }
  function donate() {
    return `<div class="bgrid">${panel(`<h2>Quero doar</h2><p>Escolha o produto físico para planejar ou declarar uma entrega.</p>
<div class="bcards">${g.products.map((p) => button(art(p.kind) + `<b>${p.name}</b><small>${labels[p.kind]}</small>`, 'product', p.name)).join('')}</div>
<small>Outros produtos dependem de campanhas verificadas. Uma planta virtual por registro pessoal elegível, qualquer que seja a quantidade. Agrupe os itens da mesma entrega.</small>`)}
<div class="bside">${panel('<h3>Doação responsável</h3>' + '<p>Confira quais materiais são aceitos antes de doar. Medicamentos vencidos devem ser destinados a locais habilitados para descarte.</p>' + locationPanel(s.city) + button('Entendi o descarte', 'lesson', 'descarte') + `<small>${stamp}</small>`)}${panel('<h3>Minhas contribuições</h3>' + history(g.entries.filter((d) => !d.company)))}</div></div>`
  }
  function entry(id, company = false, category = categories[0], previous) {
    const old = g.entries.find((d) => d.id === id)
    const d = previous || old || { category, date: g.today, status: 'Planejada', city: s.city || '' }
    company = company || !!d.company
    const f = formBox(
      company ? 'Campanha empresarial' : 'Contribuição física',
      (company ? field('Empresa ou campanha', 'name', d.company, 'text', 'required maxlength="90"') : '') +
        '<div class="bProductField">' + sel('Categoria', 'category', categories, d.category) +
        '<span class="bProductPreview" aria-hidden="true"></span></div>' +
        field('Quantidade', 'qty', d.qty, 'number', 'required min="1" max="100000"') +
        sel('Unidade', 'unit', [], d.unit) +
        field('Município', 'city', d.city, 'text', company ? 'maxlength="90"' : 'required maxlength="90"') +
        '<div id="bwhere"></div>' +
        field('Data da entrega', 'date', d.date, 'date', 'required min="1900-01-01"' +
          (d.status === 'Declarada' ? ' max="' + g.today + '"' : '')) +
        (company
          ? field('Fim da campanha', 'end', d.end, 'date') +
            field('Meta voluntária', 'target', d.target, 'number', 'min="1" max="100000"')
          : '') +
        sel(
          'Situação',
          'status',
          old ? ['Planejada', 'Declarada', 'Cancelada'] : ['Planejada', 'Declarada'],
          d.status,
        ) +
        '<div id="bmed"></div><small>Contribuição declarada pela usuária. Sem confirmação institucional. Não há transação financeira.</small>',
      company ? 'Salvar campanha' : 'Revisar',
      (x) => {
        x.qty = Number(x.qty)
        if (company) {
          x.company = x.name
          delete x.name
        }
        if (!x.end) delete x.end
        if (!x.target) delete x.target
        else x.target = Number(x.target)
        if (x.reviewed) x.reviewed = true
        x.destination = x.destination || ''
        if (company) return submitEntry(id, x)
        modal(
          'Revise sua contribuição',
          `<h3>${x.category}</h3><p>${x.qty} ${x.unit} · ${fmt(x.date)} · ${esc(x.city)} · ${esc(x.destination || 'Sem destino informado')}</p><strong>${x.status}</strong>${x.expiry ? 'Validade informada · ' + fmt(x.expiry) : ''}
<p>${x.status === 'Declarada' ? 'Contribuição declarada pela usuária. Sem confirmação institucional.' : 'Sem recompensa pessoal para este registro.'}</p>
${wrap(action('Registrar contribuição', 'confirm') + button('Voltar', 'back'))}`,
        )
        dlg.querySelector('[data-bo="confirm"]').onclick = () => guard(() => submitEntry(id, x))
        dlg.querySelector('[data-bo="back"]').onclick = () => entry(id, false, category, x)
      },
    )
    const { city, unit, status, date } = f.elements
    function dateLimits() {
      const declared = status.value === 'Declarada'
      date.max = declared ? g.today : ''
      const expiry = f.elements.expiry
      if (expiry) expiry.min = declared ? date.value : (date.value > g.today ? date.value : g.today)
      Experience.validateDate(date)
      if (expiry) Experience.validateDate(expiry)
    }
    function where() {
      const med = f.elements.category.value === 'Medicamentos'
      const local = municipalityMedicationSources(city.value)
      const has = med && local?.donations
      f.querySelector('#bwhere').innerHTML = has
        ? `<small>${vital} ${stamp}</small>${sel('Destino opcional', 'destination', ['', 'Vital Brazil'], d.destination)}`
        : company && !med
          ? field('Destino informado', 'destination', d.destination, 'text', 'maxlength="90"')
          : '<small>Nenhum ponto de doação verificado neste recorte. Uma UBS ou farmácia cadastrada não implica recebimento.</small>' + (med ? municipalityMedicationLink(city.value) : '')
    }
    function change() {
      const p = g.products.find((p) => p.name === f.elements.category.value)
      f.querySelector('.bProductPreview').innerHTML = productPreview(p.name)
      unit.innerHTML = options(p.units, d.unit)
      where()
      f.querySelector('#bmed').innerHTML =
        p.name !== 'Medicamentos' || status.value === 'Cancelada'
          ? ''
          : `<p>Antes de realizar a entrega, consulte as regras da instituição responsável. A avaliação das condições do medicamento será realizada pelo serviço habilitado.</p><small>Não compre para obter recompensas. Não interrompa tratamentos. ${municipalityMedicationSources(city.value)?.disposal ? 'Consulte os pontos habilitados para ' + source(municipalityMedicationSources(city.value).disposal, 'descarte na sua cidade') + '.' : 'Consulte a logística reversa de medicamentos do município.'}</small>
${Experience.upload('Vision · Ler embalagem localmente', 'Imagem opcional', 'accept="image/jpeg,image/png,image/webp" id="bocr"', 14)}<div id="bread" role="status"></div>
${field('Validade conferida na embalagem', 'expiry', d.expiry, 'date', 'required')}${check('Revisei a embalagem, a validade e as regras do serviço. O OCR não avalia aptidão.', 'reviewed', d.reviewed)}`
      if (f.elements.reviewed) f.elements.reviewed.required = true
      const upload = f.querySelector('#bocr')
      if (upload) upload.onchange = () => guard(() => ocr(upload))
      dateLimits()
    }
    city.oninput = where
    date.oninput = dateLimits
    f.elements.category.onchange = change
    status.onchange = () => {
      if (
        f.elements.category.value === 'Medicamentos' &&
        (status.value === 'Cancelada' || !f.elements.expiry)
      )
        change()
      dateLimits()
    }
    change()
  }
  async function submitEntry(id, value) {
    await save(
      { op: 'entry', id: id || undefined, value },
      value.status === 'Declarada' ? 'Contribuição declarada pela usuária.' : 'Registro salvo',
      (old) => {
        const i = g.items.find((i) => i.source === 'entry' && !old.items.some((j) => i.id === j.id))
        if (i) {
          edit(i.id)
          scrollTo(0, 0)
        }
      },
    )
  }
  let readerJob
  async function ocr(input) {
    const file = input.files[0]
    if (!file) return
    const box = dlg.querySelector('#bread')
    readerJob?.abort()
    const job = (readerJob = new AbortController())
    dlg.addEventListener('close', () => job.abort(), { once: true })
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8000000)
      throw Error('Use foto JPG, PNG ou WebP até 8 MB.')
    box.textContent = 'Lendo no dispositivo…'
    const pages = await VisionReader.read([file], job.signal, () => {})
    if (!box.isConnected || job.signal.aborted) return
    const fields = packageText(pages[0].text)
    box.innerHTML =
      '<small>Revise os campos. A foto e as sugestões não serão salvas. Transcreva a validade confirmada abaixo.</small>' +
      Object.entries(fields)
        .map(
          ([label, v]) => `<label>${label}<input value="${esc(v)}" placeholder="Não identificado"></label>`,
        )
        .join('')
    input.value = ''
  }
  function locationPanel(city) {
    const local = municipalityMedicationSources(city)
    return '<p><strong>' + esc(local?.name || city || 'Município não informado') + '</strong></p>' +
      municipalityMedicationLink(city) +
      (local?.donations ? '<p><strong>Pontos de doação</strong> · ' + vital + '</p><p><strong>Retirada comunitária</strong> · A Uniso orienta conferir o atendimento antes da visita.</p>' :
        '<p>Nenhum ponto de recebimento de doações foi verificado para este município.</p>') +
      (local?.disposal ? '<p>' + source(local.disposal, 'Pontos e orientações para descarte') + ' · Descarte e doação têm finalidades diferentes.</p>' : '')
  }
  function help() {
    return `<div class="bcards bhelp">${[
      [
        'Preciso de absorventes',
        'Programa Dignidade Menstrual · Consulte a autorização pelo Meu SUS Digital e a retirada em farmácia credenciada. ' +
          source(
            'https://www.gov.br/saude/pt-br/composicao/seidigi/meususdigital/perguntas-e-respostas/cidadao/14-como-emitir-a-autorizacao',
            'Ministério da Saúde',
          ) +
          button('HERA SUS · Dignidade menstrual', 'pads'),
      ],
      [
        'Medicamentos e programas locais',
        'Consulte o ' + source('https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular', 'Farmácia Popular') +
          ' para conhecer as regras nacionais.' +
          '<form id="bloomCityForm" class="stack">' + field('Consultar município e UF', 'bloomCity', s.city, 'text', 'maxlength="90"') +
          '<button type="submit">Consultar</button></form><div id="bloomLocalSources" aria-live="polite">' + locationPanel(s.city) + '</div>',
      ],
      [
        'Preciso de fraldas',
        'Verifique as regras para fraldas geriátricas no Farmácia Popular. Para fraldas infantis, consulte a assistência municipal.',
      ],
      [
        'Higiene e programas sociais',
        'O ' +
          source(
            'https://www.gov.br/pt-br/servicos/acessar-o-cras-centro-de-referencia-da-assistencia-social',
            'CRAS',
          ) +
          ' orienta sobre benefícios e programas. Confirme campanhas vigentes no município.',
      ],
      [
        'Apoio para maternidade',
        'Localize serviços pelo HERA SUS e confirme os canais de atendimento.' +
          button('Procurar unidades', 'units'),
      ],
    ]
      .map(([t, v], i) =>
        panel(
          art(['ipe', 'jacaranda', 'casa', 'jabuti', 'ouro', 'quaresma'][i]) + `<h3>${t}</h3><div>${v}</div>`,
        ),
      )
      .join(
        '',
      )}</div>${panel(stamp + ' Sem garantia de estoque, elegibilidade ou benefícios. Nenhuma contribuição é necessária.' + button('Conheci os programas', 'lesson', 'apoio'))}`
  }
  function collection() {
    const acquired = new Set(g.items.map((i) => i.kind))
    const entries = Object.keys(labels).filter(
      (k) => (plants.includes(k) ? 0 : animals.includes(k) ? 1 : 2) === group,
    )
    const progress =
      group === 4
        ? g.milestones.filter((m) => acquired.has(m.kind)).length
        : entries.filter((k) => acquired.has(k)).length
    return `${wrap(filters.map((x, i) => button(x, 'group', i, i === group ? 'active' : '')).join(''))}
<details><summary>Como o jardim cresce</summary><p>Com o tempo e os cuidados, a planta passa por cinco estágios: Semente, Broto, Muda, Adulta e Desenvolvida.</p></details>
${
  group === 3
    ? panel(
        '<h2>Mata Atlântica · Disponível</h2>' +
          bio +
          button('Conhecer o bioma', 'learn') +
          '<p>Em breve · Amazônia, Cerrado, Caatinga, Pantanal e Pampa.</p>',
      )
    : `<h2>${filters[group]} · ${progress} de ${group === 4 ? g.milestones.length : entries.length}</h2><div class="bcards">${(group ===
      4
        ? g.milestones.map((m) => m.kind)
        : entries
      )
        .map((k) => {
          const m = g.milestones.find((m) => m.kind === k),
            owned = g.items.filter((i) => i.kind === k),
            count = owned.filter((i) => i.at).length
          const name = labels[k]
          return panel(`<div class="bportrait ${owned.length ? '' : 'blocked'}">${art(k)}</div><h3>${group === 4 ? m.name : name}</h3>
${
  m
    ? `<small>${group === 4 ? name + ' · ' : ''}${m.value} de ${m.max} · ${m.hint}</small>${bar(m.value, m.max, m.name)}`
    : `<small>${meanings[plants.indexOf(k)]} · ${g.products
        .filter((p) => p.kind === k)
        .map((p) => p.name)
        .join(' / ')}</small>`
}
${plants.includes(k) ? button('Conhecer', 'learn', k) : ''}
${owned.length ? button(owned.length + ' disponíveis · ' + count + ' no jardim', 'owned', k) + `<small>Desde ${fmt(owned[0].earned)}</small>` : '<small>Bloqueado</small>'}`)
        })
        .join('')}</div>`
}`
  }
  function learn(k, id) {
    const facts = {
      ipe: [
        'Ipê-rosa e ipê-amarelo aparecem no inventário do Parque Chácara das Flores, em São Paulo.',
        'https://drive.prefeitura.sp.gov.br/cidade/secretarias/upload/SITE%20SVMA%202018%20PQ%20CHaCARA%20DAS%20FLORES%284%29.pdf#page=2',
      ],
      jacaranda: [
        'Há diferentes árvores chamadas jacarandá. A Embrapa descreve, entre elas, o jacarandá-do-mato.',
        'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1140087/1/Especies-Arboreas-Brasileiras-vol-1-Jacaranda.pdf',
      ],
      jabuti: ['Os frutos crescem em grupos no tronco e nos ramos.', 'https://itu.sp.gov.br/jabuticabeira/'],
      araucaria: [
        'Conheça a araucária e a produção de pinhão com a Embrapa Florestas.',
        'https://www.embrapa.br/en/web/florestas/araucaria/perguntas-e-respostas',
      ],
      quaresma: [
        'As flores podem ser roxas ou rosadas.',
        'https://prefeitura.sp.gov.br/web/meio_ambiente/w/noticias/297961',
      ],
      bromelia: [
        'Observe as folhas em roseta na publicação do Parque da Cidade de Natal.',
        'https://natal.rn.gov.br/media/sempla/Livro_Parque.pdf#page=95',
      ],
    }
    const fact = facts[k === 'ouro' ? 'ipe' : k]
    modal(
      labels[k] || 'Mata Atlântica',
      `<div class="bportrait">${art(k || 'especial')}</div>${fact ? fact[0] + ' ' + source(fact[1], 'Saiba mais') : ''}
<p>A Mata Atlântica é um dos seis biomas continentais brasileiros. O jardim é uma composição artística e as espécies não são exclusivas deste ambiente. ${bio}</p><small>${stamp}</small>${id ? action('Concluir leitura', 'studied', id) : action('Concluir leitura', 'lesson', 'bioma')}`,
    )
  }
  function bins() {
    const a = current(),
      start = range(period, g.today, offset)[0]
    const key = (d) =>
      chart === 'Categoria'
        ? d.category
        : period === 3
          ? d.date.slice(5, 7)
          : period === 4
            ? d.date.slice(0, 7)
            : period === 2
              ? 'Sem. ' + (1 + Math.floor(dayDelta(d.date, start) / 7))
              : fmt(d.date).slice(0, 5)
    const groups = new Map()
    for (const d of a.sort((a, b) => a.date.localeCompare(b.date))) {
      const t = key(d)
      if (!groups.has(t)) groups.set(t, [])
      groups.get(t).push(d)
    }
    return [...groups]
  }
  function chartView() {
    const b = bins(),
      max = Math.max(1, ...b.map(([, a]) => a.length))
    const totals = new Map()
    for (const d of current()) {
      const key = d.category + ' · ' + d.unit
      totals.set(key, (totals.get(key) || 0) + d.qty)
    }
    const [x, y] = range(period, g.today, offset - 1)
    return panel(`<h3>Gestos de cuidado</h3><small>${dateLabel()} · Declarações pessoais</small>
${
  b.length
    ? wrap(['Tempo', 'Categoria'].map((t) => button(t, 'chart', t, t === chart ? 'active' : '')).join('')) +
      `<div class="bchart">${b.map(([k, a], j) => {
        const label = chart === 'Tempo' && period === 4 ? fmt(k) : k
        return button(`<b>${a.length}</b><i aria-hidden="true" style="height:${(80 * a.length) / max}px"></i><span>${esc(label)}</span>`, 'bar', j)
      }).join('')}</div>
${[...totals].map(([k, v]) => `<small>${k} · ${v}</small>`).join('')}`
    : 'Registre uma entrega para acompanhar sua evolução.'
}
${period !== 4 ? `<small>No período anterior · ${records().filter((d) => d.date >= x && d.date <= y).length} registros. A ilha mostra as conquistas do período na posição atual.</small>` : ''}
${tab === 0 ? button('Ver meu impacto', 'tab', 4) : ''}`)
  }
  function goals() {
    return panel(
      '<h3>Metas pessoais</h3>' +
        button('Criar meta', 'goal') +
        g.goals
          .map((d) => {
            const a = records().filter((i) => i.date >= d.start && (!d.end || i.date <= d.end))
            const n =
              d.category === 'Aprender'
                ? g.lessons.filter(
                    (k) => !g.learned?.[k] || (g.learned[k] >= d.start && (!d.end || g.learned[k] <= d.end)),
                  ).length
                : d.category === 'Organizar'
                  ? Number(g.organized >= d.start && (!d.end || g.organized <= d.end))
                  : d.category === 'Contribuições'
                    ? a.length
                    : d.category === 'Espécies'
                      ? new Set(a.map((i) => g.products.find((p) => p.name === i.category).kind)).size
                      : a
                          .filter((i) => i.category === d.category && i.unit === d.unit)
                          .reduce((n, i) => n + i.qty, 0)
            return `<strong>${esc(d.name)}</strong><small>${d.status} · ${n} de ${d.qty} ${d.unit || d.category} ${d.end ? 'até ' + fmt(d.end) : ''}</small>${bar(n, d.qty, d.name)}${button('Editar meta', 'goal', d.id)}`
          })
          .join(''),
    )
  }
  function goal(id) {
    const d = g.goals.find((i) => i.id === id) || {}
    const f = formBox(
      'Minha meta',
      field('Nome', 'name', d.name, 'text', 'required maxlength="90"') +
        sel(
          'Categoria',
          'category',
          ['Contribuições', 'Espécies', 'Aprender', 'Organizar', ...categories],
          d.category,
        ) +
        field('Quantidade', 'qty', d.qty || 1, 'number', 'required min="1" max="100000"') +
        '<div id="bunit"></div>' +
        field('Início', 'start', d.start || g.today, 'date', 'required') +
        field('Até (opcional)', 'end', d.end, 'date') +
        sel('Situação', 'status', ['Ativa', 'Concluída', 'Cancelada'], d.status),
      'Salvar meta',
      (value) => {
        if (!value.end) delete value.end
        value.qty = Number(value.qty)
        return save({ op: 'goal', id: id || undefined, value })
      },
    )
    const change = () => {
      const p = g.products.find((p) => p.name === f.elements.category.value)
      f.querySelector('#bunit').innerHTML = p ? sel('Unidade', 'unit', p.units, d.unit) : ''
    }
    f.elements.category.onchange = change
    change()
  }
  function share() {
    formBox(
      'Compartilhar meu jardim',
      sel('Formato', 'format', ['Quadrado', 'Stories']) +
        check('Incluir nome do jardim', 'name') +
        check('Incluir estatísticas', 'stats') +
        check('Incluir período', 'period') +
        '<small>Confira o nome antes de compartilhar. A imagem é criada neste dispositivo.</small>',
      'Gerar imagem',
      async (x) => {
        const c = document.createElement('canvas')
        c.width = 1080
        c.height = x.format === 'Stories' ? 1920 : 1080
        const z = c.getContext('2d'),
          y = (c.height - 765) / 2
        z.fillStyle = '#f5f0ea'
        z.fillRect(0, 0, c.width, c.height)
        const scene = document.createElement('canvas')
        scene.width = 1080
        scene.height = 765
        paint(
          scene,
          shown().map((i) => ({ ...i, name: '' })),
          { light: periodLight(g.light) },
        )
        z.drawImage(scene, 0, y)
        z.textAlign = 'center'
        z.fillStyle = '#392640'
        z.font = 'bold 55px Georgia'
        z.fillText('HERA Bloom', 540, y - 75)
        z.font = '34px sans-serif'
        z.fillText(
          [x.name ? g.name : '', x.period ? dateLabel() : ''].filter(Boolean).join(' · '),
          540,
          y - 22,
          1000,
        )
        z.fillText('Cada gesto de cuidado faz o Brasil florescer.', 540, y + 812)
        z.font = '27px sans-serif'
        if (x.stats) z.fillText(stats()[0] + ' plantas virtuais · ' + stats()[1] + ' espécies', 540, y + 852)
        if (g.demo) z.fillText(synthetic, 540, y + 893)
        const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'))
        if (!blob) throw Error('Não foi possível gerar a imagem.')
        const file = new File([blob], 'hera-bloom.png', { type: 'image/png' })
        const url = URL.createObjectURL(blob)
        modal(
          'Seu jardim',
          `<img alt="Prévia da imagem" style="max-height:45vh;max-width:100%;margin:auto" src="${url}"><a download="hera-bloom.png" href="${url}">Baixar PNG</a>${navigator.canShare?.({ files: [file] }) ? button('Compartilhar imagem', 'native') : ''}`,
        )
        dlg.addEventListener('close', () => URL.revokeObjectURL(url), { once: true })
        const native = dlg.querySelector('[data-bo=native]')
        if (native) native.onclick = () => guard(() => {
          return navigator.share({ files: [file] })
        })
      },
    )
  }
  function animate(id, kind) {
    effect = moving() ? { id, kind, start: performance.now() } : null
  }
  function click(e) {
    const b = e.target.closest('[data-bo]')
    if (!b || busy || !root.isConnected) return
    const { bo: op, val: v } = b.dataset
    guard(async () => {
      if (draft && ['tab', 'settings', 'share'].includes(op)) {
        if (!confirm('Descartar as mudanças de organização?')) return
        draft = null
        selection = null
        undo = []
        preview = null
      }
      switch (op) {
        case 'tab':
          tab = Number(v)
          scrollTo(0, 0)
          break
        case 'group':
          group = Number(v)
          break
        case 'settings':
          return formBox(
            'Ajustes do jardim',
            field('Nome do jardim', 'name', g.name, 'text', 'required maxlength="42"') +
              sel('Ambiente', 'biome', ['Mata Atlântica']) +
              sel('Iluminação', 'light', palette, g.light) +
              check('Animações suaves', 'motion', g.motion),
            'Salvar ajustes',
            (x) => save({ ...x, op: 'settings', motion: !!x.motion }),
          )
        case 'share':
          return share()
        case 'list':
          return modal('No terreno', inventory(shown().filter((i) => i.at)))
        case 'inventory':
          return modal('Inventário', inventory(list().filter((i) => !i.at)))
        case 'owned':
          return modal(labels[v], inventory(list().filter((i) => i.kind === v)))
        case 'detail':
          return detail(item(v))
        case 'prev':
          offset--
          break
        case 'next':
          offset++
          break
        case 'current':
          period = 4
          offset = 0
          break
        case 'zoom':
          zoom = zoom === 1 ? 1.4 : 1
          break
        case 'expand':
          expanded = !expanded
          zoom = 1
          break
        case 'edit':
        case 'move':
          dlg.close()
          edit(v)
          break
        case 'store':
          dlg.close()
          if (v) edit(v)
          return move(null)
        case 'place':
          if (!q('#bdest').value) throw Error('Ilha cheia. Guarde um objeto para liberar espaço.')
          return move(q('#bdest').value.split(',').map(Number))
        case 'flip':
          stash()
          selected().flip = !selected().flip
          break
        case 'undo':
          draft = undo.pop() || draft
          selection = null
          break
        case 'cancel':
          draft = null
          undo = []
          selection = null
          preview = null
          break
        case 'auto':
          edit()
          stash()
          draft = arrange(draft)
          toast('Prévia · Itens fixados foram preservados. Salve ou cancele.')
          break
        case 'commit': {
          const fresh = draft.find((i) => i.at && !i.plant && plants.includes(i.kind))
          const items = draft
            .filter((i) => {
              const old = g.items.find((o) => o.id === i.id)
              return old.fixed !== i.fixed || old.flip !== i.flip || String(old.at) !== String(i.at)
            })
            .map(({ id, at, fixed, flip }) => ({ id, at, fixed, flip }))
          return save({ op: 'layout', items }, fresh ? 'Seu broto nasceu!' : 'Organização salva', () => {
            if (fresh) animate(fresh.id, 'plant')
          })
        }
        case 'rename':
          return formBox(
            'Renomear',
            field('Nome', 'name', item(v).name, 'text', 'required maxlength="32"'),
            'Salvar',
            (x) => save({ op: 'rename', name: x.name, id: v }),
          )
        case 'care':
        case 'studied': {
          const [id, kind = 'Conhecer'] = v.split(':')
          if (kind === 'Conhecer' && op === 'care') return learn(item(id).kind, id)
          return save({ op: 'care', id, kind }, 'Cuidado registrado', () =>
            animate(id, kind === 'Regar' ? 'water' : 'care'),
          )
        }
        case 'learn':
          return learn(v)
        case 'lesson':
          return save({ op: 'lesson', topic: v }, 'Leitura concluída')
        case 'grow':
          return save({ op: 'grow', id: v }, 'Crescimento sintético', () => animate(v, 'care'))
        case 'sample':
          return save({ op: 'sample', count: v }, 'Prévia sintética · Salve a organização', () => {
            edit()
            draft = arrange(draft)
            scrollTo(0, 0)
          })
        case 'entry':
          return entry(v)
        case 'product':
          return entry('', false, v)
        case 'company':
          return entry('', true)
        case 'companies':
          return modal('Empresas', history(g.entries.filter((d) => d.company)))
        case 'pads':
          return need()
        case 'units':
          return findUnits()
        case 'chart':
          chart = v
          break
        case 'bar':
          return modal('Contribuições · ' + bins()[v][0], history(bins()[v][1]))
        case 'goal':
          return goal(v)
        default:
          return
      }
      render()
      if (op === 'tab') {
        const content = q('.berror')
        for (let section = content?.nextElementSibling; section; section = section.nextElementSibling)
          Experience.enterScreen(section)
      }
    })
  }
  root.onclick = click
  render()
}
export function packageText(text) {
  const match = (r) => text.match(r)?.[1]?.trim() || ''
  return {
    'Nome impresso': match(/(?:nome|produto)\s*[:\-]\s*([^\n]+)/i),
    'Dosagem impressa': match(/(\d+(?:[.,]\d+)?\s*(?:mg|mcg|g|ml)(?:\/ml)?)\b/i),
    Fabricante: match(/fabricante\s*[:\-]\s*([^\n]+)/i),
    Lote: match(/\blote\s*[:\-]?\s*([\w-]+)/i),
    Validade: match(/\bval(?:idade)?\.?\s*[:\-]?\s*((?:\d{2}[/-])?\d{2}[/-]\d{2,4})/i),
  }
}
