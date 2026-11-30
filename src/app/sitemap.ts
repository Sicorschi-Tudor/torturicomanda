import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { UPDATED } from '@/content/facts'
import { paths } from '@/content/legaturi'
import { flavours } from '@/data/gusturi'
import { cakes, occasions } from '@/data/torturi'
import { localPath } from '@/i18n'

/** Toate paginile, în ambele limbi, cu poza lor. Data se schimbă odată cu UPDATED, nu la fiecare publicare. */
export default function sitemap(): MetadataRoute.Sitemap {
  const photo = (x: string) => [`${site.url}/foto/${x}.jpg`]
  const list: [string, string[]?][] = [
    ...Object.values(paths).map((p): [string] => [p]),
    ...occasions.map((o): [string] => [`/torturi/${o.path}`]),
    ...cakes.map((c): [string, string[]] => [`/torturi/${c.slug}`, photo(c.slug)]),
    ...flavours.map((f): [string, string[]] => [`/gusturi/${f.id}`, photo(`felie-${f.id}`)]),
  ]
  return list.flatMap(([p, images]) => (['ro', 'ru'] as const).map((l) => ({ url: site.url + (p === '/' && l === 'ro' ? '/' : localPath(l, p)), lastModified: UPDATED, ...(images ? { images } : {}) })))
}
