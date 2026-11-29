import { kg, lei } from '@/i18n'
import { prices } from '@/data/preturi'
import { cakeBySlug, cakes } from '@/data/torturi'
import type { CartItem } from './types'

export function catalogPrice(slug: string, weight: number, flavour: string): number {
  return prices[slug]?.[weight]?.[flavour] ?? 0
}

/** cel mai mic preț al tortului, la greutatea cea mai mică */
export function catalogFrom(slug: string): number {
  const cake = cakeBySlug[slug]
  return Math.min(...cake.flavours.map((f) => catalogPrice(slug, cake.weights[0], f)))
}

/** cel mai mic preț pe kilogram din vitrină, cu acest gust, cu decorul inclus */
const minPerKg = Object.fromEntries([...new Set(cakes.flatMap((c) => c.flavours))].map((id) => [id, Math.ceil(Math.min(...cakes.filter((c) => c.flavours.includes(id)).flatMap((c) => c.weights.map((w) => catalogPrice(c.slug, w, id) / w))) / 5) * 5]))
export const flavourPerKg = (id: string): number => minPerKg[id]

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

/** formele românești, pentru mesajele către echipă; pe site se folosesc cele din useLang() */
export const formatLei = (n: number) => lei('ro', n)
export const formatKg = (n: number) => kg('ro', n)
