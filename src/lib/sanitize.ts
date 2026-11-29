import { flavourById } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import { MAX_CAKE_TEXT, MAX_COLORS, MAX_NOTE, MAX_PHOTOS, MAX_PHOTO_CHARS, MAX_PINS, requestWeights } from '@/data/cerere'
import { own } from './own'
import type { CartItem, PhotoNote, SentRequest } from './types'

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export function cleanItems(raw: unknown): CartItem[] | null {
  if (!Array.isArray(raw) || raw.length > 20) return null
  const out: CartItem[] = []
  for (const r of raw) {
    if (!r || typeof r !== 'object') return null
    const i = r as Record<string, unknown>
    const qty = Number(i.qty)
    if (!Number.isInteger(qty) || qty < 1 || qty > 20 || i.type !== 'catalog') return null
    const cake = own(cakeBySlug, i.slug)
    if (!cake || !cake.flavours.includes(i.flavour as string) || !cake.weights.includes(i.weight as number)) return null
    out.push({ key: '', type: 'catalog', slug: cake.slug, flavour: i.flavour as string, weight: i.weight as number, message: cake.canWrite ? text(i.message, MAX_CAKE_TEXT) : '', qty })
  }
  return out
}

export function cleanRequest(raw: unknown): SentRequest | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const notes = Array.isArray(r.notes) ? r.notes.slice(0, MAX_PHOTOS * MAX_PINS) : []
  const colors = Array.isArray(r.colors) ? r.colors.slice(0, MAX_COLORS) : []
  return {
    description: typeof r.description === 'string' ? r.description.replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 900) : '',
    weight: typeof r.weight === 'string' && requestWeights.includes(r.weight) ? r.weight : '',
    flavour: own(flavourById, r.flavour)?.id ?? '',
    text: text(r.text, MAX_CAKE_TEXT),
    notes: notes.flatMap((x): PhotoNote[] => {
      const o = (x ?? {}) as Record<string, unknown>
      const photo = Number(o.photo), n = Number(o.n)
      if (!Number.isInteger(photo) || photo < 1 || photo > MAX_PHOTOS || !Number.isInteger(n) || n < 1 || n > MAX_PHOTOS * MAX_PINS) return []
      return [{ photo, n, text: text(o.text, MAX_NOTE) }]
    }),
    colors: colors.filter((c): c is string => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)),
  }
}

/** Pozele clientului. Întoarce null dacă vreuna nu e un JPEG în regulă: mai bine o eroare clară decât o poză pierdută. */
export function cleanPhotos(raw: unknown): Buffer[] | null {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw) || raw.length > MAX_PHOTOS) return null
  const out: Buffer[] = []
  for (const p of raw) {
    if (typeof p !== 'string' || p.length > MAX_PHOTO_CHARS || !p.startsWith('data:image/jpeg;base64,')) return null
    const b64 = p.slice(23)
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return null
    const buf = Buffer.from(b64, 'base64')
    // semnătura JPEG, nu doar ce scrie în antet
    if (buf.length < 200 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null
    out.push(buf)
  }
  return out
}
