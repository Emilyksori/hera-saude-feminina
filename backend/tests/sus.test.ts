import { expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { stepInput, stepState, waitDays, validDates, journeyInput, overdueRight } from '../src/sus-engine.js'
import { catalog, cityInput } from '../src/localiza.js'
const base = {
  id: randomUUID(),
  version: 1,
  kind: 'Consulta',
  name: 'Atendimento sintético',
  requested: '2024-02-28',
}
const valid = (changes: object) => validDates(stepInput.parse({ ...base, ...changes }), '2024-03-02')
it('SUS 01 · dia inicial é zero', () => expect(waitDays('2026-12-19', '2026-12-19')).toBe(0))
it('SUS 02 · ano bissexto e virada de ano', () => {
  expect(waitDays('2024-02-28', '2024-03-01')).toBe(2)
  expect(waitDays('2025-12-31', '2026-01-01')).toBe(1)
})
it('SUS 03 · datas impossíveis, futuras ou invertidas', () => {
  expect(stepInput.safeParse({ ...base, requested: '2025-02-29' }).success).toBe(false)
  for (const item of [
    { requested: '2024-03-03' },
    { scheduled: '2024-02-27' },
    { attended: '2024-03-03' },
    { attended: '2024-02-27' },
    { reminder: '2024-02-27' },
  ])
    expect(valid(item)).toBe(false)
})
it('SUS 04 · pós-consulta exige realização e retorno coerente', () => {
  expect(valid({ after: { pending: 'Teste' } })).toBe(false)
  expect(valid({ attended: '2024-03-01', after: { returnDate: '2024-02-29' } })).toBe(false)
  expect(valid({ attended: '2024-03-01', after: { returnDate: '2024-03-18' } })).toBe(true)
  expect(valid({ attended: '2024-03-01', reminder: '2024-03-18' })).toBe(false)
})
it('SUS 05 · situação só muda com fatos informados', () => {
  const initial = { kind: 'Consulta', scheduled: null, attended: null }
  expect(stepState(initial)).toBe('Aguardando')
  expect(stepState({ ...initial, scheduled: new Date(0) })).toBe('Agendado')
  expect(stepState({ ...initial, attended: new Date(0) })).toBe('Realizado')
})
it('SUS 06 · bloqueia identificador da conta, título vazio e vínculos duplicados', () => {
  for (const d of [{ userId: randomUUID() }, { title: ' ' }, { eventIds: [1, 1] }, { version: 1 }])
    expect(journeyInput.safeParse({ title: 'Teste', revision: 0, ...d }).success).toBe(false)
})
it('SUS 07 · código municipal estrito e fonte local ausente', async () => {
  expect(cityInput.safeParse({ city: '../env' }).success).toBe(false)
  await expect(catalog('/inexistente-herasus/catalogo').cities()).rejects.toThrow()
})
const { kmBetween, susUnitFilter } = runInNewContext(
  readFileSync('public/localiza.js', 'utf8') + ';({kmBetween,susUnitFilter})',
  { clean: (x: string) => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '') },
)
const units = [
  { name: 'Unidade A', area: 'Parque das Árvores', point: [0, 1], kinds: ['UBS'] },
  { name: 'Unidade B', area: '', point: null, kinds: ['CAPS'] },
]
it('SUS 08 · distância aproximada e ausência de localização', () => {
  expect(kmBetween([0, 0], [0, 1])).toBeCloseTo(111.195, 2)
  expect(susUnitFilter(units, 'Todas', '', null)[0].km).toBeNull()
  expect(susUnitFilter(units, 'Todas', '', [0, 0])[1].km).toBeNull()
})
it('SUS 09 · categoria e bairro sem acentos, sem correspondência e dados incompletos', () => {
  expect(susUnitFilter(units, 'UBS', 'arvores', null)).toHaveLength(1)
  expect(susUnitFilter(units, 'CAPS', 'arvores', null)).toHaveLength(0)
  expect(susUnitFilter(units, 'CAPS', '', null)[0].name).toBe('Unidade B')
})

it('Prazos SUS · só avisa após o limite civil, inclusive na virada de ano e mês', () => {
  const exam = { legal: { oncologyRequest: true } }
  expect(overdueRight('Exame', '2025-12-31', exam, '2026-01-30', false)).toBeNull()
  expect(overdueRight('Exame', '2025-12-31', exam, '2026-01-31', false)?.elapsed).toBe(31)
  expect(overdueRight('Exame', '2025-12-31', exam, '2026-01-31', true)).toBeNull()
  const treatment = { legal: { pathologyDate: '2024-01-01' } }
  expect(overdueRight('Tratamento', '2024-02-01', treatment, '2024-03-01', false)).toBeNull()
  expect(overdueRight('Tratamento', '2024-02-01', treatment, '2024-03-02', false)?.elapsed).toBe(61)
  expect(overdueRight('Tratamento', '2024-02-01', {}, '2024-06-01', false)).toBeNull()
  expect(valid({ legal: { oncologyRequest: true } })).toBe(false)
  expect(valid({ kind: 'Tratamento', legal: { pathologyDate: '2024-03-03' } })).toBe(false)
  expect(valid({ kind: 'Tratamento', legal: { pathologyDate: '2024-02-27' } })).toBe(true)
})
