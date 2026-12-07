'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { cakeBySlug, cakes, occasions } from '@/data/torturi'
import { flavourById } from '@/data/gusturi'
import { portions } from '@/i18n'
import { site } from '@/config/site'
import { useLang } from '@/i18n/client'
import { minDate } from '@/lib/dates'
import { MAX_CAKE_TEXT } from '@/data/cerere'
import { cakeLead, catalogParts, catalogPrice, kgPrice } from '@/lib/price'
import { CUSTOM_MIN, CUSTOM_STEP, FIXED_WEIGHTS } from '@/data/greutati'
import { askShelf, shelfHref } from '@/lib/vitrina'
import { flyToCart } from '@/lib/fly'
import { gsap, reduced, useGSAP, late } from '@/lib/gsap'
import { cuts, roundPoly } from '@/lib/wedge'
import { useCart } from '@/store/cart'
import { Price } from '@/components/ui/Price'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { ArrowLeft, Bag, Check, Chevron, ChevronL, Minus, Plus } from '@/components/ui/icons'
import { TLink, onRevealed } from '@/components/shell/Glaze'
import s from './product.module.css'

/** 2.5 → „2,5”, cum se scrie în căsuța pentru greutate */
const comma = (n: number) => String(n).replace('.', ',')
const order = ['urca', 'coboara', 'felie', 'usa', 'bloc']

export function Product({ slug }: { slug: string }) {
  const { t, tn, lei, kg, portions: portii, dayMonth } = useLang()
  const c = cakeBySlug[slug]
  const at = cakes.findIndex((x) => x.slug === slug)
  const prev = cakes[(at - 1 + cakes.length) % cakes.length], next = cakes[(at + 1) % cakes.length]
  const [fl, setFl] = useState(c.flavours[0])
  const [w, setW] = useState(c.weights[0])
  /** greutățile fixe au buton; de la CUSTOM_MIN în sus, clientul scrie greutatea */
  const fixed = c.weights.filter((x) => FIXED_WEIGHTS.includes(x)), own = c.weights.filter((x) => x >= CUSTOM_MIN)
  const max = c.weights[c.weights.length - 1]
  const [ownW, setOwnW] = useState(CUSTOM_MIN)
  const [draft, setDraft] = useState(comma(CUSTOM_MIN))
  const isOwn = own.includes(w)
  const typedW = draft.trim() ? Number(draft.replace(',', '.')) : NaN
  const bad = isOwn && !own.includes(typedW)
  const [msg, setMsg] = useState('')
  const [first, setFirst] = useState('')
  const [ok, setOk] = useState(false)
  const add = useCart((x) => x.addCatalog)
  const setOpen = useCart((x) => x.setOpen)
  const root = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const f = flavourById[fl]
  const { base, decor, total: price } = catalogParts(slug, w, fl)
  const [shelf, setShelf] = useState('/torturi')

  // vii din lista unui gust: gustul e deja ales
  useEffect(() => {
    setShelf(shelfHref())
    // ai schimbat limba: rămâne ce alesesei
    try {
      const o = JSON.parse(sessionStorage.getItem('chocotort-tort') ?? 'null')
      if (sessionStorage.getItem('chocotort-limba') && o?.slug === slug && cakeBySlug[slug].flavours.includes(o.fl) && cakeBySlug[slug].weights.includes(o.w)) {
        sessionStorage.removeItem('chocotort-limba')
        setFl(o.fl)
        setW(o.w)
        if (o.w >= CUSTOM_MIN) { setOwnW(o.w); setDraft(comma(o.w)) }
        setMsg(String(o.msg ?? '').slice(0, 40))
        return
      }
      sessionStorage.removeItem('chocotort-limba')
    } catch {}
    const g = new URLSearchParams(location.search).get('gust')
    if (g && cakeBySlug[slug].flavours.includes(g)) setFl(g)
  }, [slug])
  useEffect(() => {
    setFirst(dayMonth(minDate(cakeLead(slug, w))))
  }, [slug, w, dayMonth])

  useGSAP(() => {
    if (reduced()) return
    const seen = late()
    if (!seen) {
    gsap.set('[data-l]', { yPercent: 115 })
    gsap.set('[data-shape]', { clipPath: 'inset(100% 0 0 0)' })
    gsap.set('[data-drop]', { y: 120, scale: 0.84, rotate: 4 })
    gsap.set('[data-row]', { y: 34, opacity: 0 })
    gsap.set('[data-seal]', { scale: 0, rotate: -120 })
    }
    const off = onRevealed(() => {
      if (seen) return
      gsap.timeline({ delay: 0.05 })
        .to('[data-shape]', { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out' })
        .to('[data-drop]', { y: 0, scale: 1, rotate: 0, duration: 1.3, ease: 'expo.out' }, 0.15)
        .to('[data-l]', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, 0.15)
        .to('[data-row]', { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' }, 0.35)
        .to('[data-seal]', { scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.5)' }, 0.75)
    })
    const stage = root.current!.querySelector<HTMLElement>(`.${s.stage}`)!
    const cx = gsap.quickTo(`.${s.tilt}`, 'x', { duration: 1.1, ease: 'power3' }), cr = gsap.quickTo(`.${s.tilt}`, 'rotation', { duration: 1.1, ease: 'power3' }), wx = gsap.quickTo(`.${s.shape}`, 'x', { duration: 1.3, ease: 'power3' })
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

  useEffect(() => {
    try { sessionStorage.setItem('chocotort-tort', JSON.stringify({ slug, fl, w, msg })) } catch {}
  }, [slug, fl, w, msg])

  const buy = () => {
    flyToCart(img.current)
    add({ slug, flavour: fl, weight: w, message: msg })
    setOk(true)
    setTimeout(() => setOk(false), 1800)
    setTimeout(() => setOpen(true), reduced() ? 0 : 950)
  }
  const tags = occasions.filter((o) => c.occasions.includes(o.id))
  /** greutatea scrisă de client, adusă la pas și între margini */
  const setOwn = (n: number) => {
    const v = Math.min(max, Math.max(CUSTOM_MIN, Math.round((Number.isFinite(n) ? n : ownW) / CUSTOM_STEP) * CUSTOM_STEP))
    setOwnW(v); setDraft(comma(v)); setW(v)
  }
  const type = (v: string) => {
    const x = v.replace(/[^\d.,]/g, '').slice(0, 4)
    setDraft(x)
    const n = Number(x.replace(',', '.'))
    if (own.includes(n)) { setOwnW(n); setW(n) }
  }
  const unit = kg(1).replace(/^1\s*/, '')
  const priced = (x: number) => lei(catalogPrice(slug, x, fl)).split(/ (?=\D+$)/).map((z, i) => (i ? <i key={i}> {z}</i> : z))

  return (
    <div ref={root} className={s.root}>
      <section className={s.hero} aria-label={t(c.name)}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.stage}>
            <div className={s.shape} data-light={c.dark} aria-hidden="true"><svg data-shape viewBox="0 0 600 600" preserveAspectRatio="none"><path d={roundPoly(cuts[order[at % order.length]], 24)} /></svg></div>
            <div className={s.tilt}><div className={s.scale}><div data-drop className={s.drop}>
              <Image ref={img} src={c.image} alt={t(c.alt)} width={c.w} height={c.h} priority fetchPriority="high" sizes="(max-width: 1000px) 88vw, 48vw" style={{ height: `${c.scale * 100}%` }} />
            </div></div></div>
            <div data-seal className={s.seal} role="img" aria-label={t('Gata cel mai devreme {d}. {p}.', { d: first || tn(cakeLead(slug, w), 'într-o zi', 'în {n} zile'), p: portii(w) })}>
              <svg viewBox="0 0 160 160" aria-hidden="true"><defs><path id="sg" d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1 -120 0" /></defs><text><textPath href="#sg" textLength="368">{t('gata cel mai devreme {d} •', { d: first || tn(cakeLead(slug, w), 'într-o zi', 'în {n} zile') })}</textPath></text></svg>
              <span aria-hidden="true"><b>{portions(w)}</b><small>{portii(w).replace(/^\d+ (de )?/, '')}</small></span>
            </div>
            <div className={s.nav}>
              <TLink href={shelf} className={`btn lumina mic ${s.back}`} onClick={askShelf}><ArrowLeft size={18} /><span>{t('Înapoi la vitrină')}</span></TLink>
              <div>
                <TLink href={`/torturi/${prev.slug}`} className="rotund" aria-label={t('Tortul anterior: {name}', { name: t(prev.name) })}><ChevronL size={20} /></TLink>
                <TLink href={`/torturi/${next.slug}`} className="rotund negru" aria-label={t('Tortul următor: {name}', { name: t(next.name) })}><Chevron size={20} /></TLink>
              </div>
            </div>
          </div>

          <div className={s.panel}>
            <nav data-row className={s.tags} aria-label={t('Categorii')}><TLink href="/torturi">{t('Vitrina')}</TLink>{tags.map((o) => <TLink key={o.id} href={`/torturi/${o.path}`}>{t(o.name)}</TLink>)}</nav>
            <h1>{t(c.name).split(' ').map((x, i) => <span key={i}><span className="cuv"><span data-l style={{ display: 'inline-block' }}>{x}</span></span>{' '}</span>)}</h1>
            <p data-row className={s.story}>{t(c.story)}</p>

            <fieldset data-row className={s.field}>
              <legend>{t('Gust')}</legend>
              <div className={s.flav}>
                {c.flavours.map((id) => {
                  const x = flavourById[id]
                  return (
                    <label key={id} data-on={fl === id}>
                      <input type="radio" name="gust" className="sr" checked={fl === id} onChange={() => setFl(id)} />
                      <span className={s.fpic}><Image src={x.image} alt="" width={220} height={180} sizes="(max-width: 760px) 22vw, 96px" /></span>
                      <b>{t(x.name)}</b>
                    </label>
                  )
                })}
              </div>
              <p className={s.short} key={fl}>{t(f.short)}</p>
            </fieldset>

            <fieldset data-row className={s.field}>
              <legend>{t('Greutate')}</legend>
              <div className={s.wts} style={{ '--c': fixed.length + 1 } as React.CSSProperties}>
                {fixed.map((x) => (
                  <label key={x} data-on={w === x}>
                    <input type="radio" name="kg" className="sr" checked={w === x} onChange={() => setW(x)} />
                    <b>{kg(x)}</b><small>{priced(x)}</small>
                  </label>
                ))}
                <label data-on={isOwn} data-own>
                  <input type="radio" name="kg" className="sr" checked={isOwn} onChange={() => setOwn(ownW)} />
                  <b>{t('Altă greutate')}</b><small>{comma(CUSTOM_MIN)}–{kg(max)}</small>
                </label>
              </div>
              {isOwn && (
                <div className={s.own}>
                  <div className={s.ownStep} role="group" aria-label={t('Greutatea ta')}>
                    <button type="button" className="rotund" onClick={() => setOwn(ownW - CUSTOM_STEP)} disabled={ownW <= CUSTOM_MIN} aria-label={t('Cu 500 g mai puțin')}><Minus size={18} /></button>
                    <label className={s.ownIn}>
                      <input value={draft} onChange={(e) => type(e.target.value)} onBlur={() => setOwn(typedW)} onFocus={(e) => e.target.select()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.preventDefault(); setOwn(typedW) }
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setOwn(ownW + (e.key === 'ArrowUp' ? CUSTOM_STEP : -CUSTOM_STEP)) }
                        }}
                        inputMode="decimal" autoComplete="off" enterKeyHint="done" aria-label={t('Greutatea, în kilograme')} aria-invalid={bad} aria-describedby="kg-h" />
                      <span aria-hidden="true">{unit}</span>
                    </label>
                    <button type="button" className="rotund" onClick={() => setOwn(ownW + CUSTOM_STEP)} disabled={ownW >= max} aria-label={t('Cu 500 g mai mult')}><Plus size={18} /></button>
                  </div>
                  <span className={s.ownPrice} aria-live="polite">{lei(catalogPrice(slug, ownW, fl))}</span>
                </div>
              )}
              <p className={s.hint} id="kg-h">
                {isOwn && <span className={s.rule} data-bad={bad}>{t('Scrie greutatea de la {a} la {b}, din 500 în 500 g.', { a: comma(CUSTOM_MIN), b: kg(max) })} </span>}
                {c.twoFrom && <>{t('De la {kg} facem două inimi, nu una.', { kg: kg(c.twoFrom) })} </>}
                {c.decor && <>{t('Decorul din poză se face pe măsura tortului.')} </>}
                {t('Ai nevoie de mai mult de {kg}?', { kg: kg(c.weights[c.weights.length - 1]) })} <TLink href="/#contact">{c.maxKg ? t('Scrie-ne, facem două torturi la fel') : t('Scrie-ne, îl facem pe etaje')}</TLink>.
              </p>
            </fieldset>

            {c.canWrite && (
              <div data-row className={`camp ${s.msg}`}>
                <label htmlFor="msg">{t('Text pe tort')} <span>{t('(opțional)')}</span></label>
                <input id="msg" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={MAX_CAKE_TEXT} placeholder={t('La mulți ani, Ana!')} autoComplete="off" />
                <small aria-hidden="true">{msg.length}/40</small>
              </div>
            )}

            <dl data-row className={s.calc}>
              <div><dt>{t('Tort {what}', { what: `${kg(w)}, ${t(f.name)}` })}</dt><dd>{lei(base)}</dd></div>
              {decor > 0 ? <div><dt>{t('Decor: {d}', { d: t(c.decor ?? '') })}</dt><dd>{lei(decor)}</dd></div> : <div><dt>{t('Textul pe tort')}</dt><dd>{t('inclus')}</dd></div>}
            </dl>

            <div data-row className={s.order}>
              <button className={`btn ${s.pay}`} onClick={buy}><span className={s.payIn}><Price value={price} className={s.payPrice} /><i /><b>{ok ? t('E în coș') : t('Adaugă în coș')}</b></span><span className="ic" aria-hidden="true">{ok ? <Check size={20} /> : <Chevron size={20} />}</span></button>
            </div>
          </div>
        </div>
      </section>

      <section className={`wrap ${s.inside}`} aria-labelledby="comp">
        <div className={s.sliceBox}>
          <div data-inside className={s.sliceShape} aria-hidden="true" />
          <div data-slice className={s.slice} style={{ aspectRatio: `${f.w} / ${f.h}` }}>
            <Image key={fl} src={f.image} alt={t('Felie de tort {name}, cu interiorul la vedere', { name: t(f.name) })} width={f.w} height={f.h} sizes="(max-width: 900px) 86vw, 44vw" />
          </div>
        </div>
        <div className={s.insideText}>
          <SplitTitle id="comp">{t('Din ce e făcut')}</SplitTitle>
          <p>{t(f.story)}</p>
          <ol className={s.bands} aria-label={t('Straturi, de sus în jos')}>
            {(f.list ?? f.layers.map((l) => l.name)).map((x, i) => <li key={fl + i} data-band>{t(x)}</li>)}
          </ol>
          <p className={s.note}>{t('Felia arată interiorul. Deasupra, tortul are decorul din poza lui.')}</p>
        </div>
      </section>
      <dl className={`wrap ${s.facts}`}>
        <div data-fact><dt>{t('Decor')}</dt><dd>{c.look.map((x) => t(x)).join(', ')}</dd></div>
        <div data-fact><dt>{t('Alergeni')}</dt><dd>{[...new Set([...f.allergens, ...(c.allergens ?? [])])].map((x) => t(x)).join(', ')}. {t('Lucrăm în același spațiu cu migdale, nuci, arahide, soia și gluten.')}</dd></div>
        <div data-fact><dt>{t('Păstrare')}</dt><dd>{t('La frigider, 72 de ore. Scoate-l cu 30 de minute înainte de tăiere.')}</dd></div>
        <div data-fact><dt>{t('Comandă')}</dt><dd>{tn(cakeLead(slug, w), 'Cu cel puțin o zi înainte, pe site la orice oră. Te sunăm să confirmăm.', 'Cu cel puțin {n} zile înainte, pe site la orice oră. Te sunăm să confirmăm.')}</dd></div>
        <div data-fact><dt>{t('Livrare')}</dt><dd>{t('{a} în Chișinău, {b} în suburbii, gratuită de la {c}. Sau ridici gratuit din Botanica, bd. Dacia 60/12.', { a: lei(site.delivery.chisinau), b: lei(site.delivery.suburbii), c: lei(site.delivery.freeFrom) })} <TLink href="/livrare">{t('Detalii')}</TLink></dd></div>
        <div data-fact><dt>{t('Preț')}</dt><dd>{t('{f}: {p} pe kilogram, la orice greutate.', { f: t(f.name), p: lei(kgPrice(fl)) })} {decor > 0 ? t('Decorul din poză se adaugă separat.') : t('Textul pe tort e inclus.')}</dd></div>
      </dl>

      {/* pe telefon, prețul și butonul rămân la îndemână */}
      <div className={`glass ${s.sticky}`}><span><small>{kg(w)}, {t(f.name)}</small><b>{lei(price)}</b></span><button className="btn" onClick={buy}>{ok ? <Check size={20} /> : <Bag size={20} />}<span>{ok ? t('Adăugat') : t('Adaugă')}</span></button></div>
    </div>
  )
}
