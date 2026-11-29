'use client'
import { useEffect } from 'react'

/** Reflexia de pe butoanele de sticlă urmează cursorul. Un singur ascultător pentru tot site-ul. */
export function GlassLight() {
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return
    const on = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.btn, .rotund, [data-glass]')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    addEventListener('pointermove', on, { passive: true })
    return () => removeEventListener('pointermove', on)
  }, [])
  return null
}
