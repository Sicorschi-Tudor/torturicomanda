import type { Metadata } from 'next'
import type { Lang } from '@/i18n'
import { answer, faqBy } from '@/content/faq'
import { UPDATED } from '@/content/facts'
import { head } from '@/content/pagini'
import { bakery, faqPage, graph, page, website } from '@/lib/jsonld'
import { Hero } from '@/components/home/Hero'
import { Ocazii } from '@/components/home/Ocazii'
import { Vitrina } from '@/components/home/Vitrina'
import { Straturi } from '@/components/home/Straturi'
import { Poza } from '@/components/home/Poza'
import { Gusturi } from '@/components/home/Gusturi'
import { Cum } from '@/components/home/Cum'
import { Contact } from '@/components/home/Contact'
import { PeScurt } from '@/components/home/PeScurt'
import { Ld } from '@/components/pagini/Pagina'
import { pageMeta } from './meta'

const ids = ['unde', 'pret', 'termen', 'livrare', 'poza', 'plata']
export const homeMeta = (lang: Lang): Metadata => pageMeta(lang, '/', head(lang, 'acasa'))
export function HomeView({ lang }: { lang: Lang }) {
  const h = head(lang, 'acasa'), items = faqBy(ids).map((x) => answer(lang, x))
  return (
    <main id="continut">
      <Hero />
      <Vitrina />
      <Ocazii />
      <Straturi />
      <Poza />
      <Gusturi />
      <Cum />
      <PeScurt lang={lang} items={items} />
      <Contact />
      <Ld json={graph(bakery(lang), website(), page(lang, '/', h.h1, h.desc, UPDATED), faqPage(items))} />
    </main>
  )
}
