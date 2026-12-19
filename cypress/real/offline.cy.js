import { click, seed } from '../support/care.js'
it('AI 19 · Care e Passaporte funcionam sem acesso ao Ollama', () => {
  seed()
  cy.get('#aiHealth').should('contain', 'IA indisponível')
  cy.get('[name=aiE1]').check()
  cy.get('[name=aiPain]').check()
  click('Conferir seleção')
  cy.get('#aiConsent').check()
  cy.get('#aiGenerate').click()
  cy.get('#aiProgress').should('contain', 'Resumo por regras do HERA Care')
  cy.get('#aiText').should((el) => expect(el.val()).to.include('0/10').and.not.include('Cansaço'))
  click('Levar ao Passaporte')
  cy.get('#consultationDraft').should((el) =>
    expect(el.val()).to.include('Resumo por regras').and.not.include('gerado por IA'),
  )
  cy.request('/api/care/summary').its('body.now.episodes').should('eq', 2)
})
