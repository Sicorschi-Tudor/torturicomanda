'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useLang } from '@/i18n/client'
import { hydrate } from '@/lib/storage'
import { useCart } from '@/store/cart'
import { site } from '@/config/site'
import { cartTotal, itemPrice } from '@/lib/price'
import { describeItem } from '@/lib/describe'
import { Camera, Close, Minus, Plus, Trash } from '@/components/ui/icons'
import { BtnLink } from '@/components/ui/Btn'
import { useGlaze } from '@/components/shell/Glaze'
import s from './cart.module.css'

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart()
  const { lenis } = useGlaze()
  const { t, lei, kg } = useLang()
  const pathname = usePathname()
  const total = cartTotal(items), left = site.delivery.freeFrom - total
  const ref = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)

  useEffect(() => { hydrate(useCart, true) }, [])
  useEffect(() => { setOpen(false) }, [pathname, setOpen])
  useEffect(() => {
    if (open) {
      back.current = document.activeElement as HTMLElement
      lenis()?.stop()
      ref.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    } else {
      lenis()?.start()
      back.current?.focus?.({ preventScroll: true })
    }
    const key = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'Tab') {
        const f = [...ref.current!.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')]
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, lenis, setOpen])

  return (
    <div className={s.root} data-open={open} inert={!open}>
      <div className={s.veil} onClick={() => setOpen(false)} />
      <aside ref={ref} className={s.panel} role="dialog" aria-modal="true" aria-label={t('Coșul tău')} data-lenis-prevent>
        <div className={s.head}>
          <p className={`titlu ${s.title}`}>{t('Coșul tău')}</p>
          <button className="rotund" onClick={() => setOpen(false)} aria-label={t('Închide coșul')}><Close /></button>
        </div>
        {items.length === 0 ? (
          <div className={s.empty}>
            <p>{t('Încă nu ai ales nimic. Ia un tort din vitrină sau arată-ne o poză.')}</p>
            <BtnLink wide href="/torturi" onClick={() => setOpen(false)}>{t('Vezi torturile')}</BtnLink>
            <BtnLink wide tone="lumina" href="/comanda?mod=poza" icon={<Camera size={20} />} onClick={() => setOpen(false)}>{t('Trimite o poză')}</BtnLink>
          </div>
        ) : (
          <>
            <ul className={s.list}>
              {items.map((i) => {
                const d = describeItem(i)
                return (
                  <li key={i.key} className={s.item}>
                    <div className={s.pic}>{d.image && <Image src={d.image} alt="" width={200} height={200} sizes="110px" />}</div>
                    <div className={s.info}>
                      <strong>{t(d.title)}</strong>
                      <span>{kg(d.weight)}, {t(d.flavour)}</span>
                      {d.message && <span>„{d.message}”</span>}
                      <div className={s.row}>
                        <div className={s.qty}>
                          <button onClick={() => setQty(i.key, i.qty - 1)} disabled={i.qty <= 1} aria-label={t('Mai puțin')}><Minus size={16} /></button>
                          <b>{i.qty}</b>
                          <button onClick={() => setQty(i.key, i.qty + 1)} aria-label={t('Mai mult')}><Plus size={16} /></button>
                        </div>
                        <b className={s.price}>{lei(itemPrice(i) * i.qty)}</b>
                        <button className={s.del} onClick={() => { remove(i.key); requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })) }} aria-label={t('Scoate {name}', { name: t(d.title) })}><Trash size={18} /></button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className={s.foot}>
              <div className={s.total}><span>{t('Total estimativ')}</span><b>{lei(total)}</b></div>
              <p className={s.free} data-ok={left <= 0}>{left <= 0 ? t('Livrarea e gratuită.') : t('Încă {p} și livrarea e gratuită.', { p: lei(left) })}</p>
              <BtnLink wide href="/comanda" onClick={() => setOpen(false)}>{t('Lasă precomanda')}</BtnLink>
              <p>{t('Plătești la ridicare sau la livrare. Te sunăm să confirmăm.')}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
