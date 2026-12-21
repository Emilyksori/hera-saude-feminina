// Coordinates are in a 960 × 680 scene. All sprites share a foot on the ground plane.
export const plants = ['ipe', 'jacaranda', 'ouro', 'jabuti', 'araucaria', 'quaresma', 'bromelia', 'especial']
export const animals = ['capivara', 'borboleta', 'beija', 'arara', 'tucano', 'vagalume']
export const labels = {
  ipe: 'Ipê-rosa',
  jacaranda: 'Jacarandá',
  ouro: 'Ipê-amarelo',
  jabuti: 'Jabuticabeira',
  araucaria: 'Araucária',
  quaresma: 'Quaresmeira',
  bromelia: 'Bromélia',
  especial: 'Árvore de luz',
  capivara: 'Capivara',
  borboleta: 'Borboleta',
  beija: 'Beija-flor',
  arara: 'Arara',
  tucano: 'Tucano',
  vagalume: 'Vagalumes',
  banco: 'Banco de madeira',
  ponte: 'Ponte',
  lago: 'Lago',
  queda: 'Cachoeira',
  fonte: 'Fonte',
  caminho: 'Caminho de pedras',
  lanterna: 'Lanterna',
  cogumelos: 'Cogumelos',
  cerca: 'Cerca',
  pedra: 'Pedras',
  arbusto: 'Arbusto',
  flores: 'Flores do campo',
  casa: 'Casinha',
  placa: 'Placa',
}
export const cells = Array.from({ length: 49 }, (_, i) => [i % 7, Math.floor(i / 7)])
export const size = (k) => (['lago', 'casa'].includes(k) ? 2 : 1)
export const project = ([x, y], k) => [480 + (x - y) * 64, 365 + (x + y - 6 + size(k) - 1) * 33]
export function valid(items, i, [x, y]) {
  const n = size(i.kind)
  return (
    x >= 0 &&
    y >= 0 &&
    x + n <= 7 &&
    y + n <= 7 &&
    !items.some(
      (j) =>
        j.at &&
        j.id !== i.id &&
        x < j.at[0] + size(j.kind) &&
        x + n > j.at[0] &&
        y < j.at[1] + size(j.kind) &&
        y + n > j.at[1],
    )
  )
}
export function arrange(items) {
  const rank = (i) =>
    i.kind === 'lago'
      ? 0
      : i.kind === 'capivara'
        ? 1
        : i.kind === 'casa'
          ? 2
          : animals.includes(i.kind)
            ? 3
            : plants.includes(i.kind)
              ? 4
              : 5
  const result = items.map((i) => ({ ...i, at: i.fixed ? i.at : null }))
  const used = result.filter((i) => i.at)
  for (const i of result.filter((i) => !i.at).sort((a, b) => rank(a) - rank(b))) {
    const target = {
      lago: [4, 3],
      capivara: [4, 5],
      casa: [0, 1],
      borboleta: [2, 4],
      beija: [5, 2],
      tucano: [1, 3],
      arara: [4, 0],
      vagalume: [3, 1],
      banco: [2, 5],
      ponte: [6, 3],
      lanterna: [3, 6],
      fonte: [5, 1],
      cerca: [0, 3],
      especial: [2, 3],
    }[i.kind]
    function score(at) {
      const [x, y] = at
      const depth = plants.includes(i.kind) && i.kind !== 'bromelia' ? 3.6 : 8.8
      const distance = Math.min(
        3,
        ...used.map((j) => Math.hypot(...project(at).map((v, k) => (v - project(j.at, j.kind)[k]) / 76))),
      )
      return (
        (target
          ? Math.hypot(x - target[0], y - target[1]) * 7
          : Math.abs(x + y - depth) * 0.65 + Math.abs(x - y) * 0.16) -
        distance * 2.2
      )
    }
    // Keep a clearing in front of the water, even with a large collection.
    const tall = plants.includes(i.kind) && i.kind !== 'bromelia'
    if (tall && used.filter((o) => plants.includes(o.kind) && o.kind !== 'bromelia').length >= 14) continue
    i.at =
      cells
        .filter((c) => (!tall || c[0] + c[1] <= 6) && valid(used, i, c))
        .sort((a, b) => score(a) - score(b))[0] || null
    if (i.at) used.push(i)
  }
  return result
}
export function periodLight(v, h = new Date().getHours()) {
  return v !== 'Automático'
    ? v
    : h < 5 || h >= 19
      ? 'Noite'
      : h < 8
        ? 'Amanhecer'
        : h < 17
          ? 'Dia'
          : 'Entardecer'
}
let ctx, seed, night
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const choose = (a) => a[Math.floor(rand() * a.length)]
function layer(w, h, draw, scale = 1) {
  const out = document.createElement('canvas')
  out.width = w * scale
  out.height = h * scale
  const prev = ctx
  ctx = out.getContext('2d')
  ctx.scale(scale, scale)
  draw()
  ctx = prev
  return out
}
function grad(x, y, X, Y, ...colors) {
  const g = ctx.createLinearGradient(x, y, X, Y)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  return g
}
function dot(x, y, w, h, c, a = 0) {
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, a, 0, Math.PI * 2)
  ctx.fill()
}
function line(d, c, w = 0) {
  const p = new Path2D(d)
  if (w) {
    ctx.strokeStyle = c
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(p)
  } else {
    ctx.fillStyle = c
    ctx.fill(p)
  }
}
function at(x, y, f, s = 1, r = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.rotate(r)
  f()
  ctx.restore()
}
function halo(x, y, r, c) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, c)
  g.addColorStop(1, c.slice(0, 7) + '00')
  dot(x, y, r, r, g)
}
function pebble(x, y, s) {
  at(
    x,
    y,
    () => {
      dot(2, 0, 12, 5, '#162a3450')
      line('M-10 0L-7 -7L1 -10L8 -6L11 0L5 3L-5 3Z', grad(0, -10, 3, 4, '#ede5c2', '#9c9a8d', '#616969'))
      line('M-10 0L-7 -7L1 -10L-1 -4L-4 2Z', '#fff5cd88')
    },
    s,
  )
}
function leaf(x, y, len, angle, c = '#56ae51', bright = '#bcdf61') {
  at(
    x,
    y,
    () => {
      line('M0 0Q-13 -19 3 -30Q14 -8 0 0', grad(-5, -23, 7, -4, bright, c, '#176347'))
      line('M0 0L3 -29L2 -10Z', '#fff7a343')
    },
    len / 30,
    angle,
  )
}
function blossom(x, y, r, c) {
  for (let k = 0; k < 5; k++) {
    const a = k * 1.257
    dot(x + r * 0.66 * Math.cos(a), y + r * 0.66 * Math.sin(a), r * 0.67, r * 0.48, c, a)
  }
  dot(x, y, r * 0.38, r * 0.37, '#ffca48')
}
function tuft(x, y, s, flower = false) {
  at(
    x,
    y,
    () => {
      dot(0, 1, 15, 4, '#2e552a33')
      for (let i = -2; i <= 2; i++) leaf(i * 2, 0, 11 + rand() * 14, i * 0.53)
      if (flower) blossom(-3, -17, 5, choose(['#fffbd5', '#ffad31', '#ff7696', '#f69efe']))
    },
    s,
  )
}
const island =
  'M75 319L425 140Q480 112 535 140L885 319Q956 355 885 395L535 577Q480 605 425 577L75 395Q4 355 75 319Z'
function ground(light, atmosphere) {
  const dusk = light === 'Entardecer',
    dawn = light === 'Amanhecer'
  const sky = night
    ? ['#182047', '#354273', '#546e94']
    : dusk
      ? ['#f39789', '#ffdaa6', '#edb7be']
      : dawn
        ? ['#d7b7ef', '#ffe2cb', '#def0ed']
        : ['#b8e8ee', '#ecf7e7', '#d0eadf']
  ctx.fillStyle = grad(0, 0, 0, 680, ...sky)
  ctx.fillRect(0, 0, 960, 680)
  if (atmosphere?.sky && atmosphere.petals) {
    ctx.save()
    ctx.globalAlpha = night ? 0.52 : 0.3
    ctx.fillStyle = grad(0, 0, 840, 620, atmosphere.sky, atmosphere.sky, atmosphere.petals)
    ctx.fillRect(0, 0, 960, 680)
    ctx.globalAlpha = night ? 0.35 : 0.45
    for (const [x, y, scale, angle] of [[87, 78, .75, -.6], [146, 142, .4, .6], [206, 49, .55, -.3], [862, 117, .55, .7]]) {
      at(x, y, () => line('M0 0C-13-3-12-18 4-19C11-15 14-5 0 0Z', atmosphere.petals), scale, angle)
    }
    ctx.restore()
  }
  seed = 336
  for (let i = 0; i < 70; i++)
    dot(rand() * 960, rand() * 350, 1 + rand() * 2, 2, night ? '#fff4bdad' : '#ffffff96')
  const sy = night ? 95 : dusk ? 160 : 110
  halo(748, sy, 143, night ? '#c1ecff94' : '#fffadaee')
  dot(748, sy, 44, 44, night ? '#fffbd0' : '#fff9cf')
  if (night) dot(733, sy - 13, 37, 37, '#3a4979')
  for (const [x, y] of [
    [94, 149],
    [822, 211],
    [585, 76],
    [285, 94],
  ]) {
    for (let i = 0; i < 5; i++)
      dot(x + i * 25, y - rand() * 8, 54, 10 + rand() * 13, night ? '#bbd8ff0e' : '#ffffff52')
  }
  for (let i = 0; i < 3; i++)
    at(0, 230 + i * 45, () =>
      line(
        'M0 -34Q74 -120 197 -32T460 2T749 -12Q840 -77 960 -65V253H0Z',
        grad(0, -95, 0, 155, night ? '#182b5561' : dusk ? '#d679732c' : '#508c8028', '#84988800'),
      ),
    )
  ctx.save()
  ctx.shadowBlur = 38
  ctx.shadowOffsetY = 28
  ctx.shadowColor = '#18243855'
  at(0, 56, () => line(island, '#3b4054'))
  ctx.restore()
  for (let z = 60; z >= 0; z -= 2)
    at(0, z, () =>
      line(
        island,
        z > 20
          ? grad(45, 0, 915, 0, '#aa6849', '#cd8552', '#aa623f', '#814334', '#6c3933')
          : z > 5
            ? '#498043'
            : '#75b646',
      ),
    )
  for (let j = 0; j < 2; j++)
    for (let t = 0; t < 125; t++) {
      const u = rand() * 388,
        x = 480 + (j ? u : -u),
        y = 584 - u * 0.51 + 24 + rand() * 27
      dot(
        x,
        y,
        2 + rand() * 8,
        1 + rand() * 4,
        choose(['#edb4736b', '#622e2f50', '#732e2a47', '#fac88650']),
        j ? -0.44 : 0.44,
      )
    }
  line(
    island,
    grad(
      50,
      240,
      815,
      495,
      ...(night
        ? ['#75b98f', '#409689', '#226072']
        : dusk
          ? ['#eff490', '#aece53', '#628755']
          : ['#e5ee82', '#a6d957', '#6ebe59']),
    ),
  )
  ctx.save()
  ctx.clip(new Path2D(island))
  for (let t = 0; t < 2500; t++) {
    const x = rand() * 960,
      y = rand() * 590
    dot(x, y, rand() * 12 + 1, rand() * 4 + 1, choose(['#26824112', '#fffbb531', '#46983e15', '#f8fa872e']))
    if (t % 4 === 0) line('M' + x + ' ' + y + 'l-4 -6l5 4l3 -6l-1 9Z', choose(['#37783e4d', '#faffad77']))
  }
  ctx.restore()
  for (let j = 0; j < 4; j++)
    for (let t = 0; t < 46; t++) {
      const u = 34 + rand() * 374,
        x = 480 + (j % 2 ? u : -u),
        y = (j < 2 ? 140 + u * 0.51 : 590 - u * 0.51) + rand() * 17 - 9
      if (rand() < 0.24) pebble(x, y, rand() + 0.45)
      else tuft(x, y, rand() * 0.8 + 0.32, rand() < 0.27)
    }
  for (let i = 0; i < 68; i++) {
    const x = rand() * 680 - 340,
      y = (rand() - 0.5) * (365 - Math.abs(x) * 0.98)
    tuft(480 + x, 363 + y, 0.28 + rand() * 0.48, rand() < 0.48)
  }
  if (night)
    for (let i = 0; i < 42; i++) {
      const x = 100 + rand() * 760,
        y = 120 + rand() * 370
      halo(x, y, 11, '#ffe98199')
      dot(x, y, 2, 2, '#fffba7')
    }
}

const green = ['#1d6443', '#539f41', '#b8df56', '#e1f297']
const foliage = {
  ipe: ['#9f385f', '#ec609a', '#ff9ab4', '#ffe1d7'],
  jacaranda: ['#483675', '#7963be', '#b491ef', '#f2d8ff'],
  ouro: ['#bd5b1c', '#f49d16', '#ffdc39', '#fff8a0'],
  quaresma: ['#712868', '#ad50bb', '#e680e8', '#fbd2ff'],
  especial: ['#007969', '#25b5a0', '#69e4be', '#fffbbc'],
  jabuti: ['#114a44', '#287755', '#77b948', '#bfe870'],
  araucaria: ['#133f3c', '#1b7254', '#4faa60', '#9ed776'],
}
function crown(x, y, w, h, p) {
  const [dark, base, mid, light] = p
  dot(x, y, w, h, grad(x - w * 0.15, y - h, x + 3, y + h, mid, base, dark))
  for (let j = 0; j < 32; j++) {
    const a = rand() * 6.28,
      t = Math.sqrt(rand()) * 0.95,
      u = Math.cos(a) * t,
      v = Math.sin(a) * t
    const r = w * (0.14 + rand() * 0.21),
      X = x + u * w,
      Y = y + v * h
    dot(
      X,
      Y,
      r,
      r * 0.82,
      grad(
        X - r / 2,
        Y - r,
        X + r * 0.5,
        Y + r,
        ...(v + u * 0.35 < 0 ? [light, mid, base] : [mid, base, dark]),
      ),
    )
  }
  for (let j = 0; j < 74; j++) {
    const a = rand() * 6.28,
      t = Math.sqrt(rand()),
      u = Math.cos(a) * t,
      v = Math.sin(a) * t
    dot(
      x + u * w,
      y + v * h,
      1 + rand() * 3.4,
      1 + rand(),
      choose(v < 0 ? [light, mid, light] : [base, dark, mid]),
      a,
    )
  }
}
function trunk(h, w) {
  at(
    0,
    0,
    () => {
      line(
        'M-19 1Q-6 -4 -8 -30L-13 -51L0 -77L-3 -49L7 -34L9 -17Q9 -6 18 0L5 -2L1 3L-6 -1Z',
        grad(-10, 0, 10, 0, '#78402c', '#cc8a4f', '#874330', '#522e30'),
      )
      line('M-14 0Q-3 -6 -6 -33L1 -15L-3 -4Z', '#efb172')
      line('M1 -1Q6 -20 -3 -39L6 -26L9 -5Z', '#683b32')
    },
    w,
  )
}
function tree(k, stage) {
  const p = foliage[k] || green
  if (stage === 1) {
    dot(0, 0, 17, 8, '#8d572c')
    dot(0, -7, 8, 12, grad(-6, -18, 5, -1, '#fff69a', '#af612c'), 0.48)
    return
  }
  if (stage === 2) {
    line('M0 0Q6 -12 -2 -27', '#498941', 4)
    leaf(1, -15, 33, -1)
    leaf(1, -20, 38, 0.86)
    leaf(0, -26, 18, -0.1)
    return
  }
  if (k === 'bromelia') {
    if (stage === 3) {
      for (let k = -2; k <= 2; k++) leaf(0, 0, 28 - Math.abs(k) * 3, k * 0.55)
      return
    }
    for (let j = 0; j < 3; j++)
      for (let i = -3; i <= 3; i++)
        leaf(
          i * 1.2,
          -j * 5,
          42 - j * 6 + rand() * 10,
          i * 0.46,
          j === 2 && stage === 5 ? '#a91d53' : '#338a49',
          j === 2 && stage === 5 ? '#ff866f' : '#a8d84b',
        )
    if (stage === 5)
      for (let j = 0; j < 5; j++)
        for (const m of [-1, 1]) leaf(0, -28 - j * 6, 26 - j * 2, m * (1 - j * 0.18), '#d4204f', '#ffae43')
    return
  }
  if (stage === 3) {
    trunk(42, 0.62)
    for (let j = 0; j < 7; j++)
      leaf(
        0,
        -18 - j * 5,
        32 - j * 1.6,
        (j % 2 ? 1 : -1) * (1.4 - j * 0.1),
        green[1],
        j === 6 ? p[2] : green[2],
      )
    return
  }
  const adult = stage === 5
  if (k === 'araucaria') {
    line('M0 0L0 -130', '#553a34', 12)
    line('M-3 -2L-3 -126', '#bd7954', 4)
    for (let j = 0; j < 4; j++) {
      const y = -52 - j * 24,
        w = 54 - j * 8
      for (const m of [-1, 1]) {
        line('M0 ' + y + 'q' + m * w + ' 10 ' + m * w + ' -19', '#674133', 5)
        crown(m * w * 0.77, y - 18, w * 0.54, 11, p)
      }
      crown(0, y - 11, w * 0.54, 11, p)
    }
    crown(-2, -150, 24, 14, p)
    if (adult) for (let j = 0; j < 4; j++) dot(j * 10 - 15, -130 + rand() * 5, 4, 6, '#936431')
    return
  }
  const tops = {
    ipe: [
      [-38, -81, 27, 23],
      [38, -88, 29, 22],
      [-18, -113, 36, 29],
      [21, -123, 30, 24],
      [6, -86, 27, 23],
    ],
    jacaranda: [
      [-56, -81, 26, 17],
      [47, -96, 36, 18],
      [-22, -110, 41, 22],
      [19, -114, 25, 18],
      [-1, -76, 23, 14],
    ],
    ouro: [
      [-24, -78, 29, 24],
      [41, -100, 23, 25],
      [-29, -121, 30, 28],
      [3, -137, 23, 21],
      [11, -99, 25, 22],
    ],
    jabuti: [
      [-32, -65, 26, 24],
      [29, -61, 27, 21],
      [0, -89, 43, 34],
      [12, -54, 22, 14],
    ],
    quaresma: [
      [-27, -64, 24, 23],
      [31, -70, 22, 29],
      [6, -107, 32, 33],
      [-4, -80, 26, 28],
    ],
    especial: [
      [-38, -84, 24, 26],
      [35, -87, 31, 30],
      [0, -118, 40, 37],
      [0, -86, 25, 19],
    ],
  }[k]
  trunk(70, k === 'jabuti' ? 1.15 : 0.95)
  for (const [x, y] of tops) {
    const path = 'M0 -22Q' + x + ' -49 ' + x + ' ' + y
    line(path, '#64332d', 8)
    line(path, '#b27147', 4)
  }
  for (const [x, y, w, h] of tops) {
    crown(x, y, w, h, adult ? p : green)
    if (adult && k !== 'jabuti')
      for (let i = 0; i < 6; i++)
        blossom(x + rand() * w * 1.5 - w * 0.75, y + rand() * h - h * 0.6, 2 + rand() * 3, p[3])
  }
  if (k === 'jabuti' && adult)
    for (let j = 0; j < 24; j++) {
      const x = (rand() - 0.5) * 22,
        y = -14 - rand() * 37
      dot(x, y, 4, 4, '#402338')
      dot(x - 1, y - 2, 1.5, 1.5, '#edbbf9')
    }
}
function capy() {
  const fur = grad(-22, -53, 5, 1, '#ffcf83', '#cf8346', '#8f492e')
  for (const x of [-24, -11, 13, 23]) dot(x, -6, 8, 8, '#79422c')
  dot(-8, -24, 34, 24, fur, -0.1)
  dot(-18, -27, 21, 17, '#eda35850')
  dot(14, -48, 7, 10, '#7f4634', -0.4)
  dot(34, -48, 7, 9, '#9a5335', 0.4)
  line(
    'M-1 -19Q-10 -49 14 -51Q39 -54 44 -30Q50 -8 26 -7Q4 -6 -1 -19',
    grad(6, -52, 11, -8, '#ffcf87', '#df9854', '#b46439'),
  )
  dot(9, -45, 6, 7, '#ac633b')
  dot(9, -45, 3.7, 4, '#6a3a32')
  dot(35, -23, 15, 13, '#915035', -0.1)
  dot(38, -26, 12, 7, '#6b3f32')
  dot(34, -28, 2, 1.4, '#291c22')
  dot(44, -28, 2, 1.4, '#291c22')
  dot(19, -32, 3, 3.5, '#311d21')
  dot(18, -33, 1, 1, '#fff8c1')
  dot(12, -25, 5, 2.3, '#f9946a')
  line('M37 -22Q38 -16 31 -18', '#492622', 1.7)
  for (let i = 0; i < 15; i++) dot(-32 + rand() * 24, -35 + rand() * 14, 2.4, 1, '#ffe6ad60', -0.65)
}
function wood(d, w = 7) {
  line(d, '#683830', w + 3)
  line(d, '#d78749', w)
  line(d, '#ffcc7b', 1)
}
function decor(k) {
  switch (k) {
    case 'lago':
      dot(0, 2, 96, 47, '#557736')
      dot(0, -1, 94, 44, '#ffda87')
      dot(
        0,
        -2,
        89,
        41,
        grad(
          0,
          -44,
          0,
          38,
          ...(night ? ['#18386a', '#2269a0', '#74d2c5'] : ['#0a8194', '#33c7cd', '#99f1d1']),
        ),
      )
      for (let i = 0; i < 18; i++) dot(rand() * 111 - 57, rand() * 45 - 25, rand() * 13, 1.3, '#edfcffab')
      for (let j = 0; j < 19; j++) {
        const a = j * 0.35
        pebble(91 * Math.cos(a), 43 * Math.sin(a), 0.6 + rand() * 0.82)
      }
      for (let j = 0; j < 4; j++) {
        const x = j % 2 ? 54 : -45,
          y = j * 7 - 16
        dot(x + j * 4, y, 13, 6, '#66ab50')
        blossom(x + j * 4, y - 4, 5, '#ffe2da')
      }
      tuft(-75, -20, 1.3)
      tuft(63, -31, 1.5)
      break
    case 'capivara':
      at(0, 0, capy, 1.15)
      break
    case 'borboleta':
      for (const m of [-1, 1]) {
        dot(m * 12, -53, 10, 21, '#52294e', m * 0.58)
        dot(m * 12, -54, 8, 16, '#ff9746', m * 0.58)
        dot(m * 10, -37, 10, 9, '#ec4879')
        dot(m * 15, -60, 4, 5, '#fff2aa')
      }
      dot(0, -45, 3, 13, '#3e2646')
      break
    case 'vagalume':
      for (let j = 0; j < 7; j++) {
        const x = rand() * 76 - 38,
          y = -15 - rand() * 70
        halo(x, y, 20, '#fff760bd')
        dot(x, y, 3, 3, '#fffca7')
      }
      break
    case 'beija':
    case 'tucano':
    case 'arara': {
      const humming = k === 'beija',
        macaw = k === 'arara'
      if (!humming) {
        wood('M0 0L0 -30L-18 -35M0 -28L26 -32', 9)
      }
      at(
        2,
        humming ? -53 : -48,
        () => {
          const c = humming ? '#1cab84' : macaw ? '#f04c37' : '#212940'
          line('M-9 -6L-35 35L3 16Z', c)
          dot(0, -3, 17, 23, c, 0.4)
          dot(10, -18, 16, 16, c)
          dot(15, -16, 11, 12, '#fff1c4')
          dot(-11, 0, 11, 22, macaw ? '#3678cc' : '#295477', 0.56)
          if (humming) leaf(-4, -9, 48, -1.2, '#098384', '#a7f4b7')
          line(
            humming ? 'M23 -22L65 -25L22 -17Z' : 'M21 -25Q60 -31 56 -6Q48 -13 21 -10Z',
            humming ? '#44324a' : grad(25, -20, 55, -10, '#fff345', '#ff8a20', '#57223b'),
          )
          dot(17, -20, 3, 3, '#222138')
        },
        humming ? 0.7 : 1,
      )
      break
    }
    case 'banco':
    case 'cerca':
    case 'ponte':
      for (const x of [-31, 31]) wood('M' + x + ' ' + x * 0.32 + 'v-43')
      if (k === 'ponte')
        for (let j = -4; j <= 4; j++) wood('M' + (j * 10 - 10) + ' ' + (j * j * 0.9 - 16) + 'l20 -10', 9)
      else {
        wood('M-38 -51L39 -27', 11)
        wood('M-38 -35L39 -11', 9)
        if (k === 'banco') {
          wood('M-45 -24L30 0', 10)
          wood('M-41 -19V-5M28 2V16')
        }
      }
      break

    case 'lanterna':
    case 'placa':
      wood('M0 0V-49', 7)
      if (k === 'placa') {
        wood('M-30 -54L30 -43', 24)
        line('M-10 -54L5 -51L2 -56M5 -51L0 -47', '#613527', 3)
      } else {
        halo(0, -51, 54, night ? '#ffe476ed' : '#fffb897a')
        dot(0, -51, 13, 19, '#76423a')
        dot(0, -51, 10, 14, '#ffea80')
        line('M-18 -62L0 -79L18 -62Z', '#b74b39')
      }
      break
    case 'casa':
      line('M-55 -63L5 -40V18L-55 -5Z', '#ffdea0')
      line('M5 -40L36 -92L65 -62V-8L5 18Z', '#d18c53')
      line('M-70 -66L-26 -116L42 -94L2 -36Z', grad(0, -115, 10, -42, '#ffb15c', '#d44e34', '#933341'))
      wood('M0 -37L39 -95L76 -61')
      line('M24 8V-32L43 -39V0Z', '#764034')
      line('M-42 -40L-18 -30V-8L-42 -18Z', night ? '#ffe886' : '#47a8b6')
      tuft(-46, 2, 1.2, true)
      break
    case 'cogumelos':
      for (const [x, y] of [
        [-12, -31],
        [13, -16],
      ]) {
        dot(x, y / 2, 7, 16, '#ffeec3')
        dot(x, y, 17, 11, '#ed4944')
        dot(x - 5, y - 4, 4, 3, '#fff4c9')
        dot(x + 6, y, 3, 3, '#fff4c9')
      }
      break
    case 'fonte':
    case 'queda':
      dot(0, 0, 42, 17, '#88878b')
      dot(0, -5, 39, 13, '#59dcea')
      if (k === 'queda') {
        for (let i = 0; i < 5; i++) pebble(0, -i * 11, 3 - i * 0.36)
        line('M-6 -59Q12 -65 11 -5H-13Z', '#9de7f9')
      } else {
        wood('M0 -3V-43', 14)
        dot(0, -41, 24, 9, '#bb9d87')
        dot(0, -44, 22, 6, '#72deb9')
        line('M-30 -3Q-30 -80 0 -44Q32 -76 32 -3', '#ddfaff', 4)
      }
      break
    case 'arbusto':
      crown(0, -19, 36, 23, green)
      break
    case 'flores':
      for (let i = -2; i <= 2; i++) tuft(i * 10, rand() * 10, 1.35, true)
      break
    default:
      for (let i = -1; i <= 1; i++) pebble(i * 21, i * 6, k === 'caminho' ? 1.2 : 2 - rand())
  }
}

const sprites = new Map()
function sprite(i) {
  const stage = i.stage || 5
  const key = [i.kind, stage, night].join(':')
  if (!sprites.has(key)) {
    seed = 174 + labels[i.kind].length
    const art = layer(
      224,
      254,
      () => at(112, 191, () => (plants.includes(i.kind) ? tree(i.kind, stage) : decor(i.kind))),
      1.5,
    )
    if (sprites.size >= 88) sprites.delete(sprites.keys().next().value)
    if (night && !['lanterna', 'vagalume', 'lago', 'casa'].includes(i.kind)) {
      const shade = art.getContext('2d')
      shade.globalCompositeOperation = 'source-atop'
      shade.fillStyle = '#1d286356'
      shade.fillRect(0, 0, art.width, art.height)
    }
    sprites.set(key, art)
  }
  return sprites.get(key)
}
export function thumb(canvas, k, stage = 5) {
  night = false
  const c = canvas.getContext('2d')
  const w = plants.includes(k) && stage >= 4 ? 195 : k === 'lago' ? 215 : k === 'casa' ? 170 : 133
  c.clearRect(0, 0, 180, 180)
  c.save()
  c.translate(90, k === 'lago' ? 96 : 143)
  c.scale(158 / w, 158 / w)
  c.drawImage(sprite({ kind: k, stage }), -112, -191, 224, 254)
  c.restore()
}
const landscapes = new Map()
export function paint(
  canvas,
  items,
  { light = 'Dia', edit = false, selected, preview, clock = 0, effect, atmosphere } = {},
) {
  ctx = canvas.getContext('2d')
  night = light === 'Noite'
  const landscapeKey = [light, atmosphere?.sky, atmosphere?.petals].join(':')
  if (!landscapes.has(landscapeKey)) {
    if (landscapes.size >= 2) landscapes.delete(landscapes.keys().next().value)
    landscapes.set(
      landscapeKey,
      layer(960, 680, () => ground(light, atmosphere), 1.5),
    )
  }
  const terrain = landscapes.get(landscapeKey)
  ctx.save()
  ctx.scale(canvas.width / 960, canvas.height / 680)
  ctx.drawImage(terrain, 0, 0, 960, 680)
  const placed = items.filter((i) => i.at).sort((a, b) => project(a.at, a.kind)[1] - project(b.at, b.kind)[1])
  for (const i of placed) {
    const [x, y] = project(i.at, i.kind),
      r = plants.includes(i.kind) && i.stage > 3 ? 48 : 27
    dot(x + 7, y, r, Math.round(r * 0.38), '#0d342338')
    dot(x + (light === 'Entardecer' ? 28 : 8), y + 4, r * 0.8, r * 0.25, '#183b293d')
  }
  if (edit)
    for (const cell of cells) {
      const [x, y] = project(cell),
        ok = !selected || valid(items, selected, cell)
      dot(x, y, 13, 8, ok ? '#ffffffb8' : '#6c37398a')
      dot(x, y, 6, 4, ok ? '#276348' : '#ffb19c')
    }
  for (const i of placed) {
    const [x, y] = project(i.at, i.kind)
    const floating = ['borboleta', 'beija', 'vagalume'].includes(i.kind)
    const t = effect?.id === i.id ? effect.t : 2
    const b = effect?.kind === 'plant' && t < 0.42
    if (t < 1) {
      dot(x, y, 23, 10, '#8d573bcc')
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4
        dot(
          x + Math.cos(a) * t * 46,
          y - 110 * (effect.kind === 'water' ? 1 - t : t) + Math.sin(a) * 24,
          4 * (1 - t),
          effect.kind === 'water' ? 7 : 4,
          effect.kind === 'water' ? '#64e4fc' : '#fff9b3',
        )
      }
    }
    at(x, y + (floating ? Math.sin(clock * 0.0023 + x) * 6 : 0), () => {
      if (selected?.id === i.id) dot(0, 0, 40, 17, '#fff4b5b3')
      if (i.flip) ctx.scale(-1, 1)
      const s =
        (t < 1 ? 1 + 0.1 * Math.sin(t * Math.PI * 4) : 1) * (plants.includes(i.kind) && i.stage < 4 ? 1.3 : 1)
      ctx.scale(i.kind === 'borboleta' ? s * (0.8 + 0.2 * Math.cos(clock * 0.004)) : s, s)
      ctx.drawImage(sprite(b ? { ...i, stage: 1 } : i), -112, -191, 224, 254)
      if (i.kind === 'capivara' && clock % 5300 < 230 && clock > 0) {
        dot(21, -37, 5, 5, '#df9651')
        line('M18 -36Q21 -32 24 -36', '#45231c', 2)
      }
      if (i.kind === 'placa' && i.name) {
        if (i.flip) ctx.scale(-1, 1)

        ctx.save()
        ctx.rotate(i.flip ? -0.18 : 0.18)
        ctx.fillStyle = '#d78749'
        ctx.fillRect(-29, -58, 58, 17)
        ctx.font = 'bold 12px sans-serif'
        ctx.fillStyle = '#432319'
        ctx.textAlign = 'center'
        ctx.fillText(i.name, 0, -45, 54)
        ctx.restore()
      }
      if (night && !['lanterna', 'vagalume'].includes(i.kind)) {
        ctx.globalAlpha = 0.23
        ctx.globalCompositeOperation = 'multiply'
        ctx.drawImage(sprite(i), -112, -191, 224, 254)
      }
    })
  }
  if (preview && selected) {
    const [x, y] = project(preview, selected.kind),
      ok = valid(items, selected, preview)
    dot(x, y, 55, 25, ok ? '#098c63bd' : '#a82538dd')
    ctx.save()
    ctx.globalAlpha = 0.65
    ctx.drawImage(sprite(selected), x - 112, y - 191, 224, 254)
    ctx.restore()
  }
  ctx.restore()
  return placed
}
export function gridPoint([x, y]) {
  const a = (x - 480) / 64,
    b = (y - 365) / 33
  return [Math.round(3 + (a + b) / 2), Math.round(3 + (b - a) / 2)]
}
export function hit(placed, [x, y]) {
  return [...placed].reverse().find((i) => {
    const [u, v] = project(i.at, i.kind),
      tall = plants.includes(i.kind) && i.stage > 3
    return (
      Math.abs(x - u) < (i.kind === 'lago' ? 82 : tall ? 47 : 36) && y <= v + 16 && y >= v - (tall ? 130 : 72)
    )
  })
}
