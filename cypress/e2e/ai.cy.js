import { enter, click, seed } from '../support/care.js'
it('AI 15 · sem registros e sem seleção não inicia geração', () => {
  enter()
  cy.get('#heraAI').should('contain', 'Escolha um período com registros')
  cy.get('#aiGenerate').should('not.exist')
})
it('AI 16 · consentimento, cancelamento e paletas com resposta simulada', () => {
  cy.intercept('GET', '**/api/ai/health', { available: true })
  cy.intercept('POST', '**/api/ai/generate', {
    delay: 1800,
    body: { source: 'ollama', text: 'RESPOSTA TARDIA' },
  })
  seed()
  click('Conferir seleção')
  cy.contains('Marque pelo menos um episódio')
  cy.get('[name=aiE1]').check()
  click('Conferir seleção')
  cy.get('#aiGenerate').should('be.disabled')
  cy.get('#aiStep').should('not.contain', 'SEGREDO').and('not.contain', 'PRIVADO')
  cy.get('#aiConsent').check()
  cy.get('[name=aiPain]').check()
  cy.get('#aiConsent').should('not.exist')
  click('Conferir seleção')
  for (const theme of [0, 1, 2, 3]) {
    cy.get('body').invoke('attr', 'data-theme', String(theme))
    for (const width of [360, 390, 430, 768, 1280]) {
      cy.viewport(width, 850)
      cy.get('#heraAI').should((el) => {
        expect(el[0].scrollWidth).to.be.at.most(el[0].clientWidth + 1)
        const root = el[0].ownerDocument.documentElement
        expect(root.scrollWidth).to.be.at.most(root.clientWidth)
      })
      if (width === [360, 390, 430, 1280][theme] || (width === 768 && theme === 2)) {
        cy.get('#heraAI').scrollIntoView({ offset: { top: -80, left: 0 } })
        cy.screenshot('ai-' + width + '-tema-' + theme, { capture: 'viewport' })
      }
    }
  }
  cy.get('#aiConsent').check()
  cy.get('#aiGenerate').click()
  cy.contains('#aiProgress button', 'Cancelar').click()
  cy.contains('Geração cancelada')
  cy.wait(2000)
  cy.get('#aiText').should('not.exist')
})
it('AI 17 · indisponibilidade simulada identificada e descarte do rascunho', () => {
  cy.intercept('GET', '**/api/ai/health', { available: false })
  cy.intercept('POST', '**/api/ai/generate', {
    source: 'care',
    reason: 'offline',
    text: 'Simulação por regras',
  })
  seed()
  cy.contains('IA indisponível')
  cy.get('[name=aiX0]').check()
  click('Conferir seleção')
  cy.get('#aiConsent').check()
  cy.get('#aiGenerate').click()
  cy.contains('Resumo por regras do HERA Care')
  cy.get('#aiText').should('have.value', 'Simulação por regras')
  click('Descartar')
  cy.get('#aiText').should('not.exist')
})
