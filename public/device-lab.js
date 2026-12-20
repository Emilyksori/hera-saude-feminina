import { pick, art, action } from './devices.js'
import { catalog, spDay, spTime, units } from './device-data.js'
export function lab({ box, signal, g, chart }) {
  if (signal.aborted || !g.lab) return
  const devices = {
    watch: ['heart', 72],
    ring: ['temperature', 36],
    sensor: ['glucose', 104],
    meter: ['glucose', 98],
    pressure: ['pressure', 118],
    oxygen: ['oxygen', 97],
    scale: ['weight', 68],
  }
  const warning = 'SIMULAÇÃO — Dados sintéticos. Nenhum dispositivo físico conectado.'
  box.innerHTML = card(`<b class="dvNotice">${warning}</b><h2>Laboratório de dispositivos</h2>
 <div class="dvEq"><div id="dvLabArt"></div>${pick('Aparelho virtual', 'virtual', Object.fromEntries(Object.keys(devices).map((k) => [k, catalog[k][0]])), 'sensor')}</div>
 <div class="pair">${pick('Cenário', 'scenario', { live: 'Em atividade', change: 'Variação', offline: 'Desconectado', lost: 'Falha de comunicação', old: 'Desatualizado', bad: 'Inválido', veryLow: 'Sensor · 48 mg/dL' })}${pick('Intervalo', 'interval', { 2: '2 segundos', 5: '5 segundos', 10: '10 segundos' })}</div>
 <div class="dvActions">${action('Iniciar', 'start', '', 'btn')}${action('Pausar', 'pause')}${action('Continuar', 'resume')}${action('Encerrar', 'end')}${action('Limpar sessão', 'clear')}</div>
 <div id="dvSignal" role="status"></div><div id="dvPlot"></div><div id="dvAlert"></div>`)
  const get = (k) => box.querySelector('[name="' + k + '"]')
  let timer,
    active = false,
    data = [],
    n = 0,
    round = 0
  const state = $('#dvSignal'),
    plot = $('#dvPlot'),
    alert = $('#dvAlert')
  function stop(label) {
    clearTimeout(timer)
    active = false
    round++
    state.textContent = label
    alert.replaceChildren()
  }
  function clear() {
    stop('Sessão inativa')
    data = []
    n = 0
    plot.replaceChildren()
    $('#dvLabArt').innerHTML = art(get('virtual').value)
    const enabled = get('virtual').value === 'sensor'
    get('scenario').querySelector('[value=veryLow]').disabled = !enabled
    if (!enabled && get('scenario').value === 'veryLow') get('scenario').value = 'live'
  }
  async function tick() {
    clearTimeout(timer)
    if (!active || signal.aborted) return
    const scenario = get('scenario').value,
      [indicator, base] = devices[get('virtual').value]
    if (!['live', 'change', 'veryLow'].includes(scenario)) {
      state.textContent =
        get('scenario').selectedOptions[0].text +
        ' · sem leitura atual. Selecione Em atividade para reconectar.'
      return
    }
    const low = scenario === 'veryLow' && get('virtual').value === 'sensor'
    const measured = new Date().toISOString()
    const value = String(low ? 48 : base + [0, 1, -1, 2, -2][n++ % 5] * (scenario === 'change' ? 1 : 0.5))
    data.unshift({
      indicator,
      measured,
      value,
      unit: units[indicator][0],
      ...(indicator === 'pressure' ? { second: '76' } : {}),
      origin: 'Simulação',
    })
    data = data.slice(0, 60)
    state.textContent =
      'Leitura simulada · ' +
      deviceLabels[indicator] +
      ' · ' +
      value +
      (indicator === 'pressure' ? '/76' : '') +
      ' ' +
      data[0].unit +
      ' · ' +
      spTime(measured)
    plot.innerHTML =
      chart(data, true) +
      '<small>' +
      data.length +
      ' leituras sintéticas recentes · ' +
      spDay(measured) +
      '</small>'
    if (!low) {
      timer = setTimeout(tick, 1000 * Number(get('interval').value))
      return
    }
    const current = ++round
    alert.textContent = 'HERA Alerta · buscando sessões autorizadas…'
    try {
      const feed = await api('network')
      if (current !== round || signal.aborted) return
      const links = feed.links.filter(
        (l) => l.mine && l.active && l.scopes.includes('alerts') && Date.parse(l.joined) > Date.now(),
      )
      alert.innerHTML =
        '<h3>HERA Alerta · 48 mg/dL simulados</h3><p>Adulto fictício com diabetes. Nenhum serviço de emergência foi acionado.</p>' +
        (links.length
          ? pick(
              'Participante sintético autorizado',
              'participant',
              Object.fromEntries(links.map((l) => [l.id, l.nick])),
            ) + action('Enviar cenário ao laboratório', 'send', '', 'btn')
          : '<p>Convide outra conta sintética e aceite a sessão na rede de apoio.</p>' +
            action('Abrir Apoio', 'setup'))
    } catch {
      alert.textContent = 'Sem comunicação com o laboratório. Nenhum envio.'
    }
  }
  get('virtual').onchange = clear
  get('scenario').onchange = get('interval').onchange = () => {
    round++
    alert.replaceChildren()
    tick()
  }
  box.onclick = async (e) => {
    const button = e.target.closest('[data-dv]'),
      op = button?.dataset.dv
    if (op === 'setup') return go(5)
    if (op === 'clear') return clear()
    if (op === 'end') return stop('Sessão encerrada')
    if (op === 'pause') return stop('Pausado')
    if (op === 'start' || op === 'resume') {
      if (op === 'start') clear()
      active = true
      return tick()
    }
    if (op === 'send') {
      button.disabled = true
      try {
        await api('network/training', {
          op: 'start',
          id: crypto.randomUUID(),
          links: [get('participant').value],
          scenario: 'veryLow',
        })
        if (!signal.aborted) {
          go(5)
          await Net.refresh(true)
        }
      } catch {
        alert.textContent = 'Envio não confirmado. Confira a sessão na rede de apoio.'
      }
    }
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && active) stop('Pausado enquanto a aba não está visível.')
    },
    { signal },
  )
  signal.addEventListener(
    'abort',
    () => {
      stop('')
      data = []
    },
    { once: true },
  )
  clear()
}
