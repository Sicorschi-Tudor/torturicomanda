'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { cakeBySlug, cakes, occasions } from '@/data/torturi'
import { flavourById } from '@/data/gusturi'
import { minDate, months } from '@/lib/dates'
import { catalogPrice, formatKg, formatLei, portions } from '@/lib/price'
import { flyToCart } from '@/lib/fly'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { cuts, roundPoly } from '@/lib/wedge'
import { useCart } from '@/store/cart'
import { Liquid } from '@/components/ui/Liquid'
import { Price } from '@/components/ui/Price'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { Bag, Check, Chevron, ChevronL } from '@/components/ui/icons'
import { TLink, onRevealed } from '@/components/shell/Glaze'
import s from './product.module.css'

const order = ['urca', 'coboara', 'felie', 'usa', 'bloc']

export function Product({ slug }: { slug: string }) {
  const c = cakeBySlug[slug]
  const at = cakes.findIndex((x) => x.slug === slug)
  const prev = cakes[(at - 1 + cakes.length) % cakes.length], next = cakes[(at + 1) % cakes.length]
  const [fl, setFl] = useState(c.flavours[0])
  const [w, setW] = useState(c.weights[0])
  const [msg, setMsg] = useState('')
  const [first, setFirst] = useState('')
  const [ok, setOk] = useState(false)
  const add = useCart((x) => x.addCatalog)
  const setOpen = useCart((x) => x.setOpen)
  const root = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const f = flavourById[fl]
  const price = catalogPrice(slug, w, fl)

  useEffect(() => {
    const d = minDate(c.leadDays)
    setFirst(`${d.getDate()} ${months[d.getMonth()]}`)
  }, [c.leadDays])

  useGSAP(() => {
    if (reduced()) return
    gsap.set('[data-l]', { yPercent: 115 })
    gsap.set('[data-shape]', { clipPath: 'inset(100% 0 0 0)' })
    gsap.set('[data-drop]', { y: 120, opacity: 0, scale: 0.84, rotate: 4 })
    gsap.set('[data-row]', { y: 34, opacity: 0 })
    gsap.set('[data-seal]', { scale: 0, rotate: -120 })
    const off = onRevealed(() => {
      gsap.timeline({ delay: 0.05 })
        .to('[data-shape]', { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out' })
        .to('[data-drop]', { y: 0, opacity: 1, scale: 1, rotate: 0, duration: 1.3, ease: 'expo.out' }, 0.15)
        .to('[data-l]', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, 0.15)
        .to('[data-row]', { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' }, 0.35)
        .to('[data-seal]', { scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.5)' }, 0.75)
    })
    const stage = root.current!.querySelector<HTMLElement>(`.${s.stage}`)!
    const cx = gsap.quickTo(`.${s.tilt}`, 'x', { duration: 1.1, ease: 'power3' }), cr = gsap.quickTo(`.${s.tilt}`, 'rotate', { duration: 1.1, ease: 'power3' }), wx = gsap.quickTo(`.${s.shape}`, 'x', { duration: 1.3, ease: 'power3' })
    const mv = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5
      cx(x * 26); cr(x * 1.8); wx(x * -22)
    }
    stage.addEventListener('pointermove', mv)
    gsap.to(`.${s.shape}`, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '70% top', scrub: 0.5 } })
    gsap.from('[data-inside]', { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '[data-inside]', start: 'top 84%', once: true } })
    gsap.from('[data-fact]', { y: 46, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '[data-fact]', start: 'top 92%', once: true } })
    return () => { off(); stage.removeEventListener('pointermove', mv) }
  }, { scope: root })

  // tortul crește odată cu greutatea
  const size = c.weights.length > 1 ? 0.88 + (c.weights.indexOf(w) / (c.weights.length - 1)) * 0.12 : 1
  useGSAP(() => {
    gsap.to(`.${s.scale}`, { scale: size, duration: reduced() ? 0 : 0.8, ease: 'expo.out' })
  }, { scope: root, dependencies: [size] })
  useGSAP(() => {
    if (reduced()) return
    gsap.fromTo('[data-slice]', { x: 70, rotate: 6, opacity: 0 }, { x: 0, rotate: 0, opacity: 1, duration: 1, ease: 'expo.out' })
    gsap.fromTo('[data-band]', { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out' })
  }, { scope: root, dependencies: [fl] })

  const buy = () => {
    flyToCart(img.current)
    add({ slug, flavour: fl, weight: w, message: msg })
    setOk(true)
    setTimeout(() => setOk(false), 1800)
    setTimeout(() => setOpen(true), reduced() ? 0 : 950)
  }
  const tags = occasions.filter((o) => c.occasions.includes(o.id))

  return (
    <div ref={root} className={s.root}>
      <section className={s.hero} aria-label={c.name}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.stage}>
            <div className={s.shape} aria-hidden="true"><svg data-shape viewBox="0 0 600 600" preserveAspectRatio="none"><path d={roundPoly(cuts[order[at % order.length]], 24)} /></svg></div>
            <div className={s.tilt}><div className={s.scale}><div data-drop className={s.drop}>
              <Image ref={img} src={c.image} alt={c.alt} width={c.w} height={c.h} priority sizes="(max-width: 1000px) 88vw, 48vw" style={{ height: `${c.scale * 100}%` }} />
            </div></div></div>
            <div data-seal className={s.seal} role="img" aria-label={`Gata cel mai devreme ${first}. Ajunge pentru ${portions(w)} porții.`}>
              <svg viewBox="0 0 160 160" aria-hidden="true"><defs><path id="sg" d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1 -120 0" /></defs><text><textPath href="#sg" textLength="368">gata cel mai devreme {first || '…'} •</textPath></text></svg>
              <span aria-hidden="true"><b>{portions(w)}</b><small>porții</small></span>
            </div>
            <div className={s.nav}>
              <TLink href={`/torturi/${prev.slug}`} className="rotund" aria-label={`Tortul anterior: ${prev.name}`}><ChevronL size={20} /></TLink>
              <TLink href={`/torturi/${next.slug}`} className="rotund negru" aria-label={`Tortul următor: ${next.name}`}><Chevron size={20} /></TLink>
            </div>
          </div>

          <div className={s.panel}>
            <nav data-row className={s.tags} aria-label="Unde ești"><TLink href="/torturi">Vitrina</TLink>{tags.map((o) => <TLink key={o.id} href={`/torturi?ocazie=${o.id}`}>{o.name}</TLink>)}</nav>
            <h1 aria-label={c.name}>{c.name.split(' ').map((x, i) => <span key={i} aria-hidden="true"><span className="cuv" style={{ overflowClipMargin: '0.22em' }}><span data-l style={{ display: 'inline-block' }}>{x}</span></span>{' '}</span>)}</h1>
            <p data-row className={s.story}>{c.story}</p>

            <fieldset data-row className={s.field}>
              <legend>Gust</legend>
              <div className={s.flav}>
                {c.flavours.map((id) => {
                  const x = flavourById[id]
                  return (
                    <label key={id} data-on={fl === id}>
                      <input type="radio" name="gust" className="sr" checked={fl === id} onChange={() => setFl(id)} />
                      <span className={s.fpic}><Image src={x.image} alt="" width={220} height={180} /></span>
                      <b>{x.name}</b>
                    </label>
                  )
                })}
              </div>
              <p className={s.short} key={fl}>{f.short}</p>
            </fieldset>

            <fieldset data-row className={s.field}>
              <legend>Greutate</legend>
              <Liquid className={s.wts} dep={w} hover={false}>
                {c.weights.map((x) => (
                  <label key={x} data-liq data-active={w === x}>
                    <input type="radio" name="kg" className="sr" checked={w === x} onChange={() => setW(x)} />
                    <b>{formatKg(x)}</b>
                  </label>
                ))}
              </Liquid>
            </fieldset>

            {c.canWrite && (
              <div data-row className={`camp ${s.msg}`}>
                <label htmlFor="msg">Text pe tort <span>(opțional)</span></label>
                <input id="msg" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={40} placeholder="La mulți ani, Ana!" autoComplete="off" />
                <small aria-hidden="true">{msg.length}/40</small>
              </div>
            )}

            <div data-row className={s.order}>
              <button className={`btn ${s.pay}`} onClick={buy}><span className={s.payIn}><Price value={price} className={s.payPrice} /><i /><b>{ok ? 'E în coș' : 'Adaugă în coș'}</b></span><span className="ic" aria-hidden="true">{ok ? <Check size={20} /> : <Chevron size={20} />}</span></button>
            </div>
          </div>
        </div>
      </section>

      <section className={`wrap ${s.inside}`} aria-labelledby="comp">
        <div className={s.sliceBox}>
          <div data-inside className={s.sliceShape} aria-hidden="true" />
          <div data-slice className={s.slice} style={{ aspectRatio: `${f.w} / ${f.h}` }}>
            <Image src={f.image} alt={`Felie de ${f.name}, cu interiorul la vedere`} width={f.w} height={f.h} sizes="(max-width: 900px) 86vw, 44vw" />
          </div>
        </div>
        <div className={s.insideText}>
          <SplitTitle id="comp">Din ce e făcut</SplitTitle>
          <p>{f.story}</p>
          <ol className={s.bands} aria-label="Straturi, de sus în jos">
            {f.bands.map((b, i) => <li key={fl + i} data-band>{b.name}</li>)}
          </ol>
        </div>
      </section>
      <dl className={`wrap ${s.facts}`}>
        <div data-fact><dt>Decor</dt><dd>{c.look.join(', ')}</dd></div>
        <div data-fact><dt>Alergeni</dt><dd>{f.allergens.join(', ')}. Lucrăm în același spațiu cu nuci, arahide și gluten.</dd></div>
        <div data-fact><dt>Păstrare</dt><dd>La frigider, 72 de ore. Scoate-l cu 30 de minute înainte de tăiere.</dd></div>
        <div data-fact><dt>Preț</dt><dd>{formatLei(Math.round(price / w))} pe kilogram la {formatKg(w)}, cu decorul inclus.</dd></div>
      </dl>

      {/* pe telefon, prețul și butonul rămân la îndemână */}
      <div className={`glass ${s.sticky}`}><span><small>{formatKg(w)}, {f.name}</small><b>{formatLei(price)}</b></span><button className="btn" onClick={buy}>{ok ? <Check size={20} /> : <Bag size={20} />}<span>{ok ? 'Adăugat' : 'Adaugă'}</span></button></div>
    </div>
  )
}
