import { kg, lei } from '@/i18n'
import { base, decor } from '@/data/preturi'
import { site } from '@/config/site'
import { cakeBySlug } from '@/data/torturi'
import { MAX_WEIGHT } from '@/data/greutati'
import type { CartItem, Zone } from './types'

/** tortul simplu, cu textul pe el, și decorul din poză, separat */
export function catalogParts(slug: string, weight: number, flavour: string): { base: number; decor: number; total: number } {
  const b = base[flavour]?.[weight] ?? 0, d = decor[slug]?.[weight] ?? 0
  return b ? { base: b, decor: d, total: b + d } : { base: 0, decor: 0, total: 0 }
}
export const catalogPrice = (slug: string, weight: number, flavour: string): number => catalogParts(slug, weight, flavour).total

/** cel mai mic preț al tortului, la greutatea cea mai mică */
export function catalogFrom(slug: string): number {
  const cake = cakeBySlug[slug]
  return Math.min(...cake.flavours.map((f) => catalogPrice(slug, cake.weights[0], f)))
}

/** tort simplu, cu text, fără decor */
export const plain = (id: string, kg: number): number => base[id]?.[kg] ?? 0
/** lei pe kilogram la un gust, fără decor: e același la orice greutate */
export const kgPrice = (id: string): number => Math.round(plain(id, MAX_WEIGHT) / MAX_WEIGHT)

export const itemPrice = (i: CartItem): number => catalogPrice(i.slug, i.weight, i.flavour)

export const cartTotal = (items: CartItem[]) => items.reduce((s, i) => s + itemPrice(i) * i.qty, 0)

/** costul livrării la o comandă de atâția lei; null = nu știm zona */
export const deliveryFee = (zone: Zone, total: number): number | null => (total >= site.delivery.freeFrom ? 0 : zone ? site.delivery[zone] : null)

/** Un tort după poză se discută întâi la telefon, deci cere mai mult timp. */
export const REQUEST_LEAD = 4

/** Zile pentru un tort: cel mare cere mai mult, la fel cel făcut din două bucăți */
export function cakeLead(slug: string, weight: number): number {
  const c = cakeBySlug[slug]
  if (!c) return 2
  if (c.twoFrom && weight >= c.twoFrom) return Math.max(5, c.leadDays)
  if (weight >= 3.5) return Math.max(5, c.leadDays + 1)
  if (weight >= 3) return Math.max(4, c.leadDays)
  return c.leadDays
}

/** Zile necesare înainte de ridicare */
export function leadDays(items: CartItem[], request = false): number {
  return Math.max(request ? REQUEST_LEAD : 1, ...items.map((i) => cakeLead(i.slug, i.weight)))
}

/** formele românești, pentru mesajele către echipă; pe site se folosesc cele din useLang() */
export const formatLei = (n: number) => lei('ro', n)
export const formatKg = (n: number) => kg('ro', n)
