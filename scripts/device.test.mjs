import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { extract } from '../public/device-parser.js'
import { parseFile, split } from '../public/device-files.js'
import { stamp, invalid, signature } from '../public/device-data.js'
for (const [kind, t, r] of [
  [
    'pressure',
    'SYS 118 mmHg\nDIA 76 mmHg\nPUL 72 bpm',
    { value: '118', second: '76', pulse: '72', unit: 'mmHg' },
  ],
  ['pressure', '118 76 72 mmHg', { value: '', second: '' }],
  ['pressure', 'SYS 120 SYS 112 DIA 80', { value: '', second: '80', unit: '' }],
  ['pressure', '120/80 mmHg\n118/78 mmHg', { value: '', second: '', unit: 'mmHg' }],
  ['meter', 'MEM 56 13:32\n98 mg/dL', { value: '98', unit: 'mg/dL' }],
  ['meter', '12:15 mg/dL', { value: '' }],
  ['meter', 'MEM 123 mg/dL', { value: '' }],
  ['meter', '96 mg/dL 102 mg/dL', { value: '' }],
  ['meter', '5,8 mmol/L', { value: '5,8', unit: 'mmol/L' }],
  ['meter', '98 mg / dL', { value: '98', unit: 'mg/dL' }],
  ['thermometer', '36.5 °C', { value: '36.5', unit: '°C' }],
  ['scale', '152 lb', { value: '152', unit: 'lb' }],
  ['oxygen', 'SpO2 98 % PUL 66 bpm', { value: '98', heart: '66' }],
])
  test('Visor ' + t, () => {
    const row = extract(kind, t)
    for (const [k, v] of Object.entries(r)) assert.equal(row[k], v)
  })
const file = async (name) => new File([await readFile('qa/fixtures/hera-devices/' + name)], name)
for (const type of ['xml', 'zip'])
  test('Apple ' + type, async () => {
    const { rows, ignored } = await parseFile(await file('export.' + type))
    assert.equal(rows.length, 13)
    assert.equal(ignored, 1)
    assert.equal(rows[0].measured, '2026-12-01T10:00:00-03:00')
    assert.equal(rows.at(-1).stage, 'Essencial')
    assert.equal(rows.at(-1).value, '30')
    assert.ok(!JSON.stringify(rows).includes('Sintética'))
  })
test('Apple período e fontes distintas', async () => {
  const { rows } = await parseFile(await file('export.xml'), { from: '2026-12-02', indicators: ['heart'] })
  assert.equal(rows.length, 2)
  assert.notEqual(rows[0].source, rows[1].source)
})
for (const v of [
  '<!DOCTYPE HealthData [<!ENTITY x SYSTEM "file:///x">]><HealthData></HealthData>',
  '<HealthData><Record></HealthData>',
  '<x/>',
  '<HealthData>' + 'a'.repeat(70000),
])
  test('XML recusado ' + v.slice(0, 25), () => assert.rejects(parseFile(new File([v], 'export.xml'))))
test('CSV nacional e duplicidade', async () => {
  const { rows } = await parseFile(await file('leituras.csv'))
  assert.equal(rows[0].second, '76')
  assert.equal(rows[1].value, '64,2')
  assert.equal(signature(rows[1]), signature({ ...rows[1], value: '64.20' }))
  assert.notEqual(signature(rows[1]), signature({ ...rows[1], source: 'outro' }))
})
test('CSV aspas e vírgula', async () => {
  assert.equal((await parseFile(await file('virgula.csv'))).rows[0].value, '5,4')
  assert.deepEqual(split('"a""b",c', ','), ['a"b', 'c'])
  assert.throws(() => split('"incompleta', ','))
})
test('limite CSV', () => assert.rejects(parseFile(new File([new Uint8Array(4194305)], 'x.csv'))))
test('datas impossíveis e unidade ausente', () => {
  assert.equal(stamp('2026-02-29', '12:30'), '')
  assert.ok(invalid({ indicator: 'heart', value: '90', unit: '' }))
})
