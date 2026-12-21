import { pick, art, action } from './devices.js'
import { catalog } from './device-data.js'
import { kinds, extract } from './device-parser.js'
export function scanner({ box, signal, photo }) {
  if (signal.aborted) return
  const kindsMap = Object.fromEntries(Object.keys(kinds).map((k) => [k, catalog[k][0]]))
  box.innerHTML = `<div class="dvCols">${card(`<small>HERA VISION · LEITURA LOCAL</small><h2>Escanear meu aparelho</h2>${pick('Tipo de visor', 'kind', kindsMap)}<p>Posicione o visor dentro da moldura. Evite reflexos, use boa iluminação e mantenha números, rótulos e unidades visíveis.</p>
 <div class="dvActions">${Experience.upload('Câmera traseira', 'Fotografe o visor', 'class="dvFile" accept="image/*" capture="environment"', 14)}${Experience.upload('Galeria', 'Imagem do visor', 'class="dvFile" accept="image/jpeg,image/png,image/webp"', 4)}</div><small>JPEG, PNG ou WebP · até 8 MB. A foto fica neste navegador.</small>
 <div class="stack" id="dvAdjust" hidden>${['Recorte horizontal', 'Recorte vertical', 'Posição horizontal', 'Posição vertical', 'Contraste'].map((t, i) => `<label>${t}<input type="range" min="${i === 4 ? 50 : 0}" max="${i < 2 ? 85 : i === 4 ? 220 : 100}" value="${i < 2 ? 0 : i === 4 ? 100 : 50}"></label>`).join('')}${action('Girar 90°', 'rotate')}${action('Ler visor', 'ocr', '', 'btn')}</div><p role="status"></p>${action('Cancelar captura', 'cancel')}`)}
 <div class="stack"><div class="dvFrame"></div><small>A leitura pode falhar. Confira no aparelho antes de confirmar. Sem avaliação clínica.</small></div></div>`
  const frame = box.querySelector('.dvFrame'),
    status = box.querySelector('[role=status]'),
    controls = box.querySelector('#dvAdjust'),
    kind = box.querySelector('select'),
    canvas = document.createElement('canvas')
  let image,
    angle = 0,
    job,
    revision = 0
  const sliders = [...controls.querySelectorAll('input')]
  function draw() {
    frame.dataset.kind = kind.value
    if (!image) {
      frame.innerHTML = art(kind.value)
      return
    }
    const [w, h, x, y, c] = sliders.map((s) => Number(s.value) / 100)
    const sw = image.width * (1 - w),
      sh = image.height * (1 - h)
    const scale = Math.min(1, 1600 / Math.max(sw, sh))
    canvas.width = Math.round((angle % 180 ? sh : sw) * scale)
    canvas.height = Math.round((angle % 180 ? sw : sh) * scale)
    const ctx = canvas.getContext('2d')
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.drawImage(
      image,
      (image.width - sw) * x,
      (image.height - sh) * y,
      sw,
      sh,
      (-sw * scale) / 2,
      (-sh * scale) / 2,
      sw * scale,
      sh * scale,
    )
    if (c !== 1) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < pixels.data.length; i++)
        if (i % 4 !== 3) pixels.data[i] = (pixels.data[i] - 128) * c + 128
      ctx.putImageData(pixels, 0, 0)
    }
    frame.replaceChildren(canvas)
  }
  const reset = () => {
    revision++
    job?.abort()
    image?.close?.()
    image = null
    angle = 0
    canvas.width = 0
    controls.hidden = true
    status.textContent = ''
    sliders.forEach((s) => (s.value = s.defaultValue))
    box.querySelectorAll('input[type=file]').forEach((f) => (f.value = ''))
    box.querySelectorAll('input,select,button').forEach((e) => (e.disabled = false))
    draw()
  }
  draw()
  signal.addEventListener('abort', reset, { once: true })
  controls.oninput = draw
  kind.onchange = draw
  box.querySelectorAll('input[type=file]').forEach(
    (f) =>
      (f.onchange = async () => {
        const file = f.files[0]
        if (!file) return
        reset()
        const current = revision
        if (!file.size || file.size > 8000000) {
          status.textContent = 'Escolha JPEG, PNG ou WebP até 8 MB.'
          return
        }
        try {
          const bitmap = await VisionReader.decodeImage(file, await VisionReader.format(file))
          if (current !== revision) {
            bitmap.close?.()
            return
          }
          if (bitmap.width * bitmap.height > 32000000 || Math.min(bitmap.width, bitmap.height) < 32) {
            bitmap.close?.()
            throw Error()
          }
          image = bitmap
          controls.hidden = false
          draw()
        } catch (error) {
          if (current === revision)
            status.textContent = /^Formato /.test(error.message)
              ? error.message
              : 'Imagem incompatível. Repita a captura ou registre manualmente.'
        }
      }),
  )
  box.onclick = async (e) => {
    const op = e.target.closest('[data-dv]')?.dataset.dv
    if (op === 'cancel') return reset()
    if (op === 'rotate') {
      angle = (angle + 90) % 360
      draw()
    }
    if (op !== 'ocr' || !image) return
    job = new AbortController()
    const current = revision
    const locked = box.querySelectorAll('input,select,button:not([data-dv=cancel])')
    locked.forEach((e) => (e.disabled = true))
    status.textContent = 'Preparando imagem…'
    let text = ''
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve))
      if (current !== revision) return
      if (!blob) throw Error('A prévia não pôde ser lida. Ajuste o recorte ou escolha outra foto.')
      const [p] = await VisionReader.read(
        [new File([blob], 'visor.png', { type: 'image/png' })],
        job.signal,
        (_, n, t) => {
          if (current === revision) status.textContent = t + ' ' + Math.round(n * 100) + '%'
        },
        { align: false },
      )
      text = p.text
    } catch (error) {
      if (current !== revision) return
      status.textContent = error.message
      locked.forEach((e) => (e.disabled = false))
      return
    }
    if (current !== revision) return
    const row = extract(kind.value, text)
    const ref = document.createElement('canvas')
    ref.width = canvas.width
    ref.height = canvas.height
    ref.getContext('2d').drawImage(canvas, 0, 0)
    locked.forEach((e) => (e.disabled = false))
    status.textContent = text.trim()
      ? 'Leitura concluída. Confira o resultado ou ajuste a foto.'
      : 'Nenhum texto reconhecido. Ajuste o recorte ou preencha a medição manualmente.'
    photo(row, {
      canvas: ref,
      text,
      repeat: () => {
        dlg.close()
        box.querySelector('[data-dv=ocr]').focus()
      },
    })
  }
}
