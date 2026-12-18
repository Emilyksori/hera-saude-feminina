import { expect, it } from 'vitest'
import { organize } from '../src/ai.js'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const src = (name: string) => readFileSync('public/' + name + '.js', 'utf8')
it('não contém classificador experimental nem persistência em Web Storage', () => {
  const all = ['app', 'account', 'community', 'gestao', 'sus', 'support', 'visao', 'care'].map(src).join('\n')
  expect(all).not.toMatch(
    /classifyPhrase|risk\(|warnForm\(|localStorage|sessionStorage|2026-12-17|demoRequest/,
  )
})
it('calendário respeita o fuso de São Paulo na virada do ano', () => {
  const now = new Date('2027-01-01T02:59:59Z')
  const code = src('account').split('function greeting')[0]
  expect(
    runInNewContext(code + ';localDay()', {
      Date: class extends Date {
        constructor() {
          super(now)
        }
      },
    }),
  ).toBe('2026-12-31')
})
it('IA externa permanece inativa por padrão', async () => {
  await expect(organize([])).rejects.toThrow('indisponível')
  await expect(organize([], { local: false, organize: async () => [] })).rejects.toThrow('não autorizado')
})
it('a evolução pessoal exclui cancelamentos e campanhas', () => {
  const s = {
    donations: [
      { status: 'Declarada', qty: 2 },
      { status: 'Cancelada', qty: 8 },
    ],
    campaigns: [{ status: 'Declarada', qty: 500 }],
  }
  expect(runInNewContext(src('community') + ';total(s.donations)', { s })).toBe(2)
})

const parser = runInNewContext(src('vision-parser') + ';VisionParser')
const parse = (text: string) => parser.parse(text)
it('Vision lê laudo múltiplo com datas, laboratório, decimais e referências sem herdar o histórico', () => {
  const doc = parse(readFileSync('qa/fixtures/laudo.txt', 'utf8'))
  expect(doc).toMatchObject({
    name: 'Painel de teste',
    lab: 'Aurora Sintético',
    collected: '2025-12-10',
    released: '2025-12-11',
  })
  expect(doc.results).toHaveLength(7)
  expect(doc.results[0]).toMatchObject({ name: 'Glicose', value: '4,20', unit: 'mmol/L', ref: '3,1 a 5,5' })
  expect(doc.results[1]).toMatchObject({ value: '123.45', unit: 'mg/dL', ref: '' })
  expect(doc.results.at(-1).ref).toBe('10 a 200')
})
it('Vision reconhece sinônimos, acentos, siglas e outros marcadores', () => {
  const cases = [
    ['glicemia de jejum', 'Glicose'],
    ['HbA1c', 'Hemoglobina glicada'],
    ['CT', 'Colesterol total'],
    ['HDL-C', 'HDL'],
    ['colesterol LDL', 'LDL'],
    ['TG', 'Triglicerídeos'],
    ['HGB', 'Hemoglobina'],
    ['Ht', 'Hematócrito'],
    ['WBC', 'Leucócitos'],
    ['PLT', 'Plaquetas'],
    ['Ferritina', 'Ferritina'],
    ['Ferro sérico', 'Ferro'],
    ['25-OH Vitamina D', 'Vitamina D'],
    ['Vit. B12', 'Vitamina B12'],
    ['TSH', 'TSH'],
    ['FT4', 'T4 livre'],
    ['E2', 'Estradiol'],
    ['Progesterona', 'Progesterona'],
    ['FSH', 'FSH'],
    ['LH', 'LH'],
    ['Creat', 'Creatinina'],
    ['UREIA', 'Ureia'],
    ['Sódio', 'Sódio'],
  ]
  for (const [label, name] of cases) expect(parse(label + ': 2,00 mg/dL').results[0]?.name, label).toBe(name)
  expect(parse('TSH\nResultado: 1.20 µUI/mL').results[0]).toMatchObject({ name: 'TSH', unit: 'µUI/mL' })
})
it('Vision recusa leituras em branco, intervalos isolados, históricos e datas inválidas', () => {
  for (const text of [
    '',
    '... ###',
    'Glicose 70 a 90 mg/dL',
    'HDL: anterior 45 mg/dL',
    'Resultados anteriores\nTSH 1,2 UI/L',
    'Referência: 11 mg/dL',
    'Paciente 20 mg/dL',
    'Glicose < 5 mg/dL',
    'Glicose 70-99 mg/dL',
  ]) {
    expect(parse(text).results, text).toHaveLength(0)
  }
  expect(parse('Data de coleta: 31/02/2024').collected).toBe('')
  expect(parse('Glicose 91').results[0]).toMatchObject({ uncertain: true, unit: '', ref: '' })
})
it('Vision só sinaliza repetições equivalentes na mesma data e unidade', () => {
  const e = { date: '2025-02-01', name: 'glicose', unit: 'mg/dL', value: '5,40' }
  expect(parser.same(e, { ...e, name: 'Glicemia', value: '5.4' })).toBe(true)
  expect(parser.same(e, { ...e, unit: 'mmol/L' })).toBe(false)
  expect(parser.same(e, { ...e, date: '2025-02-02' })).toBe(false)
})
it('Vision separa séries por unidade e filtra por calendário, inclusive no ano bissexto', () => {
  const { visionGroups, visionStart } = runInNewContext(
    src('vision-charts') + ';({visionGroups,visionStart})',
    {
      VisionParser: parser,
      clean: (t: string) => t.toLowerCase(),
      sortDate: () => 0,
      iso: (d: Date) => d.toISOString().slice(0, 10),
      add: (d: string, n: number) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10),
    },
  )
  expect(visionGroups(['mg/dL', 'mmol/L', 'mg/dL'].map((unit) => ({ unit, name: 'Glicose' })))).toHaveLength(
    2,
  )
  expect([0, 1, 2, 3, 4].map((i) => visionStart('2024-05-31', i))).toEqual([
    '2024-05-02',
    '2024-02-29',
    '2023-11-30',
    '2023-05-31',
    '',
  ])
})
it('Vision evita trocar colunas, sinais ou valores de referência por resultados atuais', () => {
  for (const text of [
    'Glicose: -4 mg/dL',
    'Glicose: −4 mg/dL',
    'Referências\nHDL 46 mg/dL',
    'Exame Anterior Resultado Atual\nGlicose 80 mg/dL 92 mg/dL',
    'Exame Referência Resultado\nTSH 2 UI/L 3 UI/L',
  ])
    expect(parse(text).results, text).toHaveLength(0)
  expect(parse('Coleta 12/02/2025 Liberação 13/02/2025')).toMatchObject({
    collected: '2025-02-12',
    released: '2025-02-13',
  })
})
it('Vision respeita histórico e referências que atravessam páginas', () => {
  const section = {}
  expect(parser.parse('Hemograma completo\nHemoglobina 14 g/dL\nResultados anteriores', section).name).toBe(
    'Hemograma completo',
  )
  expect(parser.parse('Hemoglobina 12 g/dL', section).results).toHaveLength(0)
  expect(parser.parse('Resultados atuais\nGlicose 4,2 mmol/L\nReferências', section).results).toHaveLength(1)
  expect(parser.parse('HDL 47 mg/dL', section).results).toHaveLength(0)
})
