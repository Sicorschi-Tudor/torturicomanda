'use client'
import { usePathname } from 'next/navigation'
import { barePath, localPath, type Lang } from '@/i18n'
import { useLang } from '@/i18n/client'
import s from './limba.module.css'

const list: { id: Lang; name: string; label: string }[] = [
  { id: 'ro', name: 'RO', label: 'Română' },
  { id: 'ru', name: 'RU', label: 'Русский' },
]

/** Română / rusă. Rămâi pe aceeași pagină, în același loc; alegerea se ține minte. */
export function Limba({ className }: { className?: string }) {
  const { lang, t } = useLang()
  const path = barePath(usePathname())
  const go = (e: React.MouseEvent, id: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (id === lang) return
    try {
      localStorage.setItem('chocotort-lang', id)
      sessionStorage.setItem('chocotort-y', String(Math.round(scrollY)))
      sessionStorage.setItem('chocotort-limba', '1')
    } catch {}
    location.assign(localPath(id, path) + location.search + location.hash)
  }
  return (
    <div className={`${s.limba} ${className ?? ''}`} role="group" aria-label={t('Limba')} data-lang={lang}>
      <i aria-hidden="true" />
      {list.map((x) => <a key={x.id} href={localPath(x.id, path)} hrefLang={x.id} lang={x.id} aria-current={x.id === lang ? 'true' : undefined} aria-label={x.label} onClick={(e) => go(e, x.id)}>{x.name}</a>)}
    </div>
  )
}
