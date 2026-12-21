import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const fromQa = (path) => new URL(path, import.meta.url)
const read = async (path) => JSON.parse(await readFile(fromQa(path), 'utf8'))
const catalog = await read('casos-de-teste/catalogo.json')
const execution = await read('relatorios/resultado.json')
const statuses = new Set(['PASS', 'FAIL', 'BLOCKED', 'NOT RUN', 'SKIPPED', 'NOT APPLICABLE'])
assert.equal(new Set(catalog.map((entry) => entry.id)).size, catalog.length, 'Casos únicos')
assert.equal(new Set(catalog.map((entry) => entry.requisito)).size, catalog.length, 'Requisitos únicos')
const cases = catalog.map((test) => {
  const result = execution.casos[test.id]
  assert.ok(result && statuses.has(result.status), 'Resultado explícito para ' + test.id)
  if (['PASS', 'FAIL', 'BLOCKED'].includes(result.status)) assert.ok(result.evidencia && result.obtido, test.id)
  return { ...test, ...result }
})

const csv = (rows) =>
  rows.map((row) => row.map((value) => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\n') + '\n'
const table = (rows) =>
  [
    '| ' + rows[0].join(' | ') + ' |',
    '| ' + rows[0].map(() => '---').join(' | ') + ' |',
    ...rows.slice(1).map((cells) => '| ' + cells.map((cell) => String(cell ?? '—').replaceAll('|', '\\|')).join(' | ') + ' |'),
  ].join('\n')
const write = (path, data) => writeFile(fromQa(path), data)
const matrix = [
  ['Requisito', 'Módulo', 'Descrição', 'Regra de negócio', 'Implementação', 'Criticidade', 'Caso de teste', 'Automação', 'Resultado', 'Defeito', 'Evidência'],
  ...cases.map((t) => [t.requisito, t.modulo, t.titulo, t.regra, t.implementacao, t.criticidade, t.id, t.automacao.join('; '), t.status, t.defeito, t.evidencia]),
]

const casesCsv = [
  ['ID', 'Título', 'Módulo', 'Requisito', 'Objetivo', 'Prioridade', 'Criticidade', 'Suítes', 'Técnica', 'Pré-condições', 'Massa', 'Passos', 'Esperado', 'Obtido', 'Status', 'Ambiente', 'Evidência', 'Defeito', 'Automação'],
  ...cases.map((t) => [t.id, t.titulo, t.modulo, t.requisito, t.regra, t.prioridade, t.criticidade, t.suites.join('; '), t.tecnica, t.precondicoes, t.massa,
    t.passos.map((step, index) => `${index + 1}. ${step}`).join('\n'), t.esperado, t.obtido, t.status, t.ambiente, t.evidencia, t.defeito, t.automacao.join('; ')]),
]
const defectsCsv = [
  ['ID', 'Título', 'Módulo', 'Ambiente', 'Versão', 'Severidade', 'Prioridade', 'Pré-condições', 'Reprodução', 'Esperado', 'Obtido', 'Frequência', 'Evidência', 'Requisito', 'Caso', 'Status', 'Impacto', 'Sugestão'],
  ...execution.defeitos.map((d) => [d.id, d.titulo, d.modulo, d.ambiente, execution.commit, d.severidade, d.prioridade, d.precondicoes, d.reproducao,
    d.esperado, d.obtido, d.frequencia, d.evidencia, d.requisito, d.caso, d.status, d.impacto, d.sugestao]),
]

await Promise.all([
  write('requisitos/MATRIZ_DE_RASTREABILIDADE.csv', csv(matrix)),
  write('casos-de-teste/CASOS_DE_TESTE.csv', csv(casesCsv)),
  write('defeitos/DEFECT_LOG.csv', csv(defectsCsv)),
  ...[
    ['RF-', 'REQUISITOS_FUNCIONAIS', 'Requisitos funcionais'],
    ['RNF-', 'REQUISITOS_NAO_FUNCIONAIS', 'Requisitos não funcionais'],
  ].map(([prefix, file, heading]) => write(`requisitos/${file}.md`, `# ${heading}\n\n${table([
    ['ID', 'Módulo', 'Regra', 'Implementação'],
    ...cases.filter(t => t.requisito.startsWith(prefix)).map(t => [t.requisito, t.modulo, t.regra, t.implementacao]),
  ])}\n`)),
  write('casos-de-teste/CASOS_DE_TESTE.md', '# Casos da avaliação\n\n' + cases.map((t) =>
    `## ${t.id} · ${t.titulo}\n\n${t.modulo} · ${t.requisito} · ${t.prioridade} · ${t.criticidade} · ${t.suites.join(', ')} · ${t.tecnica}\n\n` +
      `Objetivo. ${t.regra}\n\nPré-condição. ${t.precondicoes}\n\nMassa. ${t.massa}\n\n` +
      t.passos.map((passo, i) => `${i + 1}. ${passo}`).join('\n') +
      `\n\nEsperado. ${t.esperado}\n\n**${t.status}** · ${t.obtido} ${t.ambiente ?? ''}\n\n` +
      `Evidência ${t.evidencia ? '`' + t.evidencia + '`' : 'indisponível'}. ` +
      `Defeito ${t.defeito ?? '—'}. Automação ${t.automacao.length ? t.automacao.map(a => '`' + a + '`').join(', ') : '—'}.\n`,
  ).join('\n')),
  write('defeitos/DEFECT_LOG.md', '# Defeitos observados\n\n' + (execution.defeitos.map(d =>
    `## ${d.id} · ${d.titulo}\n\n${d.modulo} · ${d.ambiente} · ${execution.commit.slice(0, 12)} · ${d.severidade} · ${d.prioridade} · ${d.status}\n\n` +
      `Pré-condição. ${d.precondicoes}\n\nReprodução. ${d.reproducao}\n\nEsperado. ${d.esperado}\n\nObtido. ${d.obtido}\n\n` +
      `Frequência. ${d.frequencia}\n\nImpacto. ${d.impacto}\n\nSugestão. ${d.sugestao}\n\n` +
      `${d.requisito} · ${d.caso} · Evidência \`${d.evidencia}\`\n`,
  ).join('\n') || 'Sem defeitos confirmados nesta execução.\n')),
])

const counts = (tests) => ['PASS', 'FAIL', 'BLOCKED', 'NOT RUN', 'SKIPPED', 'NOT APPLICABLE'].map(s => tests.filter(t => t.status === s).length)
const summarize = (field) => {
  const groups = [...new Set(cases.flatMap(t => t[field]))].sort()
  return table([
    [field === 'modulo' ? 'Módulo' : 'Suíte', 'PASS', 'FAIL', 'BLOCKED', 'NOT RUN', 'SKIPPED', 'N/A'],
    ...groups.map(g => [g, ...counts(cases.filter(t => Array.isArray(t[field]) ? t[field].includes(g) : t[field] === g))]),
  ])
}
const [pass, fail, blocked, notRun, skipped, na] = counts(cases)
const plan = cases.length - na
const testable = cases.filter(t => t.implementacao !== 'PLANEJADO').length
const eligible = cases.filter(t => t.elegivel && t.implementacao !== 'PLANEJADO').length
const automated = cases.filter(t => t.elegivel && t.automacao.length).length
const pct = (n, d) => d ? `${n}/${d} (${(100 * n / d).toFixed(1).replace('.', ',')}%)` : 'indisponível'
const list = (values) => values.map(text => '- ' + text).join('\n')
await write('relatorios/RELATORIO_EXECUCAO.md', `# Execução e prontidão da release

**${execution.gate}** · ${execution.data}\n\nCommit \`${execution.commit}\` · ${execution.ambiente}

${execution.parecer}

## Método e escopo

Inventário de contratos e casos por risco, regressão existente e verificações complementares sobre dados sintéticos. Evidência por estágio e resultado por caso de catálogo. Cada caso representa uma verificação de requisito e pode abranger múltiplos testes atômicos. Os critérios, arquitetura e ferramentas estão no [plano](../planejamento/PLANO_DE_TESTES.md). [Riscos](../planejamento/MATRIZ_DE_RISCOS.md) · [Quality Gate](../planejamento/QUALITY_GATE.md)

## Métricas

- Execução ${pct(pass + fail, plan)}. Planejados excluem ${na} caso(s) fora de escopo.
- Aprovação ${pct(pass, pass + fail)}. Denominador inclui apenas PASS e FAIL.
- Cobertura funcional observada ${pct(pass + fail, testable)}. Numerador conta requisitos com veredito observável; planejados ficam fora do denominador.
- Automação ${pct(automated, eligible)}. Denominador exclui casos manuais e fora do escopo.
- ${pass} aprovados, ${fail} reprovados, ${blocked} bloqueados, ${notRun} não executados, ${skipped} ignorados, ${na} não aplicáveis.
- ${execution.coberturaCodigo}

## Automação

${list(execution.automacao)}

## Módulos

${summarize('modulo')}

## Suítes

${summarize('suites')}

Um caso pode pertencer a mais de uma suíte. Os totais dessa tabela não devem ser somados.

## Segurança, privacidade e saúde

${list(execution.seguranca)}

## Acessibilidade

${list(execution.acessibilidade)}

## Compatibilidade

${list(execution.navegadores)}

## Desempenho

${list(execution.desempenho)}

## Persistência e recuperação

${list(execution.persistencia)}

## Produção

${execution.producao}

## Defeitos e riscos residuais

${list(execution.defeitos.map(d => `${d.id} · ${d.severidade}/${d.prioridade} · ${d.titulo} · ${d.status}`))}

${list(execution.limitacoes)}

[Coleção de casos](../casos-de-teste/CASOS_DE_TESTE.md) · [Matriz CSV](../requisitos/MATRIZ_DE_RASTREABILIDADE.csv) · [Registro de defeitos](../defeitos/DEFECT_LOG.md)

## Conclusão

${execution.conclusao}
`)
