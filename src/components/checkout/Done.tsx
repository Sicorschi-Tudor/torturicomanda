'use client'
import { useEffect, useRef } from 'react'
import { site } from '@/config/site'
import { formatDate } from '@/lib/dates'
import { formatLei } from '@/lib/price'
import { gsap, reduced } from '@/lib/gsap'
import type { OrderForm } from '@/lib/types'
import { BtnLink } from '@/components/ui/Btn'
import { Phone } from '@/components/ui/icons'
import s from './done.module.css'

export type DoneProps = { id: string; total: number; form: OrderForm; request: boolean; photos: string[] }

export function Done({ id, total, form, request, photos }: DoneProps) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    root.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    if (reduced()) return
    const ctx = gsap.context(() => {
      gsap.timeline()
        .from('[data-ring]', { strokeDashoffset: 302, duration: 1, ease: 'power3.inOut' })
        .from('[data-disc]', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.6)' }, 0.55)
        .from('[data-tick]', { strokeDashoffset: 60, duration: 0.5, ease: 'power2.out' }, 0.95)
        .from('[data-l]', { y: 34, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.5)
        .from('[data-ph]', { y: 40, rotate: (i: number) => (i % 2 ? 10 : -10), opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' }, 0.9)
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={root} className={s.root}>
      <svg className={s.mark} viewBox="0 0 104 104" fill="none" aria-hidden="true">
        <circle data-ring cx="52" cy="52" r="48" stroke="var(--linie)" strokeWidth="1.5" strokeDasharray="302" />
        <circle data-disc cx="52" cy="52" r="38" fill="var(--negru)" />
        <path data-tick d="m36 53 11 11 22-24" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" />
      </svg>
      <h1 data-l tabIndex={-1}>Precomanda a plecat</h1>
      <p data-l className={s.lead}>{form.firstName}, te sunăm la {form.phone} ca să confirmăm detaliile și prețul final.</p>
      {photos.length > 0 && (
        <ul className={s.photos} aria-label={photos.length === 1 ? 'Poza atașată' : 'Pozele atașate'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photos.map((p, i) => <li key={i} data-ph><img src={p} alt={`Poza ${i + 1}, cum ajunge la cofetar`} /></li>)}
        </ul>
      )}
      <dl data-l>
        <div><dt>Număr</dt><dd>{id}</dd></div>
        <div><dt>Pentru</dt><dd>{formatDate(form.date)}, {form.slot}</dd></div>
        <div><dt>Cum</dt><dd>{form.method === 'livrare' ? `Livrare, ${form.address}` : `Ridicare, ${site.address}`}</dd></div>
        {total > 0 && <div><dt>{request ? 'Din vitrină' : 'Total estimativ'}</dt><dd>{formatLei(total)}</dd></div>}
        {request && <div><dt>Tort după poză</dt><dd>Prețul ți-l spunem la telefon</dd></div>}
      </dl>
      <div data-l className={s.cta}><BtnLink href="/">Înapoi la început</BtnLink><a className="btn lumina" href={`tel:${site.phoneRaw}`}><Phone size={19} /><span>Sună-ne</span></a></div>
    </div>
  )
}
