const stages = ['Broto', 'Muda', 'Primeiros botões', 'Cerejeira em flor']
const statuses = ['Planejada', 'Declarada', 'Cancelada']
const declared = (a) => a.filter((d) => d.status === 'Declarada')
const total = (a) => declared(a).reduce((v, d) => v + d.qty, 0)
function contributions(kind) {
  return (
    s[kind]
      .map(
        (d, i) =>
          '<div class="line stack"><b>' +
          esc(d.name || 'Pessoal') +
          ' · ' +
          num(d.qty) +
          ' absorventes</b><small>' +
          fmt(d.date) +
          ' · ' +
          d.status +
          '</small>' +
          link('Alterar situação', "contribute('" + kind + "'," + i + ')') +
          '</div>',
      )
      .reverse()
      .join('') || '<p>Nenhuma contribuição.</p>'
  )
}
function bloom() {
  const n = declared(s.donations).length,
    j = n ? 1 + ((n - 1) % 3) : 0,
    count = Math.floor(n / 3),
    amount = total(s.donations)
  const garden = card(
    '<div class="between"><h2>' +
      stages[j] +
      '</h2><span class="tag">' +
      count +
      ' em flor</span></div><div class="island">' +
      Array.from({ length: Math.min(4, Math.max(0, count - (j === 3 ? 1 : 0))) }, (_, i) =>
        img('tree3', 'orchard o' + i),
      ).join('') +
      img('tree' + j, 'sap sap' + j) +
      '</div><div class="between levels">' +
      stages
        .map(
          (t, i) => '<span class="' + (j === i ? 'current' : '') + '">' + img('tree' + i, '') + t + '</span>',
        )
        .join('') +
      '</div><p>A cada três contribuições pessoais declaradas, uma cerejeira floresce.</p>',
    'stack plot',
  )
  return (
    title(
      'Meu jardim Bloom',
      'Contribuições físicas declaradas. Sem cobrança ou confirmação de entrega.',
      btn('Preciso de absorventes', 'need()', 'pill', 5),
    ) +
    '<div class="grid"><div class="stack">' +
    garden +
    card(
      '<h2>Meta pessoal</h2><div class="row">' +
        img('pads') +
        '<b>' +
        num(amount) +
        (s.plan ? ' de ' + num(s.plan) : '') +
        ' absorventes</b></div>' +
        (s.plan ? '<progress max="' + s.plan + '" value="' + amount + '"></progress>' : '') +
        form(
          field('Meta em absorventes', 'plan', s.plan, 'number', 'min="0" max="100000" required'),
          'goalBloom',
          'Salvar meta',
        ),
    ) +
    '</div><div class="stack">' +
    card(
      '<h2>Minhas contribuições</h2>' +
        btn('Doação avulsa', "contribute('donations')") +
        contributions('donations'),
    ) +
    card(
      '<h2>Campanhas empresariais</h2><p>' +
        num(total(s.campaigns)) +
        ' absorventes declarados por empresas</p>' +
        btn('Registrar campanha', "contribute('campaigns')", 'pill') +
        contributions('campaigns'),
    ) +
    '</div></div>'
  )
}
function goalBloom(x) {
  s.plan = +x.plan
  finish('Meta salva')
}
function contribute(kind, i = -1) {
  const d = s[kind][i] || {}
  pop(
    'Contribuição física',
    form(
      '<input type="hidden" name="kind" value="' +
        kind +
        '"><input type="hidden" name="i" value="' +
        i +
        '">' +
        (kind === 'campaigns'
          ? field('Empresa ou campanha', 'name', d.name, 'text', 'required maxlength="65"')
          : '') +
        field('Data', 'date', d.date || today, 'date', 'required max="' + today + '"') +
        field('Quantidade', 'qty', d.qty, 'number', 'required min="1" max="100000"') +
        sel('Situação', 'status', statuses, d.status),
      'storeContribution',
    ),
  )
}
function storeContribution({ kind, i, ...d }) {
  s[kind][i < 0 ? s[kind].length : +i] = { ...d, qty: +d.qty }
  finish('Contribuição salva')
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
