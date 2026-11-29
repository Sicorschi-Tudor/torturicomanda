'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { cakeBySlug, cakes, occasions } from '@/data/torturi'
import { useLang } from '@/i18n/client'
import { catalogFrom } from '@/lib/price'
import { ScrollTrigger, gsap, reduced, useGSAP } from '@/lib/gsap'
import { cuts, roundPoly, type Pt } from '@/lib/wedge'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { TLink } from '@/components/shell/Glaze'
import { ArrowUpRight } from '@/components/ui/icons'
import s from './ocazii.module.css'

const order = ['urca', 'felie', 'coboara', 'usa', 'bloc'] as const

/** Lista de ocazii, ca un cuprins. Forma din dreapta se retaie la fiecare rând, iar tortul se schimbă. */
export function Ocazii() {
  const { t, lei } = useLang()
  const root = useRef<HTMLElement>(null)
  const path = useRef<SVGPathElement>(null)
  const pts = useRef<Pt[]>(cuts[order[0]].map((p) => [...p] as Pt))
  const [on, setOn] = useState(0)

  useGSAP(() => {
    const target = cuts[order[on]]
    const draw = () => path.current?.setAttribute('d', roundPoly(pts.current, 26))
    if (reduced()) { pts.current = target.map((p) => [...p] as Pt); draw(); return }
    pts.current.forEach((p, i) => gsap.to(p, { 0: target[i][0], 1: target[i][1], duration: 0.95, ease: 'expo.out', overwrite: true, onUpdate: draw }))
    const c = root.current!.querySelector('[data-cur=true]')
    if (c) gsap.fromTo(c, { y: 70, scale: 0.82, rotate: 5, opacity: 0 }, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1, ease: 'expo.out' })
  }, { scope: root, dependencies: [on] })

  // pe ecrane cu atingere, lista se parcurge singură cât derulezi, cu tortul încă la vedere
  useGSAP(() => {
    if (!matchMedia('(hover: none)').matches) return
    ScrollTrigger.create({ trigger: `.${s.list}`, start: 'top 88%', end: 'bottom 94%', onUpdate: (t) => setOn(Math.min(occasions.length - 1, Math.floor(t.progress * occasions.length))) })
  }, { scope: root })
  useGSAP(() => {
    if (reduced()) return
    gsap.from('[data-row]', { y: 54, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 74%', once: true } })
    gsap.from('[data-line]', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 74%', once: true } })
  }, { scope: root })

  return (
    <section ref={root} className={s.root} aria-labelledby="ocazii-t">
      <div className={`wrap ${s.grid}`}>
        <div className={s.left}>
          <SplitTitle id="ocazii-t" className={s.title}>{t('Pentru ce zi?')}</SplitTitle>
          <ul className={s.list}>
            {occasions.map((o, i) => {
              const l = cakes.filter((c) => c.occasions.includes(o.id))
              return (
                <li key={o.id} data-on={i === on}>
                  <i data-line className={s.rule} aria-hidden="true" />
                  <TLink data-row href={`/torturi?ocazie=${o.id}`} className={s.row} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)} onFocus={() => setOn(i)}>
                    <span className={s.name}>{t(o.name)}</span>
                    <span className={s.more}>
                      <em>{t('de la {p}', { p: lei(Math.min(...l.map((c) => catalogFrom(c.slug)))) })}</em>
                      <i className={s.go}><ArrowUpRight size={20} /></i>
                    </span>
                  </TLink>
                </li>
              )
            })}
          </ul>
        </div>
        <div className={s.right} aria-hidden="true">
          <svg viewBox="0 0 600 600" className={s.shape}><path ref={path} d={roundPoly(cuts[order[0]], 26)} /></svg>
          {occasions.map((o, i) => {
            const c = cakeBySlug[o.cake]
            return <div key={o.id} data-cur={i === on} className={s.cake}><Image src={c.image} alt="" width={c.w} height={c.h} sizes="40vw" style={{ height: `${Math.min(1, c.scale + 0.04) * 100}%` }} /></div>
          })}
          <p className={s.note} key={on}>{t(occasions[on].line)}</p>
        </div>
      </div>
    </section>
  )
}
