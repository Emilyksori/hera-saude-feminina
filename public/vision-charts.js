const visionRanges = ['30 dias', '3 meses', '6 meses', '12 meses', 'Todo o histórico']
let visionRange = 4,
  visionKey = ''
function visionStart(date, range) {
  if (range === 4) return ''
  if (range === 0) return add(date, -29)
  const d = new Date(date)
  const n = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() - [0, 3, 6, 12][range])
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
  d.setUTCDate(Math.min(n, last.getUTCDate()))
  return iso(d)
}
function visionGroups(exams) {
  const map = new Map()
  for (const e of [...exams].sort(sortDate)) {
    const marker = VisionParser.canonical(e.name)
    const key = JSON.stringify([clean(marker), e.unit])
    if (!map.has(key)) map.set(key, { key, label: marker + ' · ' + e.unit, items: [] })
    map.get(key).items.push(e)
  }
  return [...map.values()]
}
function visionSource(e) {
  return e.origin === 'manual' ? 'Manual' : e.origin || 'Informado'
}
function visionChart() {
  if (!s.exams.length) return ''
  const groups = visionGroups(s.exams)
  const group = groups.find((g) => g.key === visionKey) || groups[0]
  const from = visionStart(today, visionRange)
  const list = group.items.filter((e) => e.date >= from && e.date <= today)
  return card(
    '<div class="between"><h2>Evolução dos exames</h2>' +
      ic(4) +
      '</div>' +
      '<div class="vDates"><label>Marcador e unidade<select id="vMarker" onchange="visionKey=this.value;render()">' +
      groups
        .map(
          (g) =>
            '<option value="' +
            esc(g.key) +
            '" ' +
            (g === group ? 'selected' : '') +
            '>' +
            esc(g.label) +
            '</option>',
        )
        .join('') +
      '</select></label><label>Período<select id="vRange" onchange="visionRange=this.selectedIndex;render()">' +
      visionRanges
        .map((v, i) => '<option ' + (visionRange === i ? 'selected' : '') + '>' + v + '</option>')
        .join('') +
      '</select></label></div>' +
      (list.length ? visionPlot(list) : '<small>Sem resultados neste período.</small>'),
    'stack vChart',
  )
}
function visionPlot(list) {
  const series = list
    .map((e) => ({ time: Date.parse(e.date), value: Number(e.value.replace(',', '.')), e }))
    .reverse()
  const low = Math.min(...series.map((p) => p.value)),
    high = Math.max(...series.map((p) => p.value))
  const first = series[0].time,
    last = series.at(-1).time
  const label = (e) => fmt(e.date) + ' · ' + e.value + ' ' + e.unit + ' · ' + visionSource(e)
  const coords = series.map(({ time, value, e }) => ({
    x: last === first ? 160 : 14 + (292 * (time - first)) / (last - first),
    y: high === low ? 52 : 90 - (76 * (value - low)) / (high - low),
    e,
  }))
  return (
    '<div class="vPlot"><svg viewBox="0 0 320 104" role="img" aria-label="Evolução em ordem cronológica. Dados abaixo.">' +
    '<polyline fill="none" stroke="var(--a)" stroke-width="2" points="' +
    coords.map((p) => p.x + ',' + p.y).join(' ') +
    '"/>' +
    coords
      .map(
        (p) =>
          '<circle cx="' +
          p.x +
          '" cy="' +
          p.y +
          '" r="5" fill="var(--a)" stroke="white"><title>' +
          esc(label(p.e)) +
          '</title></circle>',
      )
      .join('') +
    '</svg><div class="between"><small>' +
    fmt(list.at(-1).date) +
    '</small><small>' +
    fmt(list[0].date) +
    '</small></div></div>' +
    '<div class="vHistory">' +
    list
      .map(
        (e) =>
          '<button class="line" onclick="exam(' +
          s.exams.indexOf(e) +
          ')"><b>' +
          esc(label(e)) +
          '</b>' +
          (e.ref ? '<small>Referência do laboratório · ' + esc(e.ref) + '</small>' : '') +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
