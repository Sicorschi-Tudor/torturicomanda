'use client'
import { useEffect, useRef, useState } from 'react'
import { MAX_PHOTOS } from '@/data/cerere'
import { useLang } from '@/i18n/client'
import { hydrate } from '@/lib/storage'
import { isFileDrag, usePhotos } from '@/lib/usePhotos'
import { useRequest } from '@/store/request'
import { Camera, Close, Plus } from './icons'
import s from './photodrop.module.css'

/** Varianta simplă, pentru poze atașate la o comandă din vitrină. */
export function PhotoDrop({ id, paste = false, invalid }: { id: string; paste?: boolean; invalid?: boolean }) {
  const { t } = useLang()
  const title = t('Adaugă o poză')
  const photos = useRequest((x) => x.photos)
  const busy = useRequest((x) => x.pending)
  const remove = useRequest((x) => x.removePhoto)
  const [over, setOver] = useState(false)
  const { take, err, setErr, say, setSay } = usePhotos()
  const input = useRef<HTMLInputElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const depth = useRef(0)
  useEffect(() => { hydrate(useRequest) }, [])
  useEffect(() => {
    if (!paste) return
    const on = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])]
      if (f.length) { e.preventDefault(); take(f) }
    }
    addEventListener('paste', on)
    return () => removeEventListener('paste', on)
  }, [paste, take])
  const drop = (pid: string, i: number) => {
    remove(pid)
    setErr(null)
    setSay(t('Poza a fost scoasă.'))
    requestAnimationFrame(() => {
      const b = root.current?.querySelectorAll<HTMLElement>('[data-del]')
      ;(b?.[Math.min(i, (b?.length ?? 1) - 1)] ?? root.current?.querySelector<HTMLElement>('button'))?.focus()
    })
  }
  const full = photos.length + busy >= MAX_PHOTOS
  return (
    <div ref={root} className={s.root}>
      <div className={s.zone} data-over={over} data-some={photos.length + busy > 0} data-invalid={invalid}
        onDragEnter={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current++; setOver(true) }}
        onDragOver={(e) => { if (isFileDrag(e)) e.preventDefault() }}
        onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false) }}
        onDrop={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current = 0; setOver(false); take([...e.dataTransfer.files]) }}>
        <input ref={input} id={id} className="sr" type="file" accept="image/*" multiple tabIndex={-1} aria-label={title} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; take(f) }} />
        {photos.length + busy === 0 ? (
          <button type="button" className={s.empty} onClick={() => input.current?.click()} aria-describedby={`${id}-h`}><i className="rotund negru"><Camera size={24} /></i><b>{title}</b><span id={`${id}-h`}>{t('Trage poza aici, lipește-o sau alege-o')}</span></button>
        ) : (
          <ul className={s.grid}>
            {photos.map((p, i) => (
              <li key={p.id} data-photo className={s.photo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={t('Poza ta {n}', { n: i + 1 })} draggable={false} />
                <button type="button" data-del onClick={() => drop(p.id, i)} aria-label={t('Scoate poza {n}', { n: i + 1 })}><Close size={16} /></button>
              </li>
            ))}
            {Array.from({ length: busy }, (_, i) => <li key={`b${i}`} className={s.wait} aria-hidden="true" />)}
            {!full && <li className={s.more}><button type="button" onClick={() => input.current?.click()} aria-label={t('Adaugă încă o poză')}><Plus size={22} /></button></li>}
          </ul>
        )}
      </div>
      {err ? <span className={s.err} role="alert">{err}</span> : <span className={s.meta}>{photos.length ? t('{n} din {max}', { n: photos.length, max: MAX_PHOTOS }) : t('Până la {max} poze', { max: MAX_PHOTOS })}</span>}
      <span className="sr" aria-live="polite">{busy ? t('Se pregătește poza.') : say}</span>
    </div>
  )
}
