const $ = (id) => document.getElementById(id)
function element(tag, label, className) {
  const node = document.createElement(tag)
  node.textContent = label
  if (className) node.className = className
  return node
}
function card(title, value, detail) {
  const node = element('article', '', 'card')
  node.append(element('h3', title))
  if (value != null) node.append(element('p', value, 'value'))
  if (detail) node.append(element('p', detail))
  return node
}
function group(cases, field) {
  const counts = new Map()
  for (const test of cases) {
    const keys = Array.isArray(test[field]) ? test[field] : [test[field]]
    for (const key of keys) {
      const value = counts.get(key) ?? { pass: 0, fail: 0, blocked: 0, total: 0 }
      value.total++
      if (test.status === 'PASS') value.pass++
      if (test.status === 'FAIL') value.fail++
      if (test.status === 'BLOCKED') value.blocked++
      counts.set(key, value)
    }
  }
  return counts
}
function bars(title, groups) {
  const node = card(title)
  for (const [name, value] of groups) {
    const label = `${name} · ${value.pass}/${value.total} PASS · ${value.fail} FAIL · ${value.blocked} bloqueados`
    const bar = document.createElement('progress')
    bar.value = value.pass
    bar.max = value.total
    bar.setAttribute('aria-label', label)
    node.append(element('div', label, 'bar-label'), bar)
  }
  return node
}
function listCard(title, items) {
  const node = card(title)
  if (!items.length) node.append(element('p', 'Sem observações registradas.'))
  const list = document.createElement('ul')
  for (const value of items) list.append(element('li', value))
  node.append(list)
  return node
}
function defectCounts(defects, field) {
  const counts = new Map()
  for (const defect of defects) counts.set(defect[field], (counts.get(defect[field]) ?? 0) + 1)
  return [...counts].map(([label, count]) => `${label} · ${count}`)
}
async function read(path) {
  const response = await fetch(path)
  if (!response.ok) throw Error('Falha ao ler ' + path)
  return response.json()
}
async function main() {
  const [catalog, run] = await Promise.all([
    read('../casos-de-teste/catalogo.json'), read('../relatorios/resultado.json'),
  ])
  const cases = catalog.map((test) => ({ ...test, ...run.casos[test.id] }))
  const count = (status) => cases.filter((test) => test.status === status).length
  const pass = count('PASS')
  const fail = count('FAIL')
  const blocked = count('BLOCKED')
  const notApplicable = count('NOT APPLICABLE')
  const planned = cases.length - notApplicable
  const testable = cases.filter((test) => test.implementacao !== 'PLANEJADO').length
  const eligible = cases.filter((test) => test.elegivel && test.implementacao !== 'PLANEJADO').length
  const automated = cases.filter((test) => test.elegivel && test.automacao.length).length
  const ratio = (n, d) => d ? `${n}/${d} · ${new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 }).format(n / d)}` : 'Indisponível'
  $('run-meta').textContent = `${run.data} · ${run.commit.slice(0, 12)} · ${run.ambiente}`
  $('gate').textContent = 'Quality Gate · ' + run.gate
  $('kpis').append(
    card('Requisitos mapeados', cases.length, ratio(pass + fail, testable) + ' com evidência de execução'),
    card('Casos executados', ratio(pass + fail, planned), `${blocked} bloqueados · ${count('NOT RUN')} não executados · ${count('SKIPPED')} ignorados · ${notApplicable} fora do escopo`),
    card('Taxa de aprovação', ratio(pass, pass + fail), `${pass} PASS · ${fail} FAIL`),
    card('Automação', ratio(automated, eligible), run.coberturaCodigo),
  )
  $('groups').append(
    bars('Módulos', group(cases, 'modulo')),
    bars('Suítes', group(cases, 'suites')),
    listCard('Navegadores', run.navegadores),
    listCard('Defeitos por severidade', defectCounts(run.defeitos, 'severidade')),
    listCard('Defeitos por módulo', defectCounts(run.defeitos, 'modulo')),
    listCard('Automação executada', run.automacao),
  )
  $('measures').append(listCard('Acessibilidade', run.acessibilidade), listCard('Desempenho', run.desempenho), listCard('Limitações', run.limitacoes))
  const select = $('status')
  function render() {
    const visible = cases.filter(test => !select.value || test.status === select.value)
    $('rows').replaceChildren(...visible.map((test) => {
      const row = document.createElement('tr')
      const style = test.status === 'PASS' ? 'pass' : test.status === 'FAIL' ? 'fail' : 'pending'
      for (const value of [test.id, test.modulo, test.titulo]) row.append(element('td', value))
      row.append(element('td', test.status, style))
      return row
    }))
    $('filtered-count').textContent = `${visible.length} de ${cases.length} casos`
  }
  select.addEventListener('change', render)
  render()
}
main().catch(() => {
  $('run-meta').textContent = 'Falha ao carregar os resultados. Abra o dashboard por HTTP a partir da raiz do repositório.'
})
