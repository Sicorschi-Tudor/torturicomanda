'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { flavours } from '@/data/gusturi'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { BtnLink } from '@/components/ui/Btn'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { ArrowLeft, ArrowRight } from '@/components/ui/icons'
import s from './gusturi.module.css'

/** Panouri înguste; cel ales se deschide și arată felia. */
export function Gusturi() {
  const [on, setOn] = useState(0)
  const root = useRef<HTMLElement>(null)
  const n = flavours.length

  useGSAP(() => {
    if (reduced()) return
    gsap.from('[data-panel]', { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.1, stagger: 0.07, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: `.${s.row}`, start: 'top 80%', once: true } })
  }, { scope: root })
  useGSAP(() => {
    if (reduced()) return
    const p = root.current!.querySelector('[data-on=true]')
    if (!p) return
    gsap.fromTo(p.querySelector('[data-pic]'), { x: 60, rotate: 6, scale: 0.86 }, { x: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'expo.out' })
    gsap.fromTo(p.querySelector('[data-wedge]'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.95, ease: 'expo.out' })
    gsap.fromTo(p.querySelectorAll('[data-t]'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.2, ease: 'power3.out' })
  }, { scope: root, dependencies: [on] })

  return (
    <section ref={root} id="gusturi" className={s.root} aria-labelledby="gusturi-t">
      <div className="wrap">
        <div className={s.head}>
          <SplitTitle id="gusturi-t">Gusturile cele mai cerute în Moldova</SplitTitle>
          <div className={s.nav}>
            <button className="rotund" onClick={() => setOn((on - 1 + n) % n)} aria-label="Gustul anterior"><ArrowLeft /></button>
            <button className="rotund negru" onClick={() => setOn((on + 1) % n)} aria-label="Gustul următor"><ArrowRight /></button>
          </div>
        </div>
        <div className={s.row}>
          {flavours.map((f, i) => (
            <article key={f.id} data-panel data-on={i === on} className={s.panel}>
              <button className={s.hit} aria-expanded={i === on} aria-controls={`g-${f.id}`} onClick={() => setOn(i)}><span className="sr">{f.name}</span></button>
              <span className={s.closed} aria-hidden="true"><b>{f.name}</b></span>
              <div data-wedge className={s.wedge} data-cut={i % 3}><i /></div>
              <div className={s.pic}><div data-pic><Image src={f.image} alt={`Felie de tort ${f.name}, cu interiorul la vedere`} width={f.w} height={f.h} sizes="(max-width: 900px) 80vw, 46vw" /></div></div>
              <div id={`g-${f.id}`} className={s.body} inert={i !== on}>
                <h3 data-t className="titlu">{f.name}</h3>
                <p data-t>{f.story}</p>
                <dl data-t>
                  <div><dt>Compoziție</dt><dd>{f.ingredients.join(', ')}</dd></div>
                  <div><dt>Alergeni</dt><dd>{f.allergens.join(', ')}</dd></div>
                  <div><dt>Preț</dt><dd>{f.pricePerKg} lei / kg</dd></div>
                </dl>
                <div data-t><BtnLink href={`/torturi?gust=${f.id}`}>Torturi cu acest gust</BtnLink></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
