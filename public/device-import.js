import { pick, action } from './devices.js'
import { units, invalid, signature, spDay, stamp } from './device-data.js'
import { sample, columns } from './device-files.js'
export function importer({ box, signal, g, save }) {
  if (signal.aborted) return
  const model = URL.createObjectURL(new Blob([sample], { type: 'text/csv' }))
  box.innerHTML = `<div class="dvCols">${card(`<h2>Importar dados</h2><p>O arquivo permanece aqui. Só as linhas escolhidas e confirmadas serão enviadas.</p>
 ${Experience.upload('Apple Health ou CSV', 'Arquivo XML, CSV ou ZIP', 'accept=".xml,.csv,.zip"', 4)}
 <small>UTF-8 · XML 128 MiB, ZIP simples 48 MiB, CSV 4 MiB. Até 2.000 linhas na prévia e 500 por confirmação.</small>
 ${pick('Período', 'period', { '': 'Todo o arquivo', 7: '7 dias', 30: '30 dias', 90: '90 dias', custom: 'Personalizado' })}
 <div class="pair">${field('Início', 'from', '', 'date')}${field('Fim', 'to', '', 'date')}</div>
 <details><summary>Filtrar indicadores antes da leitura</summary><p>Sem filtro, a prévia inclui todos os compatíveis.</p>${Object.entries(
   deviceLabels,
 )
   .map(([k, v]) => check(v, 'filter_' + k))
   .join('')}</details>
 <div id="dvMap"></div><div class="dvActions">${action('Ler arquivo', 'parse', '', 'btn')}${action('Cancelar', 'cancel')}</div><p role="status"></p>`)}
 ${card(`<h3>Saúde do iPhone</h3><ol><li>Abra Saúde e toque no seu perfil.</li><li>Escolha Exportar Todos os Dados de Saúde.</li><li>Salve em Arquivos e escolha o ZIP ou export.xml aqui.</li><li>Filtre, revise e confirme os indicadores.</li></ol><small>Sem sincronização com HealthKit. O nome de cada fonte Apple aparece apenas aqui. Salvamos um apelido, pela ordem no arquivo.</small>
 <h3>Planilha CSV</h3><a download="modelo-dispositivos.csv" href="${model}">Baixar modelo sintético</a><p>Separe por vírgula ou ponto e vírgula. Use AAAA-MM-DD, HH:MM e fuso ±HH:MM (padrão −03:00). Mapeie as colunas depois de ler o arquivo. Não inclua dados pessoais nas fontes.</p>
 <details><summary>Códigos e unidades</summary>${Object.entries(units)
   .map(([k, u]) => '<p>' + deviceLabels[k] + ' · ' + k + ' · ' + u.join(' / ') + '</p>')
   .join('')}</details>`)}</div><div id="dvPreview" class="stack"></div>`
  const input = (k) => box.querySelector('[name="' + k + '"]'),
    file = box.querySelector('[type=file]'),
    preview = $('#dvPreview'),
    mapping = $('#dvMap'),
    status = box.querySelector('[role=status]')
  let worker,
    report,
    selected = new Set(),
    filter = '',
    source = '',
    page = 0
  const cleanup = () => {
    worker?.terminate()
    worker = null
    report = null
    selected.clear()
    preview.replaceChildren()
    status.textContent = ''
  }
  signal.addEventListener(
    'abort',
    () => {
      cleanup()
      URL.revokeObjectURL(model)
    },
    { once: true },
  )
  const showPeriod = () => {
    const n = Number(input('period').value)
    input('from').value = n ? add(g.today, 1 - n) : ''
    input('to').value = n ? g.today : ''
    Experience.syncDate(input('from'))
    Experience.syncDate(input('to'))
  }
  file.onchange = () => {
    cleanup()
    mapping.replaceChildren()
  }
  input('period').onchange = () => {
    cleanup()
    showPeriod()
  }
  for (const e of box.querySelectorAll('input[type=date],details input:not([data-date-display])'))
    e.onchange = () => {
      cleanup()
      if (e.type === 'date') input('period').value = 'custom'
    }
  function start() {
    cleanup()
    if (!file.files[0]) {
      status.textContent = 'Escolha um arquivo.'
      return
    }
    const from = input('from').value,
      to = input('to').value
    if (from && to && to < from) {
      status.textContent = 'Confira o período.'
      return
    }
    const indicators = Object.keys(deviceLabels).filter((k) => input('filter_' + k).checked)
    const map = mapping.firstChild
      ? Object.fromEntries(Object.keys(columns).map((k) => [k, +input('map' + k).value]))
      : undefined
    worker = new Worker('./device-worker.js', { type: 'module' })
    worker.onerror = () => {
      cleanup()
      status.textContent = 'Não foi possível ler o arquivo neste navegador.'
    }
    worker.onmessage = ({ data }) => {
      if (data.error) {
        cleanup()
        status.textContent = data.error
        return
      }
      if (!data.result) {
        status.textContent = 'Lendo · ' + data.progress + '%'
        return
      }
      worker.terminate()
      worker = null
      report = data.result
      filter = source = ''
      page = 0
      if (report.headers) {
        const choices = { '-1': 'Ignorar', ...report.headers }
        mapping.innerHTML = `<details><summary>Mapear colunas · releia após ajustar</summary>${Object.entries(
          columns,
        )
          .map(([k, t]) => pick(t, 'map' + k, choices, String(report.map[k])))
          .join('')}</details>`
        mapping.onchange = () => {
          cleanup()
          status.textContent = 'Clique em Ler arquivo para aplicar o mapeamento.'
        }
      }
      render()
    }
    worker.postMessage({
      file: file.files[0],
      options: { map, from, to, indicators: indicators.length ? indicators : undefined },
    })
  }
  function rows() {
    const seen = new Set(g.rows.map(signature))
    return report.rows.map((r, i) => {
      const error = invalid(r),
        key = signature(r),
        duplicate = !error && seen.has(key)
      if (!error) seen.add(key)
      return { r, i, error, duplicate }
    })
  }
  const matches = ({ r }) => (!filter || r.indicator === filter) && (!source || r.source === source)
  function render() {
    const all = rows(),
      valid = all.filter((x) => !x.error && !x.duplicate),
      visible = all.filter(matches)
    for (const x of all) if (x.error || x.duplicate) selected.delete(x.i)
    const aliases = new Map(report.sources.map((x) => [x.id, x.name]))
    const indicators = Object.fromEntries(valid.map(({ r }) => [r.indicator, deviceLabels[r.indicator]]))
    const sources = Object.fromEntries(
      valid.filter(({ r }) => r.source).map(({ r }) => [r.source, aliases.get(r.source) || r.source]),
    )
    const dates = valid.map(({ r }) => spDay(r.measured)).sort()
    status.textContent = `${report.seen} encontrados · ${report.compatible} compatíveis · ${report.ignored} ignorados ou fora do filtro · ${report.bad} inválidos na origem · ${report.unknown} com unidade desconhecida · ${all.filter((a) => a.duplicate).length} duplicados na prévia. ${all.length === 2000 ? 'Limite de prévia atingido. Restrinja o período.' : ''}`
    preview.innerHTML =
      card(`<h2>Revise antes de enviar</h2><small>${dates.length ? fmt(dates[0]) + ' até ' + fmt(dates.at(-1)) : ''} · Duplicatas comparadas com até 500 registros recentes. O servidor confere novamente. Fontes simultâneas não são somadas.</small>
 <div class="pair">${pick('Indicador', 'selectMetric', { '': 'Todos', ...indicators }, filter)}${pick('Fonte', 'selectSource', { '': 'Todas', ...sources }, source)}</div>
 <small>Ao trocar o filtro, a seleção recomeça.</small>
 <div class="dvActions">${action('Selecionar válidos do filtro', 'all')}${action('Desmarcar', 'none')}</div>
 <div class="dvReport">${
   visible
     .slice(page * 30, page * 30 + 30)
     .map(
       ({ r, i, error, duplicate }) =>
         `<div class="line"><label class="row"><input type="checkbox" data-index="${i}" ${selected.has(i) ? 'checked' : ''} ${error || duplicate ? 'disabled' : ''}><span>${esc(Object.hasOwn(deviceLabels, r.indicator) ? deviceLabels[r.indicator] : r.indicator)} · ${esc(r.value + (r.second ? '/' + r.second : '') + ' ' + r.unit)} ${esc(r.stage)} ${r.pulse ? ' · ' + esc(r.pulse) + ' bpm' : ''}<small>${esc([r.measured, r.ended, r.source, r.note, r.context, r.external].filter(Boolean).join(' · '))}</small></span></label>${esc(error || (duplicate ? 'Duplicado' : r.corrected ? 'Corrigido' : ''))}${r.origin === 'CSV' ? action('Corrigir linha', 'correct', i, 'link') : ''}</div>`,
     )
     .join('') || '<p>Sem registros compatíveis. Confira o período e o mapeamento.</p>'
 }</div>
 <div class="dvActions">${page ? action('Voltar', 'back') : ''}${(page + 1) * 30 < visible.length ? action('Mais linhas', 'next') : ''}</div><strong id="dvCount" role="status">${selected.size} selecionados</strong>${action('Confirmar importação', 'commit', '', 'btn')}<p role="alert"></p>`)
  }
  preview.onchange = (e) => {
    if (e.target.dataset.index != null) {
      const i = +e.target.dataset.index
      if (e.target.checked) selected.add(i)
      else selected.delete(i)
      $('#dvCount').textContent = selected.size + ' selecionados'
    } else {
      filter = input('selectMetric').value
      source = input('selectSource').value
      page = 0
      selected.clear()
      render()
    }
  }
  function correct(i) {
    const r = report.rows[i]
    pop(
      'Corrigir linha CSV',
      '<form class="stack dv">' +
        pick('Indicador', 'indicator', { '': 'Escolha', ...deviceLabels }, r.indicator) +
        Object.entries(columns)
          .filter(([k]) => k !== 'indicator')
          .map(([k, v]) =>
            field(
              v,
              k,
              k === 'date'
                ? r.measured.slice(0, 10)
                : k === 'time'
                  ? r.measured.slice(11, 19)
                  : k === 'offset'
                    ? r.measured.slice(19) || '-03:00'
                    : r[k],
            ),
          )
          .join('') +
        '<button class="btn">Aplicar na prévia</button></form>',
    )
    dlg.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      const { date, time, offset, ...fields } = Object.fromEntries(new FormData(e.target))
      report.rows[i] = {
        ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v)),
        value: fields.value,
        measured: stamp(date, time, offset),
        origin: 'CSV',
        corrected: true,
      }
      selected.delete(i)
      dlg.close()
      render()
    }
  }
  box.onclick = async (e) => {
    const button = e.target.closest('[data-dv]'),
      op = button?.dataset.dv
    if (op === 'cancel') {
      file.value = ''
      mapping.replaceChildren()
      return cleanup()
    }
    if (op === 'parse') return start()
    if (!report || !op) return
    if (op === 'correct') return correct(+button.dataset.id)
    if (op === 'all')
      selected = new Set(
        rows()
          .filter((x) => matches(x) && !x.error && !x.duplicate)
          .slice(0, 500)
          .map((x) => x.i),
      )
    if (op === 'none') selected.clear()
    if (op === 'back') page--
    if (op === 'next') page++
    if (op === 'commit') {
      const batch = [...selected].map((i) => report.rows[i])
      const total = report.seen,
        duplicates = rows().filter((x) => x.duplicate).length,
        bad = report.bad
      const alert = preview.querySelector('[role=alert]')
      if (!batch.length || batch.length > 500) {
        alert.textContent = 'Escolha de 1 a 500 linhas.'
        return
      }
      button.disabled = true
      try {
        const result = await save({ op: 'record', rows: batch, reviewed: true })
        if (box.isConnected || !$('#dv-center')) return
        pop(
          'Importação concluída',
          `<p>${result.imported} importados · ${result.skipped + duplicates} duplicados · ${batch.filter((x) => x.corrected).length} correções selecionadas · ${bad} inválidos na origem · ${total - batch.length - duplicates} demais linhas ignoradas ou não selecionadas.</p>`,
        )
      } catch (err) {
        alert.textContent = err.message
        button.disabled = false
      }
      return
    }
    render()
  }
}
