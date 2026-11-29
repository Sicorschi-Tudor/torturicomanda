'use client'
import { PHOTO_CHARS } from '@/data/cerere'

export class PhotoError extends Error {}
export type Prepared = { url: string; w: number; h: number; colors: string[] }

type Decoded = { img: CanvasImageSource; w: number; h: number; free: () => void }
/** Deschide poza cu orientarea corectă (telefoanele o salvează rotită). */
async function decode(file: Blob): Promise<Decoded> {
  if ('createImageBitmap' in window) {
    try {
      const b = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { img: b, w: b.width, h: b.height, free: () => b.close() }
    } catch {}
  }
  const url = URL.createObjectURL(file)
  try {
    const i = new Image()
    i.src = url
    await i.decode()
    return { img: i, w: i.naturalWidth, h: i.naturalHeight, free: () => URL.revokeObjectURL(url) }
  } catch {
    URL.revokeObjectURL(url)
    throw new PhotoError('Nu am putut deschide poza. Încearcă una JPG sau PNG.')
  }
}

type Over = (x: CanvasRenderingContext2D, w: number, h: number) => void
/** Desenează poza tot mai mic, până încape în buget. `over` se desenează deasupra, la fiecare mărime. */
function encode(d: Decoded, budget: number, over?: Over): { url: string; w: number; h: number } {
  let side = 1600
  for (let tries = 0; tries < 7; tries++) {
    const k = Math.min(1, side / Math.max(d.w, d.h))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(d.w * k))
    c.height = Math.max(1, Math.round(d.h * k))
    const x = c.getContext('2d')
    if (!x) break
    x.fillStyle = '#fff'
    x.fillRect(0, 0, c.width, c.height)
    x.imageSmoothingQuality = 'high'
    x.drawImage(d.img, 0, 0, c.width, c.height)
    over?.(x, c.width, c.height)
    for (const q of [0.86, 0.78, 0.68]) {
      const url = c.toDataURL('image/jpeg', q)
      if (url.startsWith('data:image/jpeg') && url.length > 200 && url.length <= budget) return { url, w: c.width, h: c.height }
    }
    side = Math.round(side * 0.76)
  }
  throw new PhotoError('Nu am reușit să micșorez poza. Încearcă alta.')
}

/** Culorile principale din poză, de la cele mai prezente la accente. */
function palette(d: Decoded): string[] {
  const S = 72
  const c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d', { willReadFrequently: true })
  if (!x) return []
  x.fillStyle = '#fff'
  x.fillRect(0, 0, S, S)
  x.drawImage(d.img, 0, 0, S, S)
  let p: Uint8ClampedArray
  try { p = x.getImageData(0, 0, S, S).data } catch { return [] }
  const bins = new Map<number, { r: number; g: number; b: number; n: number }>()
  for (let i = 0; i < S * S; i++) {
    const X = i % S, Y = (i / S) | 0
    // mijlocul pozei contează mai mult: acolo e tortul
    const w = 1.35 - Math.hypot(X / S - 0.5, Y / S - 0.5) * 1.6
    const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2]
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
    const o = bins.get(key) ?? { r: 0, g: 0, b: 0, n: 0 }
    o.r += r * w; o.g += g * w; o.b += b * w; o.n += w
    bins.set(key, o)
  }
  const list = [...bins.values()].filter((o) => o.n > 3).map((o) => {
    const r = o.r / o.n, g = o.g / o.n, b = o.b / o.n
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0
    return { r, g, b, score: Math.sqrt(o.n) * (0.35 + sat * 1.3) * (mx < 40 ? 0.35 : 1) }
  }).sort((a, b) => b.score - a.score)
  const out: typeof list = []
  for (const k of list) {
    if (out.length >= 6) break
    if (out.every((o) => Math.hypot((o.r - k.r) * 0.9, (o.g - k.g) * 1.2, (o.b - k.b) * 0.8) > 52)) out.push(k)
  }
  return out.map((k) => '#' + [k.r, k.g, k.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase())
}

/**
 * Pregătește poza: o micșorează, o salvează ca JPEG și îi citește culorile.
 * Redesenarea scoate și datele ascunse din poză (locul, telefonul).
 */
export async function preparePhoto(file: Blob, budget = PHOTO_CHARS): Promise<Prepared> {
  if (file.size > 40 * 1024 * 1024) throw new PhotoError('Poza e prea mare. Alege una sub 40 MB.')
  const d = await decode(file)
  try {
    if (!d.w || !d.h || Math.min(d.w, d.h) < 40) throw new PhotoError('Poza e prea mică și nu se vede nimic. Alege alta.')
    return { ...encode(d, budget), colors: palette(d) }
  } finally {
    d.free()
  }
}

export type Mark = { x: number; y: number; n: number }
/** Poza finală, cu punctele numerotate desenate pe ea și, la nevoie, mai mică. */
export async function bakePhoto(url: string, marks: Mark[], colors: string[], budget = PHOTO_CHARS, tag = ''): Promise<string> {
  if (!marks.length && !colors.length && !tag && url.length <= budget) return url
  const d = await decode(await (await fetch(url)).blob())
  try {
    return encode(d, budget, (x, w, h) => {
      const u = Math.max(16, Math.min(w, h) * 0.046)
      if (tag) {
        x.font = `600 ${u * 0.95}px system-ui, sans-serif`
        x.textBaseline = 'middle'
        const tw = x.measureText(tag).width, bh = u * 1.9
        x.fillStyle = 'rgba(11,11,12,.82)'
        x.beginPath(); x.roundRect(u * 0.8, u * 0.8, tw + u * 1.6, bh, bh / 2); x.fill()
        x.fillStyle = '#fff'
        x.textAlign = 'left'
        x.fillText(tag, u * 1.6, u * 0.8 + bh / 2 + u * 0.06)
      }
      // întâi culorile, apoi punctele: numerele rămân mereu deasupra
      colors.forEach((c, i) => {
        x.save()
        x.shadowColor = 'rgba(0,0,0,.6)'
        x.shadowBlur = u * 0.6
        x.fillStyle = '#fff'
        x.beginPath(); x.arc(u * 1.7 + i * u * 2.5, h - u * 1.7, u * 1.12, 0, 7); x.fill()
        x.restore()
        x.fillStyle = c
        x.beginPath(); x.arc(u * 1.7 + i * u * 2.5, h - u * 1.7, u * 0.96, 0, 7); x.fill()
      })
      for (const m of marks) {
        const px = m.x * w, py = m.y * h
        x.save()
        x.shadowColor = 'rgba(0,0,0,.45)'
        x.shadowBlur = u * 0.7
        x.fillStyle = '#0b0b0c'
        x.beginPath(); x.arc(px, py, u, 0, 7); x.fill()
        x.restore()
        x.lineWidth = u * 0.16
        x.strokeStyle = '#fff'
        x.beginPath(); x.arc(px, py, u, 0, 7); x.stroke()
        x.fillStyle = '#fff'
        x.font = `600 ${u * 1.15}px system-ui, sans-serif`
        x.textAlign = 'center'
        x.textBaseline = 'middle'
        x.fillText(String(m.n), px, py + u * 0.06)
      }
    }).url
  } finally {
    d.free()
  }
}
