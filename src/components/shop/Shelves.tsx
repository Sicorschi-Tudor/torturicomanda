'use client'
import { useRef } from 'react'
import type { Cake } from '@/data/torturi'
import { ScrollTrigger, gsap, inView, late, reduced, useGSAP } from '@/lib/gsap'
import { CakeCard } from './CakeCard'
import s from './shelves.module.css'

export function Shelves({ cakes, cols = 3, priority = 0, flavour }: { cakes: Cake[]; cols?: 3 | 4; priority?: number; flavour?: string }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (reduced()) return
    const cards = gsap.utils.toArray<HTMLElement>('[data-card]').filter((c) => !(late() && inView(c)))
    gsap.set(cards, { y: 70, opacity: 0 })
    cards.forEach((c) => gsap.set(c.querySelector('[data-cake] img'), { y: 46, scale: 0.86, transformOrigin: '50% 100%' }))
    ScrollTrigger.batch(cards, {
      start: 'top-=70 98%', once: true,
      onEnter: (els) => els.forEach((el, i) => {
        gsap.timeline({ delay: i * 0.09 })
          .to(el, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity' })
          .to(el.querySelector('[data-cake] img'), { y: 0, scale: 1, duration: 1.1, ease: 'expo.out', clearProps: 'transform' }, 0.12)
      }),
    })
  }, { scope: root, dependencies: [cakes.map((c) => c.slug).join()], revertOnUpdate: true })
  return <div ref={root} className={s.grid} data-cols={cols}>{cakes.map((c, i) => <CakeCard key={c.slug} cake={c} priority={i < priority} flavour={flavour} />)}</div>
}
