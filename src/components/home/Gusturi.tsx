'use client'
import Image from 'next/image'
import { useLayoutEffect, useRef, useState } from 'react'
import { flavours } from '@/data/gusturi'
import { useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { kgPrice, plain } from '@/lib/price'
import { BtnLink } from '@/components/ui/Btn'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { useGlaze } from '@/components/shell/Glaze'
import { ArrowLeft, ArrowRight } from '@/components/ui/icons'
import s from './gusturi.module.css'

/** Panouri înguste; cel ales se deschide și arată felia. */
export function Gusturi() {
  const { t, lei } = useLang()
  const [on, setOn] = useState(0)
  const root = useRef<HTMLElement>(null)
  const n = flavours.length
  const { lenis } = useGlaze()

  // pe telefon panoul deschis e exact cât textul lui
  useLayoutEffect(() => {
    const fit = () => {
      const p = root.current?.querySelector<HTMLElement>('[data-on=true]')
      const b = p?.querySelector<HTMLElement>('[id^="g-"]')
      if (p && b) p.style.setProperty('--h', `${326 + b.offsetHeight + 24}px`)
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [on])
  const open = (i: number) => {
    const all = root.current!.querySelectorAll<HTMLElement>('[data-panel]')
    // pe telefon panoul de deasupra se închide; ținem noul panou pe ecran
    if (innerWidth <= 1100 && i !== on) {
      const shrink = i > on ? all[on].offsetHeight - 88 : 0
      const y = scrollY + all[i].getBoundingClientRect().top - shrink - 96
      lenis() ? lenis()!.scrollTo(y, { duration: 0.8 }) : scrollTo(0, y)
    }
    setOn(i)
  }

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
          <SplitTitle id="gusturi-t">{t('Gusturile cele mai cerute în Moldova')}</SplitTitle>
          <div className={s.nav}>
            <button className="rotund" onClick={() => open((on - 1 + n) % n)} aria-label={t('Gustul anterior')}><ArrowLeft /></button>
            <button className="rotund negru" onClick={() => open((on + 1) % n)} aria-label={t('Gustul următor')}><ArrowRight /></button>
          </div>
        </div>
        <div className={s.row}>
          {flavours.map((f, i) => (
            <article key={f.id} data-panel data-on={i === on} className={s.panel}>
              <button className={s.hit} aria-expanded={i === on} aria-controls={`g-${f.id}`} onClick={() => open(i)}><span className="sr">{t(f.name)}</span></button>
              <span className={s.closed} aria-hidden="true"><b>{t(f.name)}</b></span>
              <div data-wedge className={s.wedge} data-cut={i % 3}><i /></div>
              <div className={s.pic}><div data-pic><Image src={f.image} alt={t('Felie de tort {name}, cu interiorul la vedere', { name: t(f.name) })} width={f.w} height={f.h} sizes="(max-width: 900px) 80vw, 46vw" /></div></div>
              <div id={`g-${f.id}`} className={s.body} inert={i !== on}>
                <h3 data-t className="titlu">{t(f.name)}</h3>
                <p data-t>{t(f.story)}</p>
                <dl data-t>
                  <div><dt>{t('Compoziție')}</dt><dd>{f.ingredients.map((x) => t(x)).join(', ')}</dd></div>
                  <div><dt>{t('Alergeni')}</dt><dd>{f.allergens.map((x) => t(x)).join(', ')}</dd></div>
                  <div><dt>{t('Preț')}</dt><dd>{t('{k} kilogramul, {a} la 500 g, fără decor', { k: lei(kgPrice(f.id)), a: lei(plain(f.id, 0.5)) })}</dd></div>
                </dl>
                <div data-t><BtnLink href={`/torturi?gust=${f.id}`}>{t('Torturi cu acest gust')}</BtnLink></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
