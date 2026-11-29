import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { site } from '@/config/site'
import { cakeBySlug, cakes } from '@/data/torturi'
import { lei, tr, type Lang } from '@/i18n'
import { own } from '@/lib/own'
import { catalogFrom, catalogPrice } from '@/lib/price'
import { Product } from '@/components/shop/Product'
import { Shelves } from '@/components/shop/Shelves'
import { BtnLink } from '@/components/ui/Btn'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { alternates } from './shell'

export type SlugParams = { params: Promise<{ slug: string }> }
export const tortParams = () => cakes.map((c) => ({ slug: c.slug }))

export async function tortMeta(lang: Lang, { params }: SlugParams): Promise<Metadata> {
  const c = own(cakeBySlug, (await params).slug)
  if (!c) return {}
  return {
    title: tr(lang, '{name}, tort la comandă de la {p}', { name: tr(lang, c.name), p: lei(lang, catalogFrom(c.slug)) }),
    description: tr(lang, c.story),
    alternates: alternates(lang, `/torturi/${c.slug}`),
    openGraph: { images: [{ url: c.image, width: c.w, height: c.h, alt: tr(lang, c.alt) }] },
  }
}

export async function TortView({ lang, params }: SlugParams & { lang: Lang }) {
  const c = own(cakeBySlug, (await params).slug)
  if (!c) notFound()
  const others = cakes.filter((x) => x.slug !== c.slug).map((x) => ({ x, k: x.occasions.filter((o) => c.occasions.includes(o)).length })).sort((a, b) => b.k - a.k).slice(0, 4).map((o) => o.x)
  const last = c.weights[c.weights.length - 1]
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: tr(lang, c.name), description: tr(lang, c.story), image: site.url + c.image, brand: { '@type': 'Brand', name: site.name },
    offers: {
      '@type': 'AggregateOffer', priceCurrency: 'MDL', lowPrice: catalogFrom(c.slug), highPrice: Math.max(...c.flavours.map((f) => catalogPrice(c.slug, last, f))),
      offerCount: c.weights.length * c.flavours.length, availability: 'https://schema.org/PreOrder',
    },
  }
  return (
    <main id="continut">
      <Product slug={c.slug} />
      <section style={{ padding: 'var(--sect) 0 clamp(20px, 3vw, 50px)' }}>
        <div className="wrap">
          <div style={{ marginBottom: 'clamp(30px,4vw,60px)' }}><SplitTitle>{tr(lang, 'Și acestea')}</SplitTitle></div>
          <Shelves cakes={others} cols={4} />
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'clamp(34px,4vw,60px)' }}><BtnLink href="/torturi">{tr(lang, 'Vezi toată vitrina')}</BtnLink></div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </main>
  )
}
