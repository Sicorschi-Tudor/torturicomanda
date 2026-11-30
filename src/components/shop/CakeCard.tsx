'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import type { Cake } from '@/data/torturi'
import { flavourById } from '@/data/gusturi'
import { useLang } from '@/i18n/client'
import { catalogPrice } from '@/lib/price'
import { flyToCart } from '@/lib/fly'
import { useCart } from '@/store/cart'
import { Check, Plus } from '@/components/ui/icons'
import { Wedge } from '@/components/ui/Wedge'
import { TLink } from '@/components/shell/Glaze'
import s from './card.module.css'

/** `flavour` = gustul ales în listă; fără el, cardul arată gustul cel mai ieftin */
export function CakeCard({ cake, priority, flavour }: { cake: Cake; priority?: boolean; flavour?: string }) {
  const { t, lei, kg } = useLang()
  const img = useRef<HTMLImageElement>(null)
  const add = useCart((c) => c.addCatalog)
  const [ok, setOk] = useState(false)
  // gustul cu prețul arătat pe card: ce vezi e ce intră în coș
  const cost = (f: string) => catalogPrice(cake.slug, cake.weights[0], f)
  const picked = flavour && cake.flavours.includes(flavour) ? flavour : undefined
  const fl = flavourById[picked ?? cake.flavours.reduce((a, b) => (cost(b) < cost(a) ? b : a))]
  const url = `/torturi/${cake.slug}${picked ? `?gust=${picked}` : ''}`
  const price = cost(fl.id)
  const buy = () => {
    flyToCart(img.current)
    add({ slug: cake.slug, flavour: fl.id, weight: cake.weights[0], message: '' })
    setOk(true)
    setTimeout(() => setOk(false), 1600)
  }
  return (
    <article className={s.card} data-card>
      <TLink href={url} rel={picked ? 'nofollow' : undefined} className={s.stage} aria-label={t('{name}, vezi detalii', { name: t(cake.name) })} tabIndex={-1}>
        <span className={s.wedge}><Wedge cut="urca" color="var(--gri-2)" /></span>
        <span className={s.cake} data-cake><Image ref={img} src={cake.image} alt={t(cake.alt)} width={cake.w} height={cake.h} priority={priority} sizes="(max-width: 760px) 46vw, 30vw" style={{ height: `${cake.scale * 100}%` }} /></span>
      </TLink>
      <div className={s.text}>
        <h3><TLink href={url} rel={picked ? 'nofollow' : undefined}>{t(cake.name)}</TLink></h3>
        <p><b>{t('de la {p}', { p: lei(price) })}</b><span>{kg(cake.weights[0])}</span></p>
      </div>
      <button className={`rotund ${s.add}`} data-ok={ok} onClick={buy} aria-label={t('Adaugă în coș {what}', { what: [t(cake.name), kg(cake.weights[0]), t(fl.name), lei(price)].join(', ') })}>{ok ? <Check size={21} /> : <Plus size={21} />}</button>
      <span className="sr" role="status">{ok ? t('{name} e în coș.', { name: t(cake.name) }) : ''}</span>
    </article>
  )
}
