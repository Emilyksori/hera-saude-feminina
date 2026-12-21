export const number = (value) => Number(value.replace(',', '.'))

export function readingGroups(rows) {
  const groups = new Map()
  for (const r of rows) {
    const key = JSON.stringify([
      r.indicator,
      r.unit,
      r.stage || '',
      r.indicator === 'glucose' ? r.context || '' : '',
    ])
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(r)
  }
  return [...groups.values()]
}

export function seriesLabel(r) {
  return [r.unit, r.stage, r.indicator === 'glucose' && r.context].filter(Boolean).join(' · ')
}

const bars = new Set(['steps', 'distance', 'activity', 'sleep'])
const daily = new Set(['weight', 'fat', 'energy', 'rest'])
const shortNumber = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 3, notation: 'compact' })
let chartId = 0

export function chart(rows, compact = false, interactive = !compact, byTime = false) {
  if (!rows.length) return ''
  const data = [...rows].reverse()
  const { indicator } = data[0]
  const bar = bars.has(indicator)
  const paired = indicator === 'pressure'
  const line = !bar && !paired && indicator !== 'glucose'
  const values = data.flatMap((r) => [number(r.value), ...(paired ? [number(r.second)] : [])])
  const low = Math.min(...values),
    high = Math.max(...values)
  const padding = (high - low) * 0.1 || Math.abs(high) * 0.1 || 1
  const min = bar ? 0 : low < 0 ? low - padding : Math.max(0, low - padding)
  const max = bar ? high || 1 : high + padding
  const width = compact ? 240 : 380
  const height = compact ? 62 : 164
  const bottom = compact ? 58 : 134
  const top = compact ? 6 : 12
  const left = compact ? 4 : 54
  const right = width - (compact ? 4 : 18)
  const slot = (right - left) / data.length
  const barWidth = Math.min(byTime ? 12 : compact ? 22 : 28, slot * 0.67)
  const x = (i) => {
    if (!byTime) return left + slot * (i + 0.5)
    const [hour, minute] = data[i].time.split(':').map(Number)
    return left + ((right - left) * (hour * 60 + minute)) / 1440
  }
  const y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top)
  const gradient = 'dv-bars-' + ++chartId
  const axis = Array.from({ length: compact ? 2 : 4 }, (_, i) => {
    const v = min + ((max - min) * i) / (compact ? 1 : 3)
    return `<path class="dvGridLine" d="M${left} ${y(v)}H${right}"/>${
      compact
        ? ''
        : `<text x="${left - 7}" y="${y(v)}" text-anchor="end" dominant-baseline="middle">${shortNumber.format(v)}</text>`
    }`
  }).join('')
  const hours = ['00:00', '06:00', '12:00', '18:00', '24:00']
  const labels = compact
    ? ''
    : byTime
      ? hours
          .map((hour, i) => {
            const labelX = left + ((right - left) * i) / 4
            const anchor = i === 0 ? 'start' : i === 4 ? 'end' : 'middle'
            return `<text x="${labelX}" y="${height - 10}" text-anchor="${anchor}">${hour}</text>`
          })
          .join('')
      : [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])]
          .map((i) => {
            const anchor =
              data.length === 1 ? 'middle' : i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'
            const labelX = anchor === 'start' ? left : anchor === 'end' ? right : x(i)
            const date = data[i].date.slice(5).split('-').reverse().join('/')
            return `<text x="${labelX}" y="${height - 10}" text-anchor="${anchor}">${date}</text>`
          })
          .join('')
  // Join only comparable readings. Break the line when observations or sources change.
  const links = line
    ? data
        .slice(1)
        .map((r, i) => {
          const prev = data[i]
          const gap = Date.parse(r.measured) - Date.parse(prev.measured)
          const limit = daily.has(indicator) ? 7 * 86400000 : 3600000
          if (
            !(gap > 0 && gap <= limit) ||
            r.origin !== prev.origin ||
            r.source !== prev.source ||
            r.device !== prev.device
          )
            return ''
          const a = y(number(prev.value)),
            b = y(number(r.value))
          return `<path class="dvTrendLine" d="M${x(i)} ${a}L${x(i + 1)} ${b}"/>`
        })
        .join('')
    : ''
  const marks = data
    .map((r, i) => {
      const at = x(i),
        primary = y(number(r.value))
      let mark = `<circle class="dvPrimaryMark" cx="${at}" cy="${primary}" r="${compact ? 3 : 4.2}"/>`
      if (bar) {
        const size = Math.max(1.5, bottom - primary)
        mark = `<rect x="${at - barWidth / 2}" y="${bottom - size}" width="${barWidth}" height="${size}" rx="${Math.min(5, barWidth / 3)}" fill="url(#${gradient})"/>`
      }
      if (paired) {
        const secondary = y(number(r.second))
        mark = `<path class="dvPressureStem" d="M${at} ${primary}V${secondary}"/>${mark}<circle class="dvSecondaryMark" cx="${at}" cy="${secondary}" r="${compact ? 3 : 4.2}"/>`
      }
      if (compact) return mark
      const message = `${fmt(r.date)} · ${r.time} · ${r.value}${paired ? ' / ' + r.second : ''} ${r.unit} · ${r.origin}`
      return `<g ${interactive ? `data-dv="detail" data-id="${esc(r.id)}"` : ''}><title>${esc(message)}</title>${mark}<circle cx="${at}" cy="${primary}" r="9" fill="transparent"/></g>`
    })
    .join('')
  return `<svg class="dvChart dvDataChart" aria-hidden="true" data-metric="${indicator}" viewBox="0 0 ${width} ${height}">${bar ? `<defs><linearGradient id="${gradient}" x2="0" y2="1"><stop stop-color="var(--dv-series)"/><stop offset="1" stop-color="var(--dv-series)" stop-opacity=".32"/></linearGradient></defs>` : ''}${axis}${links}${marks}${labels}</svg>`
}

export const pressureLegend = '<span class="dvLegend"><span>Sistólica</span><span>Diastólica</span></span>'
