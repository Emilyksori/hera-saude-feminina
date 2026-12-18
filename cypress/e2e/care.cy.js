const click = (t) => cy.contains('button', t).click()
const request = (path, body, method = 'POST') =>
  cy.request({
    url: '/api/' + path,
    method,
    body,
    headers: { 'X-Hera': '1', Origin: Cypress.config('baseUrl') },
    log: false,
  })
let credentials
beforeEach(() => {
  credentials = { email: crypto.randomUUID() + '@example.com', password: crypto.randomUUID() }
  cy.request('/api/health/db').its('body.test').should('eq', true)
  request('register', {
    ...credentials,
    accepted: true,
    insights: false,
    profile: { name: 'Teste', nick: 'Care', birth: '', city: '', photo: '' },
    preferences: {
      theme: 2,
      goals: [],
      mode: 0,
      settings: {
        order: [0, 1, 2],
        cycle: null,
        method: 'Não informado',
        since: '',
        due: '',
        delivery: '',
        prep: {},
        plan: 0,
        saved: [],
        tasks: [],
        blocks: [0, 1, 2, 3],
      },
    },
  })
  cy.viewport(360, 850)
  cy.visit('/')
})
afterEach(() => {
  cy.request('/api/health/db').its('body.test').should('eq', true)
  request('account', { password: credentials.password }, 'DELETE')
})
const enter = () => click('Ver análise completa')
function seed() {
  cy.request('/api/state').then(({ body: { revision, userId, today: date } }) => {
    const event = {
      id: 1,
      date,
      type: 'Cólica',
      pain: '0',
      duration: '2',
      phase: 0,
      mood: '',
      impact: 'Faltei à aula',
      flow: '',
      note: 'SEGREDO',
      text: 'PRIVADO',
    }
    const test = { date, name: 'Glicose', value: '4,5', unit: 'mmol/L', ref: 'Conforme laudo' }
    return request(
      'state',
      {
        revision,
        userId,
        events: [event, { ...event, type: 'Cansaço', id: 2, pain: '10', phase: null }],
        periods: [date],
        exams: [test, { ...test, name: 'HDL', value: '11', unit: 'mg/dL' }],
        medications: [
          { date, name: 'Item A' },
          { date, name: 'Item B' },
        ],
        docs: [{ date, name: 'Documento A', category: 'Exame', text: 'TEXTO OCR', structured: true }],
      },
      'PATCH',
    )
  })
  cy.reload()
  enter()
  cy.get('#careData').should('contain', '2 episódios em 1 dia')
}
it('Care vazio, falha recuperável, filtro personalizado e retorno aos sete dias', () => {
  cy.intercept(
    { url: '**/api/care/summary*', times: 1 },
    { statusCode: 503, body: { error: 'Indisponível' } },
  )
  enter()
  click('Tentar novamente')
  cy.contains('Seu diário está vazio')
  cy.get('#carePeriod').select('custom')
  cy.get('[name=careStart]').type('2024-02-29')
  cy.get('[name=careEnd]').type('2024-03-01')
  click('Aplicar')
  cy.contains('29/02/2024 a 01/03/2024')
  cy.get('#carePeriod').select('7d')
  cy.contains('Ainda não há registros de hoje')
})
it('Care abre registros, compara leituras e cabe nas cinco larguras e quatro paletas', () => {
  seed()
  cy.contains('summary', 'Glicose').click()
  cy.contains('Referência do laboratório')
  cy.contains('.careBar', 'Cólica').click()
  cy.get('dialog[open]').should('contain', 'Cólica').and('not.contain', 'Cansaço')
  cy.get('dialog [aria-label=Fechar]').click()
  cy.scrollTo('top')
  for (const theme of [0, 1, 2, 3]) {
    cy.get('body').invoke('attr', 'data-theme', String(theme))
    for (const width of [360, 390, 430, 768, 1280]) {
      cy.viewport(width, 850)
      cy.document().should((doc) => {
        const root = doc.documentElement
        expect(root.scrollWidth).to.be.at.most(root.clientWidth)
        for (const item of doc.querySelectorAll('.care .card'))
          expect(item.scrollWidth).to.be.at.most(item.clientWidth + 1)
      })
      if (width === [360, 390, 430, 1280][theme] || (width === 768 && theme === 2))
        cy.screenshot('care-' + width + '-tema-' + theme, { capture: 'viewport' })
    }
  }
})
it('Care exporta apenas a seleção revisada e descarta o rascunho se a seleção mudar', () => {
  seed()
  click('Escolher registros')
  cy.get('#episodes input:checked').should('have.length', 0)
  for (const key of ['e1', 'pain', 'impact', 'med0', 'x0', 'doc0']) cy.get('[name=' + key + ']').check()
  cy.get('#question').type('Pergunta teste')
  click('Gerar resumo editável')
  cy.get('#consultationDraft')
    .should((el) => {
      expect(el.val()).to.include('Dor 0/10').and.include('Pergunta teste')
    })
    .type('{end} REVISTO')
  click('Baixar PDF')
  cy.readFile(Cypress.config('downloadsFolder') + '/HERA_Passaporte.pdf', 'latin1')
    .should('include', 'REVISTO')
    .and('include', '4,5 mmol/L')
    .and('include', 'Item A')
    .and('include', 'Documento A')
    .and('not.include', 'Item B')
    .and('not.include', 'SEGREDO')
    .and('not.include', 'PRIVADO')
    .and('not.include', 'HDL')
    .and('not.include', 'TEXTO OCR')
  cy.get('[name=x0]').uncheck()
  cy.get('#consultationDraft').should('not.exist')
  cy.get('#preview').should('not.contain', 'Glicose')
})
it('Care registra a fase do episódio e mantém o zero após recarregar', () => {
  enter()
  cy.get('#careData').contains('button', 'Registrar sintomas').click()
  cy.get('dialog [name=phase]').select('Pós-parto')
  cy.get('dialog [name=pain]').type('0')
  click('Salvar registro')
  cy.get('#careData').should('contain', '1 episódio em 1 dia')
  cy.reload()
  enter()
  cy.contains('summary', 'Por fase da vida').click()
  cy.contains('Pós-parto · 1 episódio em 1 dia')
  cy.contains('.careBar', '0/10')
})
