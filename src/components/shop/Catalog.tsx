'use client'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cakeBySlug, cakes, occasions, type Occasion } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { cuts, roundPoly, type Pt } from '@/lib/wedge'
import { Btn, BtnLink } from '@/components/ui/Btn'
import { Liquid } from '@/components/ui/Liquid'
import { Close } from '@/components/ui/icons'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { Shelves } from './Shelves'
import { useGlaze } from '@/components/shell/Glaze'
import s from './catalog.module.css'

type Pick = Occasion | 'toate'
const tabs: { id: Pick; name: string; line: string; cake: string; cut: string }[] = [
  { id: 'toate', name: 'Vitrina', line: 'Gustul, greutatea și textul le alegi în pagina tortului. Prețul se schimbă pe loc.', cake: 'lalele', cut: 'coboara' },
  ...occasions.map((o, i) => ({ ...o, cut: ['urca', 'felie', 'coboara', 'usa', 'bloc'][i] })),
]
const occOf = (v: string | null): Pick => occasions.find((o) => o.id === v)?.id ?? 'toate'
const flOf = (v: string | null) => flavours.find((f) => f.id === v)?.id ?? 'toate'

export function Catalog() {
  const { t: tx, tn, href } = useLang()
  const q = useSearchParams()
  const [occ, setOcc] = useState<Pick>(occOf(q.get('ocazie')))
  const [fl, setFl] = useState(flOf(q.get('gust')))
  const root = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const { lenis } = useGlaze()
  const cur = tabs.find((t) => t.id === occ)!
  const pts = useRef<Pt[]>(cuts[cur.cut].map((p) => [...p] as Pt))

  // legăturile din pagină („Torturi cu acest gust”) schimbă și filtrele
  useEffect(() => { setOcc(occOf(q.get('ocazie'))); setFl(flOf(q.get('gust'))) }, [q])
  const pick = (o: Pick, g: string) => {
    setOcc(o)
    setFl(g)
    const p = new URLSearchParams()
    if (o !== 'toate') p.set('ocazie', o)
    if (g !== 'toate') p.set('gust', g)
    history.replaceState(null, '', href(`/torturi${p.size ? `?${p}` : ''}`))
    // dacă ești jos în listă, începe noua listă de sus
    if (grid.current && grid.current.getBoundingClientRect().top < 60) lenis() ? lenis()!.scrollTo(grid.current, { offset: -150, duration: 0.8 }) : grid.current.scrollIntoView()
  }
  const list = useMemo(() => cakes.filter((c) => (occ === 'toate' || c.occasions.includes(occ)) && (fl === 'toate' || c.flavours.includes(fl))), [occ, fl])

  useGSAP(() => {
    const target = cuts[cur.cut]
    const draw = () => path.current?.setAttribute('d', roundPoly(pts.current, 24))
    if (reduced()) { pts.current = target.map((p) => [...p] as Pt); draw(); return }
    pts.current.forEach((p, i) => gsap.to(p, { 0: target[i][0], 1: target[i][1], duration: 0.95, ease: 'expo.out', overwrite: true, onUpdate: draw }))
    gsap.fromTo('[data-cur=true]', { y: 60, scale: 0.84, rotate: 5, opacity: 0 }, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1, ease: 'expo.out' })
  }, { scope: root, dependencies: [occ] })

  return (
    <div ref={root} className={s.root}>
      <div className={s.top}>
        <div className={`wrap ${s.topGrid}`}>
          <div className={s.copy}>
            <SplitTitle as="h1" key={occ} className={s.h1}>{tx(cur.name)}</SplitTitle>
            <p key={`p${occ}`}>{tx(cur.line)}</p>
          </div>
          <div className={s.right} aria-hidden="true">
            <svg viewBox="0 0 600 600"><path ref={path} d={roundPoly(cuts[cur.cut], 24)} /></svg>
            {tabs.map((t) => {
              const c = cakeBySlug[t.cake]
              return <div key={t.id} data-cur={t.id === occ} className={s.cake}><Image src={c.image} alt="" width={c.w} height={c.h} sizes="30vw" priority={t.id === occ} style={{ height: `${c.scale * 100}%` }} /></div>
            })}
          </div>
        </div>
      </div>
      <div className={s.filterBar}>
        <Liquid className={`glass ${s.dock}`} dep={occ} hover={false} label={tx('Ocazie')}>
          {tabs.map((t) => (
            <button key={t.id} data-liq data-active={occ === t.id} aria-pressed={occ === t.id} onClick={() => pick(t.id, t.id === 'toate' ? 'toate' : fl)}>{tx(t.id === 'toate' ? 'Toate' : t.name)}</button>
          ))}
        </Liquid>
        <label className={`glass ${s.sel}`}><span className="sr">{tx('Gust')}</span>
          <select value={fl} onChange={(e) => pick(occ, e.target.value)}>
            <option value="toate">{tx('Orice gust')}</option>
            {flavours.map((f) => <option key={f.id} value={f.id}>{tx(f.name)}</option>)}
          </select>
        </label>
      </div>
      {fl !== 'toate' && <div className={s.gust}><button type="button" className="btn lumina mic" onClick={() => pick(occ, 'toate')}><span>{tx('Gust')}: {tx(flavours.find((f) => f.id === fl)!.name)}</span><Close size={16} /></button></div>}
      <div ref={grid} className={`wrap ${s.grid}`}>
        {list.length ? <Shelves cakes={list} cols={3} priority={3} flavour={fl === 'toate' ? undefined : fl} /> : (
          <div className={s.empty}>
            <p>{tx('Niciun tort din vitrină nu se potrivește. Trimite-ne o poză și îl facem după ea.')}</p>
            <BtnLink href="/comanda?mod=poza">{tx('Trimite o poză')}</BtnLink>
            <Btn tone="lumina" icon={false} onClick={() => pick('toate', 'toate')}>{tx('Arată toate torturile')}</Btn>
          </div>
        )}
        <p className="sr" aria-live="polite">{tn(list.length, 'Un tort', '{n} torturi')}</p>
      </div>
    </div>
  )
}
