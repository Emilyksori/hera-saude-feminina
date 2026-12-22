import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createContext, runInContext } from 'node:vm'

const context = createContext({ TextEncoder, today: '2026-12-21' })
runInContext(await readFile('public/calendario.js', 'utf8'), context)
const make = (values) =>
  context.calendarFile({
    date: '2027-01-01',
    title: 'Compromisso de saúde — HERA',
    description: 'Teste',
    uid: 'sintetico@hera.invalid',
    now: new Date('2026-12-31T23:30:00-03:00'),
    ...values,
  })
const unfold = (file) => file.replaceAll('\r\n ', '')

test('Calendário · dia inteiro mantém a data civil e o alarme às 9h', () => {
  const file = make()
  assert.match(file, /DTSTART;VALUE=DATE:20270101\r\n/)
  assert.match(file, /DTSTAMP:20270101T023000Z\r\n/)
  assert.match(file, /TRIGGER:-PT900M\r\n/)
  assert.match(make({ alarm: 'No dia, às 9h' }), /TRIGGER:PT540M\r\n/)
  assert.doesNotMatch(make({ alarm: 'Sem alarme' }), /VALARM/)
})
test('Calendário · horário usa America/Sao_Paulo sem converter', () => {
  const file = make({ time: '08:30' })
  assert.match(file, /TZID:America\/Sao_Paulo\r\n/)
  assert.match(file, /TZOFFSETTO:-0300\r\n/)
  assert.match(file, /DTSTART;TZID=America\/Sao_Paulo:20270101T083000\r\n/)
  assert.match(file, /TRIGGER:-PT1440M\r\n/)
  assert.match(make({ time: '14:00', alarm: 'No dia, às 9h' }), /TRIGGER:-PT300M\r\n/)
})
test('Calendário · escapa texto, usa CRLF e limita linhas a 75 octetos', () => {
  const file = make({ description: 'A;B,C\\D\nEND:VEVENT\r' + 'ção'.repeat(60) })
  assert.ok(unfold(file).includes('DESCRIPTION:A\\;B\\,C\\\\D\\nEND:VEVENT\\n' + 'ção'.repeat(60)))
  assert.ok(file.endsWith('END:VCALENDAR\r\n'))
  assert.doesNotMatch(file.replaceAll('\r\n', ''), /[\r\n]/)
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75)
  assert.equal(file.match(/^END:VEVENT/gm).length, 1)
})
test('Calendário · recusa data ou horário inválido', () => {
  assert.throws(() => make({ date: '' }))
  assert.throws(() => make({ time: '25:00' }))
})
test('Calendário · só oferece datas de hoje em diante', () => {
  const dates = context.calendarDates({ scheduled: '2026-12-20', reminder: '2026-12-21' })
  assert.equal(dates.length, 1)
  assert.equal(dates[0][0], 'Lembrete pessoal')
})
