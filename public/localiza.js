// Apenas coordenadas públicas das unidades saem do navegador, por ação da titular.
const cnesSource =
  'https://dadosabertos.saude.gov.br/dataset/cnes-cadastro-nacional-de-estabelecimentos-de-saude'
const susKinds = ['Todas', 'UBS', 'UPA', 'Hospital', 'Maternidade', 'CAPS', 'Referência em saúde da mulher']
function kmBetween([lat, lon], [a, b]) {
  const rad = Math.PI / 180
  const v =
    Math.sin(((a - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(a * rad) * Math.sin(((b - lon) * rad) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, v)))
}
function susUnitFilter(units, kind, term, point) {
  return units
    .filter(
      (u) =>
        (kind === 'Todas' || u.kinds.includes(kind)) &&
        clean(u.name + ' ' + u.area).includes(clean(term.trim())),
    )
    .map((u) => ({ ...u, km: point && u.point ? kmBetween(point, u.point) : null }))
    .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity) || a.name.localeCompare(b.name, 'pt-BR'))
}
const municipalMedicationSources = {
  'curitiba/pr': {
    name: 'Curitiba/PR',
    pharmacy: 'https://saude.curitiba.pr.gov.br/conteudo/medicamentos/1050',
    disposal: 'https://coletalixo.curitiba.pr.gov.br/',
  },
  'sorocaba/sp': {
    name: 'Sorocaba/SP',
    pharmacy: 'https://saude.sorocaba.sp.gov.br/destaques/programa-de-medicamento-gratuito/',
    donations: 'https://uniso.br/arquivos/pdf/manual-do-aluno.pdf#page=13',
    disposal: 'https://www.bibliotecajuridica.sp.gov.br/medicamentos-vencidos-onde-descartar/',
  },
}
function municipalityParts(value) {
  const text = String(value || '').trim()
  const match = text.match(/^(.*?)\s*(?:[/-]|,|\s)\s*([A-Za-z]{2})$/u)
  if (!match) return { name: text, uf: '' }
  return { name: match[1].trim(), uf: match[2].toUpperCase() }
}
function municipalityMedicationSources(value) {
  const { name, uf } = municipalityParts(value)
  const city = clean(name).trim()
  if (uf) return municipalMedicationSources[city + '/' + uf.toLowerCase()]
  return Object.entries(municipalMedicationSources).find(([key]) => key.split('/')[0] === city)?.[1]
}
function municipalityMedicationLink(value) {
  const city = municipalityMedicationSources(value)
  return city
    ? '<p>' + outbound('Assistência farmacêutica e retirada · ' + city.name, city.pharmacy) + '</p>'
    : '<p>Consulte a assistência farmacêutica da sua cidade para informações de retirada.</p>'
}
async function findUnits(kind = 'Todas') {
  pop('HERA Localiza', '<div class="stack loc" id="loc"><p role="status">Consultando catálogo…</p></div>')
  const root = $('#loc')
  dlg.addEventListener('close', () => root.remove(), { once: true })
  const alive = () => root.isConnected && dlg.open
  try {
    const [{ summary, cities }, { favorites }] = await Promise.all([api('sus/cities'), api('sus/favorites')])
    if (!alive()) return
    const ufs = [...new Set(cities.map((c) => c.uf))].sort()
    const profilePlace = municipalityParts(s.city)
    const matches = cities.filter((c) => clean(c.name) === clean(profilePlace.name) && (!profilePlace.uf || c.uf === profilePlace.uf))
    const town = matches.length === 1 ? matches[0] : null
    root.innerHTML =
      '<small>' +
      outbound('CNES · Ministério da Saúde', cnesSource) +
      ' · Base de ' +
      fmt(summary.date) +
      ' · Recorte de atendimento ambulatorial SUS. Algumas unidades atendem públicos específicos. Confirme acesso e horários. A unidade mais próxima pode não ser sua UBS de referência.</small>' +
      '<div id="savedUnits"></div><form id="placeSearch" class="stack mini">' +
      sel('Estado', 'uf', ufs, town?.uf || 'SP') +
      field(
        'Município',
        'town',
        town?.name || '',
        'text',
        'list="municipios" required maxlength="100" autocomplete="off"',
      ) +
      '<datalist id="municipios"></datalist><button class="btn">Buscar unidades</button></form>' +
      '<div class="stack mini" id="locFilters" hidden>' +
      sel('Categoria', 'kind', susKinds, kind) +
      field('Bairro ou nome da unidade', 'area', '', 'search', 'maxlength="100"') +
      '<details><summary>Calcular distância aproximada</summary><p>A localização é opcional e fica nesta tela. Use o GPS ou digite as coordenadas. A distância é em linha reta.</p>' +
      '<button type="button" class="pill" id="locate">Usar minha localização</button>' +
      '<form id="coordinates" autocomplete="off" class="stack mini">' +
      field('Latitude', 'lat', '', 'text', 'inputmode="text" maxlength="16" required') +
      field('Longitude', 'lon', '', 'text', 'inputmode="text" maxlength="16" required') +
      '<button class="pill">Aplicar coordenadas</button></form><button id="forgetPosition" class="link">Limpar localização</button><small id="gpsState" role="status"></small></details></div>' +
      '<div id="locResult" class="stack" aria-live="polite"></div>'
    const search = $('#placeSearch'),
      result = $('#locResult'),
      filters = $('#locFilters')
    const uf = search.elements.uf,
      city = search.elements.town
    let selected,
      units = [],
      point = null,
      token = 0,
      gps = 0,
      index = 0,
      onlyFavorite = ''
    const pick = (q) => root.querySelector(q)
    const updateCities = () => {
      pick('#municipios').innerHTML = cities
        .filter((c) => c.uf === uf.value)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
        .map((c) => '<option value="' + esc(c.name) + '"></option>')
        .join('')
    }
    updateCities()
    const reset = () => {
      token++
      result.replaceChildren()
      filters.hidden = true
      units = []
      onlyFavorite = ''
    }
    uf.onchange = () => {
      city.value = ''
      updateCities()
      reset()
    }
    city.oninput = reset
    function favoritesList() {
      pick('#savedUnits').innerHTML = favorites.length
        ? '<details><summary>Minhas favoritas (' +
          favorites.length +
          ')</summary>' +
          favorites
            .map((v, i) => {
              const c = cities.find((t) => t.id === v.city)
              return (
                '<button class="line" data-fav="' +
                i +
                '">' +
                esc(v.name || c?.name) +
                ' · CNES ' +
                v.cnes +
                '</button>'
              )
            })
            .join('') +
          '</details>'
        : ''
      root.querySelectorAll('[data-fav]').forEach(
        (b) =>
          (b.onclick = () => {
            const f = favorites[b.dataset.fav],
              c = cities.find((t) => t.id === f.city)
            if (!c) return
            uf.value = c.uf
            updateCities()
            city.value = c.name
            pick('[name=area]').value = ''
            pick('[name=kind]').value = 'Todas'
            load(f.cnes)
          }),
      )
    }
    favoritesList()
    async function load(id = '') {
      reset()
      selected = cities.find((c) => c.uf === uf.value && clean(c.name) === clean(city.value.trim()))
      if (!selected) {
        result.textContent = 'Município não encontrado nesta UF. Confira o nome.'
        return
      }
      const request = token
      onlyFavorite = id
      result.textContent = 'Buscando…'
      try {
        const data = await api('sus/units?city=' + selected.id)
        if (!alive() || token !== request) return
        units = data.units
        filters.hidden = false
        show()
      } catch {
        if (request === token) result.textContent = 'Catálogo indisponível. Tente buscar novamente.'
      }
    }
    search.onsubmit = (e) => {
      e.preventDefault()
      load()
    }
    filters.querySelectorAll('[name=kind],[name=area]').forEach(
      (el) =>
        (el.oninput = () => {
          onlyFavorite = ''
          show()
        }),
    )
    function locate(p, msg) {
      gps++
      point = p
      pick('#gpsState').textContent = msg
      if (!filters.hidden) show()
    }
    pick('#locate').onclick = () => {
      const n = ++gps
      const denied = () => {
        if (alive() && n === gps) locate(null, 'Localização indisponível ou negada. Use a busca manual.')
      }
      if (!navigator.geolocation) return denied()
      pick('#gpsState').textContent = 'Aguardando permissão…'
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (alive() && n === gps)
            locate([coords.latitude, coords.longitude], 'Distâncias calculadas pela localização atual.')
        },
        denied,
        { timeout: 10000 },
      )
    }
    pick('#coordinates').onsubmit = (e) => {
      e.preventDefault()
      const p = ['lat', 'lon'].map((k) => {
        const v = e.target.elements[k].value.trim()
        return /^-?\d+([,.]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : NaN
      })
      if (!p.every(Number.isFinite) || Math.abs(p[0]) > 90 || Math.abs(p[1]) > 180)
        return locate(null, 'Confira a latitude e a longitude.')
      locate(p, 'Distâncias calculadas pelas coordenadas informadas.')
    }
    pick('#forgetPosition').onclick = () => {
      pick('#coordinates').reset()
      locate(null, 'Localização removida.')
    }
    function show(offset = 0) {
      index = offset
      const list = susUnitFilter(units, pick('[name=kind]').value, pick('[name=area]').value, point).filter(
        (v) => !onlyFavorite || v.id === onlyFavorite,
      )
      const chunk = list.slice(index, index + 8)
      result.innerHTML =
        '<h3>' +
        esc(selected.name) +
        ' · ' +
        selected.uf +
        '</h3>' +
        (onlyFavorite && !list.length
          ? '<button class="pill" data-save="' +
            onlyFavorite +
            '" aria-pressed="true">Remover dos favoritos</button>'
          : '') +
        (onlyFavorite ? '<button class="link" id="allUnits">Mostrar todas da cidade</button>' : '') +
        (list.length
          ? '<small>' +
            num(index + 1) +
            ' a ' +
            num(index + chunk.length) +
            ' de ' +
            num(list.length) +
            ' · Confirme se o serviço atende seu perfil. Não consultamos vagas.</small>'
          : '<p>Nenhuma unidade encontrada neste recorte. Confira os filtros ou consulte a rede municipal.</p>') +
        unitMap(chunk) +
        chunk
          .map((v, i) => {
            const destination =
              v.point?.join(',') ||
              (v.address ? [v.address, v.area, selected.name, selected.uf].filter(Boolean).join(', ') : '')
            const active = favorites.some((f) => f.cnes === v.id)
            return (
              '<article class="soft stack mini" tabindex="-1" id="unit' +
              i +
              '"><b>' +
              (i + 1) +
              '. ' +
              esc(v.name) +
              '</b><small>' +
              esc(v.kinds.join(' · ')) +
              ' · CNES ' +
              v.id +
              '</small>' +
              [
                [v.address, v.area].filter(Boolean).join(' · '),
                v.phone && 'Telefone cadastrado · ' + v.phone,
                v.shift && 'Turno cadastrado · ' + v.shift,
                v.services.length ? 'Cadastro · ' + v.services.join(', ') : '',
                v.km != null ? '≈ ' + num(Math.round(v.km * 10) / 10) + ' km em linha reta' : '',
              ]
                .filter(Boolean)
                .map((t) => '<p>' + esc(t) + '</p>')
                .join('') +
              '<button class="pill" data-save="' +
              v.id +
              '" aria-pressed="' +
              active +
              '">' +
              (active ? 'Remover dos favoritos' : 'Favoritar unidade') +
              '</button>' +
              (destination
                ? outbound(
                    'Abrir rota no Google Maps',
                    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination),
                  )
                : '') +
              '</article>'
            )
          })
          .join('') +
        '<div class="between">' +
        (index ? '<button id="locBack" class="pill">Anterior</button>' : '') +
        (list.length > index + 8 ? '<button id="locNext" class="pill">Próxima página</button>' : '') +
        '</div>'
      if (pick('#allUnits'))
        pick('#allUnits').onclick = () => {
          onlyFavorite = ''
          show()
        }
      if (pick('#locBack'))
        pick('#locBack').onclick = () => {
          show(index - 8)
          result.scrollIntoView()
        }
      if (pick('#locNext'))
        pick('#locNext').onclick = () => {
          show(index + 8)
          result.scrollIntoView()
        }
      result
        .querySelectorAll('[data-pin]')
        .forEach((b) => (b.onclick = () => pick('#unit' + b.dataset.pin).focus()))
      result.querySelectorAll('[data-save]').forEach(
        (b) =>
          (b.onclick = async () => {
            b.disabled = true
            const cnes = b.dataset.save,
              active = b.getAttribute('aria-pressed') === 'false',
              city = selected.id
            try {
              await api('sus/favorites', { city, cnes, active })
              if (!alive()) return
              if (active) favorites.push({ city, cnes, name: units.find((v) => v.id === cnes)?.name })
              else
                favorites.splice(
                  favorites.findIndex((f) => f.cnes === cnes),
                  1,
                )
              favoritesList()
              b.textContent = active ? 'Remover dos favoritos' : 'Favoritar unidade'
              b.setAttribute('aria-pressed', String(active))
            } catch {
              b.textContent = 'Falha ao salvar. Tentar novamente'
            } finally {
              b.disabled = false
            }
          }),
      )
    }
  } catch {
    if (alive())
      root.innerHTML =
        '<p role="alert">Catálogo indisponível. Suas jornadas continuam acessíveis.</p>' +
        btn('Tentar novamente', 'findUnits()', 'pill') +
        outbound('Consultar fonte oficial', cnesSource)
  }
}
// Projeção equiretangular local. Sem tiles, geocodificação ou rastreadores.
function unitMap(items) {
  const points = items.flatMap((u, i) => (u.point ? [{ i, x: u.point[1], y: -u.point[0] }] : []))
  if (!points.length) return ''
  const mid = (k) => (Math.max(...points.map((v) => v[k])) + Math.min(...points.map((v) => v[k]))) / 2
  const x = mid('x'),
    y = mid('y'),
    ratio = Math.cos((y * Math.PI) / 180)
  const scale = Math.max(0.0001, ...points.map((p) => Math.max(Math.abs(p.x - x) * ratio, Math.abs(p.y - y))))
  return (
    '<details><summary>Mapa das unidades desta página</summary><small>Posições aproximadas, sem ruas. Toque no número para ver a unidade. Pontos próximos podem se sobrepor.</small><div class="unitMap"><small>↑ N</small>' +
    points
      .map(
        (p) =>
          '<button class="mapPin" data-pin="' +
          p.i +
          '" style="left:' +
          (50 + (40 * (p.x - x) * ratio) / scale) +
          '%;top:' +
          (50 + (40 * (p.y - y)) / scale) +
          '%" aria-label="Ver ' +
          esc(items[p.i].name) +
          '">' +
          (p.i + 1) +
          '</button>',
      )
      .join('') +
    '</div></details>'
  )
}
