import { stamp } from './device-data.js'
export const kinds = {
  pressure: 'pressure',
  meter: 'glucose',
  thermometer: 'temperature',
  oxygen: 'oxygen',
  scale: 'weight',
}
export function extract(kind, text) {
  const t = text.normalize('NFC')
  const one = (regex, i = 1) => {
    const hits = [...t.matchAll(regex)]
    return hits.length === 1 ? hits[0][i] : ''
  }
  const row = { indicator: kinds[kind], origin: 'OCR', value: '', unit: '' }
  const bpm = one(/\b(?:PUL(?:SE)?|PR)\b[ :.-]*(\d{1,3})(?![.,]\d|\d)[ ]*bpm\b/gi)
  if (kind === 'pressure') {
    row.value = one(/\bSYS\b[ :.]*(\d{1,3})(?![.,]\d|\d)/gi)
    row.second = one(/\bDIA\b[ :.]*(\d{1,3})(?![.,]\d|\d)/gi)
    if (/\bmmHg\b/i.test(t)) row.unit = 'mmHg'
    if (bpm) row.pulse = bpm
  } else {
    const regex = {
      meter: /(?<![\w:.,/-])(\d+(?:[.,]\d+)?) *(mg\/dl|mmol\/l)\b/gi,
      thermometer: /(?<![\w:.,/-])(-?\d+(?:[.,]\d+)?) *[°º] *([CF])\b/gi,
      oxygen: /\bSpO2[ :.]*(\d{1,3}) *(%)/gi,
      scale: /(?<![\w:.,/-])(\d+(?:[.,]\d+)?) *(kg|lb)\b/gi,
    }[kind]
    const match = [...t.matchAll(regex)]
    if (match.length === 1 && !/(?:mem(?:ory)?|id|no)\s*[:#]?\s*$/i.test(t.slice(0, match[0].index))) {
      row.value = match[0][1]
      row.unit =
        { 'mg/dl': 'mg/dL', 'mmol/l': 'mmol/L', c: '°C', f: '°F' }[match[0][2].toLowerCase()] ||
        match[0][2].toLowerCase()
    }
    if (kind === 'oxygen' && bpm) row.heart = bpm
  }
  const date = one(/\b(\d{2}\/\d{2}\/\d{4})\b/g)
      .split('/')
      .reverse()
      .join('-'),
    time = one(/\b(\d\d:\d\d)\b/g)
  if (stamp(date, time)) Object.assign(row, { date, time })
  return row
}
