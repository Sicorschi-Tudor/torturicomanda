'use client'
import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { gsap, reduced } from '@/lib/gsap'
import s from './liquid.module.css'

/**
 * Lentila de sticlă de sub elementul activ: marginea din față aleargă, cea din spate rămâne în urmă, apoi se adună. Copiii interactivi poartă data-liq; cel activ, data-active="true".
 */
export function Liquid({ children, className, dep, hover = true, as = 'div', label }: { children: ReactNode; className?: string; dep?: unknown; hover?: boolean; as?: 'div' | 'nav'; label?: string }) {
  const root = useRef<HTMLElement>(null)
  const drop = useRef<HTMLElement>(null)
  const cur = useRef({ l: 0, r: 0, on: false })

  const to = useCallback((el: HTMLElement | null, instant = false) => {
    const d = drop.current, box = root.current
    if (!d || !box) return
    gsap.killTweensOf(d)
    box.querySelectorAll<HTMLElement>('[data-liq]').forEach((x) => x.toggleAttribute('data-lit', x === el))
    const paint = () => gsap.set(d, { x: cur.current.l, width: Math.max(0, cur.current.r - cur.current.l) })
    if (!el) {
      gsap.killTweensOf(cur.current)
      gsap.to(d, { opacity: 0, scaleY: 0.3, duration: 0.28, ease: 'power2.in' })
      cur.current.on = false
      return
    }
    const l = el.offsetLeft, r = l + el.offsetWidth
    if (instant || reduced() || !cur.current.on) {
      const mid = (l + r) / 2
      gsap.killTweensOf(cur.current)
      if (instant || reduced()) Object.assign(cur.current, { l, r, on: true })
      else {
        Object.assign(cur.current, { l: mid, r: mid, on: true })
        gsap.to(cur.current, { l, r, duration: 0.55, ease: 'back.out(1.6)', onUpdate: paint })
      }
      gsap.to(d, { opacity: 1, scaleY: 1, duration: instant || reduced() ? 0 : 0.4, ease: 'back.out(2)' })
      paint()
      return
    }
    const right = l > cur.current.l
    gsap.to(cur.current, { [right ? 'r' : 'l']: right ? r : l, duration: 0.3, ease: 'power3.out', onUpdate: paint, overwrite: 'auto' })
    gsap.to(cur.current, { [right ? 'l' : 'r']: right ? l : r, duration: 0.75, ease: 'elastic.out(1,.72)', onUpdate: paint, overwrite: 'auto' })
    gsap.fromTo(d, { scaleY: 0.8 }, { scaleY: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1.1,.5)' })
  }, [])
  const rest = useCallback((instant = false) => to(root.current?.querySelector<HTMLElement>('[data-active=true]') ?? null, instant), [to])

  useEffect(() => {
    rest(!cur.current.on)
    const el = root.current?.querySelector<HTMLElement>('[data-active=true]')
    const box = root.current
    if (el && box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: reduced() ? 'auto' : 'smooth' })
  }, [dep, rest])
  useEffect(() => {
    const o = new ResizeObserver(() => rest(true))
    if (root.current) o.observe(root.current)
    document.fonts?.ready.then(() => rest(true))
    return () => o.disconnect()
  }, [rest])

  const over = (e: React.PointerEvent | React.FocusEvent) => {
    if (!hover || ('pointerType' in e && e.pointerType !== 'mouse')) return
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-liq]')
    if (t) to(t)
  }
  const Tag = as
  return (
    <Tag ref={root as React.RefObject<HTMLDivElement & HTMLElement>} className={`${s.root} ${className ?? ''}`} aria-label={label} role={as === 'div' ? 'group' : undefined}
      onPointerOver={over} onPointerLeave={() => hover && rest()} onFocus={over} onBlur={() => hover && rest()}>
      <i ref={drop} className={s.drop} aria-hidden="true" />
      {children}
    </Tag>
  )
}
