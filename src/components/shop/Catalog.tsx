'use client'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cakeBySlug, cakes, occasions, type Occasion } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { catalogFrom, catalogPrice } from '@/lib/price'
import { cuts, roundPoly, type Pt } from '@/lib/wedge'
import { Liquid } from '@/components/ui/Liquid'
import { Close, Sort } from '@/components/ui/icons'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { Shelves } from './Shelves'
import { useGlaze } from '@/components/shell/Glaze'
import s from './catalog.module.css'

type Pick = Occasion | 'toate'
const tabs: { id: Pick; name: string; line: string; cake: string; cut: string }[] = [
  { id: 'toate', name: 'Vitrina', line: 'Prețurile de aici sunt la 500 g. Gustul, greutatea și textul le alegi în pagina tortului.', cake: 'negru-auriu', cut: 'coboara' },
  ...occasions.map((o, i) => ({ ...o, cut: ['urca', 'felie', 'coboara', 'usa', 'bloc'][i] })),
]
const occOf = (v: string | null): Pick => occasions.find((o) => o.id === v)?.id ?? 'toate'
/** ordinea după preț; gol = cum sunt așezate în vitrină */
const sorts = [
  { id: 'crescator', name: 'Cele mai ieftine', label: 'Preț crescător: cele mai ieftine întâi', dir: 'sus' },
  { id: 'descrescator', name: 'Cele mai scumpe', label: 'Preț descrescător: cele mai scumpe întâi', dir: 'jos' },
] as const
const sortOf = (v: string | null) => sorts.find((x) => x.id === v)?.id ?? ''
const flOf = (v: string | null) => flavours.find((f) => f.id === v)?.id ?? 'toate'

export function Catalog() {
  const { t: tx, tn, href } = useLang()
  const q = useSearchParams()
  const [occ, setOcc] = useState<Pick>(occOf(q.get('ocazie')))
  const [fl, setFl] = useState(flOf(q.get('gust')))
  const [sort, setSort] = useState<string>(sortOf(q.get('pret')))
  const root = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const { lenis } = useGlaze()
  const cur = tabs.find((t) => t.id === occ)!
  const pts = useRef<Pt[]>(cuts[cur.cut].map((p) => [...p] as Pt))

  // legăturile din pagină („Torturi cu acest gust”) schimbă și filtrele
  useEffect(() => { setOcc(occOf(q.get('ocazie'))); setFl(flOf(q.get('gust'))); setSort(sortOf(q.get('pret'))) }, [q])
  const pick = (o: Pick, g: string, so = sort) => {
    setOcc(o)
    setFl(g)
    setSort(so)
    const p = new URLSearchParams()
    if (o !== 'toate') p.set('ocazie', o)
    if (g !== 'toate') p.set('gust', g)
    if (so) p.set('pret', so)
    history.replaceState(null, '', href(`/torturi${p.size ? `?${p}` : ''}`))
    // altă categorie sau altă ordine: lista începe de sus. Gustul schimbă doar prețurile, deci rămâi pe loc
    if ((o !== occ || so !== sort) && grid.current && grid.current.getBoundingClientRect().top < 60) lenis() ? lenis()!.scrollTo(grid.current, { offset: -150, duration: 0.8 }) : grid.current.scrollIntoView()
  }
  const list = useMemo(() => {
    const l = cakes.filter((c) => occ === 'toate' || c.occasions.includes(occ))
    if (!sort) return l
    // prețul de pe card: la gustul ales sau cel mai mic
    const cost = (slug: string, kg: number) => (fl === 'toate' ? catalogFrom(slug) : catalogPrice(slug, kg, fl))
    return l.sort((a, b) => (cost(a.slug, a.weights[0]) - cost(b.slug, b.weights[0])) * (sort === 'crescator' ? 1 : -1))
  }, [occ, fl, sort])
  const order = sorts.find((x) => x.id === sort)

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
            <svg viewBox="0 0 600 600" data-light={!!cakeBySlug[cur.cake].dark}><path ref={path} d={roundPoly(cuts[cur.cut], 24)} /></svg>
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
        <label className={`glass ${s.sel} ${s.sort}`} data-on={!!order}><span className="sr">{tx('Ordonează după preț')}</span>
          <Sort size={20} dir={order?.dir} /><b aria-hidden="true">{order ? tx(order.name) : tx('Preț')}</b><small aria-hidden="true">{tx('Preț')}</small>
          <select value={sort} onChange={(e) => pick(occ, fl, e.target.value)}>
            <option value="">{tx('Ordinea din vitrină')}</option>
            {sorts.map((x) => <option key={x.id} value={x.id}>{tx(x.label)}</option>)}
          </select>
        </label>
      </div>
      {(fl !== 'toate' || order) && (
        <div className={s.gust}>
          {fl !== 'toate' && <button type="button" className="btn lumina mic" onClick={() => pick(occ, 'toate')}><span>{tx('Gust')}: {tx(flavours.find((f) => f.id === fl)!.name)}</span><Close size={16} /></button>}
          {order && <button type="button" className="btn lumina mic" onClick={() => pick(occ, fl, '')}><span>{tx(order.name)}</span><Close size={16} /></button>}
        </div>
      )}
      <div ref={grid} className={`wrap ${s.grid}`}>
        <Shelves cakes={list} cols={3} priority={3} flavour={fl === 'toate' ? undefined : fl} />
        <p className="sr" aria-live="polite">{tn(list.length, 'Un tort', '{n} torturi')}</p>
      </div>
    </div>
  )
}
