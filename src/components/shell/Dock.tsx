'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { site } from '@/config/site'
import { useCart } from '@/store/cart'
import { Bag, Camera, Grid, Home, Phone } from '@/components/ui/icons'
import { Liquid } from '@/components/ui/Liquid'
import { TLink } from './Glaze'
import s from './dock.module.css'

/** Bara de jos pe telefon, ca în iOS: sticlă, cu lentila sub pagina curentă. */
export function Dock() {
  const pathname = usePathname()
  const items = useCart((c) => c.items)
  const setOpen = useCart((c) => c.setOpen)
  const count = items.reduce((n, i) => n + i.qty, 0)
  const [hide, setHide] = useState(false)
  useEffect(() => {
    let last = scrollY
    const on = () => { const y = scrollY; if (Math.abs(y - last) > 8) { setHide(y > last && y > 300); last = y } }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  if (pathname.startsWith('/comanda') || pathname.startsWith('/torturi/')) return null
  const links = [
    { href: '/', label: 'Acasă', icon: <Home size={23} />, on: pathname === '/' },
    { href: '/torturi', label: 'Vitrina', icon: <Grid size={22} />, on: pathname === '/torturi' },
    { href: '/comanda?mod=poza', label: 'Poza ta', icon: <Camera size={23} />, on: false },
  ]
  return (
    <div className={s.dock} data-hide={hide}>
      <Liquid as="nav" className={`glass ${s.bar}`} label="Navigare rapidă" dep={pathname} hover={false}>
        {links.map((x) => <TLink key={x.href} href={x.href} data-liq data-active={x.on} aria-current={x.on ? 'page' : undefined}>{x.icon}<span>{x.label}</span></TLink>)}
        <button data-liq onClick={() => setOpen(true)} aria-label={count ? `Coș, ${count}` : 'Coș'}><i><Bag size={22} />{count > 0 && <b>{count}</b>}</i><span>Coș</span></button>
        <a data-liq href={`tel:${site.phoneRaw}`}><Phone size={21} /><span>Sună</span></a>
      </Liquid>
    </div>
  )
}
