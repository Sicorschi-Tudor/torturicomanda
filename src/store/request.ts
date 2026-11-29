'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MAX_PHOTOS } from '@/data/cerere'
import type { Prepared } from '@/lib/photos'
import { session } from '@/lib/storage'
import type { CakeRequest } from '@/lib/types'

export type UserPhoto = Prepared & { id: string }

type State = CakeRequest & {
  /** clientul vrea un tort după poză (pe lângă sau în locul celor din coș) */
  on: boolean
  photos: UserPhoto[]
  /** poze care se pregătesc acum */
  pending: number
  /** crește la fiecare comandă trimisă: o poză pregătită pentru comanda veche nu ajunge în cea nouă */
  epoch: number
  set: (p: Partial<CakeRequest & { on: boolean }>) => void
  wait: (d: number) => void
  addPhoto: (p: Prepared, epoch: number) => boolean
  removePhoto: (id: string) => void
  reset: () => void
}

const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2))
const blank = { on: false, description: '', weight: '', flavour: '', text: '', photos: [] as UserPhoto[] }

/** Pozele și detaliile rămân până la închiderea filei, ca să nu se piardă la o reîncărcare. */
export const useRequest = create<State>()(
  persist(
    (set, get) => ({
      ...blank,
      pending: 0,
      epoch: 0,
      set: (p) => set(p),
      wait: (d) => set((s) => ({ pending: Math.max(0, s.pending + d) })),
      addPhoto: (p, epoch) => {
        const s = get()
        if (epoch !== s.epoch || s.photos.length >= MAX_PHOTOS || s.photos.some((x) => x.url === p.url)) return false
        set({ photos: [...s.photos, { ...p, id: uid() }] })
        return true
      },
      removePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
      reset: () => set((s) => ({ ...blank, epoch: s.epoch + 1 })),
    }),
    {
      name: 'chocotort-poza', version: 3, storage: session, skipHydration: true,
      partialize: ({ on, description, weight, flavour, text, photos }) => ({ on, description, weight, flavour, text, photos }),
      // o comandă începută pe varianta cu puncte: notele de pe poze trec la „Altceva de știut”
      migrate: (old) => {
        const o = (old ?? {}) as { description?: string; photos?: { pins?: { text?: string }[] }[] }
        const notes = (o.photos ?? []).flatMap((p) => (p.pins ?? []).map((k) => k.text?.trim() ?? ''))
        return { ...o, description: [o.description ?? '', ...notes].filter(Boolean).join('\n').slice(0, 900) }
      },
      merge: (p, c) => {
        const o = (p ?? {}) as Record<string, unknown>
        const str = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '')
        const photos = Array.isArray(o.photos) ? (o.photos as UserPhoto[]).filter((x) => x && typeof x.url === 'string' && x.w > 0 && x.h > 0) : []
        return { ...c, on: o.on === true, description: str('description'), weight: str('weight'), flavour: str('flavour'), text: str('text'), photos: photos.map(({ id, url, w, h }) => ({ id, url, w, h })) }
      },
    },
  ),
)
