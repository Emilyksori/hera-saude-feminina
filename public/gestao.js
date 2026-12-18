const states = [
  ['AC', 0, 50, 195, '12,169 57,183 116,194 85,211 57,212 52,202 34,209'],
  [
    'AM',
    0,
    116,
    128,
    '12,169 32,141 48,136 56,88 47,72 76,71 85,86 109,78 137,102 173,91 190,141 169,181 155,174 131,175 116,194 57,183',
  ],
  ['RR', 0, 137, 64, '100,37 121,40 146,26 151,13 161,27 155,54 173,91 137,102 109,78 116,55'],
  ['RO', 0, 146, 202, '116,194 131,175 155,174 169,181 165,206 181,211 176,234 152,230 137,218 117,211'],
  ['AP', 0, 250, 63, '216,53 242,54 261,19 270,50 287,66 265,91 250,81'],
  [
    'PA',
    0,
    224,
    130,
    '155,54 179,66 209,59 216,53 250,81 265,91 293,86 319,102 300,139 282,161 270,198 206,194 169,181 190,141 173,91',
  ],
  ['TO', 0, 290, 198, '282,161 300,139 304,160 310,177 324,205 309,222 274,219 270,198'],
  ['MA', 1, 323, 135, '319,102 341,116 367,117 358,148 336,157 329,177 310,177 304,160 300,139'],
  [
    'PI',
    1,
    351,
    172,
    '367,117 379,115 372,158 389,176 372,195 349,200 324,205 310,177 329,177 336,157 358,148',
  ],
  ['CE', 1, 399, 141, '379,115 399,117 426,134 411,156 409,168 389,176 372,158'],
  ['RN', 1, 441, 145, '426,134 452,137 461,154 430,154 411,156'],
  ['PB', 1, 444, 164, '411,156 430,154 461,154 464,169 443,172 425,166 409,168'],
  ['PE', 1, 418, 181, '389,176 409,168 425,166 443,172 464,169 459,186 432,191 408,185 395,191 372,195'],
  ['AL', 1, 437, 198, '408,185 432,191 459,186 441,208 429,203'],
  ['SE', 1, 417, 213, '408,185 429,203 441,208 421,226 410,213'],
  [
    'BA',
    1,
    373,
    232,
    '324,205 349,200 372,195 395,191 408,185 410,213 421,226 406,236 399,272 390,299 379,282 371,267 346,261 324,269 316,248 309,222',
  ],
  [
    'MT',
    2,
    221,
    232,
    '169,181 206,194 270,198 274,219 264,243 250,266 239,279 215,271 190,271 190,249 176,234 181,211 165,206',
  ],
  [
    'MS',
    2,
    234,
    310,
    '190,271 215,271 239,279 260,284 274,299 255,333 241,350 227,345 220,327 199,325 194,307',
  ],
  [
    'GO',
    2,
    284,
    260,
    '274,219 309,222 316,248 324,269 312,284 296,280 274,299 260,284 239,279 250,266 264,243',
  ],
  [
    'MG',
    3,
    340,
    303,
    '324,269 346,261 371,267 379,282 390,299 378,321 364,329 334,340 319,325 314,309 274,299 296,280 312,284',
  ],
  ['ES', 3, 389, 316, '390,299 399,309 387,333 378,321'],
  ['SP', 3, 294, 336, '274,299 314,309 319,325 334,340 328,349 298,365 284,353 255,350 241,350 255,333'],
  ['RJ', 3, 361, 342, '334,340 364,329 378,321 387,333 375,346 357,348 328,349'],
  ['PR', 4, 265, 368, '241,350 255,350 284,353 298,365 286,385 258,379 238,387 223,379 230,363'],
  ['SC', 4, 268, 394, '238,387 258,379 286,385 284,403 267,413 255,402 232,398'],
  ['RS', 4, 235, 424, '232,398 255,402 267,413 247,441 219,468 225,449 198,431 210,416'],
  ['DF', 2, 305, 254, '295,246 314,246 314,262 295,262'],
]

function coverageMap() {
  return card(
    '<h2>Brasil por estado</h2><svg class="br" viewBox="0 0 475 480" aria-label="Mapa esquemático do Brasil. Filtros disponíveis em São Paulo.">' +
      states
        .map(
          ([uf, z, x, y, poly]) =>
            '<g><polygon stroke="white" points="' +
            poly +
            '" fill="' +
            (uf === 'SP' ? '#be2362' : '#e5f4f1') +
            '"/><text fill="' +
            (uf === 'SP' ? 'white' : '#154448') +
            '" text-anchor="middle" x="' +
            x +
            '" y="' +
            y +
            '">' +
            uf +
            '</text></g>',
        )
        .join('') +
      '</svg><small>Rosa indica a cobertura dos filtros municipais. Limites ilustrativos, sem escala.</small>',
  )
}
let territory = 'Sorocaba',
  periodIndex = today.slice(0, 7)
async function management() {
  document.body.dataset.theme = 2
  $('header').innerHTML =
    '<div class="bar">' +
    btn(logo + 'HERA', 'management()', 'brand') +
    btn('Minha conta', 'securityPanel()', 'pill') +
    btn('Sair', 'leave()', 'pill') +
    '</div>'
  main.innerHTML =
    title('HERA Insights', 'Atividade autorizada · Dados da HERA, sem vínculo oficial com o SUS') +
    card(
      form(
        sel('Território', 'territory', ['Sorocaba', 'Campinas', 'São Paulo'], territory) +
          field('Mês', 'month', periodIndex, 'month', 'required'),
        'applyInsights',
        'Consultar',
      ) +
        link(
          'Ver Sorocaba',
          'applyInsights({territory:"Sorocaba",month:periodIndex})'.replaceAll('"', '&quot;'),
        ),
    ) +
    '<br><div class="grid viz">' +
    coverageMap() +
    '<div id="stats" class="stack"></div></div>'
  const panel = $('#stats')
  try {
    const { counts } = await api('insights?' + new URLSearchParams({ month: periodIndex, territory }))
    panel.innerHTML = card(
      '<h2>' +
        esc(territory) +
        ' · ' +
        esc(periodIndex) +
        '</h2>' +
        (counts
          ? bars([
              ['Com registros', counts.active],
              ...(counts.recurring === null ? [] : [['Mais de um dia', counts.recurring]]),
            ])
          : '<p>Sem dados suficientes para este período.</p>') +
        '<small>Participantes por mês. Contagens arredondadas para baixo em grupos de 5. Grupos com menos de 10 pessoas e recortes que os revelem são omitidos.</small>' +
        (counts ? btn('Exportar CSV', 'exportStats()', 'pill') : ''),
    )
    panel.dataset.csv = counts
      ? [
          'Cidade,Mês,Participantes,Mais de um dia',
          [territory, periodIndex, counts.active, counts.recurring ?? ''].join(','),
        ].join('\n')
      : ''
  } catch (e) {
    panel.textContent = e.message
  }
}
function applyInsights(x) {
  territory = x.territory
  periodIndex = x.month
  management()
}
function exportStats() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + $('#stats').dataset.csv], { type: 'text/csv' }))
  a.download = 'HERA_insights.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
if (location.hash.startsWith('#reset=')) authScreen(9)
else bootstrap()
