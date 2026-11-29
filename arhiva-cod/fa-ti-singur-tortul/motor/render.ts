'use client'
import { modelById, patterns, stickerById, type Model } from '@/data/decor'
import type { CakeConfig } from '@/lib/types'
import { sprite, textSprite } from './cream'

const cache = new Map<string, Promise<HTMLImageElement>>()
export function load(src: string): Promise<HTMLImageElement> {
  let p = cache.get(src)
  if (!p) {
    p = new Promise((ok, no) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = no
      i.src = src
    })
    cache.set(src, p)
    p.catch(() => cache.delete(src))
  }
  return p
}

export type Assets = { model: Model; base: HTMLImageElement; zones: HTMLImageElement[]; photos: Record<string, HTMLImageElement> }
export async function loadAssets(id: string): Promise<Assets> {
  const model = modelById[id]
  const [base, ...zones] = await Promise.all([load(`/modele/${id}.webp`), ...model.zones.map((_, i) => load(`/modele/${id}-z${i}.webp`))])
  const names = ['cireasa', 'capsuna', 'zmeura']
  const ph = await Promise.all(names.map((n) => load(`/accente/${n}.webp`)))
  return { model, base, zones, photos: Object.fromEntries(names.map((n, i) => [n, ph[i]])) }
}

/** Fonturile trebuie să fie gata înainte de a desena pe canvas. */
export async function loadFonts() {
  const css = getComputedStyle(document.documentElement)
  const get = (v: string) => css.getPropertyValue(v).trim()
  const f = { mana: { family: get('--font-script'), weight: 700 }, elegant: { family: get('--font-elegant'), weight: 700 }, simplu: { family: get('--font-body'), weight: 700 } }
  await Promise.all(Object.values(f).map((x) => document.fonts.load(`${x.weight} 60px ${x.family}`, 'ăâîșț Abc').catch(() => null)))
  return f
}
export type Fonts = Awaited<ReturnType<typeof loadFonts>>

/** Modelul pe care l-am pus automat: poziții fixe, ferite de text. */
export function patternSpots(c: CakeConfig, fonts: Fonts | null): { x: number; y: number; s: number }[] {
  const p = patterns.find((x) => x.id === c.pattern)
  if (!p || !p.kind) return []
  const m = modelById[c.model]
  const L = m.surface.limit
  const t = fonts ? textSprite(c.text, c.textColor, fonts[c.font].family, fonts[c.font].weight, c.textSize) : null
  const free = (x: number, y: number, r: number) => !t || Math.abs(x - c.textX) > t.w / 2 - 0.1 + r || Math.abs(y - c.textY) > t.h / 2 - 0.12 + r
  const out: { x: number; y: number; s: number }[] = []
  const size = { inima: 0.1, bulina: 0.045, margareta: 0.12, stea: 0.095, perla: 0.05, fundita: 0.15 }[p.kind] ?? 0.1
  const rings = p.kind === 'bulina' || p.kind === 'perla' ? [[0.84, 17], [0.62, 11], [0.36, 6]] : p.kind === 'fundita' ? [[0.76, 6]] : [[0.8, 10], [0.54, 6], [0.24, 3]]
  rings.forEach(([r, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ri * 0.62 + 0.3
      const j = Math.sin(i * 12.9898 + ri * 4.1) * 0.5
      const x = Math.cos(a) * (r + j * 0.07) * L, y = Math.sin(a) * (r + j * 0.07) * L
      if (free(x, y, size)) out.push({ x, y, s: size * (1 + j * 0.24) })
    }
  })
  return out
}

/** suprafață → pixeli din poză */
export const toImage = (m: Model, x: number, y: number): [number, number] => {
  const { c, u, v, bend } = m.surface
  return [(c[0] + x * u[0] + y * v[0]) * m.w, (c[1] + x * u[1] + y * v[1] - (bend ?? 0) * x * x) * m.h]
}
export const toSurface = (m: Model, px: number, py: number): [number, number] => {
  const { c, u, v } = m.surface
  const X = px / m.w - c[0], Y = py / m.h - c[1]
  const a = u[0], b = v[0], d = u[1], e = v[1]
  const det = a * e - b * d
  return [(X * e - b * Y) / det, (a * Y - d * X) / det]
}

const tintCache = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>()
function tinted(z: HTMLImageElement, color: string): HTMLCanvasElement {
  let m = tintCache.get(z)
  if (!m) tintCache.set(z, (m = new Map()))
  const hit = m.get(color)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = z.naturalWidth
  c.height = z.naturalHeight
  const x = c.getContext('2d')!
  x.drawImage(z, 0, 0)
  x.globalCompositeOperation = 'multiply'
  x.fillStyle = color
  x.fillRect(0, 0, c.width, c.height)
  x.globalCompositeOperation = 'destination-in'
  x.drawImage(z, 0, 0)
  if (m.size > 14) m.delete(m.keys().next().value!)
  m.set(color, c)
  return c
}

export type View = { x: number; y: number; k: number }
/** Cum se așază poza în canvas. */
export function viewOf(m: Model, W: number, H: number, pad = 0.05): View {
  const k = Math.min((W * (1 - pad * 2)) / m.w, (H * (1 - pad * 2)) / m.h)
  return { k, x: (W - m.w * k) / 2, y: (H - m.h * k) / 2 }
}

export function render(ctx: CanvasRenderingContext2D, W: number, H: number, a: Assets, c: CakeConfig, fonts: Fonts | null, opt: { selected?: number; textSelected?: boolean; pad?: number; bare?: boolean } = {}) {
  const m = a.model
  const v = viewOf(m, W, H, opt.pad)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.imageSmoothingQuality = 'high'
  // umbra de sub tort
  if (!opt.bare) {
  ctx.save()
  ctx.translate(W / 2, v.y + m.h * v.k * 0.965)
  ctx.scale(1, 0.14)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, m.w * v.k * 0.5)
  g.addColorStop(0, 'rgba(110,15,55,.38)')
  g.addColorStop(1, 'rgba(110,15,55,0)')
  ctx.fillStyle = g
  ctx.fillRect(-W, -W, W * 2, W * 2)
  ctx.restore()
  }

  ctx.setTransform(v.k, 0, 0, v.k, v.x, v.y)
  ctx.drawImage(a.base, 0, 0, m.w, m.h)
  m.zones.forEach((_, i) => {
    const col = c.colors[i]
    if (col && a.zones[i]) ctx.drawImage(tinted(a.zones[i], col), 0, 0, m.w, m.h)
  })

  const { u, v: vv } = m.surface
  const ux = u[0] * m.w, uy = u[1] * m.h, vx = vv[0] * m.w, vy = vv[1] * m.h
  const unit = Math.hypot(ux, uy)
  const shadow = (blur: number, on = true) => {
    ctx.shadowColor = on ? 'rgba(70,12,34,.38)' : 'transparent'
    ctx.shadowBlur = blur * v.k
    ctx.shadowOffsetX = blur * 0.32 * v.k
    ctx.shadowOffsetY = blur * 0.5 * v.k
  }
  /** desenează culcat pe tort */
  const lay = (cv: HTMLCanvasElement, x: number, y: number, w: number, h: number) => {
    const [px, py] = toImage(m, x, y)
    ctx.setTransform((v.k * ux), (v.k * uy), (v.k * vx), (v.k * vy), v.x + px * v.k, v.y + py * v.k)
    ctx.drawImage(cv, -w / 2, -h / 2, w, h)
  }
  shadow(7)
  for (const s of patternSpots(c, fonts)) {
    const kind = patterns.find((p) => p.id === c.pattern)!.kind
    const sp = sprite(kind, c.patternColor, s.s * unit * 2 * Math.max(1, v.k))
    if (sp) lay(sp, s.x, s.y, s.s * 2.2, s.s * 2.2)
  }
  // textul
  if (fonts) {
    const f = fonts[c.font]
    const t = textSprite(c.text, c.textColor, f.family, f.weight, c.textSize)
    if (t) {
      shadow(6)
      if (m.surface.bend) {
        // scris pe un perete rotund: îl punem fâșie cu fâșie
        const n = 48
        const sw = t.c.width / n
        shadow(0, false)
        for (let i = 0; i < n; i++) {
          const x = c.textX - t.w / 2 + (t.w * (i + 0.5)) / n
          const [px, py] = toImage(m, x, c.textY)
          ctx.setTransform(v.k * ux, v.k * uy, v.k * vx, v.k * vy, v.x + px * v.k, v.y + py * v.k)
          ctx.drawImage(t.c, i * sw, 0, sw, t.c.height, -t.w / n / 2 - 0.0008, -t.h / 2, t.w / n + 0.0016, t.h)
        }
      } else lay(t.c, c.textX, c.textY, t.w, t.h)
      if (opt.textSelected) outline(ctx, m, v, c.textX, c.textY, t.w / 2, t.h / 2)
    }
  }
  // decorul pus de client, de sus în jos
  const order = c.items.map((it, i) => ({ it, i })).sort((p, q) => p.it.y - q.it.y)
  for (const { it, i } of order) {
    const st = stickerById[it.k]
    if (!st) continue
    const r = st.size * it.s
    if (st.type === 'crema') {
      const sp = sprite(it.k, it.c, r * unit * 2 * Math.max(1, v.k))
      if (!sp) continue
      shadow(it.k === 'perla' || it.k === 'bulina' ? 5 : 7)
      lay(sp, it.x, it.y, r * 2.2, r * 2.2)
    } else {
      const img = a.photos[it.k]
      if (!img) continue
      const [px, py] = toImage(m, it.x, it.y)
      const w = r * unit * 2 * (img.naturalWidth / Math.max(img.naturalWidth, img.naturalHeight)), h = (w * img.naturalHeight) / img.naturalWidth
      ctx.setTransform(v.k, 0, 0, v.k, v.x, v.y)
      shadow(0, false)
      const sg = ctx.createRadialGradient(px, py, 0, px, py, w * 0.55)
      sg.addColorStop(0, 'rgba(60,8,28,.5)')
      sg.addColorStop(1, 'rgba(60,8,28,0)')
      ctx.save()
      ctx.translate(px, py)
      ctx.scale(1, 0.42)
      ctx.translate(-px, -py)
      ctx.fillStyle = sg
      ctx.fillRect(px - w, py - w, w * 2, w * 2)
      ctx.restore()
      ctx.drawImage(img, px - w / 2, py - h * 0.93, w, h)
    }
    if (opt.selected === i) outline(ctx, m, v, it.x, it.y, r * 1.1, r * 1.1)
  }
  shadow(0, false)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function outline(ctx: CanvasRenderingContext2D, m: Model, v: View, x: number, y: number, hw: number, hh: number) {
  const { u, v: vv } = m.surface
  const [px, py] = toImage(m, x, y)
  ctx.save()
  ctx.shadowColor = 'transparent'
  ctx.setTransform(v.k * u[0] * m.w, v.k * u[1] * m.h, v.k * vv[0] * m.w, v.k * vv[1] * m.h, v.x + px * v.k, v.y + py * v.k)
  ctx.lineWidth = 0.012
  ctx.setLineDash([0.04, 0.03])
  ctx.strokeStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(-hw - 0.03, -hh - 0.03, hw * 2 + 0.06, hh * 2 + 0.06, 0.07)
  ctx.stroke()
  ctx.lineDashOffset = 0.035
  ctx.strokeStyle = '#D4286B'
  ctx.stroke()
  ctx.restore()
}

/** Ce e sub deget: index de decor, 'text' sau null */
export function hit(m: Model, c: CakeConfig, fonts: Fonts | null, x: number, y: number): number | 'text' | null {
  for (let i = c.items.length - 1; i >= 0; i--) {
    const it = c.items[i], st = stickerById[it.k]
    if (!st) continue
    const r = Math.max(0.1, st.size * it.s * 1.05)
    const dy = st.type === 'foto' ? y - it.y + r * 0.9 : y - it.y
    if (Math.hypot(x - it.x, dy) < r * (st.type === 'foto' ? 1.15 : 1)) return i
  }
  if (fonts) {
    const t = textSprite(c.text, c.textColor, fonts[c.font].family, fonts[c.font].weight, c.textSize)
    if (t && Math.abs(x - c.textX) < t.w / 2 && Math.abs(y - c.textY) < t.h / 2) return 'text'
  }
  return null
}

export function snapshot(a: Assets, c: CakeConfig, fonts: Fonts | null, size = 820): string {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const tmp = document.createElement('canvas')
  tmp.width = tmp.height = size
  render(tmp.getContext('2d')!, size, size, a, c, fonts)
  const x = cv.getContext('2d')!
  const g = x.createRadialGradient(size / 2, size * 0.45, size * 0.1, size / 2, size / 2, size * 0.8)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(1, '#ffd3e0')
  x.fillStyle = g
  x.fillRect(0, 0, size, size)
  x.drawImage(tmp, 0, 0)
  return cv.toDataURL('image/jpeg', 0.86)
}
