'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MAX_COLORS, MAX_PHOTOS, MAX_PINS } from '@/data/cerere'
import type { Prepared } from '@/lib/photos'
import { session } from '@/lib/storage'
import type { CakeRequest } from '@/lib/types'

export type Pin = { id: string; x: number; y: number; text: string }
export type UserPhoto = Prepared & { id: string; pins: Pin[] }

type State = CakeRequest & {
  /** clientul vrea un tort după poză (pe lângă sau în locul celor din coș) */
  on: boolean
  photos: UserPhoto[]
  /** culorile din poză pe care le vrea pe tort */
  colors: string[]
  /** poze care se pregătesc acum */
  pending: number
  /** crește la fiecare comandă trimisă: o poză pregătită pentru comanda veche nu ajunge în cea nouă */
  epoch: number
  set: (p: Partial<CakeRequest & { on: boolean }>) => void
  wait: (d: number) => void
  addPhoto: (p: Prepared, epoch: number) => boolean
  removePhoto: (id: string) => void
  addPin: (photo: string, x: number, y: number) => string | null
  editPin: (photo: string, pin: string, p: Partial<Pin>) => void
  removePin: (photo: string, pin: string) => void
  toggleColor: (hex: string) => void
  reset: () => void
}

const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2))
const blank = { on: false, description: '', weight: '', flavour: '', text: '', colors: [] as string[], photos: [] as UserPhoto[] }

/** Pozele, punctele și descrierea rămân până la închiderea filei, ca să nu se piardă la o reîncărcare. */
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
        set({ photos: [...s.photos, { ...p, id: uid(), pins: [] }] })
        return true
      },
      removePhoto: (id) => set((s) => {
        const photos = s.photos.filter((p) => p.id !== id)
        const left = new Set(photos.flatMap((p) => p.colors))
        return { photos, colors: s.colors.filter((c) => left.has(c)) }
      }),
      addPin: (photo, x, y) => {
        const p = get().photos.find((q) => q.id === photo)
        if (!p || p.pins.length >= MAX_PINS) return null
        const id = uid()
        set((s) => ({ photos: s.photos.map((q) => (q.id === photo ? { ...q, pins: [...q.pins, { id, x, y, text: '' }] } : q)) }))
        return id
      },
      editPin: (photo, pin, e) => set((s) => ({ photos: s.photos.map((q) => (q.id === photo ? { ...q, pins: q.pins.map((k) => (k.id === pin ? { ...k, ...e } : k)) } : q)) })),
      removePin: (photo, pin) => set((s) => ({ photos: s.photos.map((q) => (q.id === photo ? { ...q, pins: q.pins.filter((k) => k.id !== pin) } : q)) })),
      toggleColor: (hex) => set((s) => ({ colors: s.colors.includes(hex) ? s.colors.filter((c) => c !== hex) : s.colors.length < MAX_COLORS ? [...s.colors, hex] : s.colors })),
      reset: () => set((s) => ({ ...blank, epoch: s.epoch + 1 })),
    }),
    {
      name: 'chocotort-poza', version: 2, storage: session, skipHydration: true,
      partialize: ({ on, description, weight, flavour, text, colors, photos }) => ({ on, description, weight, flavour, text, colors, photos }),
      migrate: () => blank,
      merge: (p, c) => ({ ...c, ...(p as object) }),
    },
  ),
)
