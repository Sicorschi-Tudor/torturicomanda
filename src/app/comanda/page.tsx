import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Checkout } from '@/components/checkout/Checkout'

export const metadata: Metadata = { title: 'Precomandă sau tort după poza ta', robots: { index: false } }
export default function Page() {
  return <main id="continut" style={{ minHeight: '100svh' }}><Suspense><Checkout /></Suspense></main>
}
