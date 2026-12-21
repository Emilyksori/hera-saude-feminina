const fits = () =>
  cy.document().should((doc) => {
    expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth)
    for (const node of doc.querySelectorAll('.insPanel,#insBody,.insCards article,dialog[open]'))
      expect(node.scrollWidth, node.className).to.be.at.most(node.clientWidth + 1)
  })
const open = () => {
  cy.request('/api/health/db').its('body.test').should('eq', true)
  cy.viewport(1250, 980)
  cy.visit('/#demo')
  cy.get('.insTop').should('contain', 'Ambiente de demonstração — dados sintéticos')
  cy.get('#insMap path').should('have.length', 27)
}
it('INS · visão geral, teclado, mapa e seleção de município', () => {
  open()
  cy.get('.insCards article:first-child').should(($card) => {
    const card = $card[0]
    const style = (element) => card.ownerDocument.defaultView.getComputedStyle(element)
    const labels = Array.from(card.querySelectorAll('small'))
    expect(labels).to.have.length(2)
    labels.forEach((label) => expect(style(label).color).to.equal(style(card).color))
  })
  cy.window().then((w) =>
    cy.writeFile(Cypress.config('screenshotsFolder') + '/insights-carregamento.json', {
      ambiente: 'Cypress Electron · demo · 1250px',
      ateMapaMs: Math.round(w.performance.now()),
      recursos: w.performance
        .getEntriesByType('resource')
        .filter((x) => x.name.includes('/api/demo/observatory') || x.name.endsWith('uf-ibge.json'))
        .map((x) => ({ caminho: new URL(x.name).pathname, ms: Math.round(x.duration) })),
    }),
  )
  cy.screenshot('insights-geral', { capture: 'viewport' })
  cy.get('[data-tab="1"]').click()
  cy.get('[data-key=metric]').select('cnes')
  cy.get('#insMap [data-uf=SP]').focus().trigger('keydown', { key: 'Enter' })
  cy.get('[data-key=uf]').should('have.value', 'SP')
  cy.get('[data-key=city]').select('355220')
  cy.get('.insHeading').should('contain', 'Sorocaba')
  cy.get('#insMap svg').scrollIntoView({ offset: { top: -145, left: 0 } })
  cy.screenshot('insights-mapa', { capture: 'viewport' })
  cy.get('[data-act=national]').click()
  cy.get('[data-key=city]').should('not.exist')
  cy.get('#insMap path').should('have.length', 27)
})
it('INS · telas, indicadores interativos e navegação móvel', () => {
  open()
  for (let i = 2; i < 10; i++) {
    cy.get('[data-tab="' + i + '"]').click()
    cy.get('#insBody h1').should('be.visible')
    fits()
  }
  cy.get('[data-tab="2"]').click()
  cy.get('.insBar summary').first().click()
  cy.get('.insBar[open]').should('contain', 'pessoas')
  cy.get('[data-menu]').click()
  for (const w of [360, 390, 768]) {
    cy.viewport(w, 840)
    fits()
    if (w === 360) {
      cy.scrollTo('top')
      cy.screenshot('insights-360', { capture: 'viewport' })
    }
  }
  cy.get('[data-menu]').should('have.attr', 'aria-expanded', 'false').click()
  cy.get('[data-tab="0"]').click()
  cy.get('#insMenu').should('not.be.visible')
  cy.get('#insMap path').should('have.length', 27)
  fits()
})
it('INS · exportações identificadas e sem registros individuais', () => {
  open()
  cy.get('[data-tab="7"]').click()
  cy.get('[data-key=month]')
    .invoke('val')
    .then((month) => {
      const file = Cypress.config('downloadsFolder') + '/HERA_Insights_DEMO_' + month + '_BR.'
      cy.get('[data-export=csv]').click()
      cy.readFile(file + 'csv')
        .should('include', 'Ambiente de demonstração')
        .and('not.include', 'userId')
        .and('include', 'Percentual de pessoas')
      cy.get('[data-export=pdf]').click()
      cy.readFile(file + 'pdf', 'latin1')
        .should('include', '%PDF-1.4')
        .and('include', 'Dados sintéticos')
      cy.get('[data-export=png]').click()
      cy.readFile(file + 'png', 'latin1').should('include', 'PNG')
    })
})
it('INS · período sem dados e exportação protegida', () => {
  open()
  cy.get('[data-date-display=month]').clear().type('01/2001{enter}')
  cy.contains('Dados insuficientes')
  cy.get('[data-tab="7"]').click()
  cy.get('[data-export=csv]').click()
  cy.readFile(Cypress.config('downloadsFolder') + '/HERA_Insights_DEMO_2001-01_BR.csv').should(
    'include',
    '"Participantes autorizadas";"";"pessoas"',
  )
})
it('INS · falha de consulta e recuperação', () => {
  cy.intercept(
    { method: 'GET', url: '**/api/demo/observatory*', times: 1 },
    { statusCode: 503, body: { error: 'Indisponível' } },
  )
  cy.visit('/#demo')
  cy.get('[role=alert]').should('contain', 'Indisponível')
  cy.contains('Tentar novamente').click()
  cy.get('.insCards article').should('have.length', 10)
})
