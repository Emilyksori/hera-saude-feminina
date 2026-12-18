// Leitor de linhas impresso no laudo. Nenhuma faixa clínica ou conversão de unidade.
const VisionParser = (() => {
  const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  const aliases = [
    ['Hemoglobina glicada', /^(?:hemoglobina (?:glicada|glicosilada|a1c)|hb\s*a1c|a1c)(?:\s*\(hb\s*a1c\))?/],
    ['HDL', /^(?:colesterol\s*[- ]?\s*hdl|hdl(?:[- ](?:c|colesterol))?)/],
    ['LDL', /^(?:colesterol\s*[- ]?\s*ldl|ldl(?:[- ](?:c|colesterol))?)/],
    ['Colesterol total', /^(?:colesterol total|total cholesterol|ct)/],
    ['Glicose', /^(?:glicose|glicemia|glucose|glu)(?: (?:em |de )?jejum)?/],
    ['Triglicerídeos', /^(?:triglicerideos|triglicerides|triglycerides|tg)/],
    ['Hemoglobina', /^(?:hemoglobina|hemoglobin|hgb|hb)/],
    ['Hematócrito', /^(?:hematocrito|hematocrit|hct|ht)/],
    ['Leucócitos', /^(?:leucocitos(?: totais)?|wbc|leukocytes)/],
    ['Plaquetas', /^(?:plaquetas|plt|platelets)/],
    ['Ferritina', /^(?:ferritina|ferritin)/],
    ['Ferro', /^(?:ferro(?: serico)?|iron|fe)/],
    [
      'Vitamina D',
      /^(?:(?:25[- ]?(?:\(oh\)|oh|hidroxi)[- ]*)?(?:vit(?:amina|amin)?\.?\s*)?d(?:\s*\(25[- ]?oh\))?|25[- ]?oh[- ]?d)/,
    ],
    ['Vitamina B12', /^(?:(?:vit(?:amina|amin)?\.?\s*)?b\s*12|cobalamina)/],
    ['TSH', /^(?:tsh(?: ultra[- ]?sensivel)?|tireotrofina|hormonio tireoestimulante)/],
    ['T4 livre', /^(?:t4\s*(?:livre|l)|ft4|tiroxina livre|free t4)/],
    ['Estradiol', /^(?:estradiol|e2)/],
    ['Progesterona', /^progesteron[ae]/],
    ['FSH', /^(?:fsh|hormonio foliculo[- ]?estimulante)/],
    ['LH', /^(?:lh|hormonio luteinizante)/],
    ['Creatinina', /^(?:creatinina|creatinine|creat)/],
    ['Ureia', /^(?:ureia|urea)/],
  ]
  function marker(line) {
    const normalized = fold(line)
    for (const [name, pattern] of aliases) {
      const m = normalized.match(pattern)
      if (m && !/[a-z0-9]/.test(normalized[m[0].length] || '')) return { name, length: m[0].length }
    }
  }
  function canonical(name) {
    const hit = marker(name)
    return hit && hit.length === fold(name).length ? hit.name : name.trim()
  }
  function same(a, b) {
    return (
      fold(canonical(a.name)) === fold(canonical(b.name)) &&
      a.date === b.date &&
      a.unit.trim() === b.unit.trim() &&
      Number(a.value.replace(',', '.')) === Number(b.value.replace(',', '.'))
    )
  }
  function dateOf(line) {
    const m = line.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/)
    const d = m
      ? [m[3], m[2].padStart(2, '0'), m[1].padStart(2, '0')].join('-')
      : line.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
    return d && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d) ? d : ''
  }
  const previous =
    /\b(?:resultados?\s+)?(?:anterio(?:r|res)|historico|previos?|previous|history|ultima coleta)\b/
  const reference = /\b(?:(?:valores?|intervalo|faixa)\s+(?:de\s+)?)?(?:ref(?:erencias?)?|reference|vr)\b/
  const unit =
    /^(%|(?:10(?:\^[369]|[³⁶⁹])\s*)?\/(?:mm[³3]|[uµμ]l)|(?:mil(?:hoes)?\s*)?\/mm[³3]|(?:[a-zµμ]{1,8}|10(?:\^\d+|[³⁶⁹]))\s*\/\s*(?:[a-zµμ]{1,6}[³²3]?|1[.,]73m²)|fl|pg|ui|u|mmhg|segundos?|s)(?![\p{L}\d/])/iu
  function extract(line, pending) {
    const n = fold(line)
    if (
      /^(?:data|pagina|idade|paciente|nascimento|metodo|material|laboratorio|coleta|emissao|laudo|cnpj|crm|endereco|observacao|adultos?|mulheres|homens|criancas|valores?|normal|desejavel)\b/.test(
        n,
      )
    )
      return
    const prior = n.search(previous)
    if (prior >= 0) line = line.slice(0, prior)

    const refPos = fold(line).search(reference)
    let ref = ''
    if (refPos >= 0) {
      ref = line.slice(refPos).replace(referenceLabel, '').trim()
      line = line.slice(0, refPos)
    }
    const hit = marker(line)
    let name = hit?.name,
      rest = hit ? line.slice(hit.length) : line
    if (!hit && pending && /^(?:resultado|result\b|\d)/i.test(rest)) name = pending
    if (!name) {
      const m = rest.match(/^([\p{L}][\p{L} ,()/+-]{1,60}?)\s*(?:[:=.|\s]+)\s*(?=\d)/u)
      if (!m || /^(?:result|atual|ref|histor|anterior)/.test(n)) return
      name = m[1].trim()
      rest = rest.slice(m[0].length)
    }
    rest = rest.replace(/^[\s.|:=]*(?:(?:resultado|result|atual)(?:\s+atual)?[\s.|:=]*)?/i, '')
    const number = rest.match(/^(\d{1,10}(?:[.,]\d{1,8})?)(?![\d.,])/)
    if (!number) return
    const value = number[1]
    rest = rest.slice(value.length).replace(/^[\s|]+/, '')
    const u = rest.match(unit)?.[0]
    if (!u && (!hit || rest.trim())) return
    const tail = rest
      .slice(u?.length || 0)
      .replace(/^[\s|;]+/, '')
      .trim()
    if (!ref && /^(?:[<>≤≥]|(?:inferior|superior|até)\b|\d+(?:[.,]\d+)?\s*(?:a\b|[-–]))/i.test(tail))
      ref = tail
    // Não atribua uma segunda coluna numérica sem rótulo a um intervalo.
    if (ref && (!/\d/.test(ref) || ref.length > 160)) ref = ''
    return {
      name,
      value,
      unit: u || '',
      ref,
      uncertain: !u || !!(tail && !ref) || !hit || /[.,]\d{3}$/.test(value),
    }
  }
  const referenceLabel =
    /^(?:(?:valores?|intervalo|faixa)\s+(?:de\s+)?)?(?:ref(?:er[eê]ncias?)?|reference|vr)\b[\s.:=-]*/i
  function parse(raw, section = {}) {
    const info = { name: '', lab: '', collected: '', released: '', date: '', results: [] }
    let pending = '',
      skip = section.skip ?? false,
      last = null,
      referenceOnly = section.referenceOnly ?? false
    for (const part of raw.normalize('NFC').split(/\r?\n/)) {
      const line = part.trim().replace(/\s+/g, ' ')
      if (!line || line.length > 1000) continue
      const n = fold(line)
      const prior = n.search(previous)
      const active = n.search(/\b(?:atual|atuais|current)\b/)
      if (prior === 0 && active < 0) {
        skip = true
        pending = ''
        last = null
        continue
      }
      if (active >= 0 || /^(?:exame|marcador|analito)\b/.test(n)) {
        skip = false
        referenceOnly = false
      }
      if (referenceOnly) continue
      if (skip) continue
      // Sem posição confiável das colunas, não assuma que a primeira é a atual.
      if (
        /^(?:exame|marcador|analito|parametro|resultado)\b/.test(n) &&
        /\bresultado\b/.test(n) &&
        !/\d/.test(n)
      ) {
        const result = active >= 0 ? active : n.indexOf('resultado')
        const ref = n.search(reference)
        skip = (prior >= 0 && prior <= result) || (ref >= 0 && ref < result)
        pending = ''
        last = null
        continue
      }
      const date = dateOf(line)
      if (date && prior < 0 && /coleta/.test(n) && /(?:resultado|liberacao|emissao)/.test(n)) {
        const split = n.search(/(?:resultado|liberacao|emissao)/)
        info.collected ||= dateOf(line.slice(0, split))
        info.released ||= dateOf(line.slice(split).split(/coleta/i)[0])
        continue
      }
      if (date && prior < 0) {
        if (/\b(coleta|colhido|colhida|collection)\b/.test(n)) info.collected ||= date
        else if (/\b(resultado|liberacao|liberado|emissao|emitido|release)\b/.test(n)) info.released ||= date
        else if (/^data\s*[:\-]/.test(n)) info.date ||= date
        continue
      }
      if (
        /^(?:hemograma(?: completo)?|perfil lipidico|lipidograma|perfil hormonal|painel tireoidiano)$/i.test(
          n,
        )
      ) {
        info.name ||= line
        continue
      }
      const label = line.match(
        /^(especialidade|exame|medicamento|laborat[oó]rio|laboratory|lab)\s*[:\-]\s*(.+)$/i,
      )
      if (label) {
        if (/^lab/i.test(label[1])) info.lab ||= label[2]
        else {
          info.name ||= label[2]
          pending = canonical(label[2])
        }
        continue
      }
      if (/^laboratorio /.test(n)) {
        info.lab ||= line
        continue
      }
      if (reference.test(n) && n.search(reference) === 0) {
        const r = line
          .replace(referenceLabel, '')
          .split(/anterio(?:r|res)/i)[0]
          .trim()
        if (!r) referenceOnly = true
        if (last && !last.ref && /\d/.test(r) && r.length <= 160) last.ref = r
        last = null
        continue
      }
      const hit = marker(line)
      if (hit && /^[:\s.-]*$/.test(line.slice(hit.length))) {
        pending = hit.name
        last = null
        continue
      }
      last = extract(line, pending)
      if (last) {
        last.line = line
        info.results.push(last)
      }
      pending = ''
    }
    // Um histórico pode continuar após uma quebra de página.
    section.skip = skip
    section.referenceOnly = referenceOnly
    info.date ||= info.collected || info.released
    return info
  }
  return { parse, canonical, same }
})()
