import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Poza } from '@/components/home/Poza'
import { Catalog } from '@/components/shop/Catalog'

export const metadata: Metadata = {
  title: 'Torturi la comandă, cu preț și compoziție',
  description: 'Toate torturile din vitrină: preț, greutate, gust și compoziție. Adaugi în coș și lași precomanda fără cont.',
  alternates: { canonical: '/torturi' },
}
export default function Page() {
  return <main id="continut"><Suspense><Catalog /></Suspense><Poza /></main>
}
