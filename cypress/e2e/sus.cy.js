import { click, seed } from '../support/care.js'
const dateField = (name) => cy.get('dialog [data-date-display="' + name + '"]')
const field = (name) => cy.get('dialog [name="' + name + '"]')
const save = () => cy.get('dialog form.susForm button.btn').click()
const enter = () => cy.get('header nav').contains('button', 'SUS').click()
const fits = () =>
  cy.document().should((doc) => {
    expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth)
    for (const item of doc.querySelectorAll('.susPage .card,dialog[open],.susMenu'))
      expect(item.scrollWidth).to.be.at.most(item.clientWidth + 1)
  })
const newJourney = () => {
  click('Nova jornada')
  field('title').type('Jornada sintética')
  field('specialty').type('Especialidade teste')
  field('unit').type('Unidade de teste')
  field('note').type('SEGREDOJORNADA')
  field('next').type('Confirmar horário')
  click('Novo item')
  cy.get('.susTask [maxlength]').type('Levar lista')
}
const addStep = () => {
  click('Registrar etapa')
  field('kind').select('Consulta')
  field('name').type('Minha consulta')
  dateField('requested').clear().type('28/02/2024')
  cy.contains('dialog summary', 'Já agendou').click()
  dateField('scheduled').clear().type('01/03/2024')
  dateField('reminder').clear().type('29/02/2024')
  save()
  cy.get('.susLine').should('contain', 'Agendado')
}
it('SUS 14 · busca manual, localização negada, distância, mapa e filtros', () => {
  const sample = {
    id: '0000001',
    name: 'Unidade de teste',
    kinds: ['UBS'],
    area: 'Árvores',
    point: [-22, -44],
    address: '',
    phone: '',
    shift: '',
    services: [],
  }
  cy.intercept('GET', '**/api/sus/cities', {
    summary: { date: '2026-01-01' },
    cities: [
      { id: '000001', name: 'Cidade Teste', uf: 'SP' },
      { id: '000002', name: 'Outra', uf: 'SC' },
    ],
  })
  cy.intercept('GET', '**/api/sus/units*', {
    units: [sample, { ...sample, id: '0000002', area: '', name: 'Teste B', point: null, kinds: ['CAPS'] }],
  })
  cy.intercept('POST', '**/api/sus/favorites', { active: true })
  cy.window().then((w) =>
    cy
      .stub(w.navigator.geolocation, 'getCurrentPosition')
      .callsFake((ok, fail) => fail({ code: 1 }))
      .as('gps'),
  )
  enter()
  click('Encontrar unidade')
  field('uf').select('SP')
  field('town').should('have.value', '').select('Cidade Teste')
  click('Buscar unidades')
  cy.contains('article', 'Teste B')
    .should('not.contain', 'Telefone')
    .and('not.contain', 'Turno')
    .find('a')
    .should('not.exist')
  cy.get('@gps').should('not.have.been.called')
  cy.contains('summary', 'Calcular distância').click()
  click('Usar minha localização')
  cy.contains('indisponível ou negada')
  cy.get('@gps').then((gps) => {
    gps.callsFake((ok) => ok({ coords: { latitude: -22, longitude: -44 } }))
  })
  click('Usar minha localização')
  cy.get('#unit0').should('contain', '0 km em linha reta')
  click('Limpar localização')
  cy.get('#unit0').should('not.contain', 'km em linha reta')
  field('lat').type('-22')
  field('lon').type('-44,1')
  click('Aplicar coordenadas')
  cy.get('#unit0').should('contain', '10,3 km')
  field('area').type('arvores')
  field('kind').select('CAPS')
  cy.contains('Nenhuma unidade encontrada')
  field('kind').select('UBS')
  cy.contains('summary', 'Mapa das unidades').click()
  cy.get('.mapPin').click()
  cy.get('#unit0 a').should(
    'have.attr',
    'href',
    'https://www.google.com/maps/dir/?api=1&destination=-22%2C-44',
  )
  click('Favoritar unidade')
  cy.contains('Remover dos favoritos')
  cy.get('#unit0').scrollIntoView({ offset: { top: -60, left: 0 } })
  cy.screenshot('sus-localiza', { capture: 'viewport' })
  fits()
})
it('SUS 15 · fonte indisponível, direitos e conta vazia', () => {
  cy.intercept('GET', '**/api/sus/cities', { statusCode: 503, body: {} })
  enter()
  cy.contains('Comece quando precisar')
  click('Encontrar unidade')
  cy.contains('Catálogo indisponível')
  cy.get('dialog [aria-label=Fechar]').click()
  click('Direitos e programas')
  cy.get('dialog details a')
    .should('have.length', 8)
    .each((a) => {
      expect(a.attr('href')).to.match(/^https:\/\/www.gov.br\/saude\//)
      expect(a.attr('rel')).to.include('noreferrer')
    })
  cy.get('dialog input').should('not.exist')
})
it('SUS 16 · jornada, lista, edição, espera, pós-consulta e retorno vinculado', () => {
  enter()
  newJourney()
  save()
  cy.contains('Pendente · Levar lista')
  click('Editar jornada')
  cy.get('.susTask input[type=checkbox]').check()
  field('title').type(' revisada')
  save()
  cy.contains('Concluído · Levar lista')
  addStep()
  click('Minha espera')
  cy.get('#susContent')
    .should('contain', '28/02/2024')
    .and('contain', '29/02/2024')
    .and('contain', 'Unidade de teste')
  click('Ver jornada')
  click('Após a consulta')
  dateField('attended').clear().type('01/03/2024')
  field('guidance').type('Registro sintético')
  field('exams').type('Pedido teste')
  field('referral').type('Encaminhamento teste')
  field('prescribed').type('Texto teste')
  field('pending').type('Levar documento')
  dateField('returnDate').clear().type('08/03/2024')
  save()
  cy.get('.susLine').should('contain', 'Realizado').and('contain', 'Texto teste')
  click('Criar retorno')
  field('scheduled').should('have.value', '2024-03-08')
  save()
  cy.contains('Após Minha consulta')
  click('Minha espera')
  cy.contains('2 dias de espera')
  cy.get('#susContent button').contains('Ver jornada').click()
  click('Finalizar')
  click('Confirmar')
  cy.get('#susContent .tag').should('contain', 'Finalizada')
  click('Arquivar')
  click('Confirmar')
  cy.get('#susContent .tag').should('contain', 'Arquivada')
  cy.reload()
  enter()
  click('Arquivadas')
  cy.contains('Jornada sintética revisada')
  click('Abrir jornada')
  click('Reabrir')
  click('Confirmar')
  cy.contains('Registrar etapa')
})
it('SUS 17 · seleção, consulta sem IA, revisão e PDF privado', () => {
  seed()
  enter()
  newJourney()
  cy.contains('summary', 'Associar sintomas').click()
  field('ev1').check()
  field('ex0').check()
  save()
  cy.contains('Registros associados (2)')
  click('Revisar no Passaporte')
  cy.get('[name=e1],[name=x0]').should('be.checked')
  cy.get('[name=e2],[name=x1]').should('not.be.checked')
  cy.get('[name=note]').should('not.exist')
  for (const n of ['frequency', 'pain', 'duration', 'impact', 'med0']) cy.get('[name=' + n + ']').check()
  cy.get('#allergies').type('Alergia teste')
  cy.get('#moreInfo').type('Levar documentos')
  cy.get('#question').type('Minha pergunta')
  click('Gerar resumo editável')
  cy.get('#consultationDraft')
    .should((el) => {
      const t = el.val()
      for (const text of [
        'Episódios: 1',
        '0/10',
        '2 h',
        'Faltei',
        '4,5 mmol/L',
        'Item A',
        'Alergia teste',
        'Levar documentos',
        'Minha pergunta',
      ])
        expect(t).to.include(text)
      for (const text of ['HDL', 'SEGREDO', 'PRIVADO', 'Cansaço', 'Item B']) expect(t).not.to.include(text)
    })
    .type('{end} REVISAOSUS')
  click('Baixar PDF')
  cy.readFile(Cypress.config('downloadsFolder') + '/HERA_Passaporte.pdf', 'latin1')
    .should('include', 'REVISAOSUS')
    .and('include', 'Alergia teste')
    .and('not.include', 'SEGREDO')
  click('Minha jornada SUS')
  click('Abrir jornada')
  click('Preparar com HERA AI')
  cy.get('#aiGoal').should('have.value', 'consultation')
  cy.get('[name=aiE1],[name=aiX0]').should('be.checked')
  cy.get('[name=aiE2],[name=aiX1]').should('not.be.checked')
  click('Conferir seleção')
  cy.get('#aiConsent').should('not.be.checked')
})
it('SUS 18 · quatro paletas e cinco larguras no painel e na linha do tempo', () => {
  enter()
  newJourney()
  save()
  cy.contains('Registrar etapa')
  addStep()
  for (const theme of [0, 1, 2, 3]) {
    cy.get('body').invoke('attr', 'data-theme', String(theme))
    for (const width of [360, 390, 430, 768, 1280]) {
      cy.viewport(width, 850)
      fits()
      if (theme === 0) {
        cy.contains('h2', 'Linha do tempo').should('have.css', 'color', 'rgb(255, 247, 239)')
        cy.contains('button', 'Todas as jornadas').should('have.css', 'color', 'rgb(255, 247, 239)')
      }
      if (width === [360, 390, 430, 1280][theme] || (width === 768 && theme === 2)) {
        cy.get('.susLine').scrollIntoView({ offset: { top: -75, left: 0 } })
        cy.screenshot('sus-' + width + '-tema-' + theme, { capture: 'viewport' })
      }
    }
  }
  click('Todas as jornadas')
  cy.contains('Abrir jornada')
  for (const theme of [0, 1, 2, 3]) {
    cy.get('body').invoke('attr', 'data-theme', String(theme))
    for (const width of [360, 390, 430, 768, 1280]) {
      cy.viewport(width, 850)
      fits()
      if (theme === 0) cy.contains('h2', 'Minhas jornadas').should('have.css', 'color', 'rgb(255, 247, 239)')
    }
  }
  cy.viewport(390, 850)
  cy.scrollTo('top')
  cy.screenshot('sus-painel', { capture: 'viewport' })
})
it('SUS 19 · acompanhamento rápido preservado, sem inventar a solicitação', () => {
  enter()
  click('Adicionar')
  field('name').type('Anterior')
  cy.get('dialog form button[type=submit], dialog form button.btn:not([type])').click()
  click('Usar como início de jornada')
  field('title').should('have.value', 'Anterior')
  save()
  cy.contains('Registre a necessidade inicial')
  click('Minha espera')
  cy.contains('Sem solicitações')
  cy.reload()
  enter()
  cy.get('.susPage button.line').should('contain', 'Anterior')
  cy.get('#susContent').should('contain', 'Anterior')
})
it('Prazos SUS · pedido informado aparece na etapa e em Minha espera', () => {
  cy.viewport(360, 800)
  enter()
  newJourney()
  save()
  click('Registrar etapa')
  field('kind').select('Exame')
  field('name').type('Exame sintético')
  dateField('requested').clear().type('01/01/2024')
  field('oncologyRequest').check()
  fits()
  save()
  cy.get('.susLine').should('contain', 'Prazo informado ultrapassado')
  click('Minha espera')
  cy.contains('Prazo informado ultrapassado').should('be.visible')
  cy.viewport(390, 850)
  fits()
})

it('Ouvidoria · revisa, copia e exclui observações por padrão', () => {
  enter()
  newJourney()
  save()
  click('Registrar etapa')
  field('kind').select('Exame')
  field('name').type('Exame sintético')
  field('note').type('OBSERVAÇÃO PRIVADA')
  save()
  click('HERA Barreiras')
  field('b1').check()
  click('Salvar respostas')
  cy.get('dialog [aria-label=Fechar]').click()
  cy.window().then((w) => cy.stub(w.navigator.clipboard, 'writeText').resolves().as('copyReport'))
  click('Preparar relato para a ouvidoria')
  field('report').invoke('val').should('include', 'Transporte').and('not.include', 'OBSERVAÇÃO PRIVADA')
  field('includeReportNote').should('not.be.checked')
  field('report').type('{end} Texto revisado.')
  click('Copiar texto')
  cy.get('@copyReport')
    .should('have.been.calledOnce')
    .its('firstCall.args.0')
    .should('include', 'Texto revisado.')
    .and('not.include', 'OBSERVAÇÃO PRIVADA')
  field('includeReportNote').check()
  field('reportNote').should('be.visible')
  click('Copiar texto')
  cy.get('@copyReport').its('lastCall.args.0').should('include', 'OBSERVAÇÃO PRIVADA')
  cy.contains('a', 'Fala.BR').should('have.attr', 'href', 'https://falabr.cgu.gov.br/')
  fits()
})

it('Prazos SUS · marcador da linha do tempo é uma bolinha', () => {
  cy.viewport(390, 850)
  enter()
  newJourney()
  save()
  click('Registrar etapa')
  field('kind').select('Exame')
  field('name').type('Exame sintético')
  save()
  cy.get('.susLine li > .icon').then(($icon) => {
    const { width, height } = $icon[0].getBoundingClientRect()
    expect(width).to.eq(14)
    expect(height).to.eq(14)
  })
})

it('Calendário · baixa evento genérico e só inclui detalhes por escolha', () => {
  cy.viewport(360, 800)
  enter()
  newJourney()
  save()
  click('Registrar etapa')
  field('kind').select('Exame')
  field('name').type('Exame sintético')
  dateField('reminder').clear().type('15/01/2099')
  save()
  cy.window().then((w) => {
    cy.stub(w.URL, 'createObjectURL').as('calendarFile').returns('#')
  })
  click('Adicionar ao calendário')
  field('calendarUnit').should('not.be.checked')
  fits()
  click('Baixar arquivo de calendário')
  cy.get('@calendarFile')
    .its('lastCall.args.0')
    .then((blob) => blob.text())
    .should('include', 'DTSTART;VALUE=DATE:20990115')
    .and('include', 'SUMMARY:Compromisso de saúde — HERA')
    .and('not.include', 'Unidade de teste')
    .and('not.include', 'Exame sintético')
  field('calendarUnit').check()
  click('Baixar arquivo de calendário')
  cy.get('@calendarFile')
    .its('lastCall.args.0')
    .then((blob) => blob.text())
    .should('include', 'Unidade de teste')
})
