import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { site } from '@/config/site'
import { cakeBySlug, cakes } from '@/data/torturi'
import { catalogFrom, catalogPrice } from '@/lib/price'
import { Product } from '@/components/shop/Product'
import { Shelves } from '@/components/shop/Shelves'
import { SplitTitle } from '@/components/ui/SplitTitle'

type P = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => cakes.map((c) => ({ slug: c.slug }))
export const dynamicParams = false

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cakeBySlug[(await params).slug]
  if (!c) return {}
  return {
    title: `${c.name}, tort la comandă de la ${catalogFrom(c.slug)} lei`,
    description: c.story,
    alternates: { canonical: `/torturi/${c.slug}` },
    openGraph: { images: [{ url: c.image, width: c.w, height: c.h, alt: c.alt }] },
  }
}

export default async function Page({ params }: P) {
  const c = cakeBySlug[(await params).slug]
  if (!c) notFound()
  const others = cakes.filter((x) => x.slug !== c.slug).map((x) => ({ x, k: x.occasions.filter((o) => c.occasions.includes(o)).length })).sort((a, b) => b.k - a.k).slice(0, 4).map((o) => o.x)
  const last = c.weights[c.weights.length - 1]
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: c.name, description: c.story, image: site.url + c.image, brand: { '@type': 'Brand', name: site.name },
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
          <div style={{ marginBottom: 'clamp(30px,4vw,60px)' }}><SplitTitle>Și acestea</SplitTitle></div>
          <Shelves cakes={others} cols={4} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </main>
  )
}
