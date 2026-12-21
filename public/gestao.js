const management = (() => {
  const demo = location.hash === '#demo'
  const banner = 'Ambiente de demonstração — dados sintéticos'
  const notice = 'Dados autorrelatados. Não representam filas oficiais do SUS.'
  const sections = [
    'Visão geral',
    'Mapa territorial',
    'Saúde feminina',
    'Acesso ao SUS',
    'Tempos de espera',
    'Barreiras de acesso',
    'Dignidade menstrual',
    'Relatórios',
    'Metodologia',
    'Configurações',
  ]
  const labels = {
    authorized: 'Participantes autorizadas',
    active: 'Ativas no mês',
    recurring: 'Sintomas recorrentes',
    requests: 'Solicitações',
    pending: 'Aguardando',
    done: 'Atendimentos realizados',
    median: 'Mediana concluída',
    openMedian: 'Mediana em aberto',
    barriers: 'Relataram barreiras',
    cnes: 'Estabelecimentos CNES',
    diary: 'Participantes do diário',
    responded: 'Responderam sobre barreiras',
    cancel: 'Canceladas',
    stop: 'Interrompidas',
    p75: 'Percentil 75',
    p90: 'Percentil 90',
  }
  const headings = {
    symptoms: 'Sintomas registrados',
    phases: 'Fase registrada',
    ages: 'Faixa etária',
    impacts: 'Impacto na rotina',
    kinds: 'Tipo de solicitação',
    specialties: 'Especialidade',
    open: 'Tempo em aberto',
    finished: 'Tempo até o atendimento',
    obstacles: 'Dificuldades encontradas',
    extras: 'Consequências relatadas',
    dignity: 'Dignidade menstrual',
  }
  const units = (k) =>
    ['requests', 'pending', 'done', 'cancel', 'stop'].includes(k)
      ? 'pedidos'
      : ['median', 'openMedian', 'p75', 'p90'].includes(k)
        ? 'dias'
        : k === 'cnes'
          ? 'unidades'
          : 'pessoas'
  const definitions = {
    authorized: 'Contas existentes até o mês com autorização temática vigente.',
    active: 'Ao menos um registro estruturado autorizado no mês.',
    recurring: 'Mesmo sintoma em pelo menos dois dias do mês entre participantes do diário.',
    requests: 'Etapas solicitadas no mês, exceto Necessidade.',
    pending: 'Pedidos do mês sem atendimento nem encerramento até a referência.',
    done: 'Pedidos do mês com atendimento informado.',
    median: 'Metade das esperas concluídas fica até este valor aproximado.',
    openMedian: 'Mediana dos dias transcorridos nas solicitações ainda abertas.',
    barriers: 'Respondentes com pelo menos uma dificuldade.',
    cnes: 'Catálogo público local, independente do mês selecionado.',
    diary: 'Registraram um sintoma estruturado no mês.',
    responded: 'Responderam à pergunta principal sem recusa.',
    cancel: 'Pedidos cancelados sem atendimento.',
    stop: 'Buscas interrompidas sem atendimento.',
    p75: '75% das esperas concluídas até este valor aproximado.',
    p90: '90% das esperas concluídas até este valor aproximado.',
  }
  const scope = { month: today.slice(0, 7) }
  const localDemo =
    demo && location.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(location.hostname)
  let periods
  async function readStatic(file) {
    const r = await fetch('/demo-' + file + '.json', { credentials: 'omit', redirect: 'error' })
    if (!r.ok) throw Error('Demonstração indisponível.')
    return r.json()
  }
  async function queryDashboard() {
    if (!demo) return api('observatory?' + new URLSearchParams(scope))
    if (localDemo) return api('demo/observatory?' + new URLSearchParams(scope))
    periods ??= await readStatic('index')
    if (scope.month > periods.last || scope.month < periods.first) scope.month = periods.last
    const { month, uf, city } = scope
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month) || (uf && !/^[A-Z]{2}$/.test(uf)))
      throw Error('Período ou território inválido.')
    const { dashboard, details } = await readStatic(month + '-' + (uf || 'BR'))
    if (dashboard.demo !== true || dashboard.month !== month || dashboard.uf !== uf)
      throw Error('Fonte incompatível.')
    if (!city) return dashboard
    const selected = dashboard.cities.find((c) => c.code === city)
    if (!selected) throw Error('Município inválido.')
    return { ...dashboard, city, cnes: selected.cnes, ...(details[city] || details.empty) }
  }
  const format = (n) => (n == null ? '—' : num(n))
  const opt = (value, text, current) =>
    `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`
  const choice = (key, label, options) =>
    `<label>${label}<select data-key="${key}">${options}</select></label>`
  const area = (d) =>
    d.city ? d.cities.find((c) => c.code === d.city).name + ' · ' + d.uf : d.uf || 'Brasil'
  const panel = (name, body, sub = '') =>
    `<section class="insPanel"><h2>${name}</h2>${sub ? `<p>${sub}</p>` : ''}${body}</section>`
  const empty =
    '<div class="insEmpty"><b>Dados insuficientes</b><p>Os registros podem estar ausentes ou protegidos. Experimente outro mês ou uma região maior.</p></div>'
  let tab = 0,
    metric = 'authorized',
    trend = 'active',
    data,
    revisionId = 0,
    shapes,
    offset = 0
  const target = () => $('#insBody')
  function monthGrid(year, selected, min, max) {
    const labels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    return `<div class="insMonthYear"><button type="button" data-month-year="${year - 1}" aria-label="Ano anterior" ${year <= +min.slice(0, 4) ? 'disabled' : ''}>‹</button><strong aria-live="polite">${year}</strong><button type="button" data-month-year="${year + 1}" aria-label="Próximo ano" ${year >= +max.slice(0, 4) ? 'disabled' : ''}>›</button></div><div class="insMonthGrid">${labels.map((label, i) => {
      const month = year + '-' + String(i + 1).padStart(2, '0')
      return `<button type="button" data-month="${month}" aria-label="${label} de ${year}" aria-pressed="${month === selected}" ${month < min || month > max ? 'disabled' : ''}>${label}</button>`
    }).join('')}</div>`
  }
  function controls(d) {
    const min = periods?.first || '2000-01', max = periods?.last || today.slice(0, 7)
    return `<div class="insFilters"><div class="insPeriod">${dateField('Período', 'month', d.month, 'month', `required min="${min}" max="${max}" data-key="month"`)}<details class="insMonthPicker"><summary title="Escolher mês" aria-label="Escolher mês">${ic(1)}</summary><div class="insMonthPanel">${monthGrid(+d.month.slice(0, 4), d.month, min, max)}</div></details></div>
 ${choice('uf', 'Território', opt('', 'Brasil', d.uf) + d.states.map((x) => opt(x.code, x.code, d.uf)).join(''))}
 ${d.uf ? choice('city', 'Município', opt('', 'Todos', d.city) + d.cities.map((x) => opt(x.code, x.name, d.city)).join('')) : ''}
 <button data-act="reset">Limpar filtros</button></div>`
  }
  function cards(keys) {
    return (
      '<div class="insCards">' +
      keys
        .map((k) => {
          const v = k === 'cnes' ? data.cnes : data.stats[k],
            prev = data.series.at(-2).stats[k]
          const delta = v != null && prev != null ? v - prev : null
          const foot =
            k === 'cnes'
              ? 'Fonte pública · ' + fmt(data.catalogDate)
              : v == null
                ? 'Dados insuficientes'
                : delta == null
                  ? 'Sem comparação'
                  : (delta > 0 ? '+' : '') + num(delta) + ' vs. mês anterior'
          return `<article tabindex="0" class="${k === 'cnes' ? 'insCatalog' : ''}" aria-describedby="insDefinition-${k}"><span>${labels[k]}</span><strong class="insValue">${format(v)}<small>${v == null ? '' : '&nbsp;' + units(k)}</small></strong><small>${foot}</small><div role="tooltip" id="insDefinition-${k}">${definitions[k]}</div></article>`
        })
        .join('') +
      '</div>'
    )
  }
  function evolution() {
    const max = Math.max(1, ...data.series.map((x) => x.stats[trend] || 0))
    return panel(
      'Evolução mensal',
      choice(
        'trend',
        'Indicador · ' + units(trend),
        Object.keys(labels)
          .filter((k) => k !== 'cnes')
          .map((k) => opt(k, labels[k], trend))
          .join(''),
      ) +
        '<div class="insTrend">' +
        data.series
          .map((x) => {
            const v = x.stats[trend]
            const period = x.month.slice(5) + '/' + x.month.slice(2, 4)
            const label = format(v) + ' ' + period + (v == null ? '' : ' · ' + units(trend))
            return `<button data-month="${x.month}" aria-label="${label}" aria-current="${x.month === data.month ? 'date' : 'false'}"><b>${format(v)}</b><i aria-hidden="true" style="height:${(100 * v) / max}px"></i> <time datetime="${x.month}">${period}</time></button>`
          })
          .join('') +
        '</div><small>Selecione um mês para explorá-lo. O mês atual pode estar incompleto.</small>',
    )
  }
  function group(k) {
    const records = ['symptoms', 'specialties', 'kinds', 'open', 'finished'].includes(k)
    const rows = data.groups[k].filter((r) => r.people != null)
    const measure = records ? 'count' : 'people'
    if (!['open', 'finished', 'ages'].includes(k)) rows.sort((a, b) => b[measure] - a[measure])
    const max = Math.max(1, ...rows.map((r) => r[measure]))
    const base =
      {
        symptoms: 'diário',
        phases: 'diário',
        impacts: 'diário',
        ages: 'ativas',
        kinds: 'solicitantes',
        specialties: 'solicitantes',
        open: 'em espera',
        finished: 'atendidas',
        obstacles: 'respondentes',
      }[k] || 'respostas válidas por pergunta'
    return panel(
      headings[k],
      rows.length
        ? rows
            .map(
              (
                r,
              ) => `<details class="insBar"><summary><span>${esc(r.label)}</span><b>${num(r[measure])}</b><i style="--bar:${(100 * r[measure]) / max}%"></i></summary>
 <p>${num(r.people)} de ${num(r.base)} pessoas (${r.percent}%). ${records ? num(r.count) + ' registros.' : ''}</p></details>`,
            )
            .join('')
        : empty,
      (records ? 'Registros' : 'Pessoas') +
        ' · Base de pessoas · ' +
        base +
        '. Abra a barra para conferir a proporção.',
    )
  }
  const grid = (items, layout = '') => '<div class="insGrid ' + layout + '">' + items.join('') + '</div>'
  const mapKeys = ['authorized', 'median', 'barriers', 'pending', 'cnes']
  const shades = [0, 1, 2, 3, 4]
  function mapPanel() {
    return panel(
      'Brasil por estado',
      choice('metric', 'Indicador do mapa', mapKeys.map((k) => opt(k, labels[k], metric)).join('')) +
        '<div id="insMap" aria-live="polite">Carregando mapa…</div><button data-act="national">Voltar ao Brasil</button>',
      metric === 'cnes'
        ? 'Catálogo CNES · ' + fmt(data.catalogDate)
        : 'Contribuições ' + (demo ? 'sintéticas' : 'autorizadas') + ' · ' + units(metric),
    )
  }
  async function showMap() {
    const box = $('#insMap')
    if (!box) return
    try {
      shapes ??= await fetch('/uf-ibge.json', { credentials: 'omit' }).then((r) => r.json())
      if (!box.isConnected) return
      const maximum = Math.max(0, ...data.states.map((x) => x[metric] || 0))
      const max = Math.max(1, maximum)
      const paths = data.states
        .map((r) => {
          const v = r[metric],
            name =
              shapes[r.code].name + ' · ' + (v == null ? 'Dados insuficientes' : num(v) + ' ' + units(metric))
          const level = v == null ? 'insuficiente' : shades[Math.min(4, Math.floor((5 * v) / max))]
          return `<path tabindex="0" role="button" aria-label="${esc(name)}" data-uf="${r.code}" data-map-level="${level}" aria-pressed="${data.uf === r.code}" d="${shapes[r.code].path}"><title>${esc(name)}</title></path>`
        })
        .join('')
      box.innerHTML = `<svg viewBox="0 0 610 610" aria-label="Mapa interativo do Brasil" role="group">${paths}</svg>
 <output>${esc(area(data))} · ${format(metric === 'cnes' ? data.cnes : data.stats[metric])} ${units(metric)}</output>
 <div class="insLegend">${maximum ? '0 ' + shades.map((level) => '<i data-map-level="' + level + '"></i>').join('') + ' ' + num(maximum) + ' · ' + units(metric) : 'Sem valores estaduais publicáveis'}</div>
 <small>Cinza · insuficiente. Escala relativa ao maior valor estadual disponível. IBGE · Malha 2025 simplificada, sem escala cartográfica.</small>`
      const describe = (e) => {
        const v = e.target.getAttribute('aria-label')
        if (e.target.dataset.uf) box.querySelector('output').textContent = v
      }
      box.onmouseover = box.onfocusin = describe
      box.onkeydown = (e) => {
        if (['Enter', ' '].includes(e.key) && e.target.dataset.uf) {
          e.preventDefault()
          setRegion(e.target.dataset.uf)
        }
      }
    } catch {
      box.textContent = 'Mapa indisponível. Use o filtro de território.'
    }
  }
  function table() {
    const list = data.uf ? data.cities : data.states
    return panel(
      data.uf ? 'Municípios · ' + data.uf : 'Unidades federativas',
      `<table><thead><tr><th>Local</th><th>${labels[metric]} (${units(metric)})</th></tr></thead>
 <tbody>${list
   .slice(offset, offset + 10)
   .map(
     (r) =>
       `<tr><td><button data-${data.uf ? 'city' : 'uf'}="${r.code}">${esc(r.name || r.code)}</button></td><td>${format(r[metric])}</td></tr>`,
   )
   .join('')}</tbody></table>
 <div class="insActions"><button data-act="prev" ${offset ? '' : 'disabled'}>Anterior</button>${1 + offset / 10} / ${Math.ceil(list.length / 10)}<button data-act="next" ${offset + 10 >= list.length ? 'disabled' : ''}>Próxima</button></div>`,
    )
  }

  const method =
    'Contagens em grupos de cinco, com pelo menos dez pessoas distintas e proteção de complementos. Traço indica ausência ou supressão, nunca zero.'
  const limits = 'Amostra voluntária da HERA, sem estimativa de prevalência ou previsão de atendimento.'
  function content() {
    switch (tab) {
      case 0:
        return cards(Object.keys(labels).slice(0, 10)) + grid([evolution(), mapPanel()], 'insOverviewGrid')
      case 1:
        return grid([mapPanel(), table()])
      case 2:
        return (
          cards(['diary', 'recurring', 'active']) +
          grid([evolution(), ...['symptoms', 'impacts', 'phases', 'ages'].map(group)])
        )
      case 3:
        return (
          cards(['requests', 'done', 'pending', 'stop', 'cancel']) +
          grid([group('kinds'), group('specialties'), evolution()])
        )
      case 4:
        return (
          cards(['median', 'p75', 'p90', 'openMedian', 'pending', 'done']) +
          grid([group('finished'), group('open'), evolution()])
        )
      case 5:
        return (
          cards(['responded', 'barriers']) +
          '<p>Cada participante pode indicar várias dificuldades. A soma dos percentuais pode ultrapassar 100%.</p>' +
          grid([group('obstacles'), group('extras')])
        )
      case 6:
        return grid([
          group('dignity'),
          panel(
            'Sobre as perguntas',
            '<p>Contamos respostas afirmativas entre pessoas que responderam sim ou não. O questionário voluntário apoia o planejamento do HERA Bloom e não mede benefícios ou doações.</p>',
          ),
        ])
      case 7:
        return reports()
      case 8:
        return grid([
          panel(
            'Como ler os dados',
            `<p>${method} ${limits}</p><p>Base recalculada com as permissões vigentes. Os percentuais usam pessoas arredondadas, com respostas múltiplas. A idade considera o fim do mês ou hoje. A fase é a do registro, quando conhecida.</p>
 <p>Pedidos agrupados pelo mês da solicitação, em todas as jornadas. O tempo vai do pedido ao atendimento ou, se aberto, até ${fmt(data.reference)}. Cancelamentos e interrupções ficam separados. Coortes recentes têm menos tempo de acompanhamento.</p>
 <p>Medianas a partir de 20 titulares, P75 com 40 e P90 com 100, aproximados em cinco dias. O CNES é um recorte do catálogo local, sem indicação de vagas.</p>`,
          ),
          panel(
            'Dicionário',
            Object.keys(labels)
              .map((k) => `<details><summary>${labels[k]}</summary>${definitions[k]}</details>`)
              .join(''),
          ),
        ])
      case 9:
        return panel(
          'Configurações',
          demo
            ? '<p>Leitura de dados sintéticos. Nenhuma conta conectada nesta visualização.</p>'
            : btn('Minha conta', 'securityPanel()', 'pill') +
                '<p>A autorização anterior para atividade do diário por cidade e mês é consultada separadamente na seção Relatórios.</p>',
        )
    }
  }

  const source = (d) =>
    (d.demo ? banner : 'HERA · Agregados autorizados') + ' / CNES local de ' + fmt(d.catalogDate)
  const metadata = (d) => [
    source(d),
    'Período ' + fmt(d.month) + ' · ' + area(d) + ' · referência ' + fmt(d.reference),
    'Gerado em ' + new Date().toLocaleString('pt-BR', { timeZone: zone }) + ' (São Paulo)',
    notice,
    method,
    'Pedidos por mês da solicitação. Espera até atendimento ou referência. Percentuais sobre pessoas arredondadas, com múltiplas respostas.',
    limits,
  ]
  function reports() {
    return (
      panel(
        'Relatório executivo',
        `<p>${esc(source(data))} · ${esc(area(data))} · ${fmt(data.month)}</p><p>${demo && !localDemo ? 'Agregados sintéticos pré-calculados.' : 'Os indicadores serão recalculados ao baixar.'} Células protegidas ficam em branco no CSV.</p>
 <div class="insActions"><button data-export="pdf">Baixar PDF</button><button data-export="csv">Indicadores CSV</button><button data-export="png">Gráfico PNG</button></div>`,
      ) +
      evolution() +
      (demo
        ? ''
        : panel(
            'Atividade do diário · autorização anterior',
            choice(
              'legacy',
              'Cidade',
              ['Sorocaba', 'Campinas', 'São Paulo'].map((v) => opt(v, v, 'Sorocaba')).join(''),
            ) + '<button data-act="legacy">Consultar atividade</button><div id="insLegacy"></div>',
            'Consulta independente do filtro territorial. Usa somente o mês selecionado.',
          ))
    )
  }
  function saveBlob(blob, filename) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
  function csv(rows, filename) {
    const cell = (v) => {
      const text = String(v ?? '')
      return '"' + (/^\s*[=+@-]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'
    }
    saveBlob(
      new Blob(['\ufeff' + rows.map((row) => row.map(cell).join(';')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
      filename,
    )
  }
  async function legacy() {
    const node = $('#insLegacy'),
      territory = $('[data-key=legacy]').value,
      month = scope.month
    node.textContent = 'Consultando…'
    try {
      const { counts } = await api('insights?' + new URLSearchParams({ month, territory }))
      if (!counts) {
        node.innerHTML = empty
        return
      }
      node.innerHTML = `<p>${territory} · ${month} · ${format(counts.active)} com registros · ${format(counts.recurring)} com mais de um dia</p><button>Exportar CSV</button>`
      node.querySelector('button').onclick = async () => {
        try {
          const { counts } = await api('insights?' + new URLSearchParams({ month, territory }))
          if (!counts) {
            node.innerHTML = empty
            return
          }
          if (!node.isConnected) return
          csv(
            [
              ['HERA · atividade autorizada por cidade e mês', new Date().toISOString()],
              [method],
              [limits],
              ['Cidade', 'Mês', 'Participantes', 'Mais de um dia'],
              [territory, month, counts.active, counts.recurring],
            ],
            'HERA_atividade.csv',
          )
        } catch (e) {
          node.textContent = e.message
        }
      }
    } catch (e) {
      node.textContent = e.message
    }
  }
  function chartImage(d, key, file) {
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d')
    canvas.width = 1600
    canvas.height = 990
    ctx.fillStyle = '#f8f6f4'
    ctx.fillRect(0, 0, 1600, 990)
    ctx.fillStyle = '#392640'
    ctx.font = 'bold 44px sans-serif'
    ctx.fillText('HERA Insights   /   ' + labels[key] + ' · ' + units(key), 60, 76)
    const max = Math.max(1, ...d.series.map((x) => x.stats[key] || 0))
    d.series.forEach((x, i) => {
      const v = x.stats[key],
        h = (380 * v) / max,
        left = 90 + i * 246
      ctx.fillStyle = '#634777'
      ctx.fillRect(left, 570 - h, 145, h)
      ctx.font = 'bold 27px sans-serif'
      ctx.fillText(format(v), left, 548 - h)
      ctx.fillText(fmt(x.month), left, 613)
    })
    ctx.font = '22px sans-serif'
    metadata(d).forEach((line, i) => ctx.fillText(line, 60, 685 + 40 * i, 1480))
    canvas.toBlob((b) => {
      if (b) saveBlob(b, file)
    })
  }
  async function download(kind) {
    const id = revisionId,
      key = trend
    try {
      const d = await queryDashboard()
      if (id !== revisionId || d.demo !== demo || tab !== 7) return
      data = d
      const file =
        'HERA_Insights_' + (demo ? 'DEMO_' : '') + d.month + '_' + (d.city || d.uf || 'BR') + '.' + kind
      const rows = Object.keys(labels).map((k) => [labels[k], k === 'cnes' ? d.cnes : d.stats[k], units(k)])
      if (kind === 'csv') {
        const all = [
          ...metadata(d).map((t) => [t]),
          ['Indicador', 'Valor', 'Unidade'],
          ...rows,
          ['Categoria', 'Item', 'Pessoas', 'Base de pessoas', 'Registros', 'Percentual de pessoas'],
        ]
        for (const [k, group] of Object.entries(d.groups))
          for (const r of group) all.push([headings[k], r.label, r.people, r.base, r.count, r.percent])
        csv(all, file)
      } else if (kind === 'pdf') {
        const executive = [
          ...metadata(d),
          '',
          ...rows.map(([key, v, u]) => key + ' · ' + (v == null ? 'Dados insuficientes' : num(v) + ' ' + u)),
          '',
          'Medianas a partir de 20 participantes, P75 com 40 e P90 com 100. Aproximação em cinco dias.',
        ]
        downloadReportPdf(
          executive.join('\n'),
          file,
          (i, n) => personalPdfBrand(demo ? 'Insights · Dados sintéticos' : 'Insights · Relatório executivo', i, n, 'HERA Insights · Agregados protegidos'),
        )
      } else chartImage(d, key, file)
    } catch (e) {
      toast(e.message)
    }
  }
  function draw() {
    target().innerHTML = `<div class="insHeading"><div><small>OBSERVATÓRIO &nbsp; / &nbsp; ${esc(area(data))}</small><h1>${sections[tab]}</h1></div><button data-act="refresh">Atualizar</button></div>
 ${controls(data)}<div class="insCaption">Registros até ${fmt(data.through)} · Situação dos pedidos em ${fmt(data.reference)} · ${method}</div>
 ${data.stats.authorized == null && tab < 6 ? empty : ''}${content()}<small>${limits}</small>`
    showMap()
  }
  function setRegion(uf) {
    scope.uf = uf
    delete scope.city
    loadData()
  }
  async function loadData(returnFocus = '') {
    const id = ++revisionId
    offset = 0
    target().setAttribute('aria-busy', 'true')
    if (!target().querySelector('.insHeading'))
      target().innerHTML = '<div class="insLoading" role="status">Calculando indicadores…</div>'
    try {
      const result = await queryDashboard()
      if (id !== revisionId) return
      if (result.demo !== demo) throw Error('Fonte incompatível.')
      data = result
      const focused = document.activeElement
      draw()
      if (returnFocus && focused !== document.body && !focused.isConnected)
        ($(returnFocus) || target()).focus({ preventScroll: true })
    } catch (e) {
      if (id === revisionId)
        target().innerHTML = `<div class="insEmpty" role="alert">${esc(e.message)} <button data-act="reset">Tentar novamente</button></div>`
    } finally {
      if (id === revisionId) target().removeAttribute('aria-busy')
    }
  }
  function navigate(i) {
    tab = i
    trend = ['active', 'authorized', 'recurring', 'requests', 'median', 'barriers'][tab] || 'active'
    main
      .querySelectorAll('[data-tab]')
      .forEach((b) => b.setAttribute('aria-current', String(+b.dataset.tab === tab)))
    if (data && !target().hasAttribute('aria-busy')) draw()
    target().focus()
    scrollTo(0, 0)
  }
  let menuEvents
  return function () {
    menuEvents?.abort()
    menuEvents = new AbortController()
    const events = { signal: menuEvents.signal }
    document.body.classList.add('manager')
    Experience.apply()
    document.title = 'HERA Insights · Observatório'
    $('header').innerHTML =
      `<div class="insTop"><button type="button" data-menu aria-controls="insMenu" aria-expanded="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>Seções</span></button><b>HERA Insights</b><span>${demo ? banner : 'Gestão · Agregados autorizados'}</span>${btn('Aparência', 'Experience.personalize(&quot;colors&quot;)', 'pill')}${demo ? '<a href="/">Sair</a>' : btn('Sair', 'leave()', 'pill')}</div><div class="insNotice">${notice}</div>`
    main.innerHTML = `<div id="insMenu" role="navigation" aria-label="Observatório"><div>${logo} HERA</div>${sections.map((t, i) => `<button data-tab="${i}" aria-current="${i === 0}">${ic([0, 15, 5, 3, 9, 13, 10, 4, 1, 6][i])}${t}</button>`).join('')}</div><div tabindex="-1" id="insBody"></div>`
    const menu = $('#insMenu')
    const toggle = $('[data-menu]')
    const compact = matchMedia('(max-width: 899px)')
    const place = () => {
      menu.style.setProperty('--ins-drawer-top', Math.ceil($('header').getBoundingClientRect().bottom) + 'px')
    }
    const fold = (closed) => {
      menu.hidden = closed
      toggle.setAttribute('aria-expanded', String(!closed))
      if (!closed && compact.matches) place()
    }
    fold(compact.matches)
    toggle.onclick = (e) => {
      const opening = menu.hidden
      fold(!opening)
      if (!opening) return
      if (compact.matches) Experience.enterScreen(menu, [{ translate: '0 -4px' }, { translate: '0' }], 155)
      if (e.detail === 0) menu.querySelector('[aria-current=true]')?.focus()
    }
    compact.addEventListener('change', () => fold(compact.matches), events)
    addEventListener('resize', () => {
      if (compact.matches && !menu.hidden) place()
    }, events)
    document.addEventListener('pointerdown', e => {
      const picker = $('.insMonthPicker[open]')
      if (picker && !picker.contains(e.target)) picker.open = false
      if (compact.matches && !menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) fold(true)
    }, events)
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || dlg.open) return
      const picker = $('.insMonthPicker[open]')
      if (picker) {
        picker.open = false
        if (picker.contains(document.activeElement)) picker.querySelector('summary').focus()
        return
      }
      const tip = target().querySelector('.insCards article:is(:focus, :hover) [role=tooltip]')
      if (tip && !tip.hidden) {
        tip.hidden = true
        const restore = () => { tip.hidden = false }
        tip.parentElement.addEventListener('blur', restore, { once: true })
        tip.parentElement.addEventListener('pointerleave', restore, { once: true })
        return
      }
      if (!menu.hidden && (compact.matches || menu.contains(document.activeElement))) {
        fold(true)
        toggle.focus()
      }
    }, events)
    main.onchange = (e) => {
      const { key } = e.target.dataset,
        v = e.target.value
      if (!key) return
      if (key === 'legacy') {
        $('#insLegacy').textContent = ''
        return
      }
      if (['metric', 'trend'].includes(key)) {
        if (key === 'metric') {
          metric = v
          offset = 0
        } else trend = v
        draw()
        $('[data-key=' + key + ']').focus()
        return
      }
      if (key === 'month' && (!v || !e.target.validity.valid)) {
        e.target.value = scope.month
        Experience.syncDate(e.target)
        return
      }
      if (key === 'uf') delete scope.city
      if (v) scope[key] = v
      else if (key !== 'month') delete scope[key]
      loadData(key === 'month' ? '.insPeriod [data-date-display]' : '[data-key=' + key + ']')
    }
    main.onclick = (e) => {
      const b = e.target.closest('button,[data-uf]')
      if (!b) return
      const d = b.dataset
      if (d.export) return download(d.export)
      if (d.act === 'legacy') return legacy()
      if (d.tab != null) {
        if (compact.matches) fold(true)
        Experience.changeScreen(() => navigate(+d.tab))
      } else if (d.uf) setRegion(d.uf)
      else if (d.city) {
        scope.city = d.city
        loadData()
      } else if (d.monthYear) {
        const input = $('[data-key="month"]')
        const panel = b.closest('.insMonthPanel')
        panel.innerHTML = monthGrid(+d.monthYear, input.value, input.min, input.max)
        panel.querySelector('.insMonthYear button:not(:disabled)')?.focus()
      } else if (d.month) {
        scope.month = d.month
        const picker = b.closest('.insMonthPicker')
        if (picker) {
          picker.open = false
          picker.querySelector('summary').focus()
        }
        loadData(picker ? '.insMonthPicker > summary' : '.insPeriod [data-date-display]')
      } else if (d.act === 'refresh') loadData('[data-act=refresh]')
      else if (d.act === 'national' || d.act === 'reset') {
        if (d.act === 'reset') scope.month = localDay().slice(0, 7)
        delete scope.uf
        delete scope.city
        loadData('[data-act=' + d.act + ']')
      } else if (['prev', 'next'].includes(d.act)) {
        offset += d.act === 'next' ? 10 : -10
        draw()
      }
    }
    Experience.track(loadData())
  }
})()
const openedDemo = location.hash === '#demo'
window.addEventListener('hashchange', () => {
  if ((location.hash === '#demo') !== openedDemo) location.reload()
})
if (location.hash.startsWith('#reset=')) authScreen(9)
else if (location.hash === '#demo') Experience.changeScreen(management, false)
else bootstrap()
