import type { MetadataRoute } from 'next'
import { site } from '@/config/site'

/** Deschis pentru toți, și pentru motoarele cu AI. /comanda are noindex în pagină, deci trebuie să poată fi citită. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${site.url}/sitemap.xml`, host: site.url }
}
