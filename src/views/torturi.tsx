import type { Metadata } from 'next'
import { cakes, occasions, type Occasion } from '@/data/torturi'
import type { Lang } from '@/i18n'
import { answer, faqBy } from '@/content/faq'
import { UPDATED } from '@/content/facts'
import { category, head, label, paths } from '@/content/pagini'
import { crumbs, faqPage, graph, itemList, page, type Crumb } from '@/lib/jsonld'
import { Poza } from '@/components/home/Poza'
import { Catalog } from '@/components/shop/Catalog'
import { Ld } from '@/components/pagini/Pagina'
import { pageMeta } from './meta'

const trail = (lang: Lang, last?: Crumb): Crumb[] => [{ name: label(lang, 'acasa'), path: '/' }, { name: label(lang, 'torturi'), path: paths.torturi }, ...(last ? [last] : [])]
export const torturiMeta = (lang: Lang): Metadata => pageMeta(lang, paths.torturi, head(lang, 'torturi'), 'negru-auriu')
export function TorturiView({ lang }: { lang: Lang }) {
  const h = head(lang, 'torturi')
  return <main id="continut"><Catalog /><Poza /><Ld json={graph(page(lang, paths.torturi, h.h1, h.desc, UPDATED), crumbs(lang, trail(lang)), itemList(lang, cakes))} /></main>
}

/** categoria dintr-o adresă: /torturi/bento, /torturi/pentru-copii… */
export const occasionBy = (slug: string) => occasions.find((o) => o.path === slug)
export const categoryMeta = (lang: Lang, id: Occasion): Metadata => { const o = occasions.find((x) => x.id === id)!; return pageMeta(lang, `/torturi/${o.path}`, category(lang, id), o.path) }
export function CategoryView({ lang, id }: { lang: Lang; id: Occasion }) {
  const o = occasions.find((x) => x.id === id)!, c = category(lang, id), path = `/torturi/${o.path}`
  const items = faqBy(c.faq).map((q) => answer(lang, q))
  return <main id="continut"><Catalog /><Poza /><Ld json={graph(page(lang, path, c.h1, c.desc, UPDATED), crumbs(lang, trail(lang, { name: c.h1, path })), itemList(lang, cakes.filter((x) => x.occasions.includes(id))), faqPage(items))} /></main>
}
