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
const enter = () => {
  cy.get('.home14-more > summary').click()
  return click('Ver análise completa')
}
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
export { enter, click, seed }
