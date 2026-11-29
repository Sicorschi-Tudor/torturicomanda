'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { flavours, type Flavour } from '@/data/gusturi'
import { useLang } from '@/i18n/client'
import { ScrollTrigger, gsap, reduced, useGSAP } from '@/lib/gsap'
import { flavourPerKg } from '@/lib/price'
import { BtnLink } from '@/components/ui/Btn'
import { Liquid } from '@/components/ui/Liquid'
import { Crumbs } from './Crumbs'
import s from './straturi.module.css'

/** poza feliei la mărimea la care se vede, nu cea întreagă */
const big = (f: Flavour) => `/_next/image?url=${encodeURIComponent(f.image)}&w=640&q=75`
const SIZES = '(max-width: 900px) and (orientation: portrait) 58vw, 46vw'

const srcSet = (src: string) => [600, 800, 1200].map((w) => `${src}-${w}.webp ${w}w`).join(', ')

/** încarcă din timp straturile unui gust, la mărimea pe care o va cere pagina */
function preload(f: Flavour) {
  for (const l of f.layers) {
    const im = new window.Image()
    im.sizes = SIZES
    im.srcset = srcSet(l.src)
  }
}

/** Așteaptă poza. Dacă pică, mai încearcă de două ori, apoi renunță. */
function whenLoaded(im: HTMLImageElement, signal: AbortSignal) {
  return new Promise<boolean>((ok) => {
    let tries = 0
    const done = () => { im.decode().catch(() => {}).then(() => ok(true)) }
    const fail = () => {
      if (++tries > 2) return ok(false)
      setTimeout(() => { if (!signal.aborted) im.src = im.src }, 800 * tries)
    }
    im.addEventListener('load', done, { signal })
    im.addEventListener('error', fail, { signal })
    // a terminat deja, înainte să pornească pagina
    if (im.complete && im.currentSrc) { if (im.naturalWidth) done(); else fail() }
  })
}

/** Felia din poză, tăiată pe linia dintre blat și cremă. Fiecare strat are și fața de sus, care apare când se ridică cel de deasupra. */
function Slice({ f, ready, onReady }: { f: Flavour; ready: boolean; onReady: () => void }) {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  // dacă un strat nu s-a putut încărca, rămâne felia întreagă
  const [whole, setWhole] = useState(false)
  const n = f.layers.length
  useEffect(() => {
    const ac = new AbortController()
    Promise.all([...ref.current!.querySelectorAll('img')].map((i) => whenLoaded(i, ac.signal))).then((all) => {
      if (ac.signal.aborted) return
      if (all.includes(false)) setWhole(true)
      onReady()
    })
    return () => ac.abort()
  }, [onReady])
  const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`
  return (
    <>
      <div ref={ref} data-slice data-ready={ready} className={s.slice} role="img" aria-label={t('Felie de tort {name}, cu interiorul la vedere', { name: t(f.name) })} style={{ aspectRatio: `${f.w} / ${f.h}`, '--ar': f.w / f.h } as React.CSSProperties}>
        {whole ? <Image src={f.image} alt="" width={f.w} height={f.h} sizes={SIZES} style={{ width: '100%', height: '100%' }} /> : f.layers.map(({ src, box: [y, h, top, base] }, i) => (
          <div key={src} data-layer className={s.layer} style={{ zIndex: n - i, transformOrigin: `40% ${pc((top + base) / 2, f.h)}` }}>
            {i < n - 1 && <i data-umbra className={s.umbra} style={{ top: pc(base - 72, f.h) }} />}
            {/* pozele sunt deja la mărime, pe același cadru: închisă, felia trebuie să fie identică cu poza, la pixel */}
            <img src={`${src}-800.webp`} srcSet={srcSet(src)} sizes={SIZES} alt="" width={f.w} height={h} loading="lazy" decoding="async" style={{ top: pc(y, f.h), height: pc(h, f.h) }} />
          </div>
        ))}
      </div>
      {!whole && <ol data-labels className={s.labels} aria-label={t('Straturile tortului {name}, de sus în jos', { name: t(f.name) })}>
        {f.layers.map((l, i) => <li key={i} data-label hidden={!l.name}>{l.name && <><i /><span>{t(l.name)}</span></>}</li>)}
      </ol>}
    </>
  )
}

const ease = gsap.parseEase('power2.inOut')
const clamp01 = gsap.utils.clamp(0, 1)

export function Straturi() {
  const { t, lei } = useLang()
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [id, setId] = useState(flavours[0].id)
  const [ready, setReady] = useState('')
  const f = flavours.find((x) => x.id === id)!
  const cur = useRef(f)
  cur.current = f
  const onReady = useCallback(() => setReady(id), [id])

  const draw = useRef(() => {
    const fl = cur.current, st = stage.current
    const box = st?.querySelector<HTMLElement>('[data-slice]')
    if (!st || !box) return
    const layers = box.querySelectorAll<HTMLElement>('[data-layer]'), labels = st.querySelectorAll<HTMLElement>('[data-label]')
    const n = fl.layers.length, W = box.offsetWidth, H = box.offsetHeight, u = W / fl.w
    if (layers.length !== n) return
    // cât loc are o etichetă până la marginea ecranului sau până la text
    const pinEl = st.parentElement!, tx = pinEl.querySelector<HTMLElement>(`.${s.text}`)!
    const portrait = tx.offsetLeft < W
    const limit = (portrait ? pinEl.clientWidth - 12 : tx.offsetLeft - 14) - st.offsetLeft
    const room = `${Math.max(80, limit - W * 0.985 - labels[0].querySelector<HTMLElement>('i')!.offsetWidth - (portrait ? 8 : 14)).toFixed(0)}px`
    if (st.style.getPropertyValue('--lab') !== room) st.style.setProperty('--lab', room)
    const p = clamp01((progress.current - 0.06) / 0.66)
    // cât loc e: straturile se depărtează cât permite ecranul, dar nu mai mult decât se vede din fața lor de sus
    const face = (fl.layers[1].box[2] - fl.layers[1].box[0]) * u
    const gap = Math.max(4, Math.min(face * 1.12, (st.clientHeight - H) / (n - 1)))
    // se deschid pe rând, de sus în jos
    const open = fl.layers.slice(0, -1).map((_, i) => ease(clamp01((p - (i / (n - 1)) * 0.42) / 0.58)))
    const total = open.reduce((a, b) => a + b, 0) * gap
    // închisă se vede mai mare, deschisă încape toată
    const roomy = clamp01((st.clientHeight - H) / (H * 0.5))
    const k = open.reduce((a, b) => a + b, 0) / (n - 1), sc = 1 + 0.16 * roomy * (1 - k)
    gsap.set(box, { scale: sc })
    let y = -total / 2
    fl.layers.forEach((l, i) => {
      const o = open[i] ?? 1, prev = i ? open[i - 1] : 0
      // cât e în mișcare, stratul se leagănă foarte puțin
      const sway = Math.sin(Math.PI * Math.max(i ? prev : o, 0)) * (i % 2 ? 0.35 : -0.35)
      layers[i].style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${sway.toFixed(3)}deg)`
      const um = layers[i].querySelector<HTMLElement>('[data-umbra]')
      if (um) { um.style.transform = `scaleY(${(o * gap * 0.92 + 74 * u).toFixed(2)})`; um.style.opacity = String(Math.min(1, o * 1.6)) }
      const [, , top, base] = l.box
      const mid = (i === 0 ? base - 34 : (top + base) / 2) * u
      const on = clamp01(((i ? prev : open[0]) - 0.55) / 0.4) * (portrait ? clamp01((1.05 - sc) / 0.04) : 1)
      labels[i].style.opacity = String(on)
      labels[i].style.transform = `translate3d(${Math.min(W * 0.985 * sc + (1 - on) * (portrait ? -8 : 26), limit - labels[i].offsetWidth).toFixed(1)}px, ${((mid - H / 2 + y) * sc).toFixed(1)}px, 0) translateY(-50%)`
      y += (open[i] ?? 0) * gap
    })
  })

  useGSAP(() => {
    const ro = new ResizeObserver(() => draw.current())
    ro.observe(stage.current!)
    if (reduced()) { progress.current = 1; draw.current() } else ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (t) => { gsap.to(progress, { current: t.progress, duration: 0.45, ease: 'power3.out', overwrite: true, onUpdate: draw.current }) },
      onRefresh: (t) => { progress.current = t.progress; draw.current() },
    })
    const p = progress
    return () => { ro.disconnect(); gsap.killTweensOf(p) }
  }, { scope: root })

  // la schimbarea gustului, felia nouă intră din dreapta, când s-au încărcat toate straturile
  useGSAP(() => {
    draw.current()
    if (reduced() || ready !== id) return
    gsap.fromTo('[data-slice]', { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out' })
    if (root.current!.querySelector('[data-labels]')) gsap.fromTo('[data-labels]', { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.4 })
  }, { scope: root, dependencies: [id, ready] })
  useGSAP(() => {
    if (!reduced()) gsap.fromTo('[data-txt]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' })
  }, { scope: root, dependencies: [id] })

  return (
    <section ref={root} data-dark className={s.root} aria-labelledby="straturi-t">
      <div ref={pin} className={s.pin}>
        <Crumbs key={id} src={big(f)} progress={progress} />
        <div ref={stage} className={s.stage}><Slice key={id} f={f} ready={ready === id} onReady={onReady} /></div>
        <div className={s.text}>
          <h2 id="straturi-t">{t('Ce e înăuntru')}</h2>
          <div className={s.panel}>
            <h3 data-txt>{t(f.name)}</h3>
            <p data-txt className={s.story}>{t(f.story)}</p>
            <p data-txt className={s.short}>{t(f.short)}</p>
            <div data-txt className={s.cta}><BtnLink tone="lumina" href={`/torturi?gust=${f.id}`}><b>{t('de la {p}', { p: lei(flavourPerKg(f.id)) })} / {t('kg')}</b><i className={s.sep} />{t('Vezi torturile')}</BtnLink></div>
          </div>
        </div>
        <div className={s.dock}>
          <Liquid className={s.chips} dep={id} hover={false} label={t('Alege gustul')}>
            {flavours.map((x) => (
              <button key={x.id} aria-label={t(x.name)} data-liq data-active={x.id === id} aria-pressed={x.id === id} onPointerEnter={() => preload(x)} onFocus={() => preload(x)} onClick={() => { if (x.id !== id) { setReady(''); setId(x.id) } }}>
                <i className={s.chipPic}><Image src={x.image} alt="" width={76} height={76} sizes="38px" /></i><span>{t(x.name)}</span>
              </button>
            ))}
          </Liquid>
        </div>
      </div>
    </section>
  )
}
