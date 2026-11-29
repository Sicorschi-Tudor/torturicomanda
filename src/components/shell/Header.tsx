'use client'
import { useEffect, useRef, useState } from 'react'
import { useBarePath, useLang } from '@/i18n/client'
import { site } from '@/config/site'
import { useCart } from '@/store/cart'
import { gsap, reduced } from '@/lib/gsap'
import { Liquid } from '@/components/ui/Liquid'
import { ChatLinks, SocialLinks } from '@/components/ui/Chat'
import { Logo } from '@/components/ui/Logo'
import { Bag, Phone } from '@/components/ui/icons'
import { TLink, useGlaze } from './Glaze'
import { Limba } from './Limba'
import { nav } from './nav'
import s from './header.module.css'

export function Header() {
  const pathname = useBarePath()
  const { t, tn } = useLang()
  const { lenis } = useGlaze()
  const items = useCart((c) => c.items)
  const setOpen = useCart((c) => c.setOpen)
  const cartOpen = useCart((c) => c.open)
  const bump = useCart((c) => c.bump)
  const count = items.reduce((n, i) => n + i.qty, 0)
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [dark, setDark] = useState(false)
  // pe primul ecran, meniul stă peste poza roz și e alb
  const onHero = pathname === '/'
  const [menu, setMenu] = useState(false)
  const badge = useRef<HTMLSpanElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  const overDark = () => setDark([...document.querySelectorAll('[data-dark]')].some((el) => { const r = el.getBoundingClientRect(); return r.top < 46 && r.bottom > 46 }))
  useEffect(() => {
    let last = scrollY
    const on = () => {
      const y = scrollY
      setSolid(y > 60)
      // pe telefon și tabletă bara rămâne mereu la vedere
      if (innerWidth <= 1080 || y < 500 || y < last - 3) setHidden(false)
      else if (y > last + 3) setHidden(true)
      last = y
      // peste secțiunile negre, bara devine sticlă închisă
      overDark()
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => { setMenu(false); setHidden(false); overDark() }, [pathname])
  useEffect(() => { document.documentElement.dataset.bara = hidden ? 'sus' : 'jos' }, [hidden])
  useEffect(() => { if (cartOpen) setMenu(false) }, [cartOpen])

  useEffect(() => {
    if (!bump || !badge.current || reduced()) return
    gsap.fromTo(badge.current, { scale: 0.3 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1.2,.45)', delay: 0.75 })
  }, [bump])

  useEffect(() => {
    if (menu) lenis()?.stop()
    else lenis()?.start()
    document.querySelectorAll<HTMLElement>('main, footer').forEach((e) => { e.inert = menu })
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !menu) return
      setMenu(false)
      burger.current?.focus()
    }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu, lenis])

  return (
    <>
      <header className={s.header} data-tone={onHero && !solid ? 'alb' : dark ? 'noapte' : 'negru'} data-solid={solid} data-hidden={hidden && !menu} data-menu={menu}>
        <div className={s.bar}>
          <TLink href="/" className={s.logo} aria-label={t('{name}, pagina principală', { name: site.name })}><Logo /></TLink>
          <Liquid as="nav" className={s.nav} label={t('Navigare principală')} dep={pathname}>
            {nav.map((n) => (
              <TLink key={n.href} href={n.href} data-liq data-active={pathname === n.href || (n.href === '/torturi' && pathname.startsWith('/torturi'))}>{t(n.label)}</TLink>
            ))}
          </Liquid>
          <div className={s.right}>
            <Limba />
            <a className={s.ico} href={`tel:${site.phoneRaw}`} aria-label={t('Sună la {tel}', { tel: site.phone })}><Phone size={21} /></a>
            <button className={`${s.ico} ${s.cos}`} data-cart-button onClick={() => setOpen(true)} aria-label={count ? tn(count, 'Coș, un tort', 'Coș, {n} torturi') : t('Coș gol')}>
              <Bag size={22} />
              {count > 0 && <span ref={badge} className={s.badge}>{count}</span>}
            </button>
            <button ref={burger} className={s.burger} aria-expanded={menu} aria-controls="meniu" onClick={() => setMenu(!menu)} aria-label={menu ? t('Închide meniul') : t('Deschide meniul')}>
              <i /><i />
            </button>
          </div>
        </div>
      </header>
      <div id="meniu" className={s.menu} data-open={menu} inert={!menu} data-lenis-prevent>
        <nav aria-label={t('Navigare mobil')}>
          {nav.map((n, i) => (
            <TLink key={n.href} href={n.href} onClick={() => setMenu(false)} style={{ '--i': i } as React.CSSProperties}>{t(n.label)}</TLink>
          ))}
        </nav>
        <div className={s.menuFoot}>
          <a href={`tel:${site.phoneRaw}`}>{site.phone}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.map} target="_blank" rel="noopener noreferrer">{t(site.address)}</a>
          <div className={s.menuChat}><ChatLinks iconOnly size={24} /><SocialLinks iconOnly size={24} /></div>
        </div>
      </div>
    </>
  )
}
