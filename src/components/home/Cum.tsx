'use client'
import { useRef } from 'react'
import { useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { SplitTitle } from '@/components/ui/SplitTitle'
import s from './home.module.css'

const steps = [
  { t: 'Alegi sau trimiți o poză', d: 'Un tort din vitrină sau poza celui pe care ți-l dorești, cu notele tale.' },
  { t: 'Lași precomanda', d: 'Nume, telefon și ziua în care ai nevoie. Fără cont, fără plată online.' },
  { t: 'Te sunăm', d: 'Confirmăm detaliile, prețul final și ora. Dacă vrei să schimbi ceva, acum e momentul.' },
  { t: 'Primești tortul', d: 'Îl ridici din atelier sau îl aducem la tine, rece, gata de tăiat.' },
]

export function Cum() {
  const { t } = useLang()
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (reduced()) return
    const tl = gsap.timeline({ scrollTrigger: { trigger: `.${s.steps}`, start: 'top 78%', end: 'top 30%', scrub: 0.6 } })
    gsap.utils.toArray<HTMLElement>('[data-step]').forEach((el, i) => {
      tl.fromTo(el.querySelector('[data-bar]'), { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', ease: 'none', duration: 1 }, i)
      gsap.from(el.querySelectorAll('[data-x]'), { y: 40, opacity: 0, duration: 1, stagger: 0.08, delay: i * 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
    })
  }, { scope: root })
  return (
    <section ref={root} id="cum" className={s.cum} aria-labelledby="cum-t">
      <div className="wrap">
        <SplitTitle id="cum-t">{t('Cum comanzi')}</SplitTitle>
        <ol className={s.steps}>
          {steps.map((x, i) => (
            <li key={x.t} data-step>
              <i className={s.bar} aria-hidden="true"><i data-bar /></i>
              <span data-x className={`titlu ${s.num}`}>{i + 1}</span>
              <h3 data-x>{t(x.t)}</h3>
              <p data-x>{t(x.d)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
