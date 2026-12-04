'use client'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { withBrand } from '@/views/meta'
import { cakeBySlug, cakes, occasions, type Occasion } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { useBarePath, useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { catalogFrom, catalogPrice } from '@/lib/price'
import { moveShelf, shelfOccasion, shelfPath } from '@/lib/vitrina'
import { cuts, roundPoly, type Pt } from '@/lib/wedge'
import { Liquid } from '@/components/ui/Liquid'
import { Close, Sort } from '@/components/ui/icons'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { category, head } from '@/content/pagini'
import { CategoryText } from './CategoryText'
import { Shelves } from './Shelves'
import { useGlaze } from '@/components/shell/Glaze'
import s from './catalog.module.css'

type Pick = Occasion | 'toate'
const tabs: { id: Pick; name: string; line: string; cake: string; cut: string }[] = [
  { id: 'toate', name: 'Vitrina', line: '', cake: 'negru-auriu', cut: 'coboara' },
  ...occasions.map((o, i) => ({ ...o, cut: ['urca', 'felie', 'coboara', 'usa', 'bloc'][i] })),
]
/** ordinea după preț; gol = cum sunt așezate în vitrină */
const sorts = [
  { id: 'crescator', name: 'Cele mai ieftine', label: 'Preț crescător: cele mai ieftine întâi', dir: 'sus' },
  { id: 'descrescator', name: 'Cele mai scumpe', label: 'Preț descrescător: cele mai scumpe întâi', dir: 'jos' },
] as const
const sortOf = (v: string | null) => sorts.find((x) => x.id === v)?.id ?? ''
const flOf = (v: string | null) => flavours.find((f) => f.id === v)?.id ?? 'toate'

/** Filtrele din adresă se citesc în browser: pagina rămâne statică, cu toate torturile în ea. */
function Query({ onChange }: { onChange: (q: URLSearchParams) => void }) {
  const q = useSearchParams()
  useEffect(() => { onChange(new URLSearchParams(q.toString())) }, [q, onChange])
  return null
}

export function Catalog() {
  const { t: tx, tn, href, lang } = useLang()
  // categoria stă în adresă: /torturi/bento, /torturi/pentru-copii…
  const occ: Pick = shelfOccasion(useBarePath())?.id ?? 'toate'
  const [fl, setFl] = useState('toate')
  const [sort, setSort] = useState<string>('')
  const root = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const { lenis } = useGlaze()
  const cur = tabs.find((t) => t.id === occ)!
  const pts = useRef<Pt[]>(cuts[cur.cut].map((p) => [...p] as Pt))

  // legăturile din pagină („Torturi cu acest gust”) schimbă și filtrele
  const read = useCallback((q: URLSearchParams) => {
    setFl(flOf(q.get('gust')))
    setSort(sortOf(q.get('pret')))
    // legăturile de dinainte aveau categoria în ?ocazie=; Netlify dă pagina din memorie, deci redirecționarea nu ajunge mereu
    const old = occasions.find((o) => o.id === q.get('ocazie'))
    if (!old) return
    q.delete('ocazie')
    moveShelf(href(shelfPath(old.id)))
    history.replaceState(null, '', href(shelfPath(old.id)) + (q.size ? `?${q}` : ''))
  }, [href])
  const top = occ === 'toate' ? head(lang, 'torturi') : { ...category(lang, occ), lead: tx(cur.line) }
  const pick = (o: Pick, g: string, so = sort) => {
    setFl(g)
    setSort(so)
    const p = new URLSearchParams()
    if (g !== 'toate') p.set('gust', g)
    if (so) p.set('pret', so)
    if (o !== occ) moveShelf(href(shelfPath(o)))
    history.replaceState(null, '', href(shelfPath(o) + (p.size ? `?${p}` : '')))
    // altă categorie sau altă ordine: lista începe de sus. Gustul schimbă doar prețurile, deci rămâi pe loc
    if ((o !== occ || so !== sort) && grid.current && grid.current.getBoundingClientRect().top < 60) lenis() ? lenis()!.scrollTo(grid.current, { offset: -150, duration: 0.8 }) : grid.current.scrollIntoView()
  }
  // categoria se schimbă fără încărcare, deci titlul filei o urmează; a doua scriere vine după antetul paginii
  useEffect(() => {
    const set = () => { document.title = withBrand(top.title) }
    set()
    const id = setTimeout(set, 400)
    return () => clearTimeout(id)
  }, [top.title])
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
    // la prima deschidere tortul de sus nu se ascunde: e imaginea principală a paginii
    if (first.current) { first.current = false; return }
    gsap.fromTo('[data-cur=true]', { y: 60, scale: 0.84, rotate: 5, opacity: 0 }, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1, ease: 'expo.out' })
  }, { scope: root, dependencies: [occ] })

  return (
    <div ref={root} className={s.root}>
      <Suspense><Query onChange={read} /></Suspense>
      <div className={s.top}>
        <div className={`wrap ${s.topGrid}`}>
          <div className={s.copy}>
            <SplitTitle as="h1" key={occ} className={s.h1}>{top.h1}</SplitTitle>
            <p key={`p${occ}`}>{top.lead}</p>
          </div>
          <div className={s.right} aria-hidden="true">
            <svg viewBox="0 0 600 600" data-light={!!cakeBySlug[cur.cake].dark}><path ref={path} d={roundPoly(cuts[cur.cut], 24)} /></svg>
            {tabs.map((t) => {
              const c = cakeBySlug[t.cake]
              return <div key={t.id} data-cur={t.id === occ} className={s.cake}><Image src={c.image} alt="" width={c.w} height={c.h} sizes="30vw" priority={t.id === occ} fetchPriority={t.id === occ ? 'high' : 'low'} loading={t.id === occ ? undefined : 'lazy'} style={{ height: `${c.scale * 100}%` }} /></div>
            })}
          </div>
        </div>
      </div>
      <div className={s.filterBar}>
        <Liquid className={`glass ${s.dock}`} dep={occ} hover={false} label={tx('Ocazie')}>
          {tabs.map((t) => (
            <a key={t.id} href={href(shelfPath(t.id))} data-liq data-active={occ === t.id} aria-current={occ === t.id ? 'page' : undefined} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); pick(t.id, t.id === 'toate' ? 'toate' : fl) }}>{tx(t.id === 'toate' ? 'Toate' : t.name)}</a>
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
        <h2 className="sr">{tx('Torturi de ales')}</h2>
        <Shelves cakes={list} cols={3} priority={3} flavour={fl === 'toate' ? undefined : fl} />
        <p className="sr" aria-live="polite">{tn(list.length, 'Un tort', '{n} torturi')}</p>
      </div>
      <CategoryText occ={occ} />
    </div>
  )
}
