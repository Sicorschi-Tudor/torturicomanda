import { site } from '@/config/site'
import { flavours } from '@/data/gusturi'
import { CUSTOM_MIN, CUSTOM_STEP, FIXED_WEIGHTS, WEIGHTS } from '@/data/greutati'
import { decor } from '@/data/preturi'
import { cakeBySlug, cakes, type Cake, type Occasion } from '@/data/torturi'
import { PORTION_G, kg, lei, portions, ruForm, tr, type Lang } from '@/i18n'
import { cakeLead, catalogFrom, catalogPrice, kgPrice, plain } from '@/lib/price'

/** Textele paginilor stau aici, în ambele limbi; cifrele vin din tabelul de prețuri, deci nu pot rămâne în urmă. */
export const pick = <T,>(lang: Lang, ro: T, ru: T): T => (lang === 'ru' ? ru : ro)

/** ultima dată când s-au schimbat prețurile sau condițiile; se scrie de mână */
export const UPDATED = '2026-12-07'

/** „a, b și c” */
export const list = (lang: Lang, a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${pick(lang, 'și', 'и')} ${a[a.length - 1]}`)
const quoted = (lang: Lang, s: string) => pick(lang, s, `«${s}»`)
export const flavourName = (lang: Lang, id: string) => quoted(lang, tr(lang, flavours.find((f) => f.id === id)!.name))
export const cakeName = (lang: Lang, slug: string) => pick(lang, `„${tr(lang, cakeBySlug[slug].name)}”`, `«${tr(lang, cakeBySlug[slug].name)}»`)
/** „19 torturi”, „20 de torturi” */
export const cate = (n: number, s: string) => (n % 100 >= 1 && n % 100 <= 19 ? `${n} ${s}` : `${n} de ${s}`)
/** 1000 → „1 000”, ca în restul site-ului */
export const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
/** rusă, după cifră: formele pentru 1, 2–4 și 5+ („1 начинка”, „2 начинки”, „7 начинок”) */
export const ruN = (n: number, f: [string, string, string]) => `${n} ${f[ruForm(n)]}`
/** „2 zile” / „2 дня” */
export const zile = (lang: Lang, n: number) => pick(lang, n === 1 ? '1 zi' : cate(n, 'zile'), ruN(n, ['день', 'дня', 'дней']))
/** „2–5 zile” / „2–5 дней”; o singură cifră dacă cele două sunt egale */
export const zileRange = (lang: Lang, a: number, b: number) => (a === b ? zile(lang, a) : `${a}–${zile(lang, b)}`)

/** cea mai mică și cea mai mare greutate la care se face un tort */
export const MIN_W = WEIGHTS[0]
export const MAX_W = WEIGHTS[WEIGHTS.length - 1]
/** a doua greutate fixă (1,7 kg), reperul pentru un tort obișnuit */
export const MID_W = FIXED_WEIGHTS[1]
/** pasul greutății pe care o alege clientul, de la CUSTOM_MIN în sus */
export const STEP_W = CUSTOM_STEP
/** „500 g, 1,7 kg sau de la 2 la 4 kg, din 500 în 500 g” */
export const weightChoices = (lang: Lang, hi = MAX_W) => {
  const fixed = FIXED_WEIGHTS.map((w) => kg(lang, w)).join(', '), lo = String(CUSTOM_MIN).replace('.', ',')
  return pick(lang, `${fixed} sau de la ${lo} la ${kg(lang, hi)}, din ${STEP_W * 1000} în ${STEP_W * 1000} g`, `${fixed} или от ${lo} до ${kg(lang, hi)} с шагом ${kg(lang, STEP_W)}`)
}
/** „de la 500 g la 4 kg” / „от 500 г до 4 кг” */
export const range = (lang: Lang, lo = MIN_W, hi = MAX_W) => pick(lang, `de la ${kg(lang, lo)} la ${kg(lang, hi)}`, `от ${kg(lang, lo)} до ${kg(lang, hi)}`)
/** cea mai mare greutate la care se face măcar unul dintre torturi */
export const topKg = (list: Cake[]) => Math.max(...list.map((c) => c.weights[c.weights.length - 1]))
/** cu câte zile înainte: cel mai repede (doar după model) și cel mai târziu (după model și greutate) */
export const leadMin = (list: Cake[]) => Math.min(...list.map((c) => c.leadDays))
export const leadMax = (list: Cake[]) => Math.max(...list.flatMap((c) => c.weights.map((w) => cakeLead(c.slug, w))))
export const LEAD_MIN = leadMin(cakes)
export const LEAD_MAX = leadMax(cakes)
/** modelele care nu se fac până la greutatea cea mai mare */
export const SMALL = cakes.filter((c) => c.maxKg)
/** torturile în formă de inimă; cele tăiate ca diamantul se fac din două bucăți de la o greutate */
export const hearts = ['doar-tu', 'inima-rubin', 'inima-catifea']
export const hearts2 = cakes.filter((c) => c.twoFrom)

/** „2 kg” rămâne pe același rând; doar pe ecran, nu și în datele pentru Google */
export const nb = (s: string) => s.replace(/(\d) (?=(kg|g|lei|кг|г|леев|лея|лей)(?![a-zа-яăâîșț])|\d{3}(?!\d))/g, '$1\u00a0')
/** tortul simplu, la o greutate: cel mai ieftin și cel mai scump gust */
export const plainMin = (w: number) => Math.min(...flavours.map((f) => plain(f.id, w)))
export const plainMax = (w: number) => Math.max(...flavours.map((f) => plain(f.id, w)))
/** lei pe kilogram: cel mai ieftin și cel mai scump gust */
export const KG_MIN = Math.min(...flavours.map((f) => kgPrice(f.id)))
export const KG_MAX = Math.max(...flavours.map((f) => kgPrice(f.id)))
/** „Red Velvet, Snickers și Medovik 580, Oreo cu căpșuni 600…”: la o greutate sau, fără ea, pe kilogram */
export function flavourPrices(lang: Lang, w?: number) {
  const by = new Map<number, string[]>(), p = (id: string) => (w ? plain(id, w) : kgPrice(id))
  for (const f of flavours) by.set(p(f.id), [...(by.get(p(f.id)) ?? []), flavourName(lang, f.id)])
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
export const weightFor = (people: number, grams = PORTION_G) => WEIGHTS.find((w) => Math.round((w * 1000) / grams) >= people) ?? null

/** Textele spun „zilnic” / „ежедневно” și dau o singură oră; dacă programul diferă de la o zi la alta, build-ul se oprește. */
if ([0, 1, 2, 3, 4, 5, 6].some((d) => !site.hours[d] || site.hours[d]!.join() !== site.hours[1]?.join()))
  throw new Error('programul nu mai e zilnic: actualizează textele cu zilnic/ежедневно din faq.ts, pagini.ts, views/pagini.tsx, Contact.tsx, llms.txt')

export const L = (lang: Lang) => ({
  lei: (n: number) => lei(lang, n),
  kg: (n: number) => kg(lang, n),
  /** „21 de porții” */
  portions: (w: number) => portions(w),
  /** porția: „140 g” */
  portion: `${PORTION_G} ${pick(lang, 'g', 'г')}`,
  city: lei(lang, site.delivery.chisinau),
  suburb: lei(lang, site.delivery.suburbii),
  free: lei(lang, site.delivery.freeFrom),
  hours: site.hours[1]!.join('–'),
})
export const baptism = ['ursulet-nor', 'iepuras-nor', 'sfantul-botez']
/** cu câte zile înainte se comandă un tort de botez */
export const baptismLead = Math.max(...baptism.map((s) => cakeBySlug[s].leadDays))
