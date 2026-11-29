'use client'
/**
 * Crema trasă la poș, peste poză: fiecare literă sau decor se desenează plat, apoi primește relief
 * (înălțime din alfa → normale → lumină), ca să pară ieșit din sprițul cofetarului.
 */

function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length)
  const k = 1 / (2 * r + 1)
  for (let y = 0; y < h; y++) {
    let s = 0
    for (let x = -r; x <= r; x++) s += src[y * w + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = s * k
      s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0
    for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s * k
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

/** Relief pe un desen plat. `thick` = grosimea șnurului, în pixeli. */
export function puff(c: HTMLCanvasElement, thick: number, gloss = 1): HTMLCanvasElement {
  const w = c.width, h = c.height
  const x = c.getContext('2d', { willReadFrequently: true })!
  const img = x.getImageData(0, 0, w, h)
  const d = img.data
  const a = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255
  const r = Math.max(1, Math.round(thick * 0.32))
  let b = boxBlur(a, w, h, r)
  b = boxBlur(b, w, h, r)
  const b2 = boxBlur(b, w, h, Math.max(1, Math.round(thick * 0.14)))
  const H = new Float32Array(w * h)
  for (let i = 0; i < H.length; i++) H[i] = Math.sqrt(Math.max(0, b2[i] - 0.04)) * a[i]
  const k = thick * 0.5
  const lx = -0.46, ly = -0.62, lz = 0.64
  for (let y = 0; y < h; y++)
    for (let xx = 0; xx < w; xx++) {
      const i = y * w + xx
      if (a[i] < 0.01) continue
      const dx = (H[y * w + Math.min(w - 1, xx + 1)] - H[y * w + Math.max(0, xx - 1)]) * k
      const dy = (H[Math.min(h - 1, y + 1) * w + xx] - H[Math.max(0, y - 1) * w + xx]) * k
      const n = 1 / Math.sqrt(dx * dx + dy * dy + 1)
      const diff = (-dx * lx - dy * ly + lz) * n
      const hz = (lz + 1) / 1.8
      const sp = Math.max(0, (-dx * lx * 0.55 - dy * ly * 0.55 + hz) * n)
      const spec = Math.pow(Math.min(1, sp), 22) * 0.2 * gloss
      const sh = 0.7 + 0.5 * Math.max(0, diff)
      for (let q = 0; q < 3; q++) {
        const v = d[i * 4 + q]
        d[i * 4 + q] = Math.min(255, v * sh + 10 * (sh - 0.7) + 255 * spec)
      }
    }
  x.putImageData(img, 0, 0)
  return c
}

/* ---------- desene, în pătratul [-1, 1] ---------- */
type Draw = (x: CanvasRenderingContext2D, col: string) => void
const TAU = Math.PI * 2
const line = (x: CanvasRenderingContext2D, w: number) => { x.lineWidth = w; x.lineCap = x.lineJoin = 'round' }
const heart = (x: CanvasRenderingContext2D, s = 1) => {
  x.beginPath()
  x.moveTo(0, 0.82 * s)
  x.bezierCurveTo(-1.25 * s, 0.02 * s, -0.86 * s, -0.92 * s, -0.34 * s, -0.78 * s)
  x.bezierCurveTo(-0.14 * s, -0.73 * s, -0.04 * s, -0.56 * s, 0, -0.4 * s)
  x.bezierCurveTo(0.04 * s, -0.56 * s, 0.14 * s, -0.73 * s, 0.34 * s, -0.78 * s)
  x.bezierCurveTo(0.86 * s, -0.92 * s, 1.25 * s, 0.02 * s, 0, 0.82 * s)
  x.closePath()
}
const dot = (x: CanvasRenderingContext2D, px: number, py: number, r: number) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill() }

const DRAW: Record<string, { thick: number; draw: Draw; gloss?: number }> = {
  inima: { thick: 0.6, draw: (x, c) => { x.fillStyle = c; heart(x, 0.96); x.fill() } },
  'inima-contur': { thick: 0.22, draw: (x, c) => { x.strokeStyle = c; line(x, 0.2); heart(x, 0.84); x.stroke() } },
  bulina: { thick: 0.9, draw: (x, c) => { x.fillStyle = c; dot(x, 0, 0, 0.92) } },
  perla: { thick: 1, gloss: 2, draw: (x) => { const g = x.createRadialGradient(-0.3, -0.35, 0.05, 0, 0, 1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#fbeee6'); g.addColorStop(1, '#d9bfb3'); x.fillStyle = g; dot(x, 0, 0, 0.92) } },
  stea: { thick: 0.5, draw: (x, c) => { x.fillStyle = c; x.strokeStyle = c; line(x, 0.14); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.4 : 0.88, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r) } x.closePath(); x.fill(); x.stroke() } },
  margareta: { thick: 0.36, draw: (x, c) => { for (let i = 0; i < 8; i++) { x.save(); x.rotate((i * TAU) / 8); x.fillStyle = c; x.beginPath(); x.ellipse(0, -0.6, 0.2, 0.36, 0, 0, TAU); x.fill(); x.restore() } x.globalCompositeOperation = 'source-over'; x.fillStyle = '#F2B632'; dot(x, 0, 0, 0.27) } },
  floare: { thick: 0.5, draw: (x, c) => { x.fillStyle = c; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; dot(x, Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.42) } x.fillStyle = '#FFF3D6'; dot(x, 0, 0, 0.24) } },
  fundita: { thick: 0.26, draw: (x, c) => { x.strokeStyle = c; x.fillStyle = c; line(x, 0.17)
    for (const k of [-1, 1]) { x.beginPath(); x.moveTo(0, -0.12); x.bezierCurveTo(k * 0.3, -0.75, k * 0.98, -0.72, k * 0.9, -0.2); x.bezierCurveTo(k * 0.84, 0.2, k * 0.3, 0.16, 0, -0.12); x.stroke(); x.beginPath(); x.moveTo(0, -0.06); x.bezierCurveTo(k * 0.14, 0.3, k * 0.34, 0.55, k * 0.56, 0.86); x.stroke() } dot(x, 0, -0.1, 0.17) } },
  fluture: { thick: 0.36, draw: (x, c) => { x.fillStyle = c; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(0, 0.05); x.bezierCurveTo(k * 0.2, -0.85, k * 1.02, -0.9, k * 0.9, -0.28); x.bezierCurveTo(k * 0.84, 0.02, k * 0.4, 0.1, 0, 0.05); x.fill(); x.beginPath(); x.moveTo(0, 0.06); x.bezierCurveTo(k * 0.7, 0.04, k * 0.84, 0.66, k * 0.46, 0.76); x.bezierCurveTo(k * 0.2, 0.8, k * 0.06, 0.4, 0, 0.06); x.fill() } x.strokeStyle = '#4a2a30'; line(x, 0.11); x.beginPath(); x.moveTo(0, -0.34); x.lineTo(0, 0.5); x.stroke(); line(x, 0.05); x.beginPath(); x.moveTo(0, -0.34); x.quadraticCurveTo(-0.1, -0.62, -0.24, -0.66); x.moveTo(0, -0.34); x.quadraticCurveTo(0.1, -0.62, 0.24, -0.66); x.stroke() } },
  coroana: { thick: 0.34, draw: (x, c) => { x.fillStyle = c; x.strokeStyle = c; line(x, 0.12); x.beginPath(); x.moveTo(-0.82, 0.5); x.lineTo(-0.9, -0.36); x.lineTo(-0.42, 0.06); x.lineTo(0, -0.66); x.lineTo(0.42, 0.06); x.lineTo(0.9, -0.36); x.lineTo(0.82, 0.5); x.closePath(); x.fill(); x.stroke(); for (const [a, b] of [[-0.9, -0.44], [0, -0.74], [0.9, -0.44]]) dot(x, a, b, 0.13) } },
  zambet: { thick: 0.2, draw: (x, c) => { x.strokeStyle = c; x.fillStyle = c; line(x, 0.14); x.beginPath(); x.arc(0, 0, 0.8, 0, TAU); x.stroke(); dot(x, -0.3, -0.2, 0.11); dot(x, 0.3, -0.2, 0.11); x.beginPath(); x.arc(0, 0.02, 0.44, 0.3, Math.PI - 0.3); x.stroke() } },
  ursulet: { thick: 0.12, draw: (x, c) => { x.strokeStyle = c; x.fillStyle = c; line(x, 0.085); x.beginPath(); x.moveTo(-0.8, 0.5); x.bezierCurveTo(-0.92, -0.1, -0.78, -0.42, -0.62, -0.52); x.bezierCurveTo(-0.82, -0.94, -0.28, -0.98, -0.26, -0.66); x.bezierCurveTo(-0.1, -0.72, 0.1, -0.72, 0.26, -0.66); x.bezierCurveTo(0.28, -0.98, 0.82, -0.94, 0.62, -0.52); x.bezierCurveTo(0.78, -0.42, 0.92, -0.1, 0.8, 0.5); x.stroke(); dot(x, -0.32, -0.12, 0.07); dot(x, 0.32, -0.12, 0.07); x.beginPath(); x.ellipse(0, 0.16, 0.26, 0.19, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(0, 0.08, 0.11, 0.075, 0, 0, TAU); x.fill(); x.fillStyle = '#E2566F'; for (const k of [-1, 1]) { x.save(); x.translate(k * 0.56, 0.16); x.scale(0.13, 0.13); heart(x, 1); x.fill(); x.restore() } } },
  iepuras: { thick: 0.12, draw: (x, c) => { x.strokeStyle = c; x.fillStyle = c; line(x, 0.085); x.beginPath(); x.moveTo(-0.62, 0.62); x.bezierCurveTo(-0.78, 0.2, -0.66, -0.08, -0.4, -0.2); x.bezierCurveTo(-0.6, -0.98, -0.2, -1.04, -0.1, -0.28); x.lineTo(0.1, -0.28); x.bezierCurveTo(0.2, -1.04, 0.6, -0.98, 0.4, -0.2); x.bezierCurveTo(0.66, -0.08, 0.78, 0.2, 0.62, 0.62); x.stroke(); dot(x, -0.24, 0.14, 0.06); dot(x, 0.24, 0.14, 0.06); x.beginPath(); x.moveTo(0, 0.34); x.lineTo(0, 0.42); x.quadraticCurveTo(-0.08, 0.52, -0.17, 0.46); x.moveTo(0, 0.42); x.quadraticCurveTo(0.08, 0.52, 0.17, 0.46); x.stroke(); x.fillStyle = '#F08BA6'; dot(x, 0, 0.31, 0.065); dot(x, -0.42, 0.33, 0.09); dot(x, 0.42, 0.33, 0.09) } },
  cruciulita: { thick: 0.3, draw: (x, c) => { x.strokeStyle = c; line(x, 0.22); x.beginPath(); x.moveTo(0, -0.82); x.lineTo(0, 0.82); x.moveTo(-0.5, -0.24); x.lineTo(0.5, -0.24); x.stroke() } },
  ramura: { thick: 0.16, draw: (x, c) => { x.strokeStyle = c; x.fillStyle = c; line(x, 0.07); x.beginPath(); x.moveTo(-0.86, 0.42); x.quadraticCurveTo(0, 0.2, 0.86, -0.42); x.stroke(); for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.16, px = -0.86 + 1.72 * t, py = 0.42 - 0.5 * t - 0.34 * t * t; for (const k of [-1, 1]) { x.save(); x.translate(px, py); x.rotate(-0.4 + k * 0.95); x.beginPath(); x.ellipse(0.17, 0, 0.18, 0.085, 0, 0, TAU); x.fill(); x.restore() } } } },
}

const sprites = new Map<string, HTMLCanvasElement>()
export function sprite(kind: string, color: string, px: number): HTMLCanvasElement | null {
  const def = DRAW[kind]
  if (!def) return null
  const size = Math.min(560, Math.max(36, Math.ceil(px / 24) * 24))
  const key = `${kind}|${color}|${size}`
  const hit = sprites.get(key)
  if (hit) return hit
  const c = canvas(size, size)
  const x = c.getContext('2d')!
  x.translate(size / 2, size / 2)
  x.scale(size * 0.45, size * 0.45)
  def.draw(x, color || '#ffffff')
  const out = puff(c, Math.max(4, def.thick * size * 0.45), def.gloss ?? 1)
  sprites.set(key, out)
  if (sprites.size > 160) sprites.delete(sprites.keys().next().value!)
  return out
}

/** Textul, pe cel mult trei rânduri. Întoarce desenul și mărimea lui în unități de suprafață. */
const texts = new Map<string, { c: HTMLCanvasElement; w: number; h: number }>()
export function textSprite(text: string, color: string, family: string, weight: number, k: number): { c: HTMLCanvasElement; w: number; h: number } | null {
  const t = text.trim()
  if (!t) return null
  const key = [t, color, family, k].join('|')
  const hit = texts.get(key)
  if (hit) return hit
  const words = t.split(/\s+/)
  const max = words.length === 1 ? 1 : t.length > 22 ? 3 : t.length > 9 ? 2 : 1
  let lines = [t]
  if (max > 1) {
    // împarte pe rânduri cât mai egale
    let best: string[] = [t], score = 1e9
    const cuts = (from: number, left: number, acc: string[]) => {
      if (left === 1 || from >= words.length) {
        const l = [...acc, words.slice(from).join(' ')].filter(Boolean)
        const len = l.map((z) => z.length), m = Math.max(...len)
        const sc = m + (m - Math.min(...len)) * 0.35 + l.length * 1.2
        if (sc < score) { score = sc; best = l }
        return
      }
      for (let i = from + 1; i <= words.length; i++) cuts(i, left - 1, [...acc, words.slice(from, i).join(' ')])
    }
    cuts(0, max, [])
    lines = best
  }
  const S = 150
  const probe = canvas(8, 8).getContext('2d')!
  const font = `${weight} ${S}px ${family}`
  probe.font = font
  const wmax = Math.max(...lines.map((l) => probe.measureText(l).width))
  const lh = S * 0.92
  const pad = S * 0.34
  const c = canvas(wmax + pad * 2, lh * lines.length + pad * 2)
  const x = c.getContext('2d')!
  x.font = font
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.lineJoin = x.lineCap = 'round'
  x.fillStyle = x.strokeStyle = color
  x.lineWidth = S * 0.012
  lines.forEach((l, i) => {
    const y = pad + lh * (i + 0.5)
    x.strokeText(l, c.width / 2, y)
    x.fillText(l, c.width / 2, y)
  })
  puff(c, S * 0.12)
  // mărimea firească: lățimea să încapă în ~1.55 din 2, dar literele să nu fie uriașe la texte scurte
  const unit = Math.min(1.56 / wmax, 0.46 / S) * k
  const out = { c, w: c.width * unit, h: c.height * unit }
  texts.set(key, out)
  if (texts.size > 30) texts.delete(texts.keys().next().value!)
  return out
}
