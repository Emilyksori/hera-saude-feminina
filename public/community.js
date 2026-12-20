const declared = (a) => a.filter((d) => d.status === 'Declarada')
const total = (a) => declared(a).reduce((v, d) => v + d.qty, 0)
function bloom() {
  queueMicrotask(async () => {
    const root = $('#bloom')
    if (!root) return
    try {
      const view = await import('./bloom.js')
      await view.openBloom(root)
    } catch (err) {
      root.textContent = err.message
    }
  })
  return '<div id="bloom" class="bloom">Preparando o jardim…</div>'
}
function connect() {
  return (
    title(
      'Meus dispositivos',
      'Registro manual, sem sincronização automática.',
      btn('Cadastrar dispositivo', 'deviceForm()'),
    ) +
    '<div class="grid">' +
    card(
      '<h2>Dispositivos cadastrados</h2>' +
        (s.devices
          .map(
            (d) =>
              '<div class="row line">' +
              img('d' + Math.max(0, devices.indexOf(d.kind))) +
              '<div>' +
              esc(d.name) +
              '<br>' +
              esc(d.kind) +
              '</div></div>',
          )
          .join('') || '<p>Nenhum dispositivo.</p>'),
    ) +
    card('<h2>Histórico de medições</h2>' + btn('Registrar medição', 'measureForm()', 'pill') + readings()) +
    '</div>'
  )
}
function deviceForm() {
  pop(
    'Cadastrar dispositivo',
    form(
      sel('Tipo', 'kind', devices.slice(0, 5)) +
        field('Identificação', 'name', '', 'text', 'required maxlength="65"'),
      'addDevice',
    ),
  )
}
function addDevice(d) {
  s.devices.push(d)
  finish('Dispositivo salvo')
}
function measureForm() {
  pop(
    'Medição manual',
    form(
      sel('Origem', 'source', ['Manual', ...s.devices.map((d) => d.name)]) +
        sel('Medição', 'name', [
          'Sono',
          'Batimentos',
          'Energia',
          'Glicose',
          'Peso',
          'Pressão sistólica',
          'Pressão diastólica',
          'Passos',
        ]) +
        field('Data', 'date', today, 'date', 'required max="' + today + '"') +
        field('Horário em Brasília', 'time', '', 'time', 'required') +
        field(
          'Valor',
          'value',
          '',
          'text',
          'required inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" maxlength="10"',
        ) +
        field('Unidade', 'unit', '', 'text', 'required maxlength="16"'),
      'addReading',
    ),
  )
}
function addReading(x) {
  s.measurements.push(x)
  finish('Medição salva')
}
