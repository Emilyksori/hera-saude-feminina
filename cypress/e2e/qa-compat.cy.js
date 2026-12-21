it('CT-LAYOUT-EXT · entrada e formulário nas larguras complementares', () => {
  cy.request('/api/health/db').its('body.test').should('eq', true)
  cy.visit('/')
  for (const width of [375, 1920]) {
    cy.viewport(width, 900)
    cy.contains('button', 'Já tenho uma conta').should('be.visible').click()
    cy.get('input[type=email]:visible').should('be.visible')
    cy.get('input[type=password]:visible').should('be.visible')
    cy.contains('button', /^Entrar$/).should('be.visible')
    cy.document().should(({ documentElement }) => {
      expect(documentElement.scrollWidth).to.be.at.most(documentElement.clientWidth)
    })
    cy.reload()
    cy.contains('button', 'Já tenho uma conta').should('be.visible')
  }
})
