import '../support/care.js'

it('consulta farmácias no Bloom por estado, município e bairro', () => {
  cy.viewport(390, 844)
  cy.contains('nav[aria-label="Principal"] button', /^Bloom$/).click()
  cy.contains('button', /Receber apoio/).click()
  const form = '#bloomCityForm'
  cy.get(form + ' [name=uf]').find('option').should('have.length', 28)
  cy.get(form + ' [name=uf]').select('RJ')
  cy.get(form + ' [name=town]').select('Rio de Janeiro')
  cy.get('#bloomLocalSources').should('contain', 'Rio de Janeiro')
  cy.get(form + ' [name=neighborhood]').find('option').should('have.length.greaterThan', 2)
  cy.get(form + ' [name=neighborhood]').select(1)
  cy.get('#bloomLocalSources li').first().should('be.visible')
  cy.get(form + ' [name=uf]').select('AM')
  cy.get(form + ' [name=town]').should('have.value', '').select('Manaus')
  cy.get('#bloomLocalSources').should('contain', 'Manaus').and('not.contain', 'Rio de Janeiro')
})
