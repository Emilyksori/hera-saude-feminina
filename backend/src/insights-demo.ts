import { monthsBefore, kinds, type Participant } from './indicator-engine.js'

// Sem Prisma, contas ou dados externos. O índice municipal público é a única entrada territorial.
export function synthetic(places: Map<string, string>, now: string, size = 10000, seed = 707) {
  if (!Number.isInteger(size) || size < 1 || size > 10000) throw RangeError('Amostra inválida')
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pick = (n: number) => Math.floor(random() * n)
  const states = [...new Set(places.values())].sort()
  const cities = states.map((uf) =>
    [...places]
      .filter(([, state]) => state === uf)
      .map(([code]) => code)
      .sort(),
  )
  const day = (m: string, d: number) => m + '-' + String(d).padStart(2, '0')
  const add = (s: string, n: number) => new Date(Date.parse(s) + n * 86400000).toISOString().slice(0, 10)
  const answers = () =>
    Array.from({ length: 5 }, () => ['Sim', 'Não', 'Não', '', 'Prefiro não responder'][pick(5)])
  const month = now.slice(0, 7)
  const population: Participant[] = []
  for (let i = 0; i < size; i++) {
    const state = i < states.length ? i : random() < 0.32 ? pick(5) : pick(states.length),
      options = cities[state]
    const city = options[pick(Math.min(3, options.length))]
    const age = pick(6),
      phase = age === 5 ? 3 : age === 0 ? 0 : age >= 4 ? (pick(2) ? 3 : 4) : [0, 0, 1, 2, 4][pick(5)]
    const scopes = ['waits', 'symptoms', 'barriers', 'place', 'age', 'phase', 'dignity'].filter(
      () => random() < 0.83,
    )
    const p: Participant = {
      since: monthsBefore(month, 12) + '-01',
      city,
      age,
      scopes,
      events: [],
      requests: [],
      reports: [],
      surveys: [],
    }
    population.push(p)
    for (let back = 0; back < 12; back++) {
      const m = monthsBefore(month, back)
      if (random() > 0.52 + 0.12 * Math.sin(back)) continue
      const date = day(m, 1 + pick(28))
      if (date > now) continue
      if (random() < 0.72) {
        const type = pick(8),
          impact = pick(4)
        p.events.push({ day: date, type, phase, impact, n: 1 + pick(2) })
        const next = add(date, 2)
        if (random() < 0.43 && next <= now && next.startsWith(m))
          p.events.push({ day: next, type, phase, impact: pick(4), n: 1 })
      }
      if (random() < 0.57) {
        const wait = pick(100) < 55 ? pick(12) : pick(190) + 1
        const target = add(date, wait),
          kind = kinds[pick(4)],
          status = state % 5 === 0 ? pick(10) : 2 + pick(8)
        const closed = status < 2 ? add(date, pick(wait + 1)) : null
        p.requests.push({
          day: date,
          kind,
          specialty: pick(8),
          attended: status >= 2 && status < 9 && target <= now ? target : null,
          closed: closed && closed <= now ? closed : null,
          outcome: closed && closed <= now ? (status ? 'Interrompida' : 'Cancelada') : null,
        })
        if (random() < 0.8) {
          const first = random() < 0.35 ? 12 : pick(14),
            choices = first < 12 && random() < 0.55 ? [first, (first + 1 + pick(11)) % 12] : [first]
          p.reports.push({ day: date, choices, answers: first === 13 ? Array(5).fill('') : answers() })
        }
      }
      if (random() < 0.4) p.surveys.push({ month: m, answers: answers() })
    }
  }
  return population
}
