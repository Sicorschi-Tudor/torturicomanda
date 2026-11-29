import type { Metadata, Viewport } from 'next'
import { site } from '@/config/site'
import { GlazeProvider } from '@/components/shell/Glaze'
import { Header } from '@/components/shell/Header'
import { Dock } from '@/components/shell/Dock'
import { Footer } from '@/components/shell/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { GlassLight } from '@/components/ui/GlassLight'
import { body, display, script } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — torturi la comandă în ${site.city}`, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', locale: 'ro_MD', siteName: site.name, title: `${site.name} — torturi la comandă în ${site.city}`, description: site.description },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
}
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 }

const ld = {
  '@context': 'https://schema.org',
  '@type': 'Bakery',
  name: site.name,
  description: site.description,
  url: site.url,
  telephone: site.phoneRaw,
  email: site.email,
  address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: site.city, addressCountry: 'MD' },
  currenciesAccepted: 'MDL',
  openingHoursSpecification: Object.entries(site.hours).filter(([, h]) => h).map(([d, h]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Number(d)],
    opens: h![0], closes: h![1],
  })),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={`${display.variable} ${body.variable} ${script.variable}`}>
      <body>
        <noscript><style>{`[class*=glaze]{display:none!important}`}</style></noscript>
        <a className="skip" href="#continut">Sari la conținut</a>
        <GlazeProvider>
          <Header />
          {children}
          <Footer />
          <GlassLight />
          <Dock />
          <CartDrawer />
        </GlazeProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  )
}
