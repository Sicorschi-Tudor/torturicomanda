'use client'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'

/** Memoria browserului poate lipsi sau fi plină. Aplicația merge mai departe, doar că nu ține minte. */
const safe = (get: () => Storage): StateStorage => ({
  getItem: (k) => { try { return get().getItem(k) } catch { return null } },
  setItem: (k, v) => { try { get().setItem(k, v) } catch {} },
  removeItem: (k) => { try { get().removeItem(k) } catch {} },
})
export const local = createJSONStorage(() => safe(() => localStorage))
export const session = createJSONStorage(() => safe(() => sessionStorage))

type Persisted = { persist: { hasHydrated: () => boolean; rehydrate: () => unknown; getOptions: () => { name?: string } } }
const watched = new Set<string>()
/** Citește o singură dată din browser, apoi ține pasul cu celelalte file deschise. */
export function hydrate(store: Persisted, sync = false) {
  if (!store.persist.hasHydrated()) store.persist.rehydrate()
  const name = store.persist.getOptions().name
  if (!sync || !name || watched.has(name)) return
  watched.add(name)
  addEventListener('storage', (e) => { if (e.key === name || e.key === null) store.persist.rehydrate() })
}
