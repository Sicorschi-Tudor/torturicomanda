import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { cakes } from '@/data/torturi'
import { localPath } from '@/i18n'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/torturi', '/confidentialitate', ...cakes.map((c) => `/torturi/${c.slug}`)].flatMap((p) => {
    const languages = { ro: site.url + p, ru: site.url + localPath('ru', p) }
    return [languages.ro, languages.ru].map((url) => ({ url, changeFrequency: 'weekly' as const, priority: p === '/' ? 1 : 0.7, alternates: { languages } }))
  })
}
