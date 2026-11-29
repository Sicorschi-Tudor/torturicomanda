'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import type { Cake } from '@/data/torturi'
import { flavourById } from '@/data/gusturi'
import { catalogFrom, catalogPrice, formatKg, formatLei } from '@/lib/price'
import { flyToCart } from '@/lib/fly'
import { useCart } from '@/store/cart'
import { Check, Plus } from '@/components/ui/icons'
import { Wedge } from '@/components/ui/Wedge'
import { TLink } from '@/components/shell/Glaze'
import s from './card.module.css'

export function CakeCard({ cake, priority }: { cake: Cake; priority?: boolean }) {
  const img = useRef<HTMLImageElement>(null)
  const add = useCart((c) => c.addCatalog)
  const [ok, setOk] = useState(false)
  const fl = flavourById[cake.flavours[0]]
  const price = catalogPrice(cake.slug, cake.weights[0], fl.id)
  const buy = () => {
    flyToCart(img.current)
    add({ slug: cake.slug, flavour: fl.id, weight: cake.weights[0], message: '' })
    setOk(true)
    setTimeout(() => setOk(false), 1600)
  }
  return (
    <article className={s.card} data-card>
      <TLink href={`/torturi/${cake.slug}`} className={s.stage} aria-label={`${cake.name}, vezi detalii`} tabIndex={-1}>
        <span className={s.wedge}><Wedge cut="urca" color="var(--gri-2)" /></span>
        <span className={s.cake} data-cake><Image ref={img} src={cake.image} alt={cake.alt} width={cake.w} height={cake.h} priority={priority} sizes="(max-width: 760px) 46vw, 30vw" style={{ height: `${cake.scale * 100}%` }} /></span>
      </TLink>
      <div className={s.text}>
        <h3><TLink href={`/torturi/${cake.slug}`}>{cake.name}</TLink></h3>
        <p><b>de la {formatLei(catalogFrom(cake.slug))}</b><span>{formatKg(cake.weights[0])}</span></p>
      </div>
      <button className={`rotund ${s.add}`} data-ok={ok} onClick={buy} aria-label={`Adaugă în coș ${cake.name}, ${formatKg(cake.weights[0])}, ${fl.name}, ${formatLei(price)}`}>{ok ? <Check size={21} /> : <Plus size={21} />}</button>
    </article>
  )
}
