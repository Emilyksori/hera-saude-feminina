const VisionReader = (() => {
  const maxPages = 8,
    maxBytes = 12000000
  function canvas(w, h) {
    const c = document.createElement('canvas')
    c.width = Math.ceil(w)
    c.height = Math.ceil(h)
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, c.width, c.height)
    return c
  }
  function rotate(c, angle) {
    if (!angle) return c
    const a = (angle * Math.PI) / 180,
      cos = Math.abs(Math.cos(a)),
      sin = Math.abs(Math.sin(a))
    const out = canvas(c.width * cos + c.height * sin, c.height * cos + c.width * sin)
    const ctx = out.getContext('2d')
    ctx.translate(out.width / 2, out.height / 2)
    ctx.rotate(a)
    ctx.drawImage(c, -c.width / 2, -c.height / 2)
    return out
  }
  // A projeção de linhas de texto é mais concentrada quando a página está alinhada.
  function tilt(c) {
    const scale = Math.min(1, 600 / Math.max(c.width, c.height))
    const mini = canvas(c.width * scale, c.height * scale)
    const { width: w, height: h } = mini
    const ctx = mini.getContext('2d')
    ctx.drawImage(c, 0, 0, w, h)
    const pixels = ctx.getImageData(0, 0, w, h).data,
      points = []
    for (let y = 3; y < h - 3; y++)
      for (let x = 3; x < w - 3; x++) if (pixels[4 * (y * w + x) + 1] < 170) points.push(x, y)
    if (points.length < 150 || points.length > w * h * 0.6) return 0
    let best = 0,
      angle = 0
    const bins = new Uint32Array(2402)
    for (const base of [0, 90]) {
      for (let i = -12; i <= 12; i += 0.5) {
        const a = ((i + base) * Math.PI) / 180
        const dx = Math.sin(a),
          dy = Math.cos(a)
        bins.fill(0)
        for (let j = 0; j < points.length; j += 2)
          bins[Math.round(points[j] * dx + points[j + 1] * dy) + 1200]++
        let score = 0
        for (const n of bins) score += n * n
        if (score > best) {
          best = score
          angle = i + base
        }
      }
    }
    return angle
  }
  function enhance(c) {
    const { width: w, height: h } = c,
      out = canvas(w, h),
      ctx = out.getContext('2d')
    ctx.filter = 'blur(0.55px)'
    ctx.drawImage(c, 0, 0)
    const image = ctx.getImageData(0, 0, w, h),
      pixels = image.data
    const sums = new Uint32Array((w + 1) * (h + 1))
    let min = 255,
      max = 0
    for (let y = 0; y < h; y++) {
      let row = 0
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const g = Math.round(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2])
        pixels[i] = g
        min = Math.min(min, g)
        max = Math.max(max, g)
        row += g
        sums[(y + 1) * (w + 1) + x + 1] = sums[y * (w + 1) + x + 1] + row
      }
    }
    const uneven = max - min < 155 || sums.at(-1) / (w * h) < 210
    for (let y = 0; y < h; y++) {
      const top = Math.max(0, y - 19),
        bottom = Math.min(h, y + 20)
      for (let x = 0; x < w; x++) {
        const k = (y * w + x) * 4
        let g = ((pixels[k] - min) * 255) / (max - min || 1)
        if (uneven) {
          const l = Math.max(0, x - 19),
            r = Math.min(w, x + 20),
            b = bottom * (w + 1),
            t = top * (w + 1)
          const avg = (sums[b + r] - sums[b + l] - sums[t + r] + sums[t + l]) / ((r - l) * (bottom - top))
          g = pixels[k] < avg - 9 ? 0 : 255
        }
        pixels[k] = pixels[k + 1] = pixels[k + 2] = g
      }
    }
    ctx.putImageData(image, 0, 0)
    return { out, blank: max - min < 12, weak: max - min < 65 }
  }
  async function format(file) {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
    const header = String.fromCharCode(...bytes)
    const type = header.startsWith('%PDF-')
      ? 'pdf'
      : header.startsWith('\xff\xd8\xff')
        ? 'jpeg'
        : header.startsWith('\x89PNG\r\n\x1a\n')
          ? 'png'
          : /^RIFF....WEBP/s.test(header)
            ? 'webp'
            : ''
    const declared = file.type.toLowerCase().replace(/^image\/jpg$/, 'image/jpeg')
    if (
      !type ||
      (declared &&
        declared !== 'application/octet-stream' &&
        declared !== (type === 'pdf' ? 'application/pdf' : 'image/' + type))
    )
      throw Error('Formato ou conteúdo inválido. Use JPG, PNG, WEBP ou PDF.')
    return type
  }
  async function decodeImage(file, type) {
    if (type === 'pdf') throw Error('Formato inválido. Escolha uma imagem JPEG, PNG ou WebP.')
    const blob = new Blob([file], { type: 'image/' + type })
    if (typeof createImageBitmap === 'function') {
      try {
        return await createImageBitmap(blob, { imageOrientation: 'from-image' })
      } catch {
        // Alguns navegadores móveis só decodificam a foto em um elemento de imagem.
      }
    }
    const url = URL.createObjectURL(blob)
    try {
      const image = new Image()
      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = () => reject(Error('Formato de imagem incompatível com este navegador.'))
        image.src = url
      })
      return image
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  function textLines(items) {
    const rows = []
    for (const it of items) {
      if (!it.str?.trim()) continue
      const [, , , , x, y] = it.transform
      let row = rows.at(-1)
      if (!row || Math.abs(row.y - y) > Math.max(2, it.height * 0.33)) {
        row = { y, items: [] }
        rows.push(row)
      }
      row.items.push({ x, end: x + it.width, text: it.str })
    }
    return rows
      .map((row) =>
        row.items
          .sort((a, b) => a.x - b.x)
          .map((v, i, list) => (i && v.x - list[i - 1].end > 1 ? ' ' : '') + v.text)
          .join(''),
      )
      .join('\n')
  }
  function loadOCR() {
    if (window.Tesseract) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = base + 'tesseract.min.js'
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
  }
  const base = new URL('/ocr/', location.origin).href
  async function read(files, signal, progress, { turn = 0, align = true } = {}) {
    if (!files.length || files.some((f) => !f.size) || files.reduce((n, f) => n + f.size, 0) > maxBytes)
      throw Error('Escolha arquivos não vazios de até 12 MB no total.')
    if (files.length > maxPages) throw Error('Escolha até 8 páginas por vez.')
    const formats = await Promise.all(files.map(format))
    let worker, task, timer, loading, failRecognition
    const pages = []
    function cancel() {
      if (worker) worker.terminate()
      else
        loading?.then(
          (w) => w.terminate(),
          () => {},
        )
      task?.destroy()
      worker = null
      loading = null
      task = null
    }
    signal.addEventListener('abort', cancel, { once: true })
    async function recognize(c) {
      let abort
      const interrupted = new Promise((_, reject) => {
        failRecognition = reject
        abort = () => reject(signal.reason)
        signal.addEventListener('abort', abort, { once: true })
        timer = setTimeout(() => reject(Error('Tempo de leitura excedido.')), 60000)
      })
      try {
        await Promise.race([loadOCR(), interrupted])
        signal.throwIfAborted()
        loading ??= Tesseract.createWorker('por+eng', 1, {
          workerPath: base + 'worker.min.js',
          workerBlobURL: false,
          corePath: base + 'tesseract-core-lstm.js',
          langPath: base,
          gzip: false,
          cacheMethod: 'none',
          errorHandler: () =>
            failRecognition?.(Error('Leitor local indisponível. Reabra a leitura ou digite os dados.')),
          logger: (m) => {
            if (m.status === 'recognizing text') progress(pages.length, m.progress, 'Reconhecendo texto')
          },
        })
        worker ??= await Promise.race([loading, interrupted])
        signal.throwIfAborted()
        return (await Promise.race([worker.recognize(c), interrupted])).data
      } catch (error) {
        signal.throwIfAborted()
        if (error instanceof Error && /^(?:Tempo |Leitor local )/.test(error.message)) throw error
        throw Error('Leitor local indisponível. Reabra a leitura ou digite os dados.', { cause: error })
      } finally {
        failRecognition = null
        signal.removeEventListener('abort', abort)
        clearTimeout(timer)
      }
    }
    async function process(c, native = '') {
      signal.throwIfAborted()
      let angle = 0,
        uncertain = false,
        text = native,
        origin = 'PDF'
      if (!native.trim()) {
        origin = 'OCR'
        c = rotate(c, turn)
        angle = align && !turn ? tilt(c) : 0
        c = rotate(c, angle)
        const { out, blank, weak } = enhance(c)
        const data = blank ? {} : await recognize(out)
        text = data.text || ''
        uncertain = weak || !text.trim() || !(data.confidence >= 80)
        out.width = 0
      }
      signal.throwIfAborted()
      if (text.includes('\0') || text.length > 60000)
        throw Error('Texto inválido ou longo demais. Divida o arquivo.')
      pages.push({ text, origin, uncertain, angle, jpeg: c.toDataURL('image/jpeg', 0.82) })
      c.width = 0
      progress(pages.length, 0, 'Página pronta')
    }
    try {
      for (const [i, file] of files.entries()) {
        signal.throwIfAborted()
        progress(pages.length, 0, 'Preparando documento')
        if (formats[i] === 'pdf') {
          const pdfjs = await import('./ocr/pdf.min.mjs')
          pdfjs.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs'
          task = pdfjs.getDocument({
            data: new Uint8Array(await file.arrayBuffer()),
            isEvalSupported: false,
            maxImageSize: 32000000,
            wasmUrl: base,
            standardFontDataUrl: base,
            stopAtErrors: true,
            enableXfa: false,
          })
          const pdf = await task.promise
          if (pages.length + pdf.numPages > maxPages) throw Error('Escolha até 8 páginas por vez.')
          for (let j = 1; j <= pdf.numPages; j++) {
            signal.throwIfAborted()
            const page = await pdf.getPage(j)
            const size = page.getViewport({ scale: 1 })
            const viewport = page.getViewport({ scale: 2000 / Math.max(size.width, size.height) })
            const c = canvas(viewport.width, viewport.height)
            await page.render({ canvas: c, viewport }).promise
            const text = textLines((await page.getTextContent()).items)
            const native = /[\p{L}]{3}/u.test(text) && !text.includes('�')
            await process(c, native ? text : '')
            page.cleanup()
          }
          await task.destroy()
          task = null
        } else {
          if (pages.length >= maxPages) throw Error('Escolha até 8 páginas por vez.')
          const im = await decodeImage(file, formats[i])
          try {
            if (im.width * im.height > 48000000 || Math.min(im.width, im.height) < 32)
              throw Error('Dimensões de imagem inválidas.')
            const scale = Math.min(2, 2000 / Math.max(im.width, im.height))
            const c = canvas(im.width * scale, im.height * scale)
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
            await process(c)
          } finally {
            im.close?.()
          }
        }
      }
      if (pages.map((p) => p.text).join('\n\n').length > 60000)
        throw Error('Texto longo demais. Divida o arquivo.')
      return pages
    } finally {
      signal.removeEventListener('abort', cancel)
      cancel()
    }
  }
  return { read, format, decodeImage, tilt }
})()
