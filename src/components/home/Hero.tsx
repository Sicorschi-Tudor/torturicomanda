'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cakeBySlug, heroSlugs } from '@/data/torturi'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { site } from '@/config/site'
import { catalogFrom, formatLei } from '@/lib/price'
import { BtnLink } from '@/components/ui/Btn'
import { Chevron, Facebook, Instagram, TikTok } from '@/components/ui/icons'
import { TLink, onRevealed, useGlaze } from '@/components/shell/Glaze'
import s from './hero.module.css'

const list = heroSlugs.map((x) => cakeBySlug[x])
const n = list.length
const wrap = (d: number) => { let x = ((d % n) + n) % n; if (x > n / 2) x -= n; return x }

/** lumina fiecărui tort: sus, mijloc, jos, lumina din spate */
const moods = [
  ['#8f4c5e', '#b56f80', '#d5a0b6', '#f0c9bf'],
  ['#8e4a47', '#b87268', '#dba99f', '#f3d3c0'],
  ['#7f5060', '#a97b88', '#d1aebb', '#eed3cc'],
  ['#6f5360', '#9c8089', '#cbb3bb', '#eaddd6'],
  ['#86574a', '#b08570', '#d8b8a4', '#f2dcc2'],
]

/** petalele din aer: poziție în %, mărime în vw, adâncime (cât reacționează la mouse), neclaritate */
const petals = [
  { src: 'petala-1', w: 340, h: 249, x: 26, y: 46, size: 5.4, d: 46, r: -24, b: 0 },
  { src: 'petala-5', w: 306, h: 159, x: 70.5, y: 54, size: 5.6, d: 64, r: 28, b: 0 },
  { src: 'trandafir', w: 363, h: 440, x: 66, y: 70, size: 6, d: 34, r: 8, b: 0 },
  { src: 'petala-2', w: 371, h: 440, x: 14, y: 62, size: 3.4, d: 84, r: 60, b: 0 },
  { src: 'petala-4', w: 371, h: 440, x: 86, y: 38, size: 3, d: -30, r: 130, b: 1.5 },
  { src: 'petala-6', w: 360, h: 132, x: 34, y: 73, size: 4, d: 52, r: -12, b: 0 },
  { src: 'petala-3', w: 366, h: 281, x: 8, y: 30, size: 3.2, d: -40, r: 20, b: 2 },
  { src: 'petala-2', w: 371, h: 440, x: 93, y: 74, size: 8, d: 130, r: -50, b: 7 },
  { src: 'petala-1', w: 340, h: 249, x: -1, y: 80, size: 9.5, d: 120, r: 30, b: 8 },
]
/** cele căzute pe masă */
const fallen = [
  { src: 'petala-6', x: 24, y: 88, size: 5, r: 4 }, { src: 'petala-5', x: 33, y: 93, size: 4.2, r: -8 }, { src: 'petala-1', x: 66, y: 90, size: 4.6, r: 10 },
  { src: 'petala-6', x: 74, y: 87.5, size: 3.4, r: -6 }, { src: 'petala-5', x: 15, y: 93.5, size: 3.2, r: 14 }, { src: 'petala-6', x: 84, y: 93, size: 4, r: 8 },
]

const social: Record<string, typeof Facebook> = { Facebook, Instagram, TikTok }
const AUTO = 5.2
const lerp = gsap.utils.interpolate as (a: number, b: number, t: number) => number
const clamp01 = gsap.utils.clamp(0, 1)

/** Locurile de pe arcul din stânga: primul sus, ultimul jos (grade, 0 = dreapta, în sensul acelor de ceas). */
const FIRST = 236, LAST = 139
const slot = (k: number) => FIRST + ((LAST - FIRST) * (k - 1)) / (n - 2)
/**
 * Drumul unui tort: u = 0 în mijloc, mare; u = 1…n-1 pe cerc.
 * De pe cerc urcă spre dreapta, pe deasupra, și intră în mijloc; iese pe dedesubt și ajunge la coadă.
 */
const angle = (u: number) => {
  if (u <= 1) return lerp(336, FIRST, u)
  if (u >= n - 1) return lerp(LAST, 24, u - (n - 1))
  const k = Math.floor(u)
  return lerp(slot(k), slot(Math.min(k + 1, n - 1)), u - k)
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const orbit = useRef<HTMLDivElement>(null)
  const hit = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLAnchorElement>(null)
  const els = useRef<(HTMLDivElement | null)[]>([])
  const discs = useRef<(HTMLButtonElement | null)[]>([])
  const st = useRef({ pos: 0, target: 0, drag: false, w: 1200, R: 200, cx: 0, cy: 0, D: 80, size: list.map(() => [0, 0]) })
  const tw = useRef<gsap.core.Tween | null>(null)
  const prog = useRef<gsap.core.Tween | null>(null)
  const [on, setOn] = useState(0)
  const { go } = useGlaze()

  const draw = useCallback(() => {
    const { pos, R, cx, cy, D, size } = st.current
    list.forEach((_, i) => {
      const el = els.current[i], disc = discs.current[i]
      if (!el || !disc) return
      const u = (((i - pos) % n) + n) % n
      const t = u <= 1 ? u : u >= n - 1 ? n - u : 1
      // cât de „mare” e: 1 în mijloc, 0 pe cerc
      const k = (1 - t) * (1 - t) * (1 + 2 * t)
      const a = (angle(u) * Math.PI) / 180, r = R * t * (2 - t)
      const [w, h] = size[i]
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
      const ex = x + k * R * 0.07, ey = y + k * (R * 0.95 - h / 2)
      const small = (D * 0.82) / Math.max(w, h)
      const s = lerp(small, 1, k)
      el.style.transform = `translate3d(${ex - w / 2}px, ${ey - h / 2}px, 0) scale(${s}) rotate(${Math.sin(t * Math.PI) * (u < 2 ? 14 : -14)}deg)`
      el.style.zIndex = String(2 + Math.round(k * 20))
      el.style.setProperty('--ground', String(clamp01((k - 0.82) / 0.18)))
      const show = clamp01(1 - k * 2.6)
      disc.style.transform = `translate3d(${x - D / 2}px, ${y - D / 2}px, 0) scale(${0.55 + show * 0.45})`
      disc.style.opacity = String(show)
      disc.style.pointerEvents = show > 0.6 ? 'auto' : 'none'
    })
  }, [])

  /** petalele din aer se trag după tort, iar din spatele lui țâșnește un val de petale */
  const swirl = useCallback((dir: number) => {
    if (reduced()) return
    gsap.utils.toArray<HTMLElement>('[data-swirl]', root.current).forEach((el, i) => {
      gsap.timeline({ overwrite: true })
        .to(el, { x: -dir * (70 + (i % 4) * 46), y: -24 - (i % 3) * 20, rotate: -dir * (50 + i * 14), duration: 0.55, ease: 'power2.out' })
        .to(el, { x: 0, y: 0, rotate: 0, duration: 2.2, ease: 'power3.out' })
    })
    const { R } = st.current
    gsap.utils.toArray<HTMLElement>('[data-burst]', root.current).forEach((el, i, all) => {
      const a = gsap.utils.mapRange(0, all.length - 1, -78, 62, i) * (Math.PI / 180), d = R * (0.9 + ((i * 37) % 10) / 16)
      gsap.timeline({ overwrite: true, delay: 0.42 + (i % 3) * 0.04 })
        .set(el, { x: 0, y: R * 0.2, scale: 0.2, opacity: 0, rotate: i * 47 })
        .to(el, { x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 1, rotate: `+=${150 + i * 22}`, duration: 1, ease: 'power3.out' }, 0)
        .to(el, { opacity: 1, duration: 0.16 }, 0)
        .to(el, { y: `+=${R * 0.5}`, x: `+=${(i % 2 ? 1 : -1) * 30}`, rotate: `+=${80}`, duration: 1.5, ease: 'power1.in' }, 0.85)
        .to(el, { opacity: 0, duration: 0.6 }, 1.5)
    })
  }, [])

  const next = useRef(() => {})
  const arm = useCallback(() => {
    prog.current?.kill()
    if (reduced()) return
    prog.current = gsap.fromTo(root.current!.querySelector('[data-prog]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: AUTO, ease: 'none', onComplete: () => next.current() })
  }, [])

  const to = useCallback((i: number, dur?: number) => {
    const s = st.current, steps = Math.abs(i - s.pos)
    if (i !== s.target) swirl(Math.sign(i - s.target) || 1)
    s.target = i
    tw.current?.kill()
    tw.current = gsap.to(s, { pos: i, duration: reduced() ? 0 : dur ?? 1.25 + Math.min(0.6, Math.max(0, steps - 1) * 0.35), ease: 'power3.inOut', onUpdate: draw, onComplete: draw })
    setOn(((i % n) + n) % n)
    arm()
  }, [arm, draw, swirl])
  next.current = () => {
    const box = frame.current?.getBoundingClientRect()
    if (!box) return
    const wait = st.current.drag || box.bottom < 260 || document.hidden || !!root.current?.querySelector(':focus-visible')
    if (wait) arm()
    else to(st.current.target + 1)
  }
  useEffect(() => () => { prog.current?.kill(); tw.current?.kill() }, [])

  useEffect(() => {
    const m = () => {
      const f = frame.current, o = orbit.current
      if (!f || !o) return
      const s = st.current, W = o.clientWidth, H = o.clientHeight
      s.w = f.clientWidth
      s.R = Math.min(H * 0.47, W * 0.4)
      // arcul cu torturi mici stă la stânga, deci cercul se trage puțin spre dreapta
      s.D = Math.max(54, Math.min(96, s.R * 0.31))
      s.cx = o.offsetLeft + W / 2 + s.D * 0.16
      s.cy = o.offsetTop + H / 2
      list.forEach((c, i) => {
        const ar = c.w / c.h
        const h = Math.min(s.R * 1.78 * c.scale, (s.R * 1.6) / ar)
        s.size[i] = [h * ar, h]
        const el = els.current[i]
        if (el) { el.style.width = `${h * ar}px`; el.style.height = `${h}px` }
      })
      f.style.setProperty('--r', `${s.R}px`)
      f.style.setProperty('--cx', `${s.cx}px`)
      f.style.setProperty('--cy', `${s.cy}px`)
      f.style.setProperty('--d', `${s.D}px`)
      draw()
    }
    m()
    const o = new ResizeObserver(m)
    o.observe(frame.current!)
    o.observe(orbit.current!)
    return () => o.disconnect()
  }, [draw])

  useEffect(() => {
    const el = frame.current!
    let x0 = 0, p0 = 0, moved = 0, id = -1
    const down = (e: PointerEvent) => {
      if (e.button > 0 || (e.target as HTMLElement).closest('a,button')) return
      id = e.pointerId; x0 = e.clientX; p0 = st.current.pos; moved = 0; st.current.drag = true; tw.current?.kill()
    }
    const move = (e: PointerEvent) => {
      if (!st.current.drag || e.pointerId !== id) return
      moved = e.clientX - x0
      st.current.pos = p0 - moved / (Math.min(st.current.w, 900) * 0.5)
      draw()
    }
    const up = (e: PointerEvent) => {
      if (!st.current.drag || e.pointerId !== id) return
      st.current.drag = false
      if (Math.abs(moved) < 6) {
        const r = hit.current!.getBoundingClientRect()
        if (e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return go(`/torturi/${list[((Math.round(st.current.pos) % n) + n) % n].slug}`)
      }
      to(Math.round(st.current.pos - Math.sign(moved) * (Math.abs(moved) > 46 ? 0.32 : 0)), 0.8)
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [draw, go, to])

  useGSAP(() => {
    draw()
    if (reduced()) return
    const letters = gsap.utils.toArray<HTMLElement>(`.${s.lit}`)
    gsap.set(letters, { yPercent: 112 })
    gsap.set('[data-up]', { y: 34, opacity: 0 })
    gsap.set('[data-rail]', { scaleY: 0 })
    gsap.set('[data-ring]', { strokeDashoffset: 1 })
    gsap.set(`.${s.stage}`, { x: 90, y: 60, scale: 0.8, rotate: 10, opacity: 0, filter: 'blur(18px)' })
    gsap.set('[data-orb]', { scale: 0, rotate: -60 })
    gsap.set('[data-in]', { opacity: 0, scale: 0.4 })
    gsap.set('[data-ui]', { opacity: 0, y: 40 })
    gsap.set('[data-fallen]', { opacity: 0, y: -90, rotate: 60 })
    const off = onRevealed(() => {
      gsap.timeline({ delay: 0.1 })
        .to(letters, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05 }, 0)
        .to('[data-up]', { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.12 }, 0.3)
        .to('[data-rail]', { scaleY: 1, duration: 1.1, ease: 'expo.inOut' }, 0.2)
        .to('[data-ring]', { strokeDashoffset: 0, duration: 1.5, ease: 'power3.inOut' }, 0.1)
        .to(`.${s.stage}`, { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out', clearProps: 'filter,transform' }, 0.25)
        .to('[data-orb]', { scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.1 }, 0.75)
        .to('[data-in]', { opacity: 1, scale: 1, duration: 1.3, ease: 'power3.out', stagger: 0.06 }, 0.5)
        .to('[data-fallen]', { opacity: 1, y: 0, rotate: 0, duration: 1.2, ease: 'power2.in', stagger: 0.09 }, 0.5)
        .to('[data-ui]', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.95)
        .add(arm, 1.4)
    })
    gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el, i) => {
      gsap.to(el, { y: i % 2 ? -26 : 24, x: i % 3 ? 12 : -14, rotate: i % 2 ? 14 : -16, rotationY: i % 2 ? 40 : -34, duration: 4.4 + (i % 4) * 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })
    const movers = gsap.utils.toArray<HTMLElement>('[data-par]').map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }), d: Number(el.dataset.par) }))
    const mm = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5
      movers.forEach((m) => { m.x(px * m.d); m.y(py * m.d) })
    }
    const el = frame.current!
    el.addEventListener('pointermove', mm)
    const sc = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 } })
    sc.to(`.${s.copy}`, { yPercent: 34, opacity: 0.1, ease: 'none' }, 0)
      .to('[data-lift]', { yPercent: (i: number) => -60 - (i % 4) * 50, ease: 'none' }, 0)
      .to(`.${s.turn}`, { yPercent: -4, ease: 'none' }, 0)
    return () => { off(); el.removeEventListener('pointermove', mm) }
  }, { scope: root })

  // numele tortului se schimbă odată cu el
  useGSAP(() => {
    if (reduced()) return
    gsap.fromTo('[data-name]', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.07, delay: 0.45, ease: 'expo.out' })
  }, { scope: root, dependencies: [on] })

  const cur = list[on]
  return (
    <section ref={root} className={s.hero} aria-label="Torturi la comandă" aria-roledescription="carusel">
      <div ref={frame} className={s.frame}>
        {moods.map((m, i) => (
          <div key={i} className={s.mood} data-on={i === on} aria-hidden="true" style={{ background: `radial-gradient(46% 50% at 52% 62%, ${m[3]} 0%, transparent 100%), radial-gradient(34% 70% at -2% 42%, ${m[3]}cc 0%, transparent 100%), radial-gradient(50% 60% at 104% 70%, ${m[2]} 0%, transparent 100%), linear-gradient(180deg, ${m[0]} -4%, ${m[1]} 46%, ${m[2]} 100%)` }} />
        ))}
        <div className={s.floor} aria-hidden="true" />

        {petals.map((p, i) => (
          <div key={i} data-par={p.d} className={s.petal} data-far={p.d < 0} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `max(${p.size}vw, ${p.size * 7}px)`, filter: p.b ? `blur(${p.b}px)` : undefined }} aria-hidden="true">
            <div data-lift><div data-in><div data-swirl><div data-drift><Image src={`/accente/${p.src}.webp`} alt="" width={p.w} height={p.h} style={{ transform: `rotate(${p.r}deg)` }} /></div></div></div></div>
          </div>
        ))}
        {fallen.map((p, i) => (
          <div key={i} className={s.fallen} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `max(${p.size}vw, ${p.size * 8}px)` }} aria-hidden="true"><div data-fallen><Image src={`/accente/${p.src}.webp`} alt="" width={360} height={160} style={{ transform: `rotate(${p.r}deg)` }} /></div></div>
        ))}

        <div className={s.layout}>
          <div className={s.copy}>
            <p data-up className={s.script}>Torturi făcute pentru ziua ta</p>
            <h1 className={s.title} aria-label="Strat cu strat">
              {['Strat', 'cu strat'].map((line, k) => (
                <span key={k} aria-hidden="true">{k > 0 && ' '}<span className={s.line}>
                  {line.split('').map((ch, i) => <span key={i} className="cuv"><span className={s.lit}>{ch === ' ' ? '\u00a0' : ch}</span></span>)}
                </span></span>
              ))}
            </h1>
            <p data-up className={s.lead}>Alegi tortul, gustul și greutatea, vezi prețul pe loc și lași precomanda în două minute, fără cont.</p>
            <div data-up className={s.cta}>
              <BtnLink tone="lumina" href="/torturi">Vezi toate torturile</BtnLink>
              <BtnLink tone="clar" icon={false} href="/comanda?mod=poza">Vreau să comand</BtnLink>
            </div>
          </div>
          <div ref={orbit} className={s.orbit} aria-hidden="true" />
          <div className={s.pillPos}>
            <TLink data-ui ref={pill} className={`glass ${s.pill}`} href={`/torturi/${cur.slug}`} aria-label={`${cur.name}, de la ${formatLei(catalogFrom(cur.slug))}. Vezi tortul`}>
              <span className={s.mask}><b data-name key={cur.slug}>{cur.name}</b></span>
              <span className={s.mask}><em data-name key={`p${cur.slug}`}>de la {formatLei(catalogFrom(cur.slug))}</em></span>
              <Chevron size={18} />
            </TLink>
          </div>
        </div>

        <div className={s.rail}>
          <i data-rail />
          {site.social.map((x) => {
            const Ic = social[x.label]
            return Ic ? <a key={x.label} data-ui href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label}><Ic size={21} /></a> : null
          })}
          <i data-rail />
        </div>

        <div className={s.turn}>
          <svg className={s.ring} viewBox="0 0 400 400" aria-hidden="true">
            <circle data-ring pathLength={1} cx="200" cy="200" r="198.500" />
            <circle data-prog className={s.prog} pathLength={1} cx="200" cy="200" r="198.500" />
          </svg>
          <div className={s.burst} aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => <span key={i} data-burst><Image src={`/accente/petala-${(i % 5) + 1}.webp`} alt="" width={120} height={100} /></span>)}
          </div>
          <div role="group" aria-label="Alege tortul">
            {list.map((c, i) => (
              <button key={c.slug} ref={(el) => { discs.current[i] = el }} className={s.discPos} tabIndex={i === on ? -1 : 0} aria-hidden={i === on || undefined} aria-label={`Arată ${c.name}`}
                onClick={(e) => { to(st.current.target + wrap(i - st.current.target)); if (e.detail === 0) pill.current?.focus() }}><span data-orb data-glass className={s.disc} /></button>
            ))}
          </div>
          <div className={s.stage}>
            {list.map((c, i) => (
              <div key={c.slug} ref={(el) => { els.current[i] = el }} className={s.cake}>
                <span className={s.contact} />
                <Image className={s.mirror} src={c.image} alt="" width={c.w} height={c.h} sizes="(max-width: 760px) 70vw, 36vw" draggable={false} />
                <Image src={c.image} alt={i === on ? c.alt : ''} width={c.w} height={c.h} priority={i === 0} sizes="(max-width: 760px) 70vw, 36vw" draggable={false} />
              </div>
            ))}
          </div>
          <div ref={hit} className={s.hit} />
        </div>
      </div>
    </section>
  )
}
