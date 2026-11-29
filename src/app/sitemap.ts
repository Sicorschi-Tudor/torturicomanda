import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { cakes } from '@/data/torturi'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/torturi', '/confidentialitate', ...cakes.map((c) => `/torturi/${c.slug}`)].map((p) => ({ url: site.url + p, changeFrequency: 'weekly', priority: p === '' ? 1 : 0.7 }))
}
