import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { realSocial, site } from '@/config/site'
import { localPath, tr, type Lang } from '@/i18n'
import { LangProvider } from '@/i18n/client'
import { GlazeProvider } from '@/components/shell/Glaze'
import { Header } from '@/components/shell/Header'
import { Dock } from '@/components/shell/Dock'
import { Footer } from '@/components/shell/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { GlassLight } from '@/components/ui/GlassLight'
import '@/app/globals.css'

/** aceeași pagină în cealaltă limbă, pentru Google */
export const alternates = (lang: Lang, path: string): Metadata['alternates'] => ({
  canonical: localPath(lang, path),
  languages: { ro: path, ru: localPath('ru', path), 'x-default': path },
})

export function siteMeta(lang: Lang): Metadata {
  const title = `${site.name} — ${tr(lang, 'torturi la comandă în Chișinău')}`
  const description = tr(lang, site.description)
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s — ${site.name}` },
    description,
    openGraph: { type: 'website', locale: lang === 'ru' ? 'ru_MD' : 'ro_MD', siteName: site.name, title, description },
    twitter: { card: 'summary_large_image' },
  }
}
export const siteViewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 }

const ld = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'Bakery',
  name: site.name,
  description: tr(lang, site.description),
  url: site.url + localPath(lang, '/'),
  telephone: site.phoneRaw,
  email: site.email,
  sameAs: realSocial().map((x) => x.href),
  address: { '@type': 'PostalAddress', streetAddress: tr(lang, site.address).split(',')[0], addressLocality: tr(lang, site.city), postalCode: 'MD-2026', addressCountry: 'MD' },
  geo: { '@type': 'GeoCoordinates', latitude: 46.94232, longitude: 28.92246 },
  currenciesAccepted: 'MDL',
  openingHoursSpecification: Object.entries(site.hours).filter(([, h]) => h).map(([d, h]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Number(d)],
    opens: h![0], closes: h![1],
  })),
})

/** cine a ales rusa o regăsește data viitoare, dacă vine din afara site-ului */
const remember = `try{if(localStorage.getItem('chocotort-lang')==='ru'&&document.referrer.indexOf(location.origin)!==0)location.replace('/ru'+(location.pathname==='/'?'':location.pathname)+location.search+location.hash)}catch(e){}`

/** Scheletul comun al celor două limbi. */
export function Shell({ lang, fonts, children }: { lang: Lang; fonts: string; children: React.ReactNode }) {
  return (
    <html lang={lang} className={fonts}>
      <body>
        {lang === 'ro' && <script dangerouslySetInnerHTML={{ __html: remember }} />}
        <noscript><style>{`[class*=glaze]{display:none!important}`}</style></noscript>
        <LangProvider lang={lang}>
          <a className="skip" href="#continut">{tr(lang, 'Sari la conținut')}</a>
          <GlazeProvider>
            <Header />
            {children}
            <Footer />
            <GlassLight />
            <Suspense><Dock /></Suspense>
            <CartDrawer />
          </GlazeProvider>
        </LangProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld(lang)).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  )
}
