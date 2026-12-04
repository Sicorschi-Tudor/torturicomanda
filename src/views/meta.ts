import type { Metadata } from 'next'
import { site } from '@/config/site'
import { localPath, type Lang } from '@/i18n'

/** aceeași pagină în cealaltă limbă, pentru Google */
export const alternates = (lang: Lang, path: string): Metadata['alternates'] => ({
  canonical: localPath(lang, path),
  languages: { ro: path, ru: localPath('ru', path), 'x-default': path },
})

/** numele la coadă, doar dacă titlul rămâne întreg în rezultate */
export const withBrand = (t: string) => (t.length + site.name.length + 3 <= 68 ? `${t} | ${site.name}` : t)
/** Titlu, descriere, legături între limbi și imaginea care apare când trimiți linkul. */
export function pageMeta(lang: Lang, path: string, h: { title: string; desc: string }, share?: string, alt?: string): Metadata {
  return {
    // pe prima pagină numele rămâne mereu, oricât de lung ar ieși titlul
    title: { absolute: path === '/' ? `${h.title} | ${site.name}` : withBrand(h.title) },
    description: h.desc,
    alternates: alternates(lang, path),
    openGraph: {
      type: 'website', locale: lang === 'ru' ? 'ru_MD' : 'ro_MD', alternateLocale: lang === 'ru' ? 'ro_MD' : 'ru_MD', siteName: site.name, title: h.title, description: h.desc, url: localPath(lang, path),
      ...(share ? { images: [{ url: `/share/${share}.jpg`, width: 1200, height: 630, alt: alt ?? h.title }] } : {}),
    },
    twitter: { card: 'summary_large_image', title: h.title, description: h.desc, ...(share ? { images: [`/share/${share}.jpg`] } : {}) },
  }
}
