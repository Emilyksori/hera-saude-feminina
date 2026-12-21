import '../support/care.js'

for (const [phase, mode, secondary, heading] of [
  ['Gestação', 1, 'Pré-natal', 'Caderneta digital'],
  ['Pós-parto', 2, 'Recuperação', 'Recuperação'],
  ['Menopausa', 3, 'Sintomas', 'Sintomas e sensações'],
]) {
  it('jornada de ' + phase + ' mantém a fase após recarga', () => {
    cy.get('button[aria-label="Configurações"]').first().click()
    cy.intercept('PATCH', '**/api/state').as('savePhase')
    cy.get('#prefs').contains('button', new RegExp('^' + phase + '$')).click()
    cy.wait('@savePhase').its('response.statusCode').should('eq', 200)
    cy.reload()
    cy.request('/api/state').its('body.preferences.mode').should('eq', mode)
    cy.contains('nav[aria-label="Principal"] button', new RegExp('^' + phase + '$')).click()
    cy.contains('nav[aria-label="Navegação da fase"] button', new RegExp('^' + secondary + '$')).click()
    cy.contains('h2, h3', new RegExp('^' + heading + '$')).should('be.visible')
  })
}
