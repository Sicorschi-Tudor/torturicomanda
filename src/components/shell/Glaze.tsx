'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Lenis from 'lenis'
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps } from 'react'
import { site } from '@/config/site'
import { localPath } from '@/i18n'
import { useLang } from '@/i18n/client'
import { ScrollTrigger, gsap, late, onTime, reduced } from '@/lib/gsap'
import { dropShelf, isShelf, rememberShelf, shelfScroll, movedShelf } from '@/lib/vitrina'
import s from './glaze.module.css'

/**
 * Tranziția dintre pagini: un panou tăiat oblic urcă peste ecran, pagina se schimbă, panoul pleacă mai departe.
 * Tot aici trăiește scroll-ul fluid.
 */
const Ctx = createContext<{ go: (href: string) => void; lenis: () => Lenis | null }>({ go: () => {}, lenis: () => null })
export const useGlaze = () => useContext(Ctx)

/** Pornește animațiile de intrare abia când glazura a început să plece. */
export function onRevealed(fn: () => void) {
  if ((window as unknown as { __glazeOpen?: boolean }).__glazeOpen) {
    fn()
    return () => {}
  }
  window.addEventListener('glaze:open', fn, { once: true })
  return () => window.removeEventListener('glaze:open', fn)
}
const setOpen = (v: boolean) => {
  ;(window as unknown as { __glazeOpen?: boolean }).__glazeOpen = v
  if (v) window.dispatchEvent(new Event('glaze:open'))
}

/** marginea oblică: stânga și dreapta nu urcă deodată */
function panel(l: number, r: number, mode: 'cover' | 'reveal') {
  return mode === 'cover' ? `M0 ${100 - l} L100 ${100 - r} L100 101 L0 101 Z` : `M0 -1 L100 -1 L100 ${100 - r} L0 ${100 - l} Z`
}

export function GlazeProvider({ children }: { children: React.ReactNode }) {
  const { lang } = useLang()
  const router = useRouter()
  const pathname = usePathname()
  const a = useRef<SVGPathElement>(null)
  const b = useRef<SVGPathElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLSpanElement>(null)
  const busy = useRef(false)
  const pending = useRef<string | null>(null)
  const queued = useRef<string | null>(null)
  const goRef = useRef<(href: string) => void>(() => {})
  const lenis = useRef<Lenis | null>(null)
  const first = useRef(true)
  const popped = useRef(false)
  const going = useRef('')

  const run = useCallback((mode: 'cover' | 'reveal', done?: () => void) => {
    const layers = mode === 'cover' ? [a.current!, b.current!] : [b.current!, a.current!]
    const tl = gsap.timeline({ onComplete: done })
    layers.forEach((el, i) => {
      const o = { l: 0, r: 0 }
      const draw = () => el.setAttribute('d', panel(o.l, o.r, mode))
      const at = i * 0.1
      tl.to(o, { r: 101, duration: 0.72, ease: 'power3.inOut', onUpdate: draw }, at)
      tl.to(o, { l: 101, duration: 0.72, ease: 'power3.inOut', onUpdate: draw }, at + 0.13)
    })
    const w = word.current
    if (w) {
      if (mode === 'cover') tl.fromTo(w, { yPercent: 120 }, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, 0.45)
      else tl.to(w, { yPercent: -120, duration: 0.45, ease: 'power2.in' }, 0)
    }
    return tl
  }, [])

  const reveal = useCallback(() => {
    root.current!.style.visibility = 'visible'
    for (const p of [a.current!, b.current!]) p.setAttribute('d', 'M 0 0 H 100 V 100 H 0 Z')
    gsap.delayedCall(0.18, () => setOpen(true))
    run('reveal', () => {
      root.current!.style.visibility = 'hidden'
      busy.current = false
      going.current = ''
      const q = queued.current
      queued.current = null
      if (q) goRef.current(q)
    })
  }, [run])

  const go = useCallback((to: string) => {
    const href = localPath(lang, to)
    const url = new URL(href, location.href)
    rememberShelf()
    // apăsat, deci nu e „înapoi” din browser
    popped.current = false
    if (!isShelf(url.pathname)) dropShelf()
    if (url.pathname === location.pathname) {
      // meniul deschis oprește derularea; o pornim înainte de a pleca spre secțiune
      lenis.current?.start()
      if (url.hash) {
        const t = document.querySelector(url.hash)
        if (t) {
          lenis.current ? lenis.current.scrollTo(t as HTMLElement, { offset: -70, duration: 1.3 }) : t.scrollIntoView()
          history.replaceState(null, '', href)
          requestAnimationFrame(() => { t.setAttribute('tabindex', '-1'); (t as HTMLElement).focus({ preventScroll: true }) })
        }
      } else if (url.search !== location.search) {
        router.push(href, { scroll: false })
        lenis.current ? lenis.current.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0)
      }
      else lenis.current ? lenis.current.scrollTo(0, { duration: 1.2 }) : scrollTo(0, 0)
      return
    }
    // apăsat în timpul unei tranziții: pleacă imediat ce se termină
    // (a doua atingere pe același buton nu mai pornește nimic)
    if (busy.current) { queued.current = href === going.current ? null : href; return }
    if (reduced()) {
      router.push(href)
      return
    }
    busy.current = true
    onTime()
    going.current = href
    pending.current = url.pathname
    setOpen(false)
    root.current!.style.animation = 'none'
    root.current!.style.visibility = 'visible'
    run('cover', () => {
      router.push(href)
      // dacă pagina întârzie mult, nu rămânem blocați sub glazură
      gsap.delayedCall(6, () => { if (pending.current) { pending.current = null; reveal() } })
    })
  }, [lang, reveal, router, run])
  goRef.current = go

  // înapoi din browser
  useEffect(() => {
    const on = () => { popped.current = true }
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])

  useEffect(() => {
    if (reduced()) {
      root.current!.style.visibility = 'hidden'
      setOpen(true)
      return
    }
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: false })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
      lenis.current = null
    }
  }, [])

  // pe iPhone, un câmp ajuns la margine poate muta pagina în lateral; o aducem la loc (nu și când e mărită cu degetele)
  useEffect(() => {
    const on = () => { if (scrollX && (visualViewport?.scale ?? 1) < 1.02) scrollTo(0, scrollY) }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      // după schimbarea limbii, rămâi în același loc din pagină
      try {
        const y = Number(sessionStorage.getItem('chocotort-y'))
        sessionStorage.removeItem('chocotort-y')
        if (y > 0 && !location.hash) [0, 350].forEach((d) => setTimeout(() => (lenis.current ? lenis.current.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y)), d))
      } catch {}
      if (!reduced()) {
        const el = root.current!
        if (late()) {
          // cortina pleacă deja singură: o lăsăm să termine
          setOpen(true)
          const an = el.getAnimations()[0]
          const done = () => { if (busy.current) return; el.style.animation = 'none'; el.style.visibility = 'hidden' }
          if (an && an.playState !== 'finished') an.finished.then(done, () => {})
          else done()
        } else {
          el.style.animation = 'none'
          busy.current = true
          reveal()
        }
      }
      if (location.hash) {
        gsap.delayedCall(0.9, () => {
          const t = document.querySelector(location.hash)
          if (t) lenis.current ? lenis.current.scrollTo(t as HTMLElement, { offset: -70 }) : t.scrollIntoView()
        })
      }
      return
    }
    if (movedShelf()) return
    lenis.current?.resize()
    const hash = location.hash
    // înapoi în vitrină: exact unde era
    const y = isShelf(pathname) ? shelfScroll(popped.current) : 0
    popped.current = false
    const top = () => { lenis.current?.resize(); lenis.current ? lenis.current.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y) }
    if (!hash) {
      top()
      if (y) [60, 320].forEach((d) => setTimeout(() => { if (Math.abs(scrollY - y) > 4 && isShelf(location.pathname)) top() }, d))
    }
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (hash) {
        const t = document.querySelector(hash)
        if (t) lenis.current ? lenis.current.scrollTo(t as HTMLElement, { offset: -70, immediate: true, force: true }) : t.scrollIntoView()
      }
    })
    if (pending.current) {
      pending.current = null
      reveal()
    } else setOpen(true)
  }, [pathname, reveal])

  return (
    <Ctx.Provider value={{ go, lenis: () => lenis.current }}>
      {children}
      <div ref={root} data-glaze className={s.root} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path ref={a} className={s.a} d="M 0 0 H 100 V 100 H 0 Z" />
          <path ref={b} className={s.b} d="M 0 0 H 100 V 100 H 0 Z" />
        </svg>
        <div className={s.word}><span ref={word}>{site.name}</span></div>
      </div>
    </Ctx.Provider>
  )
}

type TLinkProps = ComponentProps<typeof Link> & { href: string }
/** Legătură internă: păstrează limba și pleacă prin tranziție. */
export function TLink({ href, onClick, ...rest }: TLinkProps) {
  const { go } = useGlaze()
  const { href: local } = useLang()
  return (
    <Link
      href={local(href)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        go(href)
      }}
      {...rest}
    />
  )
}
