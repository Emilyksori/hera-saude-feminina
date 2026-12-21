const categories = ['Exame', 'Receita', 'Encaminhamento', 'Solicitação de exame', 'Documento de consulta']
let visionJob,
  visionFiles = [],
  visionPages = [],
  visionTurn = 0
function releaseVision() {
  visionJob?.abort()
  visionFiles = []
  visionPages = []
  visionTurn = 0
}
dlg.addEventListener('close', () => {
  if (!dlg.open) {
    releaseVision()
    dlg.replaceChildren()
  }
})
function captureDoc() {
  releaseVision()
  const accept = 'image/jpeg,image/png,image/webp'
  pop(
    'HERA Vision',
    '<div class="soft stack"><b>Uma página por foto</b><p>Apoie o laudo numa superfície plana, com luz uniforme. Inclua os nomes e as unidades.</p></div>' +
      Experience.upload('Usar câmera', 'Fotografe uma página por vez', 'accept="' + accept + '" capture="environment" onchange="imageInput(this)"', 14) +
      Experience.upload('Galeria ou arquivos', 'Imagens ou PDF', 'multiple accept="' + accept + ',application/pdf" onchange="imageInput(this)"', 4) +
      '<small>JPG, JPEG, PNG, WEBP ou PDF · até 8 páginas e 12 MB no total. Selecione apenas páginas do mesmo laudo, na ordem de leitura.</small>' +
      '<small>Leitura no dispositivo. Use somente documentos sintéticos. Nada é salvo antes da sua confirmação.</small>' +
      link('Cadastrar manualmente', 'manualDoc()'),
  )
}
function manualDoc() {
  releaseVision()
  reviewPhoto()
}
async function imageInput(el) {
  if (el) {
    if (!el.files.length) return
    visionFiles = Array.from(el.files)
    visionTurn = 0
  } else visionTurn = (visionTurn + 90) % 360
  visionJob?.abort()
  const job = (visionJob = new AbortController())
  pop(
    'Lendo o documento',
    '<div id="reading" class="stack" role="status"><progress aria-label="Leitura da página"></progress><p>Preparando leitor local…</p></div>' +
      link('Continuar manualmente', 'manualDoc()'),
  )
  try {
    const pages = await VisionReader.read(
      visionFiles,
      job.signal,
      (n, v, label) => {
        if (job.signal.aborted || !$('#reading')) return
        const bar = $('#reading progress')
        if (v) bar.value = v
        else bar.removeAttribute('value')
        $('#reading p').textContent = label + ' · página ' + (label === 'Página pronta' ? n : n + 1)
      },
      { turn: visionTurn },
    )
    if (job.signal.aborted || !dlg.open) return
    visionPages = pages
    reviewPhoto()
  } catch (err) {
    if (job.signal.aborted || !dlg.open) return
    const message = /^(Escolha |Formato |Dimensões |Texto |Tempo |Leitor local )/.test(err.message)
      ? err.message
      : 'Tente uma imagem mais nítida ou um PDF válido e sem senha.'
    pop(
      'Não consegui abrir o documento',
      '<p role="alert">' +
        esc(message) +
        '</p>' +
        btn('Tentar de novo', 'captureDoc()') +
        link('Digitar dados', 'manualDoc()'),
    )
  }
}
function visionRow(e = {}) {
  const origin = e.origin || 'manual'
  return (
    '<section class="vResult stack" data-origin="' +
    origin +
    '" data-value="' +
    esc(e.value) +
    '" data-unit="' +
    esc(e.unit) +
    '">' +
    '<div class="between">' +
    check('Incluir resultado', 'include', !e.origin) +
    link('Remover', 'removeVisionRow(this)') +
    '</div>' +
    '<small>' +
    origin +
    (e.page ? ' · página ' + e.page : '') +
    (e.uncertain ? ' · Leitura incerta, revise com atenção' : '') +
    '</small>' +
    (/[.,]\d{3}$/.test(e.value)
      ? '<small>Confira o separador. Para milhares, digite só os algarismos. Pontos e vírgulas indicam decimais no gráfico.</small>'
      : '') +
    (e.line ? '<small class="vOriginal">' + esc(e.line) + '</small>' : '') +
    '<fieldset class="stack" ' +
    (e.origin ? 'disabled' : '') +
    '>' +
    field('Marcador', 'marker', e.name, 'text', 'required maxlength="65" pattern=".*\\S.*"') +
    '<div class="pair">' +
    resultInputs(e) +
    '</div>' +
    field('Referência do laboratório', 'reference', e.ref, 'text', 'maxlength="160"') +
    field('Data do resultado no histórico', 'examDate', e.date, 'date', 'max="' + today + '"') +
    '<small>Sem data própria, será usada a data do documento.</small></fieldset><b class="vDuplicate"></b></section>'
  )
}
function resultInputs(e) {
  return (
    field(
      'Valor',
      'value',
      e.value,
      'text',
      'required inputmode="decimal" pattern="[0-9]{1,10}([.,][0-9]{1,8})?" maxlength="19"',
    ) + field('Unidade', 'unit', e.unit, 'text', 'required maxlength="32" pattern=".*\\S.*"')
  )
}
function addVisionRow() {
  $('#vRows').insertAdjacentHTML('beforeend', visionRow())
  updateVision()
  $('#vRows .vResult:last-child [name=marker]').focus()
}
function removeVisionRow(button) {
  button.closest('.vResult').remove()
  updateVision()
}
function selectedVision() {
  const out = []
  for (const row of dlg.querySelectorAll('.vResult')) {
    const get = (k) => row.querySelector('[name=' + k + ']')
    const included = get('include').checked
    row.querySelector('fieldset').disabled = !included
    if (!included) continue
    out.push({
      name: get('marker').value.trim(),
      value: get('value').value,
      unit: get('unit').value.trim(),
      ref: get('reference').value.trim(),
      date: get('examDate').value || $('#visionForm [name=date]').value,
      origin: row.dataset.origin,
      ...(row.dataset.value ? { readValue: row.dataset.value, readUnit: row.dataset.unit } : {}),
    })
  }
  return out
}
function updateVision(event) {
  const f = $('#visionForm')
  if (event?.target !== f.elements.review) f.elements.review.checked = false
  const chosen = selectedVision()
  const rows = [...f.querySelectorAll('.vResult')]
  $('#vCount').textContent = chosen.length + ' de ' + rows.length + ' selecionados'
  let i = 0
  for (const row of rows) {
    const e = row.querySelector('[name=include]').checked ? chosen[i++] : null
    const match =
      e?.value &&
      (s.exams.some((x) => VisionParser.same(x, e)) ||
        chosen.slice(0, i - 1).some((x) => VisionParser.same(x, e)))
    row.querySelector('.vDuplicate').textContent = match
      ? 'Possível duplicidade. Confira a data e o valor.'
      : ''
  }
}
function finishVision(message) {
  for (const e of s.exams) e.stableId ??= crypto.randomUUID()
  approvedVision = JSON.stringify([s.docs, s.exams])
  return finish(message)
}
function reviewPhoto(index = -1) {
  const d = s.docs[index],
    raw = d?.text ?? visionPages.map((p) => p.text).join('\n\n')
  const info = VisionParser.parse(raw)
  const section = {}
  const results = d
    ? []
    : visionPages.flatMap((p, i) => {
        const parsed = VisionParser.parse(p.text, section)
        return parsed.results.map((e) => ({
          ...e,
          origin: p.origin,
          page: i + 1,
          uncertain: e.uncertain || p.uncertain,
          date: parsed.date && parsed.date !== info.date ? parsed.date : '',
        }))
      })
  if (results.length > 150) {
    pop(
      'Muitos resultados',
      '<p>Divida o laudo em arquivos menores, com até 150 resultados por leitura.</p>' +
        btn('Tentar de novo', 'captureDoc()'),
    )
    return
  }
  const text = clean(raw)
  const kind = /encaminh/.test(text)
    ? 2
    : /receita|prescri/.test(text)
      ? 1
      : /solicita/.test(text)
        ? 3
        : /consulta/.test(text)
          ? 4
          : 0
  const structured = d?.structured || results.length > 0
  const uncertain = visionPages.some((p) => p.uncertain)
  pop(
    'Revisar documento',
    '<div class="vision stack">' +
      (visionPages.length
        ? '<div class="vPages">' +
          visionPages
            .map(
              (p, i) =>
                '<details ' +
                (i === 0 ? 'open' : '') +
                '><summary>Página ' +
                (i + 1) +
                ' · ' +
                p.origin +
                (p.angle ? ' · alinhada' : '') +
                '</summary><img class="frame" alt="Prévia da página ' +
                (i + 1) +
                '" src="' +
                p.jpeg +
                '"></details>',
            )
            .join('') +
          '</div>' +
          (visionPages.some((p) => p.origin === 'OCR')
            ? link('Girar fotos 90° e ler de novo', 'imageInput()')
            : '') +
          link('Escolher outro arquivo', 'captureDoc()') +
          '<div class="soft" role="status"><b>' +
          results.length +
          ' resultado' +
          (results.length === 1 ? ' encontrado' : 's encontrados') +
          '</b><p>' +
          (uncertain ? 'Leitura incerta. Fotografe novamente ou preencha os campos manualmente. ' : '') +
          'Compare os dados com o original. Confira decimais, datas e unidades.</p></div>'
        : '') +
      '<form class="stack" id="visionForm" oninput="updateVision(event)" onsubmit="event.preventDefault();storeDoc(' +
      index +
      ')">' +
      sel('Tipo de documento', 'category', categories, d?.category || categories[kind]) +
      field(
        'Título ou especialidade',
        'name',
        d?.name ?? info.name,
        'text',
        'required maxlength="65" pattern=".*\\S.*"',
      ) +
      field('Data do documento', 'date', d?.date ?? info.date, 'date', 'required max="' + today + '"') +
      field('Laboratório', 'lab', d?.lab ?? info.lab, 'text', 'maxlength="120"') +
      '<div class="vDates">' +
      field('Coleta', 'collected', d?.collected ?? info.collected, 'date', 'max="' + today + '"') +
      field(
        'Liberação do resultado',
        'released',
        d?.released ?? info.released,
        'date',
        'max="' + today + '"',
      ) +
      '</div>' +
      '<label>Texto revisado<textarea rows="4" name="text" maxlength="60000">' +
      esc(raw) +
      '</textarea></label>' +
      (structured
        ? check(
            'Guardar também o texto integral, inclusive itens não selecionados, e a leitura original na conta',
            'keepText',
            !!d?.text,
          )
        : '<small>Ao confirmar, o texto revisado e a leitura original serão guardados na conta.</small>') +
      (visionPages.length === 1
        ? check('Também enviar e guardar uma cópia da imagem na minha conta', 'attach')
        : '') +
      '<div class="between"><h3>Resultados</h3><small id="vCount" aria-live="polite"></small></div>' +
      '<div id="vRows" class="stack">' +
      results.map(visionRow).join('') +
      '</div>' +
      btn('Adicionar resultado', 'addVisionRow()', 'pill') +
      '<label class="row soft"><input type="checkbox" name="review" required>Conferi os dados. Autorizo guardar o documento e os resultados selecionados, incluindo o valor e a unidade originais.</label>' +
      '<p id="vError" role="alert"></p><button class="btn">Salvar na linha do tempo</button></form></div>',
  )
  updateVision()
}
function storeDoc(index) {
  const f = $('#visionForm')
  if (!f.reportValidity() || !f.elements.review.checked) return
  const { name, date, category, collected, released, lab, text, attach, keepText } = Object.fromEntries(
    new FormData(f),
  )
  const prior = s.docs[index]
  const exams = selectedVision()
  const fail = (message) => {
    $('#vError').textContent = message
  }
  const retain = !f.elements.keepText || keepText
  if (!exams.length && !prior && (!retain || !text.trim()))
    return fail('Selecione um resultado ou informe um texto para guardar.')
  if (!exams.length && !text.trim() && !prior?.structured) return fail('Preencha o texto do documento.')
  if (
    name.trim().length > 65 ||
    lab.length > 120 ||
    exams.some((e) => e.name.length > 65 || e.unit.length > 32 || e.ref.length > 160)
  )
    return fail(
      'Revise o tamanho dos campos. Use até 65 caracteres no nome, 120 no laboratório, 32 na unidade e 160 na referência.',
    )
  if (collected && released && released < collected) return fail('Confira as datas de coleta e liberação.')
  if (
    dlg.querySelector('.vDuplicate:not(:empty)') &&
    !confirm('Há resultados possivelmente repetidos. Salvar mesmo assim?')
  )
    return
  const id = prior?.id || crypto.randomUUID()
  const x = {
    id,
    name: name.trim(),
    date,
    category,
    collected,
    released,
    lab,
    text: retain ? text : '',
    // Mesmo com zero resultados marcados, nunca inclua o texto de laudos no passaporte.
    structured: !!(prior?.structured || f.elements.keepText || exams.length || category === 'Exame'),
  }
  const original = prior?.original ?? prior?.text ?? visionPages.map((p) => p.text).join('\n\n')
  if (retain && original && original !== text) x.original = original
  if (prior?.attachmentId) x.attachmentId = prior.attachmentId
  if (attach) {
    const jpeg = visionPages[0].jpeg
    if (jpeg.length > 2000000) return fail('Imagem grande demais. Reduza a foto ou desmarque a cópia.')
    x.attachmentId = crypto.randomUUID()
    uploads.set(x.attachmentId, jpeg)
  }
  s.docs[index < 0 ? s.docs.length : index] = x
  s.exams.push(...exams.map((e) => ({ ...e, documentId: id })))
  historyTab = 0
  finishVision('Documento salvo')
}
function editDoc(i) {
  reviewPhoto(i)
}
function openDoc(i) {
  const d = s.docs[i]
  const results = s.exams.flatMap((e, j) =>
    e.documentId && e.documentId === d.id
      ? [link(esc(e.name + ' · ' + e.value + ' ' + e.unit), 'exam(' + j + ')')]
      : [],
  )
  const text = d.text ? '<p class="vOriginal">' + esc(d.text) + '</p>' : ''
  const longText = d.text && (d.text.length > 360 || d.text.split('\n').length > 5)
  pop(
    esc(d.name),
    (d.attachmentId
      ? '<img class="frame" alt="Documento" src="/api/attachments/' + d.attachmentId + '">'
      : '') +
      '<b>' +
      esc(d.category) +
      ' · ' +
      fmt(d.date) +
      '</b>' +
      (d.lab ? '<span>' + esc(d.lab) + '</span>' : '') +
      (d.collected ? 'Coleta · ' + fmt(d.collected) : '') +
      (d.released ? '<span>Liberação · ' + fmt(d.released) + '</span>' : '') +
      (results.length > 3
        ? '<details class="exRecordDisclosure"><summary>Resultados vinculados <small>(' + results.length +
          ')</small></summary><div class="stack">' + results.join('') + '</div></details>'
        : results.join('')) +
      (longText
        ? '<details class="exRecordDisclosure"><summary>Texto do documento</summary>' + text + '</details>'
        : text) +
      (d.original
        ? '<details><summary>Leitura original</summary><p class="vOriginal">' +
          esc(d.original) +
          '</p></details>'
        : '') +
      btn('Criar acompanhamento', 'trackDocument(' + i + ')') +
      link('Editar documento', 'editDoc(' + i + ')') +
      link('Excluir documento', 'removeDoc(' + i + ')'),
  )
}
function removeDoc(i) {
  if (confirm('Remover este documento? Os resultados confirmados permanecerão no histórico.')) {
    const [doc] = s.docs.splice(i, 1)
    for (const e of s.exams) if (doc.id && e.documentId === doc.id) delete e.documentId
    finishVision('Documento removido')
  }
}
function trackDocument(i) {
  trackForm()
  let d = s.docs[i]
  dlg.querySelector('[name=name]').value = d.name
  dlg.querySelector('[name=kind]').value =
    d.category === 'Encaminhamento' ? 'Encaminhamento' : d.category.includes('xame') ? 'Exame' : 'Consulta'
  dlg.querySelector('[name=status]').value = 'Aguardando'
}
