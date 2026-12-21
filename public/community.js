const declared = (a) => a.filter((d) => d.status === 'Declarada')
const total = (a) => declared(a).reduce((v, d) => v + d.qty, 0)
function bloom() {
  Experience.track(
    Promise.resolve().then(async () => {
      const root = $('#bloom')
      if (!root) return
      try {
        const view = await import('./bloom.js')
        if (root.isConnected) await view.openBloom(root)
      } catch (err) {
        root.textContent = err.message
      }
    }),
  )
  return '<div id="bloom" class="bloom">Preparando o jardim…</div>'
}
const deviceLabels = {
  heart: 'Frequência cardíaca',
  rest: 'Batimentos em repouso',
  glucose: 'Glicose',
  pressure: 'Pressão arterial',
  sys: 'Pressão sistólica',
  dia: 'Pressão diastólica',
  weight: 'Peso',
  temperature: 'Temperatura',
  oxygen: 'Saturação',
  steps: 'Passos',
  distance: 'Distância',
  sleep: 'Sono',
  activity: 'Atividade física',
  energy: 'Energia percebida',
  fat: 'Gordura corporal',
}
function connect() {
  return devicesView('center')
}
function deviceHistory(indicator = '', from) {
  go(3)
  const center = $('#dv-center')
  center.dataset.history = indicator
  if (from) center.dataset.from = from
}
function deviceQuickRecord() {
  go(3)
  $('#dv-center').dataset.quickRecord = ''
}
function devicesView(area, limit) {
  Experience.track(
    Promise.resolve().then(async () => {
      const root = $('#dv-' + area)
      if (!root) return
      try {
        const m = await import('./devices.js')
        if (root.isConnected) await m.mount(root, area, limit)
      } catch {
        root.textContent = 'Não foi possível carregar as medições. Tente reabrir a tela.'
      }
    }),
  )
  return '<div class="dv" id="dv-' + area + '"><p role="status">Carregando medições…</p></div>'
}
function deviceLines(lines, has) {
  const rows = ($('#dv-passport')?.entries || []).filter((r) => has('dv' + r.id))
  if (!rows.length) return
  lines.push('Medições pessoais selecionadas • Sem validação médica')
  for (const r of rows)
    lines.push(
      [
        fmt(r.date),
        r.time,
        deviceLabels[r.indicator],
        r.value + (r.second ? '/' + r.second : '') + ' ' + r.unit,
        r.pulse ? 'Pulso ' + r.pulse + ' bpm' : '',
        r.stage,
        r.origin,
        r.corrected ? 'Corrigida' : '',
      ]
        .filter(Boolean)
        .join(' | '),
    )
  if (
    has('dvChart') &&
    rows.every(
      (r) =>
        r.indicator === rows[0].indicator &&
        r.unit === rows[0].unit &&
        +r.value.replace(',', '.') >= 0 &&
        !r.second,
    )
  ) {
    pdfBars = rows
      .slice(0, 12)
      .reverse()
      .map((r) => [fmt(r.date).slice(0, 5), Number(r.value.replace(',', '.'))])
    pdfBars.devices =
      'Últimas medições selecionadas | ' + deviceLabels[rows[0].indicator] + ' em ' + rows[0].unit
    lines.push(pdfBars.devices + ' (até 12 no gráfico)')
  }
}
