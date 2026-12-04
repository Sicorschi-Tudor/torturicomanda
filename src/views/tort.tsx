import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cakeBySlug, cakes, occasions } from '@/data/torturi'
import { kg, lei, tr, type Lang } from '@/i18n'
import { cate, pick, ruN } from '@/content/facts'
import { category, label, paths } from '@/content/pagini'
import { crumbs, graph, product } from '@/lib/jsonld'
import { own } from '@/lib/own'
import { catalogFrom } from '@/lib/price'
import { Product } from '@/components/shop/Product'
import { Shelves } from '@/components/shop/Shelves'
import { BtnLink } from '@/components/ui/Btn'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { Ld, Sec } from '@/components/pagini/Pagina'
import { AllPrices } from '@/components/pagini/Tabele'
import { pageMeta } from './meta'
import { CategoryView, categoryMeta, occasionBy } from './torturi'

export type SlugParams = { params: Promise<{ slug: string }> }
export const tortParams = () => [...cakes.map((c) => ({ slug: c.slug })), ...occasions.map((o) => ({ slug: o.path }))]

export async function tortMeta(lang: Lang, { params }: SlugParams): Promise<Metadata> {
  const slug = (await params).slug
  const o = occasionBy(slug)
  if (o) return categoryMeta(lang, o.id)
  const c = own(cakeBySlug, slug)
  if (!c) return {}
  const line = tr(lang, c.story).split('. ')[0].replace(/\.$/, '') + '.'
  const name = tr(lang, c.name), from = lei(lang, catalogFrom(c.slug)), min = kg(lang, c.weights[0]), kgs = kg(lang, c.weights[c.weights.length - 1]), g = c.flavours.length
  return pageMeta(lang, `/torturi/${c.slug}`, pick(lang,
    { title: `${name}, tort la comandă în Chișinău, de la ${from}`, desc: `De la ${from} la ${min}, ${cate(g, 'gusturi')}, până la ${kgs}${c.canWrite ? ', text inclus' : ''}, livrare în Chișinău. ${line}` },
    { title: `${name}: торт на заказ в Кишинёве, от ${from}`, desc: `От ${from} за ${min}, ${ruN(g, ['начинка', 'начинки', 'начинок'])}, до ${kgs}${c.canWrite ? ', надпись включена' : ''}, доставка по Кишинёву. ${line}` }), c.slug, tr(lang, c.alt))
}

export async function TortView({ lang, params }: SlugParams & { lang: Lang }) {
  const slug = (await params).slug
  const occ = occasionBy(slug)
  if (occ) return <CategoryView lang={lang} id={occ.id} />
  const c = own(cakeBySlug, slug)
  if (!c) notFound()
  const others = cakes.filter((x) => x.slug !== c.slug).map((x) => ({ x, k: x.occasions.filter((o) => c.occasions.includes(o)).length })).sort((a, b) => b.k - a.k).slice(0, 4).map((o) => o.x)
  const name = tr(lang, c.name), first = occasions.find((o) => o.id === c.occasions[0])!
  const trail = [{ name: label(lang, 'acasa'), path: '/' }, { name: label(lang, 'torturi'), path: paths.torturi }, { name: category(lang, first.id).h1, path: `/torturi/${first.path}` }, { name, path: `/torturi/${c.slug}` }]
  return (
    <main id="continut">
      <Product slug={c.slug} />
      <Sec id="preturi" wide title={pick(lang, `Cât costă tortul ${name}`, `Сколько стоит торт «${name}»`)}><AllPrices lang={lang} slug={c.slug} /></Sec>
      <section style={{ padding: 'var(--sect) 0 clamp(20px, 3vw, 50px)' }}>
        <div className="wrap">
          <div style={{ marginBottom: 'clamp(30px,4vw,60px)' }}><SplitTitle>{tr(lang, 'Și acestea')}</SplitTitle></div>
          <Shelves cakes={others} cols={4} />
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'clamp(34px,4vw,60px)' }}><BtnLink href="/torturi">{tr(lang, 'Vezi toată vitrina')}</BtnLink></div>
        </div>
      </section>
      <Ld json={graph(product(lang, c), crumbs(lang, trail))} />
    </main>
  )
}
