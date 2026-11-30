'use client'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { site } from '@/config/site'
import { useBarePath, useLang } from '@/i18n/client'
import { gsap, reduced } from '@/lib/gsap'
import { useCart } from '@/store/cart'
import { Bag, Camera, Grid, Home, Phone } from '@/components/ui/icons'
import { askShelf, isShelf, shelfHref } from '@/lib/vitrina'
import { TLink } from './Glaze'
import s from './dock.module.css'

const H = 66, r = H / 2, BULA = 23, GOL = 7
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Conturul barei: o pastilă din care lipsește, lin, un cerc în jurul bulei.
 * Colțurile se rotunjesc singure, oriunde ar fi bula, inclusiv lângă capăt.
 */
function outline(W: number, cx: number, k: number): string {
  const R = BULA + GOL, cy = lerp(-R - 14, 2, k), K = 17
  const dist = (x: number, y: number) => {
    const qx = Math.abs(x - W / 2) - (W / 2 - r), qy = Math.abs(y - r)
    const box = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
    const hole = R - Math.hypot(x - cx, y - cy)
    const h = Math.max(K - Math.abs(box - hole), 0) / K
    return Math.max(box, hole) + (h * h * K) / 4
  }
  let d = ''
  const N = 132
  for (let i = 0; i <= N; i++) {
    const x = (W / 2) * (1 - Math.cos((Math.PI * i) / N))
    const e = Math.min(x, W - x)
    const half = e < r ? Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : r
    let hi = r + half * 0.92, lo = r - half - 1
    // între un punct de sus, în afară, și unul de jos, înăuntru
    if (half > 1) for (let n = 0; n < 13; n++) { const m = (lo + hi) / 2; if (dist(x, m) > 0) lo = m; else hi = m }
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${(half > 1 ? hi : r).toFixed(2)}`
  }
  return `${d}A${r} ${r} 0 0 1 ${W - r} ${H}L${r} ${H}A${r} ${r} 0 0 1 0 ${r}Z`
}

/** Bara de jos pe telefon, pe toate paginile. Pagina curentă iese din bară, într-o bulă. */
export function Dock() {
  const pathname = useBarePath()
  const { t, tn } = useLang()
  const mod = useSearchParams().get('mod')
  const items = useCart((c) => c.items)
  const open = useCart((c) => c.open)
  const setOpen = useCart((c) => c.setOpen)
  const count = items.reduce((n, i) => n + i.qty, 0)
  const [tap, setTap] = useState<string | null>(null)
  const root = useRef<HTMLElement>(null)
  const o = useRef({ x: 0, k: 0, on: false })

  const page = pathname === '/' ? 'acasa' : pathname.startsWith('/torturi') ? 'vitrina' : pathname === '/tort-dupa-poza' ? 'poza' : pathname.startsWith('/comanda') ? (mod === 'poza' ? 'poza' : 'cos') : ''
  const id = tap ?? (open ? 'cos' : page)
  // pe pagina unui tort, „Vitrina” întoarce exact de unde ai plecat
  const onCake = pathname.startsWith('/torturi/') && !isShelf(pathname)
  const [shelf, setShelf] = useState('/torturi')
  useEffect(() => { setShelf(onCake ? shelfHref() : '/torturi') }, [onCake, pathname])
  useEffect(() => { setTap(null) }, [pathname, mod, open])
  useEffect(() => {
    if (!tap) return
    const t = setTimeout(() => setTap(null), 4000)
    return () => clearTimeout(t)
  }, [tap])

  const draw = useCallback(() => {
    const el = root.current
    if (!el || !el.clientWidth) return
    const { x, k } = o.current
    const d = outline(el.clientWidth, x, Math.min(1.12, k))
    el.querySelectorAll(`.${s.forma} path`).forEach((p) => p.setAttribute('d', d))
    el.querySelector<HTMLElement>(`.${s.fund}`)!.style.clipPath = `path('${d}')`
    const b = el.querySelector<HTMLElement>(`.${s.bula}`)!
    b.style.transform = `translate3d(${x - BULA}px, ${lerp(30, 2, k) - BULA}px, 0) scale(${lerp(0.4, 1, Math.max(0, k))})`
    b.style.opacity = String(Math.min(1, Math.max(0, k) * 2.4))
  }, [])

  useEffect(() => {
    const el = root.current!
    const place = (instant: boolean) => {
      const it = id ? el.querySelector<HTMLElement>(`[data-id="${id}"]`) : null
      const st = o.current
      gsap.killTweensOf(st)
      if (!it) {
        if (instant || reduced()) { st.k = 0; st.on = false; draw(); return }
        gsap.to(st, { k: 0, duration: 0.4, ease: 'power3.out', onUpdate: draw, onComplete: () => { st.on = false } })
        return
      }
      const x = it.offsetLeft + it.offsetWidth / 2
      if (instant || reduced()) { Object.assign(st, { x, k: 1, on: true }); draw(); return }
      if (!st.on) { Object.assign(st, { x, k: 0, on: true }); gsap.to(st, { k: 1, duration: 0.8, ease: 'back.out(2)', onUpdate: draw }); return }
      if (Math.abs(st.x - x) < 1) { gsap.to(st, { x, k: 1, duration: 0.4, ease: 'power2.out', onUpdate: draw }); return }
      // bula se scufundă, alunecă pe sub margine și sare afară la locul nou
      gsap.timeline()
        .to(st, { x, duration: 0.62, ease: 'power3.inOut', onUpdate: draw }, 0)
        .to(st, { k: 0.12, duration: 0.24, ease: 'power2.in' }, 0)
        .to(st, { k: 1, duration: 0.62, ease: 'back.out(2.2)', onUpdate: draw }, 0.32)
    }
    place(false)
    let w = el.clientWidth
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; place(true) } })
    ro.observe(el)
    return () => ro.disconnect()
  }, [id, draw])

  const links = [
    { id: 'acasa', href: '/', label: t('Acasă'), icon: <Home size={24} /> },
    { id: 'vitrina', href: shelf, label: t('Vitrina'), icon: <Grid size={23} /> },
    { id: 'poza', href: '/comanda?mod=poza', label: t('Poza ta'), icon: <Camera size={24} /> },
  ]
  const face = (x: { id: string; label: string; icon: React.ReactNode }) => (<><i className={s.ic}>{x.icon}</i><span className={s.nume}>{x.label}</span></>)
  return (
    <nav ref={root} className={s.dock} aria-label={t('Navigare rapidă')}>
      <div className={s.fund} aria-hidden="true" />
      <svg className={s.forma} aria-hidden="true"><path className={s.plin} /><path className={s.muchie} /></svg>
      <span className={s.bula} aria-hidden="true" />
      {links.map((x) => (
        <TLink key={x.id} href={x.href} data-id={x.id} data-on={id === x.id} aria-label={x.label} aria-current={page === x.id ? 'page' : undefined} onClick={(e) => { setOpen(false); if (x.id === 'vitrina' && onCake) askShelf(e); if (x.id !== page || open) setTap(x.id) }}>{face(x)}</TLink>
      ))}
      <button type="button" data-id="cos" data-cart-button data-on={id === 'cos'} onClick={() => { setTap(null); setOpen(!open) }} aria-expanded={open} aria-label={count ? tn(count, 'Coș, un tort', 'Coș, {n} torturi') : t('Coș')}>
        {face({ id: 'cos', label: t('Coș'), icon: <><Bag size={24} />{count > 0 && <b>{count}</b>}</> })}
      </button>
      <a href={`tel:${site.phoneRaw}`} data-id="suna" data-on={false} aria-label={t('Sună la {tel}', { tel: site.phone })}>{face({ id: 'suna', label: t('Sună'), icon: <Phone size={23} /> })}</a>
    </nav>
  )
}
