import type { Metadata } from 'next'
import { Studio } from '@/components/studio/Studio'

export const metadata: Metadata = {
  title: 'Fă-ți singur tortul',
  description: 'Alegi un tort fotografiat, îi schimbi culoarea, scrii textul și așezi decorul cu degetul. Prețul se calculează pe loc.',
  alternates: { canonical: '/creeaza' },
}
export default function Page() {
  return <main id="continut"><h1 className="sr">Fă-ți singur tortul</h1><Studio page /></main>
}
