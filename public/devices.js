import { units, catalog, defaults, spDay, spTime, stamp, invalid } from './device-data.js'
const names = { ...deviceLabels, cholesterol: 'Colesterol · exame' }
const cats = Object.fromEntries(Object.entries(catalog).map(([k, [n]]) => [k, n]))
export const pick = (label, name, opts, value = '') =>
  `<label>${label}<select name="${name}">${Object.entries(opts)
    .map(([k, t]) => `<option value="${esc(k)}" ${k === value ? 'selected' : ''}>${esc(t)}</option>`)
    .join('')}</select></label>`
export const action = (text, key, id = '', c = 'pill') =>
  `<button type="button" class="${c}" data-dv="${key}" data-id="${esc(id)}">${text}</button>`
export const art = (kind) => {
  const code = catalog[kind][2]
  if (code.startsWith('d')) return img(code, 'dvArt')
  const [w, h, color] = {
    meter: [68, 95, '#724b99'],
    oxygen: [94, 59, '#186570'],
    thermometer: [34, 106, '#377692'],
    other: [82, 80, '#6f638c'],
  }[kind]
  return `<svg class="dvArt" aria-hidden="true" viewBox="-66 -66 132 132"><defs><linearGradient id="pearl-${code}" x2=".9" y2=".5"><stop stop-color="#bdadc6"/><stop offset=".38" stop-color="white"/><stop offset="1" stop-color="#ece6f3"/></linearGradient></defs><g transform="rotate(23) translate(${-w / 2} ${-h / 2})"><rect y="6" x="-3" width="${w}" height="${h}" rx="${w / 4}" fill="${color}"/><rect width="${w}" height="${h}" rx="${w / 4}" fill="url(#pearl-${code})"/><rect x="${w * 0.15}" y="${h * 0.16}" width="${w * 0.7}" height="${h * 0.43}" rx="7" fill="#324055"/><path d="M${w * 0.2} ${h * 0.32} h${w * 0.29}l3 -4 3 10 2 -6 h${w * 0.15}" fill="none" stroke="#a3fff4" stroke-width="2"/><circle cx="${w / 2}" cy="${h * 0.77}" r="6" fill="${color}"/></g></svg>`
}
const value = (r) => esc(r.value + (r.second ? '/' + r.second : '') + ' ' + r.unit)
const summary = (r) =>
  `<b>${names[r.indicator]} · ${value(r)}</b><small>${fmt(r.date)} · ${r.time} · ${esc(r.origin)} ${esc(r.stage)}${r.corrected ? ' · corrigida' : ''}</small>`
const list = (rows) =>
  rows.map((r) => action(summary(r), 'detail', r.id, 'dvEntry')).join('') ||
  '<p>Sem medições neste recorte. Registre um valor ou ajuste os filtros.</p>'
const number = (v) => Number(v.replace(',', '.'))
const graphics = {
  Simulação: '#365572',
  Manual: '#71549a',
  OCR: '#ae2955',
  CSV: '#136454',
  'Apple Health': '#165aa9',
}
function chart(rows, small = false) {
  if (!rows.length) return ''
  const data = rows.slice().reverse(),
    k = data[0].indicator
  const bar = ['steps', 'distance'].includes(k)
  const vals = data.flatMap((r) => [number(r.value), ...(r.second ? [number(r.second)] : [])])
  const min = bar ? 0 : Math.min(...vals),
    max = Math.max(...vals)
  const time = (r) => Date.parse(r.measured || r.date + 'T' + r.time + 'Z'),
    t0 = time(data[0]),
    span = time(data.at(-1)) - t0
  const y = (v) => (max === min ? 49 : 85 - (70 * (number(v) - min)) / (max - min))
  // A link only joins sequential samples from the same source within a short interval.
  const line =
    bar || k === 'sleep' || k === 'pressure'
      ? ''
      : data
          .slice(1)
          .map((r, i) => {
            const prev = data[i],
              dt = time(r) - time(prev)
            if (
              !span ||
              dt <= 0 ||
              dt > 3600000 ||
              !prev.measured ||
              !r.measured ||
              prev.source !== r.source ||
              prev.origin !== r.origin ||
              prev.device !== r.device
            )
              return ''
            return (
              '<line x1="' +
              (14 + (292 * (time(prev) - t0)) / span) +
              '" y1="' +
              y(prev.value) +
              '" x2="' +
              (14 + (292 * (time(r) - t0)) / span) +
              '" y2="' +
              y(r.value) +
              '" stroke="' +
              graphics[r.origin] +
              '" stroke-width="2" opacity=".55"/>'
            )
          })
          .join('')
  return `<svg class="dvChart" viewBox="0 0 320 105" aria-hidden="true"><path d="M8 15H312M8 50H312M8 85H312" stroke="currentColor" opacity=".13" stroke-dasharray="4 4"/>${line}${data
    .map((r, i) => {
      const x = span ? 14 + (292 * (time(r) - t0)) / span : 160,
        c = graphics[r.origin],
        v = y(r.value)
      return `<g fill="${c}" ${small ? '' : 'data-dv="detail" data-id="' + r.id + '"'}>${bar ? `<rect x="${x - 4}" y="${v}" width="8" height="${86 - v}" rx="2"/>` : `<circle cx="${x}" cy="${v}" r="5"/>`}${r.second ? `<path d="M${x} ${v}V${y(r.second)}" stroke="${c}"/><circle cx="${x}" cy="${y(r.second)}" fill="white" stroke="${c}" stroke-width="2" r="4"/>` : ''}<circle cx="${x}" cy="${v}" r="11" fill="transparent"/></g>`
    })
    .join('')}</svg>`
}
function analytics(rows, prior) {
  if (!rows.length) return ''
  const groups = Map.groupBy
    ? Map.groupBy(rows, (r) => JSON.stringify([r.indicator, r.unit, r.stage]))
    : rows.reduce((m, r) => {
        const k = JSON.stringify([r.indicator, r.unit, r.stage])
        m.set(k, [...(m.get(k) || []), r])
        return m
      }, new Map())
  return (
    [...groups.values()]
      .map((group) => {
        const r = group[0]
        const stats = (key) => {
          const a = group.map((x) => number(x[key])).sort((a, b) => a - b),
            n = a.length
          return `<p>${key === 'second' ? 'Diastólica · ' : r.second ? 'Sistólica · ' : ''}Média ${num(a.reduce((s, v) => s + v, 0) / n)} · mediana ${num((a[Math.floor((n - 1) / 2)] + a[Math.floor(n / 2)]) / 2)} · mín. ${num(a[0])} · máx. ${num(a.at(-1))} ${esc(r.unit)}</p>`
        }
        return card(
          `<h3>${names[r.indicator]} ${esc(r.stage)} · ${esc(r.unit)}</h3><small>${group.length} registros em ${days(group)} dias · última leitura ${value(r)} em ${fmt(r.date)}</small>${chart(group)}<div class="between"><small>${fmt(group.at(-1).date)}</small><small>${fmt(r.date)}</small></div><div class="dvActions">${[...new Set(group.map((a) => a.origin))].map((o) => `<b style="color:${graphics[o]}">● ${o}</b>`).join('')}</div>${stats('value')}${r.second ? stats('second') : ''}${group
            .filter((x) => x.ended && x.indicator === 'sleep')
            .slice(0, 12)
            .map((x) =>
              action(
                fmt(x.date) + ' · ' + x.time + ' → ' + fmt(spDay(x.ended)) + ' ' + spTime(x.ended),
                'detail',
                x.id,
                'link',
              ),
            )
            .join(
              '',
            )}<small>HERA Care · Cada marca é um registro. Períodos e fontes podem se sobrepor. Não somamos intervalos nem estimamos dados ausentes.</small>`,
        )
      })
      .join('') +
    (prior == null
      ? ''
      : `<small>Período anterior equivalente · ${prior} registros do indicador em todas as suas unidades.</small>`)
  )
}
const deviceOptions = (g, code, id) =>
  Object.fromEntries(
    g.devices
      .filter((d) => !code || d.id === id || (!d.archived && d.metrics.includes(code)))
      .map((d) => [d.id, d.name + (d.archived ? ' · arquivado' : '')]),
  )
const favorites = (g) => [...g.devices].sort((a, b) => Number(b.favorite) - Number(a.favorite))
function cards(g, all = false) {
  return favorites(g)
    .filter((d) => all || !d.archived)
    .map((d) => {
      const last = g.rows.find((x) => x.device === d.id),
        imp = g.rows
          .filter((x) => x.device === d.id && ['Apple Health', 'CSV'].includes(x.origin))
          .sort((a, b) => b.received.localeCompare(a.received))[0]
      return card(
        `<div class="dvEq">${art(d.kind)}<div><small>${d.archived ? 'Arquivado' : d.favorite ? 'Favorito' : cats[d.kind]} · ${d.method}</small><h3>${esc(d.name)}</h3><small>${esc([d.maker, d.model].join(' '))} · desde ${fmt(d.created)}</small></div></div>${last ? summary(last) : '<small>Sem leitura nos registros recentes.</small>'}${imp ? '<small>Última importação neste recorte · ' + fmt(spDay(imp.received)) + '</small>' : ''}<div class="dvActions">${action('Editar', 'editDevice', d.id)}${action(d.archived ? 'Reativar' : 'Arquivar', 'archive', d.id)}${action('Histórico', 'deviceRows', d.id)}</div>`,
      )
    })
    .join('')
}
function home(g) {
  const panels = g.order
    .map((k) => {
      if (k === 'cholesterol') {
        const e = s.exams.filter((a) => /colesterol/i.test(a.name)).sort(sortDate)[0]
        return e
          ? action(
              esc(e.name) +
                '<h2>' +
                esc(e.value + ' ' + e.unit) +
                '</h2><small>Exame · ' +
                fmt(e.date) +
                '</small>',
              'exam',
              '',
              'card dvMini',
            )
          : ''
      }
      const rows = g.rows.filter((r) => r.indicator === k),
        r = rows[0]
      if (!r) return ''
      const group = rows.filter((x) => x.unit === r.unit && x.stage === r.stage)
      return action(
        `<small>${names[k]}</small><h2>${value(r)}</h2>${group.length > 1 ? chart(group, true) : ''}<small>${esc(r.stage)} ${r.origin} · ${fmt(r.date)} ${r.time}</small>`,
        'history',
        k,
        'card dvMini',
      )
    })
    .filter(Boolean)
  return (
    head('Meus indicadores', action('Personalizar', 'panel')) +
    `<div class="dvGrid">${panels.length ? panels.slice(0, 3).join('') : action('Registrar ou importar medições', 'center')}</div>` +
    (panels.length > 3
      ? '<details class="dvExtra"><summary>Outros indicadores</summary><div class="dvGrid">' +
        panels.slice(3).join('') +
        '</div></details>'
      : '')
  )
}
function passport(root, g) {
  root.entries = g.rows
  return `<details><summary>Medições dos aparelhos (${g.rows.length})</summary><p>Marque somente o que deseja levar. Confira a prévia antes de exportar.</p>${g.more ? 'Até 500 leituras recentes. Reduza o período.' : ''}${g.rows.map((r) => check(summary(r) + (r.pulse ? ' · pulso ' + esc(r.pulse) + ' bpm' : ''), 'dv' + r.id)).join('')}${check('Usar o gráfico para até 12 leituras da mesma unidade e indicador simples, com valores não negativos', 'dvChart')}</details>`
}

function modal(title, body, submit, save) {
  pop(
    title,
    `<form class="dv stack">${body}<p role="alert"></p><button class="btn">${submit}</button></form>`,
  )
  const form = dlg.querySelector('form')
  form.onsubmit = async (e) => {
    e.preventDefault()
    const data = new FormData(form)
    const submitButton = e.submitter || form.querySelector('button.btn')
    submitButton.disabled = true
    try {
      await save(Object.fromEntries(data), data)
    } catch (err) {
      form.querySelector('[role=alert]').textContent = err.message
    } finally {
      submitButton.disabled = false
    }
  }
  return form
}
function equipment(g, save, d, kind = d?.kind || 'watch') {
  const f = modal(
    d ? 'Editar aparelho' : 'Cadastrar dispositivo',
    pick('Categoria', 'kind', cats, kind) +
      field('Nome personalizado', 'name', d?.name, 'text', 'required maxlength="100"') +
      '<div class="pair">' +
      field('Fabricante', 'maker', d?.maker) +
      field('Modelo', 'model', d?.model) +
      '</div>' +
      sel('Entrada habitual', 'method', ['Manual', 'Fotografia', 'Arquivo', 'Integração futura'], d?.method) +
      '<small>Sem conexão automática. Integrações externas ainda indisponíveis.</small><fieldset><legend>Indicadores</legend></fieldset>' +
      field('Observações privadas', 'note', d?.note, 'text', 'maxlength="450"') +
      check('Favorito', 'favorite', d?.favorite),
    'Salvar aparelho',
    (x) => {
      const metrics = Object.keys(deviceLabels).filter((k) => x[k])
      if (!metrics.length) throw Error('Selecione pelo menos um indicador.')
      const { name, kind, maker, model, method, note } = x
      return save({
        op: 'device',
        device: {
          id: d?.id || crypto.randomUUID(),
          kind,
          name,
          maker,
          model,
          method,
          note,
          metrics,
          archived: !!d?.archived,
          favorite: !!x.favorite,
        },
      })
    },
  )
  const change = () => {
    const key = f.elements.kind.value,
      fixed = key === d?.kind ? d.metrics : catalog[key][1].split(' ')
    f.querySelector('fieldset').innerHTML =
      '<legend>Indicadores</legend>' +
      Object.entries(deviceLabels)
        .map(([k, t]) => check(t, k, fixed.includes(k)))
        .join('')
  }
  f.elements.kind.onchange = change
  change()
}
function panel(g, save) {
  const f = modal(
    'Meu início',
    '<p>Marque favoritos para exibir no início. Use as setas para mudar a ordem.</p><div id="dvOrder"></div>' +
      action('Restaurar padrão', 'reset'),
    'Salvar painel',
    (_, data) => save({ op: 'panel', order: data.getAll('include') }),
  )
  function render(order) {
    $('#dvOrder').innerHTML = [...order, ...defaults.filter((k) => !order.includes(k))]
      .map(
        (k) =>
          `<div class="dvRank"><label class="row"><input type="checkbox" name="include" value="${k}" ${order.includes(k) ? 'checked' : ''}>${names[k]}</label>${['↑', '↓'].map((v, i) => `<button type="button" aria-label="${i ? 'Descer' : 'Subir'} ${names[k]}" data-dv="${i ? 'down' : 'up'}">${v}</button>`).join('')}</div>`,
      )
      .join('')
  }
  render(g.order)
  const order = $('#dvOrder')
  function draggable() {
    for (const child of order.children) child.draggable = true
  }
  draggable()
  let moving
  order.ondragstart = (e) => {
    moving = e.target.closest('.dvRank')
    if (!moving) return
    e.dataTransfer.setData('text/plain', moving.querySelector('input').value)
    e.dataTransfer.effectAllowed = 'move'
  }
  order.ondragover = (e) => {
    if (moving) e.preventDefault()
  }
  order.ondragend = () => {
    moving = null
  }
  order.ondrop = (e) => {
    e.preventDefault()
    const t = e.target.closest('.dvRank')
    if (moving && t && moving !== t) {
      if (moving.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) t.after(moving)
      else t.before(moving)
    }
    moving = null
  }

  f.onclick = (e) => {
    const b = e.target.closest('[data-dv]')
    if (!b) return
    if (b.dataset.dv === 'reset') {
      render(defaults)
      return draggable()
    }
    const item = b.parentElement
    if (b.dataset.dv === 'up') item.previousElementSibling?.before(item)
    else item.nextElementSibling?.after(item)
    b.focus()
  }
}
const privateFields = [
  'device',
  'ended',
  'source',
  'stage',
  'originalType',
  'external',
  'trend',
  'pulse',
  'second',
  'note',
  'context',
  'corrected',
]
function record(g, save, r = {}, photo) {
  const scan = !!photo,
    editing = !!r.id
  const code = r.indicator || 'sleep',
    fixed = editing || scan
  const f = modal(
    scan ? 'Confira sua medição' : editing ? 'Corrigir medição' : 'Registrar medição',
    (scan
      ? '<div class="dvReview"></div><p>Compare com o visor. Preencha os campos em branco. Nenhuma foto será salva.</p>'
      : '') +
      (fixed ? '<h3>' + names[code] + '</h3>' : pick('Indicador', 'indicator', deviceLabels, code)) +
      '<div class="stack" id="dvValues"></div><div class="pair">' +
      field('Data', 'date', r.date || g.today, 'date', 'required max="' + g.today + '"') +
      field('Hora · Brasília', 'time', r.time, 'time', 'required') +
      '</div>' +
      field('Observação privada', 'note', r.note, 'text', 'maxlength="450"') +
      (scan
        ? '<label class="row"><input name="reviewed" type="checkbox" required>Conferi valor, unidade e horário no aparelho.</label>' +
          action('Fotografar novamente', 'again')
        : '') +
      (editing ? '<small>O histórico da correção será preservado.</small>' : ''),
    editing ? 'Confirmar correção' : 'Confirmar medição',
    async (x) => {
      const k = x.indicator || code
      const row = Object.fromEntries(
        privateFields.filter((key) => r[key] != null).map((key) => [key, r[key]]),
      )
      Object.assign(row, {
        indicator: k,
        value: x.value.trim(),
        unit: x.unit.trim(),
        origin: r.origin || 'Manual',
        measured: editing && x.date === r.date && x.time === r.time ? r.measured : stamp(x.date, x.time),
      })
      for (const key of ['context', 'note', 'pulse', 'second', 'device'])
        if (x[key]) row[key] = x[key]
        else delete row[key]
      if (x.end) {
        const [date, time] = x.end.split('T')
        row.ended = r.ended && x.end === spDay(r.ended) + 'T' + spTime(r.ended) ? r.ended : stamp(date, time)
        if (!row.ended || Date.parse(row.ended) <= Date.parse(row.measured))
          throw Error('O fim deve ser posterior ao início.')
        row.unit = 'min'
        row.value = String(+((Date.parse(row.ended) - Date.parse(row.measured)) / 60000).toFixed(6))
      } else if (k === 'sleep') delete row.ended
      if (scan && ['value', 'unit', 'second', 'pulse'].some((key) => row[key] !== r[key]))
        row.corrected = true
      const why = invalid(row)
      if (why) throw Error(why)
      await save(
        editing
          ? { op: 'edit', id: r.id, reviewed: true, row }
          : { op: 'record', reviewed: true, rows: [row] },
      )
    },
  )
  const update = () => {
    const k = f.elements.indicator?.value || code
    const input = (title, key, required = true) =>
      field(
        title + (scan && !r[key] ? ' · não identificado' : ''),
        key,
        r[key],
        'text',
        'inputmode="decimal" ' + (required ? 'required' : ''),
      )
    $('#dvValues').innerHTML =
      (k === 'sleep'
        ? '<p class="dvMeasureCue">' + ic(9) + '<span>Informe a duração ou o horário de fim.</span></p>'
        : k === 'energy'
          ? '<p class="dvMeasureCue"><svg aria-hidden="true" viewBox="0 0 28 18"><rect x="1" y="3" width="22" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M25 6v6" stroke="currentColor" stroke-linecap="round" stroke-width="2"/><rect class="dvBatteryFill" x="4" y="6" width="16" height="6" rx="1" fill="currentColor"/></svg><span>Energia percebida, de 0 a 100%.</span></p>'
          : '') +
      pick('Aparelho', 'device', { '': 'Sem vínculo', ...deviceOptions(g, k, r.device) }, r.device) +
      '<small>O vínculo identifica um aparelho cadastrado. Os dados vêm do registro ou da importação que você revisar.</small>' +
      (k === 'pressure'
        ? '<div class="pair">' +
          input('Sistólica', 'value') +
          input('Diastólica', 'second') +
          '</div>' +
          input('Pulso · bpm (opcional)', 'pulse', false)
        : input(
            k === 'sleep' ? 'Duração se não indicar fim' : k === 'energy' ? 'Sua percepção em %' : 'Valor',
            'value',
            k !== 'sleep',
          )) +
      field(
        'Unidade · ' + units[k].join(' ou ') + (scan && !r.unit ? ' · não identificada' : ''),
        'unit',
        r.unit,
        'text',
        'list="dvUnits" ' + (k === 'sleep' ? '' : 'required'),
      ) +
      '<datalist id="dvUnits">' +
      units[k].map((u) => '<option>' + u + '</option>').join('') +
      '</datalist>' +
      (k === 'sleep'
        ? field(
            'Fim opcional · duração calculada em minutos',
            'end',
            r.ended ? spDay(r.ended) + 'T' + spTime(r.ended) : '',
            'datetime-local',
          )
        : '') +
      (k === 'glucose'
        ? sel(
            'Contexto',
            'context',
            ['Não informado', 'Jejum', 'Antes da refeição', 'Após refeição', 'Horário aleatório'],
            r.context,
          )
        : field(
            k === 'temperature' ? 'Local da medição' : 'Contexto ou marcador',
            'context',
            r.context,
            'text',
            'maxlength="100"',
          ))
    if (k === 'energy') {
      const input = f.elements.value
      const fill = f.querySelector('.dvBatteryFill')
      const updateBattery = () => {
        const value = Number(input.value.replace(',', '.'))
        const scale = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) / 100 : 0
        fill.style.scale = `${scale} 1`
      }
      input.addEventListener('input', updateBattery)
      updateBattery()
    }
  }
  if (!fixed) f.elements.indicator.onchange = update
  update()
  if (scan && r.heart) {
    f.querySelector('.dvReview').textContent =
      'Pulso sugerido · ' + r.heart + ' bpm. Registre separadamente após conferir.'
  }
  if (scan) {
    f.querySelector('.dvReview').append(photo.canvas)
    f.querySelector('[data-dv=again]').onclick = photo.repeat
    dlg.addEventListener(
      'close',
      () => {
        if (!dlg.open) {
          photo.canvas.width = 0
          f.remove()
        }
      },
      { once: true },
    )
  }
}
function history(g, q) {
  return (
    card(
      `<form id="dvFilters" class="stack">${pick('Indicador', 'indicator', { '': 'Todos', ...deviceLabels }, q.indicator)}<div class="pair">${pick('Aparelho', 'device', { '': 'Todos', ...deviceOptions(g) }, q.device)}${pick(
        'Origem',
        'origin',
        {
          '': 'Todas',
          ...Object.fromEntries(
            Object.keys(graphics)
              .filter((x) => x !== 'Simulação')
              .map((x) => [x, x]),
          ),
        },
        q.origin,
      )}</div><div class="dvActions">${['Hoje', '7 dias', '30 dias', '90 dias', '1 ano'].map((v, i) => action(v, 'range', [1, 7, 30, 90, 365][i])).join('')}</div><div class="pair">${field('De', 'from', q.from, 'date')}${field('Até', 'to', q.to, 'date')}</div><button class="btn">Aplicar filtros</button></form>`,
    ) +
    (g.more || q.page ? '<small>Estatísticas desta página · até 500 leituras por vez.</small>' : '') +
    analytics(g.rows, g.prior) +
    card(
      head('Leituras', action('Passaporte', 'pdf')) +
        list(g.rows) +
        (q.page > 1 ? action('Anterior', 'page', +q.page - 1) : '') +
        (g.more ? action('Próxima página', 'page', +(q.page || 1) + 1) : ''),
    )
  )
}

const tabs = ['Visão geral', 'Meus aparelhos', 'Escanear', 'Histórico', 'Importar dados']
const addDevice = action('Cadastrar dispositivo', 'new')
function overview(g) {
  const featured = favorites(g).find((d) => !d.archived)
  const latest = g.rows.filter((r, i) => g.rows.findIndex((a) => a.indicator === r.indicator) === i)
  return `<div class="dvHero"><div><b>HERA DEVICES</b><h2>Seus aparelhos. Sua saúde. Tudo em um só lugar.</h2>${action('Escanear meu aparelho', 'tab', 2, 'btn')}</div>${art(featured?.kind || 'pressure')}</div>
 <div class="dvActions">${action('Registrar medição', 'manual', '', 'btn')}${addDevice}${action('Importar histórico', 'tab', 4)}</div>
 <div class="dvCols"><div class="stack">${card(head('Últimas medições', action('Histórico', 'tab', 3, 'link')) + (latest.length ? list(latest.slice(0, 5)) : '<p>Comece com uma leitura manual ou uma foto do visor. Você confere tudo antes de salvar.</p>') + action('Personalizar início', 'panel'))}
 ${latest.length ? analytics(g.rows.filter((x) => x.indicator === latest[0].indicator && x.unit === latest[0].unit && x.stage === latest[0].stage).slice(0, 30)) : ''}</div>
 <div class="stack">${cards(g) || card('<h3>Um espaço para seus aparelhos</h3><p>Guarde seus registros mesmo sem Bluetooth ou internet no equipamento.</p>' + action('Explorar catálogo', 'tab', 1))}
 ${card('<h3>Privacidade e consulta</h3><p>Escolha quem pode ver cada indicador na sua rede de apoio.</p><div class="dvActions">' + action('Compartilhamento', 'support') + action('Passaporte de saúde', 'pdf') + '</div>')}
 ${g.lab ? action('Laboratório de dispositivos', 'lab', '', 'btn') : ''}</div></div>`
}
function equipmentPage(g) {
  return (
    addDevice +
    '<div class="dvGrid">' +
    cards(g, true) +
    '</div><h2>Catálogo</h2><div class="dvGrid">' +
    Object.entries(cats)
      .map(([k, t]) =>
        action(
          art(k) +
            '<b>' +
            t +
            '</b><small>' +
            (k === 'other'
              ? 'Selecione seus indicadores'
              : catalog[k][1]
                  .split(' ')
                  .map((m) => names[m])
                  .join(' · ')) +
            '</small>',
          'new',
          k,
          'card dvMini',
        ),
      )
      .join('') +
    '</div><p>Biossensores hormonais são uma possibilidade de pesquisa futura. Não há integração hormonal com relógios ou anéis comuns.</p>'
  )
}
export async function mount(root, area) {
  let tab = root.dataset.history != null ? 3 : 0,
    q = root.dataset.history ? { indicator: root.dataset.history, from: add(today, -29), to: today } : {}
  let g,
    revision = 0,
    busy = false,
    controller
  const ownerId = s.userId
  const active = () => root.isConnected && s.userId === ownerId
  async function load(transition = false) {
    const id = ++revision
    controller?.abort()
    controller = new AbortController()
    const params =
      area === 'home'
        ? { summary: '1' }
        : area === 'passport'
          ? { ...(start ? { from: start } : {}), to: end }
          : tab === 3
            ? q
            : {}
    const data = await api('devices?' + new URLSearchParams(params))
    if (!active() || revision !== id) return
    g = data
    if (area !== 'center') {
      root.innerHTML = area === 'home' ? home(g) : passport(root, g)
      return
    }
    root.innerHTML = `<div class="between"><h1>Meus dispositivos</h1>${tab !== 0 ? action('Registrar medição', 'manual') : ''}</div>
 <div class="dvNav">${tabs.map((t, i) => action(t, 'tab', i, tab === i ? 'btn' : '')).join('')}</div><div class="stack" id="dvBody"></div>`
    const box = root.querySelector('#dvBody')
    const ctx = {
      box,
      g,
      save,
      signal: controller.signal,
      photo: (r, photo) => record(g, save, r, photo),
      chart,
    }
    if (tab === 2) (await import('./device-ocr.js')).scanner(ctx)
    else if (tab === 4) (await import('./device-import.js')).importer(ctx)
    else if (tab === 5 && g.lab) (await import('./device-lab.js')).lab(ctx)
    else
      box.innerHTML =
        (tab === 0 ? overview(g) : tab === 1 ? equipmentPage(g) : history(g, q)) +
        (s.devices.length || s.measurements.length || s.exams.length
          ? '<details class="card devicesPane"><summary>Registros anteriores do diário</summary>' +
            s.devices.map((d) => '<p>' + esc(d.name + ' · ' + d.kind) + '</p>').join('') +
            readings() +
            '</details>'
          : '')
    if (transition && revision === id) Experience.enterScreen(box)
  }
  async function save(action) {
    if (!active() || busy) throw Error('Reabra a central para continuar.')
    busy = true
    try {
      const result = await api('devices', { key: crypto.randomUUID(), version: g.version, action })
      if (active()) {
        const submittedDialog = dlg.open ? dlg.firstElementChild : null
        if (tab === 4) tab = 0
        await load()
        if (active() && submittedDialog?.isConnected) dlg.close()
        toast(result.skipped ? 'Registro duplicado ignorado.' : 'Alterações salvas.')
      }
      return result
    } finally {
      busy = false
    }
  }
  const filter = () => Object.fromEntries([...new FormData($('#dvFilters'))].filter(([, v]) => v))
  const navigate = async (n, filters = {}) => {
    q = filters
    tab = +n
    await load(true)
    if (active()) root.scrollIntoView({ block: 'start' })
  }
  root.onsubmit = (e) => {
    if (e.target.id === 'dvFilters') {
      e.preventDefault()
      navigate(3, filter()).catch((err) => toast(err.message))
    }
  }
  root.onclick = async (e) => {
    const b = e.target.closest('[data-dv]')
    if (!b || !active() || busy || !g) return
    const { dv, id } = b.dataset,
      d = g.devices.find((x) => x.id === id),
      r = g.rows.find((x) => x.id === id)
    try {
      switch (dv) {
        case 'center':
          return go(3)
        case 'history':
          return deviceHistory(id)
        case 'exam':
          return go(4)
        case 'panel':
          return panel(g, save)
        case 'support':
          return go(5)
        case 'pdf':
          prepare()
          markAll(false)
          return
        case 'new':
          return equipment(g, save, null, id || 'watch')
        case 'editDevice':
          return equipment(g, save, d)
        case 'archive': {
          const { created, ...data } = d
          return await save({ op: 'device', device: { ...data, archived: !data.archived } })
        }
        case 'deviceRows':
          return await navigate(3, { device: id })
        case 'page':
          return await navigate(3, { ...q, page: id })
        case 'range':
          return await navigate(3, { ...filter(), from: add(g.today, 1 - Number(id)), to: g.today })
        case 'tab':
          return await navigate(id)
        case 'lab':
          return await navigate(5)
        case 'manual':
          return record(g, save)
        case 'detail':
          pop(
            'Detalhes da leitura',
            summary(r) +
              `<p>${esc([g.devices.find((a) => a.id === r.device)?.name, r.source, r.context, r.trend, r.pulse && r.pulse + ' bpm', r.ended && 'Fim ' + fmt(spDay(r.ended)) + ' ' + spTime(r.ended)].filter(Boolean).join(' · '))}</p><small>Hora original · ${esc(r.measured)}<br>Registro na HERA · ${fmt(spDay(r.received))} ${spTime(r.received)}</small><p>${esc(r.note)}</p>${r.history.map((h) => '<small>Antes de ' + fmt(spDay(h.at)) + ' · ' + value(h.prior) + ' · ' + esc(h.prior.measured) + '</small>').join('')}${action('Editar medição', 'correct')}${action('Excluir medição', 'remove')}`,
          )
          dlg.querySelector('[data-dv=correct]').onclick = () => record(g, save, r)
          dlg.querySelector('[data-dv=remove]').onclick = () =>
            modal(
              'Excluir medição?',
              summary(r) +
                '<p>Esta leitura sairá dos painéis e do compartilhamento. A trilha de alterações será preservada.</p>',
              'Confirmar exclusão',
              () => save({ op: 'remove', confirmed: true, id }),
            )
      }
    } catch (err) {
      toast(err.message)
    }
  }
  if (area === 'center') {
    const observer = new MutationObserver(() => {
      if (!active()) {
        controller?.abort()
        observer.disconnect()
      }
    })
    observer.observe(main, { childList: true, subtree: true })
  }
  await load()
  if (g && active() && Object.hasOwn(root.dataset, 'quickRecord') && !dlg.open) {
    delete root.dataset.quickRecord
    record(g, save)
  }
}
