import type { Metadata } from 'next'
import { tr, type Lang } from '@/i18n'
import { Poza } from '@/components/home/Poza'
import { Catalog } from '@/components/shop/Catalog'
import { alternates } from './shell'

export const torturiMeta = (lang: Lang): Metadata => ({
  title: tr(lang, 'Torturi la comandă, cu preț și compoziție'),
  description: tr(lang, 'Toate torturile din vitrină: preț, greutate, gust și compoziție. Adaugi în coș și lași precomanda fără cont.'),
  alternates: alternates(lang, '/torturi'),
})
export type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> }
/** Citirea filtrelor pe server: pagina ajunge cu titlul și torturile deja în ea. */
export async function TorturiView({ searchParams }: Search) {
  await searchParams
  return <main id="continut"><Catalog /><Poza /></main>
}
