import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { site } from '@/config/site'
import { head } from '@/content/pagini'
import { tr, type Lang } from '@/i18n'
import { LangProvider } from '@/i18n/client'
import { GlazeProvider } from '@/components/shell/Glaze'
import { Header } from '@/components/shell/Header'
import { Dock } from '@/components/shell/Dock'
import { Footer } from '@/components/shell/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { GlassLight } from '@/components/ui/GlassLight'
import '@/app/globals.css'

export function siteMeta(lang: Lang): Metadata {
  const title = `${head(lang, 'acasa').title} | ${site.name}`
  const description = head(lang, 'acasa').desc
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description,
    applicationName: site.name,
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: { type: 'website', locale: lang === 'ru' ? 'ru_MD' : 'ro_MD', siteName: site.name, title, description },
    twitter: { card: 'summary_large_image' },
    // codurile de verificare se pun în Netlify, după ce faci conturile (vezi SEO.md)
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      yandex: process.env.YANDEX_VERIFICATION || undefined,
      other: process.env.BING_VERIFICATION ? { 'msvalidate.01': process.env.BING_VERIFICATION } : undefined,
    },
  }
}
export const siteViewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 }

/** cine a ales rusa o regăsește când intră pe prima pagină; un link trimis în română rămâne în română */
const remember = `try{if(location.pathname==='/'&&localStorage.getItem('chocotort-lang')==='ru'&&document.referrer.indexOf(location.origin)!==0)location.replace('/ru'+location.search+location.hash)}catch(e){}`

/** Scheletul comun al celor două limbi. */
export function Shell({ lang, fonts, children }: { lang: Lang; fonts: string; children: React.ReactNode }) {
  return (
    <html lang={lang} className={fonts}>
      <body>
        {lang === 'ro' && <script dangerouslySetInnerHTML={{ __html: remember }} />}
        <noscript><style>{`[data-glaze]{display:none!important}`}</style></noscript>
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
      </body>
    </html>
  )
}
