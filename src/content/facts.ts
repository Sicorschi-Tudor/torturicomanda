import { site } from '@/config/site'
import { flavours } from '@/data/gusturi'
import { WEIGHTS } from '@/data/greutati'
import { decor } from '@/data/preturi'
import { cakeBySlug, cakes, type Occasion } from '@/data/torturi'
import { kg, lei, portions, tr, type Lang } from '@/i18n'
import { catalogFrom, catalogPrice, plain } from '@/lib/price'

/** Textele paginilor stau aici, în ambele limbi; cifrele vin din tabelul de prețuri, deci nu pot rămâne în urmă. */
export const pick = <T,>(lang: Lang, ro: T, ru: T): T => (lang === 'ru' ? ru : ro)

/** ultima dată când s-au schimbat prețurile sau condițiile; se scrie de mână */
export const UPDATED = '2026-11-30'

/** „a, b și c” */
export const list = (lang: Lang, a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${pick(lang, 'și', 'и')} ${a[a.length - 1]}`)
const quoted = (lang: Lang, s: string) => pick(lang, s, `«${s}»`)
export const flavourName = (lang: Lang, id: string) => quoted(lang, tr(lang, flavours.find((f) => f.id === id)!.name))
export const cakeName = (lang: Lang, slug: string) => pick(lang, `„${tr(lang, cakeBySlug[slug].name)}”`, `«${tr(lang, cakeBySlug[slug].name)}»`)
/** „19 torturi”, „20 de torturi” */
export const cate = (n: number, s: string) => (n % 100 >= 1 && n % 100 <= 19 ? `${n} ${s}` : `${n} de ${s}`)
/** 1000 → „1 000”, ca în restul site-ului */
export const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

/** „2 kg” rămâne pe același rând; doar pe ecran, nu și în datele pentru Google */
export const nb = (s: string) => s.replace(/(\d) (?=(kg|g|lei|кг|г|леев|лея|лей)(?![a-zа-яăâîșț])|\d{3}(?!\d))/g, '$1\u00a0')
/** tortul simplu, la o greutate: cel mai ieftin și cel mai scump gust */
export const plainMin = (w: number) => Math.min(...flavours.map((f) => plain(f.id, w)))
export const plainMax = (w: number) => Math.max(...flavours.map((f) => plain(f.id, w)))
/** „Red Velvet 385, Snickers și Medovik 395…” */
export function flavourPrices(lang: Lang, w: number) {
  const by = new Map<number, string[]>()
  for (const f of flavours) by.set(plain(f.id, w), [...(by.get(plain(f.id, w)) ?? []), flavourName(lang, f.id)])
  return [...by].sort((a, b) => a[0] - b[0]).map(([p, n]) => `${list(lang, n)} ${num(p)}`).join(', ')
}
/** cât adaugă decorul din vitrină, la o greutate */
export const decorRange = (w: number) => {
  const v = cakes.map((c) => decor[c.slug]?.[w] ?? 0).filter(Boolean)
  return [Math.min(...v), Math.max(...v)] as const
}
/** tortul la o greutate, cu gustul cel mai ieftin */
export const cakeFrom = (slug: string, w: number) => Math.min(...cakeBySlug[slug].flavours.map((f) => catalogPrice(slug, w, f)))
export const ofOccasion = (o: Occasion) => cakes.filter((c) => c.occasions.includes(o)).sort((a, b) => catalogFrom(a.slug) - catalogFrom(b.slug))
export const occasionFrom = (o: Occasion) => catalogFrom(ofOccasion(o)[0].slug)
/** „Fluturi albi 300, Lalele 335…”, la 500 g */
export const cakePrices = (lang: Lang, slugs: string[], w = WEIGHTS[0]) => [...slugs].sort((a, b) => cakeFrom(a, w) - cakeFrom(b, w)).map((s) => `${cakeName(lang, s)} ${num(cakeFrom(s, w))}`).join(', ')
export const withDecorFrom = Math.min(...cakes.filter((c) => c.decor).map((c) => catalogFrom(c.slug)))
export const cheapest = Math.min(...cakes.map((c) => catalogFrom(c.slug)))
export const priciest = Math.max(...cakes.map((c) => Math.max(...c.flavours.map((f) => catalogPrice(c.slug, c.weights[c.weights.length - 1], f)))))
/** greutatea potrivită pentru atâția oameni, din treptele la care se face tortul; null = peste cea mai mare */
export const weightFor = (people: number, grams = 140) => WEIGHTS.find((w) => Math.round((w * 1000) / grams) >= people) ?? null

export const L = (lang: Lang) => ({
  lei: (n: number) => lei(lang, n),
  kg: (n: number) => kg(lang, n),
  /** „21 de porții” */
  portions: (w: number) => portions(w),
  city: lei(lang, site.delivery.chisinau),
  suburb: lei(lang, site.delivery.suburbii),
  free: lei(lang, site.delivery.freeFrom),
  hours: site.hours[1]!.join('–'),
})
export const baptism = ['ursulet-nor', 'iepuras-nor', 'sfantul-botez']
