import { flavourById } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import type { CartItem } from './types'

const round5 = (n: number) => Math.round(n / 5) * 5

export function catalogPrice(slug: string, weight: number, flavour: string): number {
  const cake = cakeBySlug[slug]
  if (!cake) return 0
  const fl = flavourById[flavour] ?? flavourById[cake.flavours[0]]
  return round5(weight * (fl.pricePerKg + cake.decorPerKg) + cake.decorFixed)
}

export function catalogFrom(slug: string): number {
  const cake = cakeBySlug[slug]
  return Math.min(...cake.flavours.map((f) => catalogPrice(slug, cake.weights[0], f)))
}

export const itemPrice = (i: CartItem): number => catalogPrice(i.slug, i.weight, i.flavour)

export const cartTotal = (items: CartItem[]) => items.reduce((s, i) => s + itemPrice(i) * i.qty, 0)

/** Un tort după poză se discută întâi la telefon, deci cere mai mult timp. */
export const REQUEST_LEAD = 4

/** Zile necesare înainte de ridicare */
export function leadDays(items: CartItem[], request = false): number {
  let d = request ? REQUEST_LEAD : 1
  for (const i of items) d = Math.max(d, cakeBySlug[i.slug]?.leadDays ?? 2)
  return d
}

export function formatLei(n: number) {
  return `${n.toLocaleString('ro-RO').replace(/\./g, ' ')} lei`
}
export function formatKg(n: number) {
  return n < 1 ? `${n * 1000} g` : `${String(n).replace('.', ',')} kg`
}
/** ~140 g la o porție */
export const portions = (kg: number) => Math.round(kg / 0.14)
