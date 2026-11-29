import type { Metadata } from 'next'
import { Suspense } from 'react'
import { tr, type Lang } from '@/i18n'
import { Checkout } from '@/components/checkout/Checkout'
import { alternates } from './shell'

export const comandaMeta = (lang: Lang): Metadata => ({ title: tr(lang, 'Precomandă sau tort după poza ta'), robots: { index: false }, alternates: alternates(lang, '/comanda') })
export const ComandaView = () => <main id="continut" style={{ minHeight: '100svh' }}><Suspense><Checkout /></Suspense></main>
