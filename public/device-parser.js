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
  const bpm = one(/\b(?:PUL(?:SO|SE)?|PR)\b[\s:.-]*(\d{1,3})(?![.,]\d|\d)\s*bpm\b/gi)
  if (kind === 'pressure') {
    row.value = one(/\b(?:SYS|SIS)\b[\s:.]*(\d{1,3})(?![.,]\d|\d)/gi)
    row.second = one(/\bDIA\b[\s:.]*(\d{1,3})(?![.,]\d|\d)/gi)
    const pairs = [
      ...t.matchAll(/^\s*(?:(?:PA|Pressão)\s*[:.]?\s*)?(\d{1,3})\s*\/\s*(\d{1,3})\s*mm\s*Hg\s*$/gim),
    ]
    if (pairs.length === 1 && !/\b(?:SYS|SIS|DIA)\b/i.test(t)) [, row.value, row.second] = pairs[0]
    if (/\bmm\s*Hg\b/i.test(t)) row.unit = 'mmHg'
    if (bpm) row.pulse = bpm
  } else {
    const regex = {
      meter: /(?<![\w:.,/-])(\d+(?:[.,]\d+)?)\s*(mg\s*\/\s*dl|mmol\s*\/\s*l)\b/gi,
      thermometer: /(?<![\w:.,/-])(-?\d+(?:[.,]\d+)?)\s*[°º]\s*([CF])\b/gi,
      oxygen: /\bSpO[2₂][\s:.]*(\d{1,3})\s*(%)/gi,
      scale: /(?<![\w:.,/-])(\d+(?:[.,]\d+)?) *(kg|lb)\b/gi,
    }[kind]
    const match = [...t.matchAll(regex)]
    if (match.length === 1 && !/(?:mem(?:ory)?|id|no)\s*[:#]?\s*$/i.test(t.slice(0, match[0].index))) {
      row.value = match[0][1]
      const unit = match[0][2].toLowerCase().replace(/\s/g, '')
      row.unit = { 'mg/dl': 'mg/dL', 'mmol/l': 'mmol/L', c: '°C', f: '°F' }[unit] || unit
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
