import { photo, reportPDF } from '../../qa/fixtures/vision.js'
const click = (t) => cy.contains('button', t).click()
const request = (path, body, method = 'POST') =>
  cy.request({
    url: '/api/' + path,
    method,
    body,
    headers: { 'X-Hera': '1', Origin: Cypress.config('baseUrl') },
    log: false,
  })
const select = (contents, fileName = 'laudo.pdf', mimeType = 'application/pdf') => {
  click('Escanear documento')
  cy.get('dialog input[multiple]').selectFile({ contents, fileName, mimeType }, { force: true })
}
const row = (i) => cy.get('#vRows .vResult', { timeout: 60000 }).eq(i)
const close = () => cy.get('dialog [aria-label=Fechar]').click()
const saved = () => cy.window().should((w) => expect(w.eval('dirty')).to.eq(false))
const fits = () => {
  for (const width of [360, 390, 430, 768, 1280]) {
    cy.viewport(width, 850)
    cy.document().should((doc) => {
      const root = doc.documentElement
      expect(root.scrollWidth).to.be.at.most(root.clientWidth)
      const dialog = doc.querySelector('dialog[open]')
      if (dialog) expect(dialog.scrollWidth).to.be.at.most(dialog.clientWidth + 1)
    })
  }
}
let credentials
beforeEach(() => {
  credentials = { email: crypto.randomUUID() + '@example.com', password: crypto.randomUUID() }
  cy.request('/api/health/db').its('body.test').should('eq', true)
  request('register', {
    ...credentials,
    accepted: true,
    insights: false,
    profile: { name: 'Teste', nick: 'Vision', birth: '', city: '', photo: '' },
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
  cy.get('header nav')
    .contains('button', /^Exames$/)
    .click()
})
afterEach(() => {
  cy.request('/api/health/db').its('body.test').should('eq', true)
  request('account', { password: credentials.password }, 'DELETE')
})
it('Recolhe registros antigos e detalhes longos sem limitar a busca', () => {
  const id = crypto.randomUUID()
  const text = 'Texto fictício para conferir a expansão do laudo.\n'.repeat(12).trim()
  const docs = Array.from({ length: 6 }, (_, i) => ({
    id: crypto.randomUUID(),
    date: '2025-12-0' + (i + 1),
    category: 'Exame',
    name: 'Documento sintético ' + (i + 1),
    text: 'Documento fictício',
  }))
  const date = '2025-12-07'
  docs.push({ id, date, category: 'Exame', name: 'Laudo extenso', text, structured: true })
  const exams = [1, 2, 3, 4].map((i) => ({
    documentId: id, date, name: 'Resultado sintético ' + i, origin: 'manual', value: '1', unit: 'mg/dL', ref: '',
  }))
  cy.request('/api/state').then(({ body: { userId, revision } }) =>
    request('state', { userId, revision, docs, exams, visionReviewed: true }, 'PATCH'),
  )
  cy.reload()
  cy.get('header nav').contains('button', /^Exames$/).click()
  cy.get('.exTimelineFilters').contains('button', /^Documentos$/).click()
  cy.get('.exTimelineOlder').should('not.have.attr', 'open')
  cy.get('.exTimelineOlder summary').click()
  cy.get('.exTimelineOlder').should('have.attr', 'open')
  cy.get('.exTimelineOlder').contains('button', 'Documento sintético 1').should('be.visible')
  cy.get('.exTimelineOlder summary').click()
  cy.get('.exTimeline input[type=search]').type('Documento sintético 1')
  cy.get('.exTimelineOlder').should('have.attr', 'open')
  cy.get('.exTimelineOlder').contains('button', 'Documento sintético 1').should('be.visible')
  cy.get('.exTimeline input[type=search]').clear()
  cy.get('.exTimelineOlder').should('not.have.attr', 'open')
  cy.get('.exTimeline').contains('button', 'Laudo extenso').click()
  cy.get('dialog').contains('summary', 'Resultados vinculados').parent().should('not.have.attr', 'open')
  cy.get('dialog').contains('summary', 'Resultados vinculados').click()
  cy.get('dialog').contains('button', 'Resultado sintético 4').should('be.visible')
  cy.get('dialog').contains('summary', 'Texto do documento').parent().should('not.have.attr', 'open')
  cy.get('dialog').contains('summary', 'Texto do documento').click()
  cy.get('dialog').contains('summary', 'Texto do documento').parent().should('have.attr', 'open')
  cy.get('dialog .vOriginal').scrollIntoView().should('be.visible').and('contain', 'Texto fictício')
})
it('Vision PDF textual, revisão, persistência, gráficos e passaporte seletivo', () => {
  cy.readFile('qa/fixtures/laudo.txt').then((t) => {
    const contents = reportPDF([t, 'Resultados atuais\nGlicose 82 mg/dL\nLDL 77 mg/dL'])
    cy.writeFile('qa/fixtures/laudo.pdf', contents, null)
    select(contents)
  })
  row(8).should('contain', 'página 2')
  cy.get('#vCount').should('contain', '0 de 9')
  cy.get('[name=lab]').should('have.value', 'Aurora Sintético')
  cy.get('[name=collected]').should('have.value', '2025-12-10')
  cy.get('[name=released]').should('have.value', '2025-12-11')
  cy.get('#visionForm').then((f) => expect(f[0].checkValidity()).to.eq(false))
  cy.request('/api/state').its('body.exams').should('be.empty')
  for (const i of [0, 1, 7]) row(i).find('[name=include]').check()
  row(0).find('[name=value]').should('have.value', '4,20').clear().type('4,23')
  row(1).find('[name=value]').should('have.value', '123.45')
  row(0).find('[name=reference]').should('have.value', '3,1 a 5,5')
  row(8).contains('Remover').click()
  click('Adicionar resultado')
  row(8).find('[name=marker]').type('Glicose')
  row(8).find('[name=value]').type('4,23')
  row(8).find('[name=unit]').type('mmol/L')
  row(8).should('contain', 'Possível duplicidade')
  row(8).find('[data-date-display=examDate]').clear().type('09/12/2025')
  row(8).should('not.contain', 'Possível duplicidade')
  row(8).find('[name=value]').clear().type('3,93')
  fits()
  for (const theme of [0, 1, 2, 3]) {
    cy.get('body').invoke('attr', 'data-theme', String(theme))
    cy.viewport(360, 850)
    cy.get('dialog').should((d) => expect(d[0].scrollWidth).to.be.at.most(d[0].clientWidth + 1))
  }
  cy.get('body').invoke('attr', 'data-theme', '2')
  cy.viewport(390, 850)
  row(0).scrollIntoView()
  cy.screenshot('vision-revisao', { capture: 'viewport' })
  cy.get('[name=review]').check()
  click('Salvar na linha do tempo')
  saved()
  cy.request('/api/state').then(({ body }) => {
    expect(body.exams).to.have.length(4)
    expect(body.exams[0]).to.include({ value: '4,23', readValue: '4,20', readUnit: 'mmol/L' })
    expect(body.docs[0].text).to.eq('')
    expect(body.exams.every((e) => e.documentId === body.docs[0].id)).to.eq(true)
  })
  request('logout', {})
  request('login', credentials)
  cy.reload()
  cy.get('header nav')
    .contains('button', /^Exames$/)
    .click()
  cy.get('#vMarker').select('Glicose · mmol/L')
  cy.get('.vHistory')
    .should('contain', '4,23 mmol/L · PDF')
    .and('contain', '3,93 mmol/L · Manual')
    .and('not.contain', '82 mg/dL')
  cy.get('.vPlot circle').should('have.length', 2)
  fits()
  cy.viewport(360, 850)
  cy.get('.vChart').scrollIntoView()
  cy.screenshot('vision-evolucao', { capture: 'viewport' })
  cy.get('#vRange option').should('have.length', 5)
  cy.get('#vRange').select('30 dias')
  cy.get('.vChart').should('contain', 'Sem resultados')
  cy.get('#vRange').select('Todo o histórico')
  click('Preparar consulta')
  cy.get('[name=x0]').check()
  cy.get('[name=doc0]').should('not.be.checked')
  cy.get('#preview').should('contain', '4,23 mmol/L').and('not.contain', '123.45')
  click('Baixar PDF')
  cy.readFile(Cypress.config('downloadsFolder') + '/HERA_Passaporte.pdf', 'latin1')
    .should('include', '4,23 mmol/L')
    .and('not.include', '123.45')
    .and('not.include', 'Painel de teste')
  cy.get('header nav')
    .contains('button', /^Exames$/)
    .click()
  cy.get('.vHistory button').first().click()
  cy.get('dialog').should('contain', 'Leitura original · 4,20 mmol/L')
  click('Editar resultado')
  cy.get('dialog [name=value]').clear().type('4,25')
  cy.get('dialog input[type=checkbox]').check()
  click('Confirmar resultado')
  saved()
  cy.get('.vHistory').should('contain', '4,25 mmol/L · PDF')
  cy.get('.vHistory button').first().click()
  click('Excluir exame')
  saved()
  cy.request('/api/state').its('body.exams').should('have.length', 3)
})
it('Vision PDF digitalizado, imagem inclinada e documento ilegível', () => {
  cy.document().then((doc) => select(reportPDF([photo(doc)])))
  row(0).should('contain', 'OCR').find('[name=value]').should('have.value', '85')
  close()
  cy.document().then((doc) =>
    select(
      Cypress.Buffer.from(photo(doc, 6).toDataURL('image/jpeg').split(',')[1], 'base64'),
      'inclinado.jpg',
      'image/jpeg',
    ),
  )
  row(0).find('[name=value]').should('have.value', '85')
  cy.get('.vPages').should('contain', 'alinhada')
  close()
  cy.document().then((doc) =>
    select(
      Cypress.Buffer.from(photo(doc, 0, true).toDataURL('image/webp').split(',')[1], 'base64'),
      'branco.webp',
      'image/webp',
    ),
  )
  cy.get('.vision').should('contain', 'Leitura incerta').and('contain', '0 resultados')
  close()
  select(Cypress.Buffer.from('conteúdo falso'), 'foto.jpeg', 'image/jpeg')
  cy.get('dialog').should('contain', 'inválido')
  cy.request('/api/state').its('body.docs').should('be.empty')
})
it('Vision limita páginas e tamanho e separa texto integral do passaporte', () => {
  select(reportPDF(Array(9).fill('Glicose: 75 mg/dL')))
  cy.get('dialog').should('contain', '8 páginas')
  close()
  select(Cypress.Buffer.alloc(12000001))
  cy.get('dialog').should('contain', '12 MB')
  close()
  select(reportPDF(['Exame: Perfil teste\nData: 10/12/2025\nGlicose: 91 mg/dL\nHDL: 46 mg/dL']))
  row(0).find('[name=include]').check()
  cy.get('[name=keepText]').check()
  cy.get('[name=review]').check()
  cy.get('dialog textarea').type('{end} revisado')
  cy.get('[name=review]').should('not.be.checked').check()
  click('Salvar na linha do tempo')
  saved()
  cy.request('/api/state').then(({ body }) => {
    expect(body.docs[0].original).to.contain('HDL: 46 mg/dL')
    expect(body.docs[0].text).to.contain('revisado')
    expect(body.exams).to.have.length(1)
  })
  click('Preparar consulta')
  cy.get('[name=doc0]').check()
  cy.get('#preview')
    .should('contain', 'Perfil teste')
    .and('not.contain', 'HDL')
    .and('not.contain', '91 mg/dL')
})
it('Vision guarda só o texto autorizado sem expor resultados desmarcados ao exportar o documento', () => {
  select(reportPDF(['Exame: Perfil privado\nData: 10/12/2025\nGlicose: 83 mg/dL']))
  row(0).find('[name=include]').should('not.be.checked')
  cy.get('[name=keepText]').check()
  cy.get('[name=review]').check()
  click('Salvar na linha do tempo')
  saved()
  cy.request('/api/state').then(({ body }) => {
    expect(body.exams).to.be.empty
    expect(body.docs[0].text).to.contain('83 mg/dL')
  })
  click('Preparar consulta')
  cy.get('[name=doc0]').check()
  cy.get('#preview').should('contain', 'Perfil privado').and('not.contain', '83 mg/dL')
  click('Baixar PDF')
  cy.readFile(Cypress.config('downloadsFolder') + '/HERA_Passaporte.pdf', 'latin1')
    .should('include', 'Perfil privado')
    .and('not.include', '83 mg/dL')
})
it('Vision combina texto e OCR no mesmo PDF e preserva a origem da medição corrigida', () => {
  cy.document().then((doc) => {
    const contents = reportPDF(['Exame: Painel misto\nColeta: 10/12/2025\nLDL: 77 mg/dL', photo(doc)])
    select(contents)
  })
  row(0).should('contain', 'PDF').and('contain', 'página 1')
  row(1).should('contain', 'OCR').and('contain', 'página 2')
  row(1).find('[name=include]').check()
  row(1).find('[name=value]').should('have.value', '85').clear().type('86')
  cy.get('[name=review]').check()
  click('Salvar na linha do tempo')
  saved()
  cy.reload()
  cy.get('header nav')
    .contains('button', /^Exames$/)
    .click()
  cy.get('.vHistory').should('contain', '86').and('contain', 'OCR')
  cy.request('/api/state').then(({ body }) => {
    expect(body.exams).to.have.length(1)
    expect(body.exams[0]).to.include({
      name: 'Glicose',
      origin: 'OCR',
      value: '86',
      readValue: '85',
      documentId: body.docs[0].id,
    })
  })
})
