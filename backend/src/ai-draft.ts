import { z } from 'zod'
import { metrics, symptoms, examSeries, type Episode, type Reading } from './care-engine.js'

export const goals = ['summary', 'consultation', 'explain'] as const
export type Goal = (typeof goals)[number]
const title = {
  summary: 'Meu resumo inteligente',
  consultation: 'Preparar minha consulta',
  explain: 'Entenda seus registros',
}
const num = (n: number) => String(n).replace('.', ',')
const qty = (n: number, name: string, plural = name + 's') => n + ' ' + (n === 1 ? name : plural)
const br = (date: string) => date.split('-').reverse().join('/')
// Rótulos pessoais nunca entram na gramática, na instrução ou nas alternativas do modelo.
const label = (s: string) => JSON.stringify(s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' '))
type Rule = { pattern: string; slots: Record<string, string>; fallback: string }

export function draft(goal: Goal, events: Episode[], readings: Reading[]) {
  const m = metrics(events),
    a = symptoms(events)
  const explain = goal === 'explain',
    consult = goal === 'consultation'
  const rules: Record<string, Rule> = {}
  const detail: string[] = []
  const facts: Record<string, number> = {}
  const topics: string[] = []
  function add(key: string, pattern: string, slots: Record<string, string>, fallback: string) {
    rules[key] = { pattern: '^' + pattern + '[.]$', slots, fallback }
  }
  if (m.episodes) {
    const episodes = qty(m.episodes, 'registro'),
      days = qty(m.days, 'dia')
    facts.registros = m.episodes
    facts.dias = m.days
    topics.push('os registros do diário')
    add(
      'diario',
      explain
        ? '(O total de registros|A contagem de registros) (considera|inclui) cada anotação[.] (Aqui|Na seleção), há TOTAL em DIAS'
        : '(Neste período|No meu diário|Entre as datas selecionadas|Nesta seleção), (anotei|reuni|fiz) TOTAL (em|ao longo de) DIAS',
      { TOTAL: episodes, DIAS: days },
      episodes + ' em ' + days + '.',
    )
    for (const f of a.frequency)
      detail.push(label(f.name) + ' · ' + qty(f.episodes, 'episódio') + ' em ' + qty(f.days, 'dia') + '.')
    if (a.together.length) {
      const pair = a.together[0]
      facts.diasEmComum = pair.days
      add(
        'juntos',
        '(No diário|Entre os registros|Na seleção), PAR (aparecem|constam) (em datas coincidentes|nas mesmas datas) [—] COMUM[.] (Isso não mostra uma causa|Não é possível inferir uma causa)',
        { PAR: pair.types.map(label).join(' e '), COMUM: qty(pair.days, 'dia') },
        pair.types.map(label).join(' e ') +
          ' em comum em ' +
          qty(pair.days, 'dia') +
          '. Isso não implica uma causa.',
      )
    }
    if (m.pain.mean !== null) {
      facts.avaliacoes = m.pain.n
      topics.push('a intensidade da dor')
      add(
        'dor',
        explain
          ? '(A média de dor|A intensidade média) (leva em conta|considera) apenas as notas informadas[.] (Aqui|Neste recorte), a média foi MEDIA e a maior nota foi MAXIMA'
          : '(Nas minhas anotações|Na escala de dor|Nos registros selecionados), (a intensidade média|a média de dor) foi MEDIA (e a máxima foi|e o maior valor foi) MAXIMA',
        {
          MEDIA: num(m.pain.mean) + '/10 (' + qty(m.pain.n, 'avaliação', 'avaliações') + ')',
          MAXIMA: m.pain.max + '/10',
        },
        'Dor média de ' + num(m.pain.mean) + '/10 e máxima de ' + m.pain.max + '/10.',
      )
    }
    if (m.duration.mean !== null) {
      facts.duracoes = m.duration.n
      topics.push('a duração dos episódios')
      add(
        'duracao',
        '(Considerando|Usando|Levando em conta) (somente|apenas) as durações (anotadas|informadas|registradas), (a média foi de|a duração média foi de) HORAS',
        { HORAS: num(m.duration.mean) + ' h (' + qty(m.duration.n, 'registro') + ')' },
        'Duração média de ' + num(m.duration.mean) + ' h.',
      )
    }
    if (m.impact.n) {
      facts.respostasSobreRotina = m.impact.n
      topics.push('o impacto na rotina')
      add(
        'rotina',
        '(Sobre a rotina|Quanto à rotina|No dia a dia), (meu diário mostra|os registros mostram|a seleção reúne) IMPACTO',
        { IMPACTO: qty(m.impact.days, 'dia') + ' com impacto informado em ' + qty(m.impact.n, 'resposta') },
        'Impacto registrado em ' + qty(m.impact.days, 'dia') + '.',
      )
    }
    for (const e of events)
      detail.push(
        [
          br(e.date),
          label(e.type),
          e.pain !== null ? 'Dor ' + e.pain + '/10' : '',
          e.duration && e.duration + ' h',
          e.impact && e.impact !== 'Não informado' && label(e.impact),
        ]
          .filter(Boolean)
          .join(' · '),
      )
  }
  if (readings.length) {
    facts.resultados = readings.length
    topics.push('os resultados dos exames')
    add(
      'exames',
      explain
        ? '(A comparação|A leitura da evolução) (considera|agrupa) apenas resultados do mesmo marcador (com a mesma unidade|na mesma unidade)[.] (A seleção inclui|Há) EXAMES'
        : '(Para esta revisão|No meu histórico|Para este resumo), (incluí|selecionei|reuni) EXAMES',
      { EXAMES: qty(readings.length, 'resultado') + ' de exames' },
      'Exames selecionados · ' + readings.length + '.',
    )
    for (const g of examSeries(readings)) {
      for (const r of g.history)
        detail.push(
          br(r.date) +
            ' · ' +
            label(r.name) +
            ' · ' +
            r.value +
            ' ' +
            r.unit.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ') +
            (r.delta === null
              ? ''
              : ' · Diferença para o anterior ' +
                (r.delta > 0 ? '+' : '') +
                num(r.delta) +
                ' ' +
                label(r.unit)),
        )
    }
  }
  if (!topics.length) throw Error('Sem registros')
  if (consult) {
    const focus = '(' + topics.join('|') + ')'
    rules.perguntas = {
      pattern:
        '^(Como|De que forma) posso (acompanhar|registrar|organizar) melhor ' +
        focus +
        '[?] (Quais detalhes|Que informações) (posso levar|vale a pena levar) (ao retorno|à próxima consulta)[?]$',
      slots: {},
      fallback: 'O que vale a pena registrar para a próxima consulta?',
    }
  }
  const insufficient =
    explain &&
    m.days < 2 &&
    !examSeries(readings).some((g) => g.history.some((x) => x.delta !== null)) &&
    !a.together.length
  const properties = Object.fromEntries(
    Object.entries(rules).map(([key, r]) => [key, { type: 'string', pattern: r.pattern }]),
  )
  const format = { type: 'object', additionalProperties: false, properties, required: Object.keys(rules) }
  const instruction =
    title[goal] +
    '. Redija frases naturais e variadas em primeira pessoa. Use apenas os assuntos presentes. ' +
    (consult
      ? 'Escreva duas perguntas abertas para minha consulta. '
      : explain
        ? 'Explique a leitura dos indicadores em linguagem simples. '
        : 'Sintetize as anotações com clareza. ') +
    '\n/no_think\nOs números já foram calculados. Não os copie. Deixe os marcadores literais para preenchimento posterior. Dados agregados: ' +
    JSON.stringify(facts)
  const parse = z.strictObject(
    Object.fromEntries(
      Object.entries(rules).map(([key, r]) => [key, z.string().max(400).regex(new RegExp(r.pattern, 'u'))]),
    ),
  )
  function render(value?: unknown) {
    const output = value === undefined ? null : parse.parse(value)
    const lines: string[] = []
    for (const [key, rule] of Object.entries(rules)) {
      if (key === 'perguntas') continue
      lines.push(
        output
          ? output[key].replace(/[A-Z]{3,}/g, (slot) => {
              if (!Object.hasOwn(rule.slots, slot)) throw Error('Marcador desconhecido')
              return rule.slots[slot]
            })
          : rule.fallback,
      )
    }
    if (insufficient) lines.push('Ainda não há registros comparáveis para explicar uma evolução.')
    return [
      title[goal],
      lines.join(' '),
      'Registros utilizados\n' + detail.join('\n'),
      consult ? 'Perguntas para a consulta\n' + (output?.perguntas ?? rules.perguntas.fallback) : '',
      'Dias sem anotações não indicam ausência de sintomas. Este resumo não substitui avaliação profissional.',
    ]
      .filter(Boolean)
      .join('\n\n')
  }
  return {
    prompt: { format, instruction },
    facts,
    detail,
    insufficient,
    fallback: render(),
    validate: (value: unknown) => {
      if (value === undefined) throw Error('Sem resposta')
      return render(value)
    },
  }
}
