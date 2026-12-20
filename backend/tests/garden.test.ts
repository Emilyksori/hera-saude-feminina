import { it, expect } from 'vitest'
import { arrange, cells, periodLight, valid, project, gridPoint } from '../../public/bloom-art.js'
import { packageText } from '../../public/bloom.js'
const fixed = { id: 'a', kind: 'lago', fixed: true, at: [2, 2] }
it('projeção reversível em todas as 49 posições', () => {
  expect(cells).toHaveLength(49)
  for (const c of cells) expect(gridPoint(project(c))).toEqual(c)
})
it('não ocupa lago e bordas de estruturas 2×2', () => {
  expect(valid([fixed], { kind: 'ipe', id: 'b' }, [3, 3])).toBe(false)
  expect(valid([], { kind: 'casa', id: 'b' }, [5, 6])).toBe(false)
})
it('arranjo determinístico não perde itens nem muda o fixado', () => {
  const input = [fixed, ...Array.from({ length: 99 }, (_, j) => ({ id: String(j), kind: 'ipe', at: null }))]
  const items = arrange(input)
  expect(items).toHaveLength(100)
  expect(items.filter((i) => !i.at).length).toBeGreaterThan(50)
  expect(items[0]).toEqual(fixed)
  expect(input[1].at).toBeNull()
  expect(arrange(input)).toEqual(items)
  for (const i of items) if (i.at) expect(valid(items, i, i.at)).toBe(true)
})
it('automático acompanha hora local', () => {
  expect([4, 6, 12, 18, 21].map((h) => periodLight('Automático', h))).toEqual([
    'Noite',
    'Amanhecer',
    'Dia',
    'Entardecer',
    'Noite',
  ])
  expect(periodLight('Dia', 23)).toBe('Dia')
})
it('OCR ausente não preenche validade nem nome', () => {
  const text = packageText('APENAS COR E FORMA')
  expect(text.Validade).toBe('')
  expect(text['Nome impresso']).toBe('')
})
it('lê somente sugestões impressas de embalagem', () => {
  const text = packageText('Nome: Sintético\n10 mg\nFabricante: Teste\nLote: L1\nVal: 02/2030')
  expect(text).toMatchObject({
    'Nome impresso': 'Sintético',
    'Dosagem impressa': '10 mg',
    Fabricante: 'Teste',
    Lote: 'L1',
    Validade: '02/2030',
  })
})
