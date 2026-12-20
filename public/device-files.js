import { units, stamp, spDay, invalid } from './device-data.js'
export const columns = {
  indicator: 'indicador',
  value: 'valor',
  unit: 'unidade',
  date: 'data',
  time: 'hora',
  second: 'diastólica',
  pulse: 'pulso',
  source: 'dispositivo',
  context: 'origem',
  note: 'observação',
  external: 'id',
  offset: 'fuso',
}
export const sample =
  Object.values(columns).join(';') +
  '\npressure;118;mmHg;2026-11-27;10:30;76;72;A;CSV;;amostra-1;-03:00\nweight;64,2;kg;2026-11-28;09:00;;;B;CSV;;amostra-2;-03:00\n'
const identifiers = {
  StepCount: 'steps',
  HeartRate: 'heart',
  RestingHeartRate: 'rest',
  BodyMass: 'weight',
  BodyTemperature: 'temperature',
  BloodGlucose: 'glucose',
  BloodPressureSystolic: 'sys',
  BloodPressureDiastolic: 'dia',
  OxygenSaturation: 'oxygen',
  DistanceWalkingRunning: 'distance',
}
const apple = new Map(Object.entries(identifiers).map(([id, k]) => ['HKQuantityTypeIdentifier' + id, k]))
apple.set('HKCategoryTypeIdentifierSleepAnalysis', 'sleep')
const stage = {
  InBed: 'Na cama',
  Asleep: 'Dormindo',
  AsleepUnspecified: 'Dormindo',
  Awake: 'Acordada',
  AsleepCore: 'Essencial',
  AsleepDeep: 'Profundo',
  AsleepREM: 'REM',
}
function reject() {
  throw Error('Arquivo inválido ou formato não suportado. Confira o modelo e os limites.')
}
const size = 128 * 1024 * 1024
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n
})
async function unzip(file) {
  const data = async (i, n) => new DataView(await file.slice(i, i + n).arrayBuffer())
  if (file.size < 22) reject()
  const end = await data(file.size - 22, 22)
  if (end.getUint32(0, true) !== 0x06054b50 || end.getUint32(4, true) || end.getUint16(20, true)) reject()
  const entries = end.getUint16(10, true),
    start = end.getUint32(16, true),
    length = end.getUint32(12, true)
  if (entries > 2048 || length > 1048576 || start + length !== file.size - 22) reject()
  const directory = await data(start, length)
  let match,
    pos = 0
  for (let i = 0; i < entries; i++) {
    if (directory.getUint32(pos, true) !== 0x02014b50) reject()
    const word = (k) => directory.getUint16(pos + k, true),
      long = (k) => directory.getUint32(pos + k, true)
    const name = new TextDecoder().decode(new Uint8Array(directory.buffer, pos + 46, word(28)))
    if (/^(apple_health_export\/)?export\.xml$/i.test(name)) {
      if (match || word(8) & 1 || ![0, 8].includes(word(10)) || long(24) > size || long(24) > long(20) * 150)
        reject()
      const offset = long(42),
        head = await data(offset, 30)
      if (head.getUint32(0, true) !== 0x04034b50 || head.getUint16(8, true) !== word(10)) reject()
      const p = offset + 30 + head.getUint16(26, true) + head.getUint16(28, true)
      if (p + long(20) > start) reject()
      let stream = file.slice(p, p + long(20)).stream()
      if (word(10)) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'))
      match = { stream, total: long(24), checksum: long(16) }
    }
    pos += 46 + word(28) + word(30) + word(32)
  }
  if (!match) throw Error('Extraia export.xml do ZIP e selecione o arquivo XML.')
  return match
}
export function split(line, sep) {
  const a = []
  let v = '',
    quoted = false,
    closed = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted && c === '"' && line[i + 1] === '"') {
      v += '"'
      i++
    } else if (c === '"') {
      if (!quoted && (v || closed)) reject()
      quoted = !quoted
      closed = !quoted
    } else if (c === sep && !quoted) {
      a.push(v.trim())
      v = ''
      closed = false
    } else {
      if (closed) reject()
      v += c
    }
  }
  if (quoted || a.length > 40) reject()
  return [...a, v.trim()]
}
function appleTime(raw = '') {
  const [d, t, z] = raw.split(' ')
  if (!z || !/^[+-]\d{4}$/.test(z)) return ''
  return stamp(d, t, z.slice(0, 3) + ':' + z.slice(3))
}
function xmlRow(tag, sources) {
  const attrs = {}
  const rest = tag
    .replace(/^<Record\s+/, '')
    .replace(/\/?>$/, '')
    .replace(/([A-Za-z_:][\w:.-]*)\s*=\s*"([^"<]*)"/g, (_, k, v) => {
      if (Object.hasOwn(attrs, k) || k === '__proto__') reject()
      attrs[k] = v
      return ''
    })
  if (rest.trim()) reject()
  const indicator = apple.get(attrs.type)
  if (!indicator) return
  const measured = appleTime(attrs.startDate),
    ended = appleTime(attrs.endDate)
  const row = {
    indicator,
    originalType: attrs.type,
    measured,
    value: attrs.value || '',
    unit: attrs.unit || '',
    origin: 'Apple Health',
  }
  if (attrs.endDate) row.ended = ended
  if (attrs.sourceName) {
    if (!sources.has(attrs.sourceName)) sources.set(attrs.sourceName, 'Fonte ' + (sources.size + 1))
    if (sources.size > 100) reject()
    row.source = sources.get(attrs.sourceName)
  }
  if (indicator === 'sleep') {
    const key = row.value.replace(/^HKCategoryValueSleepAnalysis/, '')
    if (!Object.hasOwn(stage, key)) return
    row.stage = stage[key]
    row.unit = 'min'
    row.value = String(+((Date.parse(ended) - Date.parse(measured)) / 60000).toFixed(6))
  }
  return row
}
export async function parseFile(file, options = {}, progress = () => {}) {
  const csv = /\.csv$/i.test(file.name),
    zip = /\.zip$/i.test(file.name)
  if (
    !file.size ||
    !/\.(xml|zip|csv)$/i.test(file.name) ||
    file.size > (csv ? 4 * 1024 * 1024 : zip ? 48 * 1024 * 1024 : size)
  )
    reject()
  const { stream, total, checksum } = zip ? await unzip(file) : { stream: file.stream(), total: file.size }
  const decoder = new TextDecoder('utf-8', { fatal: true }),
    sources = new Map(),
    stack = []
  let seen = 0,
    ignored = 0,
    compatible = 0,
    unknown = 0,
    bad = 0,
    bytes = 0,
    buf = '',
    headers,
    sep,
    map,
    opened = false,
    done = false,
    crc = -1,
    last = -1
  const rows = []
  function accept(r) {
    if (++seen > 500000) reject()
    if (!r) {
      ignored++
      return
    }
    const reason = invalid(r)
    if (reason) {
      bad++
      if (reason.startsWith('Unidade')) unknown++
    } else {
      compatible++
      const d = spDay(r.measured)
      if (
        (options.from && d < options.from) ||
        (options.to && d > options.to) ||
        (options.indicators && !options.indicators.includes(r.indicator))
      ) {
        ignored++
        return
      }
    }
    if (rows.length < 2000 && (csv || !reason)) rows.push(r)
  }
  function line(v) {
    if (!v.trim()) return
    if (v.length > 8192) reject()
    if (!headers) {
      sep = v.includes(';') ? ';' : ','
      headers = split(v, sep)
      if (
        headers.length < 2 ||
        new Set(headers).size !== headers.length ||
        headers.some((x) => !x || x.length > 80)
      )
        reject()
      map =
        options.map ||
        Object.fromEntries(
          Object.entries(columns).map(([k, t]) => [
            k,
            headers.findIndex((h) => [t, k].includes(h.toLowerCase())),
          ]),
        )
      return
    }
    const cells = split(v, sep)
    if (cells.length !== headers.length) {
      accept(null)
      return
    }
    const get = (k) => cells[map[k]] || ''
    const r = {
      origin: 'CSV',
      indicator: get('indicator'),
      value: get('value'),
      unit: get('unit'),
      measured: stamp(get('date'), get('time'), get('offset') || '-03:00'),
    }
    for (const k of ['second', 'pulse', 'source', 'context', 'note', 'external']) if (get(k)) r[k] = get(k)
    accept(r)
  }
  function token(v) {
    if (/^<\?xml\s/.test(v) && !opened) return
    if (/^<!DOCTYPE HealthData\s*\[/.test(v) && !opened && !/\b(SYSTEM|PUBLIC|ENTITY)\b|%|&/i.test(v)) return
    if (/^<!--[\s\S]*-->$/.test(v)) return
    const m = v.match(/^<(\/?)([A-Za-z][\w:.-]*)(?:\s[^<>]*)?\/?>$/)
    if (!m || done || stack.length > 64) reject()
    const [, close, key] = m
    if (!opened) {
      if (key !== 'HealthData' || close) reject()
      opened = true
    }
    if (close) {
      if (stack.pop() !== key) reject()
      if (!stack.length) done = true
      return
    }
    if (key === 'Record' && stack.length === 1) accept(xmlRow(v, sources))
    if (!v.endsWith('/>')) stack.push(key)
  }
  function consume() {
    let pos = 0
    while (pos < buf.length) {
      if (csv) {
        const end = buf.indexOf('\n', pos)
        if (end < 0) break
        line(buf.slice(pos, end).replace(/\r$/, ''))
        pos = end + 1
      } else {
        const start = buf.indexOf('<', pos)
        if (start < 0) break
        if (buf.slice(pos, start).trim()) reject()
        const stop = buf.startsWith('<!DOCTYPE', start) ? ']>' : buf.startsWith('<!--', start) ? '-->' : '>'
        const end = buf.indexOf(stop, start)
        if (end < 0) break
        pos = end + stop.length
        token(buf.slice(start, pos))
      }
    }
    buf = buf.slice(pos)
    if (buf.length > 65536) reject()
  }
  const reader = stream.getReader()
  try {
    for (;;) {
      const part = await reader.read()
      if (part.done) break
      bytes += part.value.length
      if (bytes > total || bytes > size) reject()
      if (zip) for (const n of part.value) crc = crcTable[(crc ^ n) & 255] ^ (crc >>> 8)
      buf += decoder.decode(part.value, { stream: true })
      consume()
      const n = Math.floor((100 * bytes) / total)
      if (n !== last) {
        progress(n)
        last = n
      }
    }
  } finally {
    await reader.cancel()
  }
  buf += decoder.decode()
  consume()
  if (bytes !== total || (zip && (crc ^ -1) >>> 0 !== checksum)) reject()
  if (csv) {
    line(buf)
    if (!headers) reject()
  } else if (!done || stack.length || buf.trim()) reject()
  return {
    rows,
    seen,
    ignored,
    compatible,
    unknown,
    bad,
    headers,
    map,
    sources: [...sources].map(([name, id]) => ({ name, id })),
  }
}
