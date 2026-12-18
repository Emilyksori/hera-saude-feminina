// Documentos sintéticos gerados pelo navegador. Nenhum arquivo pessoal é carregado.
export function photo(doc, angle = 0, blank = false) {
  const canvas = doc.createElement('canvas')
  canvas.width = 1400
  canvas.height = 640
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, 1400, 640)
  if (!blank) {
    ctx.translate(700, 320)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.fillStyle = '#25252a'
    ctx.font = '42px Arial'
    const lines = ['Exame: Painel teste', 'Data: 10/12/2025', 'Glicose: 85 mg/dL', 'Ferritina: 32 ng/mL']
    lines.forEach((l, i) => ctx.fillText(l, -530, i * 100 - 145))
  }
  return canvas
}
// PDF mínimo com xref real. A imagem DCT não tem camada de texto.
export function reportPDF(pages) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  ]
  const ids = []
  for (const page of pages) {
    let stream = '',
      resource = '/Font << /F1 3 0 R >>'
    if (typeof page === 'string') {
      stream =
        'BT /F1 15 Tf 35 755 Td 32 TL\n' +
        page
          .split('\n')
          .map((l) => '(' + l.replace(/[()\\]/g, (v) => '\\' + v) + ') Tj T*')
          .join('\n') +
        '\nET'
    } else {
      const jpeg = atob(page.toDataURL('image/jpeg', 0.95).split(',')[1])
      const id = objects.push(
        '<< /Type /XObject /Subtype /Image /Width ' +
          page.width +
          ' /Height ' +
          page.height +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
          jpeg.length +
          ' >>\nstream\n' +
          jpeg +
          '\nendstream',
      )
      resource = '/XObject << /Im ' + id + ' 0 R >>'
      stream = 'q 560 0 0 256 20 420 cm /Im Do Q'
    }
    const content = objects.push('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream')
    ids.push(
      objects.push(
        '<< /Type /Page /MediaBox [0 0 600 800] /Parent 2 0 R /Resources << ' +
          resource +
          ' >> /Contents ' +
          content +
          ' 0 R >>',
      ),
    )
  }
  objects[1] =
    '<< /Type /Pages /Count ' + ids.length + ' /Kids [' + ids.map((id) => id + ' 0 R').join(' ') + '] >>'
  let pdf = '%PDF-1.5\n',
    xref = '0000000000 65535 f \n'
  objects.forEach((v, i) => {
    xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n'
    pdf += i + 1 + ' 0 obj\n' + v + '\nendobj\n'
  })
  const offset = pdf.length
  pdf +=
    'xref\n0 ' +
    (objects.length + 1) +
    '\n' +
    xref +
    'trailer\n<< /Size ' +
    (objects.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    offset +
    '\n%%EOF'
  return Cypress.Buffer.from(pdf, 'latin1')
}
