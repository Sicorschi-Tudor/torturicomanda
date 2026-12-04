import type { NextConfig } from 'next'
import { OLD_HOSTS, site } from './src/config/site'
import { occasions } from './src/data/torturi'

const host = new URL(site.url).host
/** după cumpărarea domeniului, adresele vechi trimit spre cele noi, pagină cu pagină */
const moved = OLD_HOSTS.filter((h) => h !== host && !host.startsWith('localhost')).map((h) => ({ source: '/:path((?!api/).*)', has: [{ type: 'host' as const, value: h }], destination: `${site.url}/:path`, permanent: true }))
/** categoriile aveau adrese cu ?ocazie= */
const cats = occasions.flatMap((o) => ['', '/ru'].map((l) => ({ source: `${l}/torturi`, has: [{ type: 'query' as const, key: 'ocazie', value: o.id }], destination: `${l}/torturi/${o.path}`, permanent: true })))

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  images: { formats: ['image/avif', 'image/webp'], deviceSizes: [420, 640, 828, 1080, 1440, 1920] },
  async redirects() {
    return [...moved, ...cats, { source: '/creeaza', destination: '/tort-dupa-poza', permanent: true }]
  },
  async headers() {
    // cache-ul pozelor e în netlify.toml: pe Netlify fișierele din public/ nu trec prin regulile de aici
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default config
