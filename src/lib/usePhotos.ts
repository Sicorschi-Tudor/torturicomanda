'use client'
import { useCallback, useState } from 'react'
import { MAX_PHOTOS } from '@/data/cerere'
import { useRequest } from '@/store/request'
import { PhotoError, preparePhoto } from './photos'

/** Primește fișiere (alese, trase sau lipite), le pregătește și le pune în comandă. */
export function usePhotos(onAdded?: () => void) {
  const [err, setErr] = useState<string | null>(null)
  const [say, setSay] = useState('')
  const take = useCallback(async (files: File[]) => {
    const all = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|avif|gif)$/i.test(f.name))
    setErr(null)
    if (!all.length) {
      if (files.length) setErr('Aici merg doar poze.')
      return
    }
    const { photos, pending, wait, epoch } = useRequest.getState()
    const room = MAX_PHOTOS - photos.length - pending
    if (room <= 0) return setErr(`Poți trimite cel mult ${MAX_PHOTOS} poze.`)
    const list = all.slice(0, room)
    if (all.length > room) setErr(`Am luat ${room === 1 ? 'prima poză' : `primele ${room}`}. Poți trimite cel mult ${MAX_PHOTOS}.`)
    wait(list.length)
    let ok = 0
    for (const f of list) {
      try {
        if (useRequest.getState().addPhoto(await preparePhoto(f), epoch)) { ok++; onAdded?.() }
      } catch (e) {
        setErr(e instanceof PhotoError ? e.message : 'Nu pot deschide poza. Încearcă una JPG sau PNG.')
      } finally {
        wait(-1)
      }
    }
    if (ok) setSay(`${ok === 1 ? 'O poză adăugată' : `${ok} poze adăugate`}. Ai ${useRequest.getState().photos.length} din ${MAX_PHOTOS}.`)
  }, [onAdded])
  return { take, err, setErr, say, setSay }
}

/** doar fișiere venite din afara paginii, nu miniaturile noastre trase din greșeală */
export const isFileDrag = (e: React.DragEvent) => [...e.dataTransfer.types].includes('Files')
