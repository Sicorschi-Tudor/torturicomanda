import { realSocial, site } from '@/config/site'
import { type Cake } from '@/data/torturi'
import { kg, localPath, tr, type Lang } from '@/i18n'
import { cheapest, pick, priciest } from '@/content/facts'
import { paths } from '@/content/legaturi'
import { catalogPrice } from './price'

/** Date pentru Google și motoarele cu AI. Numai lucruri care se văd și pe pagină; fără note și recenzii, pentru că nu există. */
const abs = (lang: Lang, path: string) => site.url + localPath(lang, path)
export const BAKERY = `${site.url}/#bakery`
const photo = (slug: string) => `${site.url}/foto/${slug}.jpg`

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** programul din site.hours, cu zilele la fel grupate; o zi închisă are 00:00–00:00, cum cere Google */
const schedule = () => {
  const groups = new Map<string, string[]>()
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const h = site.hours[d], key = h ? h.join('-') : '00:00-00:00'
    groups.set(key, [...(groups.get(key) ?? []), DAYS[d]])
  }
  return [...groups].map(([key, dayOfWeek]) => { const [opens, closes] = key.split('-'); return { '@type': 'OpeningHoursSpecification', dayOfWeek, opens, closes } })
}

/** atelierul: un singur identificator în ambele limbi */
export const bakery = (lang: Lang) => ({
  '@type': 'Bakery', '@id': BAKERY, name: site.name, url: `${site.url}/`, logo: `${site.url}/logo.png`,
  image: ['funda-roz', 'negru-auriu', 'buchet-mama', 'ursulet-baloane'].map(photo),
  description: tr(lang, site.description),
  telephone: site.phoneRaw, email: site.email,
  address: { '@type': 'PostalAddress', streetAddress: tr(lang, site.address).split(',')[0], addressLocality: tr(lang, site.city), postalCode: 'MD-2026', addressCountry: 'MD' },
  geo: { '@type': 'GeoCoordinates', latitude: 46.94232, longitude: 28.92246 },
  hasMap: site.map,
  areaServed: [{ '@type': 'City', name: tr(lang, site.city) }, { '@type': 'AdministrativeArea', name: pick(lang, 'Municipiul Chișinău', 'Муниципий Кишинёв') }],
  priceRange: `${cheapest}–${priciest} MDL`, currenciesAccepted: 'MDL', menu: abs(lang, paths.preturi),
  openingHoursSpecification: schedule(),
  contactPoint: { '@type': 'ContactPoint', telephone: site.phoneRaw, email: site.email, contactType: 'customer service', availableLanguage: ['ro', 'ru'] },
  sameAs: realSocial().map((x) => x.href),
})
export const website = () => ({ '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, ...(site.url.endsWith(site.domain) ? { alternateName: site.domain } : {}), url: `${site.url}/`, inLanguage: ['ro', 'ru'], publisher: { '@id': BAKERY } })

export type Crumb = { name: string; path: string }
export const crumbs = (lang: Lang, items: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: abs(lang, x.path) })),
})
export const page = (lang: Lang, path: string, name: string, description: string, updated?: string) => ({
  '@type': 'WebPage', '@id': abs(lang, path), url: abs(lang, path), name, description, inLanguage: lang, isPartOf: { '@id': `${site.url}/#website` }, about: { '@id': BAKERY }, ...(updated ? { dateModified: updated } : {}),
})
export const faqPage = (items: { q: string; a: string }[]) => ({ '@type': 'FAQPage', mainEntity: items.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) })
export const itemList = (lang: Lang, list: Cake[]) => ({ '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: tr(lang, c.name), url: abs(lang, `/torturi/${c.slug}`) })) })

/** un singur preț: cel cu care se deschide pagina tortului */
export const product = (lang: Lang, c: Cake) => {
  const url = abs(lang, `/torturi/${c.slug}`), w = c.weights[0], f = c.flavours[0]
  return {
    '@type': 'Product', '@id': `${url}#product`, name: pick(lang, `Tort ${tr(lang, c.name)}`, `Торт «${tr(lang, c.name)}»`), description: tr(lang, c.story), image: [photo(c.slug), `${site.url}/share/${c.slug}.jpg`],
    sku: `${c.slug}-${w * 1000}g-${f}`, category: pick(lang, 'Torturi la comandă', 'Торты на заказ'), size: kg(lang, w), brand: { '@type': 'Brand', name: site.name },
    offers: { '@type': 'Offer', url, price: catalogPrice(c.slug, w, f), priceCurrency: 'MDL', availability: 'https://schema.org/PreOrder', itemCondition: 'https://schema.org/NewCondition', seller: { '@id': BAKERY } },
  }
}
export const graph = (...nodes: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
