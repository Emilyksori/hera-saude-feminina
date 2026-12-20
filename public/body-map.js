const BodyMap = (() => {
  const regions = [
    ['head', 'Cabeça', [70, 16], [70, 18]],
    ['face', 'Rosto', [70, 37]],
    ['neck', 'Pescoço', [70, 59], [70, 55]],
    ['shoulders', 'Ombros', [101, 72], [101, 72]],
    ['arms', 'Braços', [29, 103], [111, 103]],
    ['hands', 'Mãos', [17, 139], [123, 139]],
    ['chest', 'Tórax', [70, 78]],
    ['breasts', 'Seios', [55, 98]],
    ['abdomen', 'Abdômen', [70, 118]],
    ['pelvis', 'Região pélvica', [70, 141]],
    ['back', 'Costas', null, [70, 87]],
    ['lower-back', 'Lombar', null, [70, 113]],
    ['hips', 'Quadril', [93, 134], [92, 140]],
    ['legs', 'Pernas', [54, 170], [87, 170]],
    ['knees', 'Joelhos', [85, 197], [55, 197]],
    ['feet', 'Pés', [49, 237], [89, 237]],
    ['other', 'Outra localização'],
  ]
  const silhouette =
    '<svg viewBox="0 0 140 252" aria-hidden="true"><path d="M70 7c-14 0-22 11-22 25 0 11 5 19 12 23v10L43 69q-14 3-18 20l-9 36-4 15q-2 9 5 10 6 1 8-8l14-38 4-8 5 23q-10 22-6 49l3 31-4 31-5 9q-4 8 7 8h11q6 0 7-8l4-40 5-35 5 35 4 40q1 8 7 8h11q11 0 7-8l-5-9-4-31 3-31q4-27-6-49l5-23 4 8 14 38q2 9 8 8 7-1 5-10l-4-15-9-36q-4-17-18-20l-17-4V55q12-7 12-23C92 18 84 7 70 7Z"/></svg>'
  function fields(record) {
    return `<details class="bodyMap"><summary>Localização no corpo (opcional)</summary>
      <p>Marque uma ou mais regiões na figura ou na lista.</p>
      <div class="tabs" role="group" aria-label="Vista do corpo">
        <button type="button" class="on" data-side="2" aria-pressed="true">Frente</button>
        <button type="button" data-side="3" aria-pressed="false">Costas</button>
      </div>
      <div class="bodyMapLayout"><div class="bodyFigure"></div><fieldset><legend>Regiões do corpo</legend>
        ${regions.map(([id, label]) => check(label, 'bodyRegion', record.regions?.includes(id)).replace('name="bodyRegion"', 'name="bodyRegion" value="' + id + '"')).join('')}
      </fieldset></div><div class="between bodyMapFooter"><small data-region-count role="status"></small><button type="button" class="link" data-clear-regions>Limpar seleção</button></div>
    </details>
    ${sel('Frequência', 'frequency', ['Não informada', 'Uma vez', 'Em alguns dias', 'Todos os dias'], record.frequency)}`
  }
  function bind(form) {
    const map = form.querySelector('.bodyMap')
    const figure = map.querySelector('.bodyFigure')
    const list = Array.from(map.querySelectorAll('[name=bodyRegion]'))
    const status = map.querySelector('[data-region-count]')
    const clear = map.querySelector('[data-clear-regions]')
    let view = 2
    function sync() {
      for (const dot of figure.querySelectorAll('[data-region]')) {
        dot.setAttribute('aria-pressed', String(list.find((el) => el.value === dot.dataset.region).checked))
      }
      const count = list.filter((input) => input.checked).length
      const message = count
        ? count === 1
          ? '1 região marcada'
          : count + ' regiões marcadas'
        : 'Nenhuma região marcada'
      if (status.textContent !== message) status.textContent = message
      clear.setAttribute('aria-disabled', String(count === 0))
    }
    function draw() {
      const outline =
        view === 3
          ? silhouette.replace(
              '</svg>',
              '<path class="bodyBackLine" d="M70 64q-3 25 0 50m-14 19q14 11 28 0"/></svg>',
            )
          : silhouette
      figure.innerHTML =
        outline +
        regions
          .map((region) => {
            const [id, label] = region
            const point = region[view]
            if (!point) return ''
            const [x, y] = point
            return `<button type="button" class="bodyDot" aria-label="${label}" title="${label}" data-region="${id}" style="--x:${x / 1.4}%;--y:${y / 2.52}%"></button>`
          })
          .join('')
      sync()
    }
    map.addEventListener('change', sync)
    map.addEventListener('click', (event) => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.dataset.side) {
        view = Number(button.dataset.side)
        for (const side of map.querySelectorAll('[data-side]')) {
          const selected = side === button
          side.classList.toggle('on', selected)
          side.setAttribute('aria-pressed', String(selected))
        }
        draw()
        Experience.enterScreen(figure, [{ opacity: 0.66 }, { opacity: 1 }], 160)
      }
      if (button.dataset.region) {
        const input = list.find((el) => el.value === button.dataset.region)
        input.checked = !input.checked
      }
      if (button === clear && clear.getAttribute('aria-disabled') !== 'true') {
        for (const input of list) input.checked = false
      }
      sync()
    })
    draw()
  }
  return { fields, bind }
})()
