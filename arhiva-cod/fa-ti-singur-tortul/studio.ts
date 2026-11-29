'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { local } from '@/lib/storage'
import { defaultCake } from '@/data/default-cake'
import { MAX_ITEMS, modelById, stickerById } from '@/data/decor'
import type { CakeConfig, StudioItem } from '@/lib/types'

type State = {
  config: CakeConfig
  past: CakeConfig[]
  set: (p: Partial<CakeConfig>, remember?: boolean) => void
  setModel: (id: string) => void
  setColor: (zone: number, hex: string) => void
  addItem: (k: string, c: string) => number
  editItem: (i: number, p: Partial<StudioItem>, remember?: boolean) => void
  removeItem: (i: number) => void
  load: (p: Partial<CakeConfig>) => void
  undo: () => void
}

const fit = (c: CakeConfig): CakeConfig => {
  const m = modelById[c.model] ?? modelById.bento
  return {
    ...c, model: m.id,
    colors: m.zones.map((_, i) => c.colors[i] ?? ''),
    weight: m.weights.includes(c.weight) ? c.weight : m.weights[Math.min(1, m.weights.length - 1)] && c.weight > m.weights[0] ? m.weights[1] : m.weights[0],
  }
}

export const useStudio = create<State>()(
  persist(
    (set, get) => {
      const commit = (next: CakeConfig, remember = true) =>
        set((s) => ({ config: fit(next), past: remember ? [...s.past.slice(-24), s.config] : s.past }))
      return {
        config: defaultCake,
        past: [],
        set: (p, remember) => commit({ ...get().config, ...p }, remember),
        setModel: (id) => commit({ ...get().config, model: id, colors: [], textX: 0, textY: 0.02 }),
        setColor: (zone, hex) => {
          const colors = [...get().config.colors]
          colors[zone] = hex
          commit({ ...get().config, colors })
        },
        addItem: (k, c) => {
          const cur = get().config
          if (cur.items.length >= MAX_ITEMS) return -1
          const n = cur.items.length
          const a = -Math.PI / 2 + n * 2.4
          const r = (cur.text ? 0.7 : 0.3) * modelById[cur.model].surface.limit
          commit({ ...cur, items: [...cur.items, { k, x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9, s: 1, c: stickerById[k]?.tinted ? c : '' }] })
          return n
        },
        editItem: (i, p, remember = false) => commit({ ...get().config, items: get().config.items.map((x, k) => (k === i ? { ...x, ...p } : x)) }, remember),
        removeItem: (i) => commit({ ...get().config, items: get().config.items.filter((_, k) => k !== i) }),
        load: (p) => commit({ ...defaultCake, ...structuredClone(p) }),
        undo: () => set((s) => (s.past.length ? { config: s.past[s.past.length - 1], past: s.past.slice(0, -1) } : s)),
      }
    },
    { name: 'bezea-atelier', version: 1, storage: local, partialize: (s) => ({ config: s.config }), skipHydration: true, merge: (p, c) => ({ ...c, config: fit({ ...defaultCake, ...((p as State)?.config ?? {}) }) }) },
  ),
)
