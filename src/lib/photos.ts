'use client'
import { PHOTO_CHARS } from '@/data/cerere'

export class PhotoError extends Error {}
export type Prepared = { url: string; w: number; h: number }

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

/** Desenează poza tot mai mic, până încape în buget. */
function encode(d: Decoded, budget: number): Prepared {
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
    for (const q of [0.86, 0.78, 0.68]) {
      const url = c.toDataURL('image/jpeg', q)
      if (url.startsWith('data:image/jpeg') && url.length > 200 && url.length <= budget) return { url, w: c.width, h: c.height }
    }
    side = Math.round(side * 0.76)
  }
  throw new PhotoError('Nu am reușit să micșorez poza. Încearcă alta.')
}

/**
 * Pregătește poza: o micșorează și o salvează ca JPEG. Nimic nu se desenează pe ea.
 * Redesenarea scoate și datele ascunse din poză (locul, telefonul).
 */
export async function preparePhoto(file: Blob, budget = PHOTO_CHARS): Promise<Prepared> {
  if (file.size > 40 * 1024 * 1024) throw new PhotoError('Poza e prea mare. Alege una sub 40 MB.')
  const d = await decode(file)
  try {
    if (!d.w || !d.h || Math.min(d.w, d.h) < 40) throw new PhotoError('Poza e prea mică și nu se vede nimic. Alege alta.')
    return encode(d, budget)
  } finally {
    d.free()
  }
}
