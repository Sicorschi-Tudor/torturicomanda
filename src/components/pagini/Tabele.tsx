import { FIXED_WEIGHTS, WEIGHTS } from '@/data/greutati'
import { flavours } from '@/data/gusturi'
import { cakes } from '@/data/torturi'
import { kg, portions, tr, type Lang } from '@/i18n'
import { catalogPrice, plain } from '@/lib/price'
import { cakeFrom, pick } from '@/content/facts'
import { TLink } from '@/components/shell/Glaze'
import { Table } from './Pagina'

const n = (x: number) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
const portionRow = (lang: Lang, weights: number[]) => ({ key: 'p', cells: [pick(lang, 'Porții, cam', 'Порций, около'), ...weights.map((w) => portions(w))] })

/** tort simplu, cu text: gust × greutate */
export function PlainPrices({ lang, only }: { lang: Lang; only?: string }) {
  const rows = flavours.filter((f) => !only || f.id === only)
  return (
    <Table caption={pick(lang, 'Tort simplu, cu textul tău, fără decor: preț în lei', 'Простой торт с вашей надписью, без декора: цена в леях')} head={[pick(lang, 'Gust', 'Начинка'), ...WEIGHTS.map((w) => kg(lang, w))]}
      rows={[...rows.map((f) => ({ key: f.id, cells: [only ? tr(lang, f.name) : <TLink key="l" href={`/gusturi/${f.id}`}>{tr(lang, f.name)}</TLink>, ...WEIGHTS.map((w) => n(plain(f.id, w)))] })), portionRow(lang, WEIGHTS)]} />
  )
}
/** torturile din vitrină, cu decor, la gustul cel mai ieftin */
export function CakePrices({ lang, slugs, weights = [...FIXED_WEIGHTS, 2, 3, 4] }: { lang: Lang; slugs?: string[]; weights?: number[] }) {
  const list = (slugs ? cakes.filter((c) => slugs.includes(c.slug)) : cakes).slice().sort((a, b) => cakeFrom(a.slug, FIXED_WEIGHTS[1]) - cakeFrom(b.slug, FIXED_WEIGHTS[1]))
  return (
    <Table caption={pick(lang, 'Torturile din vitrină, cu decor și text, cu gustul cel mai ieftin: preț în lei', 'Торты с витрины, с декором и надписью, с самой недорогой начинкой: цена в леях')} head={[pick(lang, 'Tort', 'Торт'), ...weights.map((w) => kg(lang, w))]}
      rows={[...list.map((c) => ({ key: c.slug, cells: [<TLink key="l" href={`/torturi/${c.slug}`}>{tr(lang, c.name)}</TLink>, ...weights.map((w) => (c.weights.includes(w) ? n(cakeFrom(c.slug, w)) : '–'))] })), portionRow(lang, weights)]} />
  )
}
/** un tort: toate gusturile la toate greutățile */
export function AllPrices({ lang, slug }: { lang: Lang; slug: string }) {
  const c = cakes.find((x) => x.slug === slug)!
  const what = [c.decor && pick(lang, 'decor', 'декором'), c.canWrite && pick(lang, 'text', 'надписью')].filter(Boolean)
  return (
    <Table caption={pick(lang, `${tr(lang, c.name)}: preț în lei${what.length ? `, cu ${what.join(' și ')}` : ''}`, `${tr(lang, c.name)}: цена в леях${what.length ? `, с ${what.join(' и ')}` : ''}`)} head={[pick(lang, 'Gust', 'Начинка'), ...c.weights.map((w) => kg(lang, w))]}
      rows={[...c.flavours.map((id) => ({ key: id, cells: [<TLink key="l" href={`/gusturi/${id}`}>{tr(lang, flavours.find((f) => f.id === id)!.name)}</TLink>, ...c.weights.map((w) => n(catalogPrice(slug, w, id)))] })), portionRow(lang, c.weights)]} />
  )
}
