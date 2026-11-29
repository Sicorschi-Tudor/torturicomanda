'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cakeBySlug } from '@/data/torturi'
import { local } from '@/lib/storage'
import { own } from '@/lib/own'
import type { CartItem } from '@/lib/types'

type CartState = {
  items: CartItem[]
  open: boolean
  bump: number
  setOpen: (v: boolean) => void
  addCatalog: (p: { slug: string; flavour: string; weight: number; message: string; qty?: number }) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

/** ce nu mai există în vitrină iese singur din coș */
const valid = (list: unknown): CartItem[] =>
  (Array.isArray(list) ? (list as CartItem[]) : []).filter((i) => {
    const c = i && own(cakeBySlug, i.slug)
    return !!c && i.type === 'catalog' && c.flavours.includes(i.flavour) && c.weights.includes(i.weight) && Number.isInteger(i.qty) && i.qty > 0
  })

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      bump: 0,
      setOpen: (open) => set({ open }),
      addCatalog: ({ qty = 1, ...p }) =>
        set((s) => {
          const key = ['c', p.slug, p.flavour, p.weight, p.message.trim()].join('|')
          const exists = s.items.some((i) => i.key === key)
          const items = exists
            ? s.items.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 20) } : i))
            : [...s.items, { key, type: 'catalog' as const, qty, ...p, message: p.message.trim() }]
          return { items, bump: s.bump + 1 }
        }),
      setQty: (key, qty) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, 20)) } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'chocotort-cos', version: 2, storage: local, partialize: (s) => ({ items: s.items }), skipHydration: true,
      migrate: (p) => p as { items: CartItem[] },
      merge: (p, c) => ({ ...c, items: valid((p as { items?: unknown })?.items) }),
    },
  ),
)
