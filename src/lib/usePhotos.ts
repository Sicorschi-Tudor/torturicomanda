'use client'
import { useCallback, useState } from 'react'
import { MAX_PHOTOS } from '@/data/cerere'
import { useRequest } from '@/store/request'
import { useLang } from '@/i18n/client'
import { PhotoError, preparePhoto } from './photos'

/** Primește fișiere (alese, trase sau lipite), le pregătește și le pune în comandă. */
export function usePhotos(onAdded?: () => void) {
  const [err, setErr] = useState<string | null>(null)
  const [say, setSay] = useState('')
  const { t, tn } = useLang()
  const take = useCallback(async (files: File[]) => {
    const all = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|avif|gif)$/i.test(f.name))
    setErr(null)
    if (!all.length) {
      if (files.length) setErr(t('Poți încărca doar poze.'))
      return
    }
    const { photos, pending, wait, epoch } = useRequest.getState()
    const room = MAX_PHOTOS - photos.length - pending
    if (room <= 0) return setErr(t('Poți trimite cel mult {max} poze.', { max: MAX_PHOTOS }))
    const list = all.slice(0, room)
    if (all.length > room) setErr(tn(room, 'Am luat prima poză. Poți trimite cel mult {max}.', 'Am luat primele {n}. Poți trimite cel mult {max}.', { max: MAX_PHOTOS }))
    wait(list.length)
    let ok = 0
    for (const f of list) {
      try {
        if (useRequest.getState().addPhoto(await preparePhoto(f), epoch)) { ok++; onAdded?.() }
      } catch (e) {
        setErr(t(e instanceof PhotoError ? e.message : 'Nu am putut deschide poza. Încearcă una JPG sau PNG.'))
      } finally {
        wait(-1)
      }
    }
    if (ok) setSay(tn(ok, 'O poză adăugată. Ai {have} din {max}.', '{n} poze adăugate. Ai {have} din {max}.', { have: useRequest.getState().photos.length, max: MAX_PHOTOS }))
  }, [onAdded, t, tn])
  return { take, err, setErr, say, setSay }
}

/** doar fișiere venite din afara paginii, nu miniaturile noastre trase din greșeală */
export const isFileDrag = (e: React.DragEvent) => [...e.dataTransfer.types].includes('Files')
