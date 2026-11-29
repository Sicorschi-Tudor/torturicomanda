import type { Metadata } from 'next'
import type { Lang } from '@/i18n'
import { Hero } from '@/components/home/Hero'
import { Ocazii } from '@/components/home/Ocazii'
import { Vitrina } from '@/components/home/Vitrina'
import { Straturi } from '@/components/home/Straturi'
import { Poza } from '@/components/home/Poza'
import { Gusturi } from '@/components/home/Gusturi'
import { Cum } from '@/components/home/Cum'
import { Contact } from '@/components/home/Contact'
import { alternates } from './shell'

export const homeMeta = (lang: Lang): Metadata => ({ alternates: alternates(lang, '/') })
export function HomeView() {
  return (
    <main id="continut">
      <Hero />
      <Vitrina />
      <Ocazii />
      <Straturi />
      <Poza />
      <Gusturi />
      <Cum />
      <Contact />
    </main>
  )
}
