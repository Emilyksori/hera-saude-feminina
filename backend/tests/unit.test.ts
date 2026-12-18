import { expect, it } from 'vitest'
import { organize } from '../src/ai.js'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const src = (name: string) => readFileSync('public/' + name + '.js', 'utf8')
it('não contém classificador experimental nem persistência em Web Storage', () => {
  const all = ['app', 'account', 'community', 'gestao', 'sus', 'support', 'visao'].map(src).join('\n')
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
