'use client'
import { useRef, useState } from 'react'
import { flavours, type Flavour } from '@/data/gusturi'
import { ScrollTrigger, gsap, reduced, useGSAP } from '@/lib/gsap'
import { BtnLink } from '@/components/ui/Btn'
import { Liquid } from '@/components/ui/Liquid'
import { Crumbs } from './Crumbs'
import s from './straturi.module.css'

/** Straturile tortului, tăiate din poza reală a feliei. Se desfac pe măsură ce derulezi. */
function Slice({ f, reg }: { f: Flavour; reg: (i: number, el: HTMLDivElement | null, lab: HTMLLIElement | null) => void }) {
  const n = f.bands.length
  const tops: [number, number][] = [[-0.1, -0.1], ...f.bands.slice(0, -1).map((b) => b.to)]
  const els = useRef<(HTMLDivElement | null)[]>([])
  const labs = useRef<(HTMLLIElement | null)[]>([])
  const pc = (v: number) => `${(v * 100).toFixed(2)}%`
  return (
    <>
      <div className={s.slice} style={{ aspectRatio: `${f.w} / ${f.h}`, width: `min(${((f.w / f.h) * 46).toFixed(1)}svh, 46vw)` }}>
        {f.bands.map((b, i) => (
          <div key={f.id + i} className={s.band} style={{ zIndex: n - i }} ref={(el) => { els.current[i] = el; reg(i, el, labs.current[i] ?? null) }}>
            <i style={{
              backgroundImage: `url(${f.image})`,
              clipPath: `polygon(-5% ${pc(tops[i][0])}, 105% ${pc(tops[i][1])}, 105% ${pc(b.to[1])}, -5% ${pc(b.to[0])})`,
            }} />
          </div>
        ))}
        <span className={s.ground} />
      </div>
      <ol className={s.labels} aria-label={`Straturile tortului ${f.name}, de sus în jos`}>
        {f.bands.map((b, i) => (
          <li key={f.id + i} ref={(el) => { labs.current[i] = el; reg(i, els.current[i] ?? null, el) }}><i /><span>{b.name}</span></li>
        ))}
      </ol>
    </>
  )
}

export function Straturi() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const parts = useRef<{ band: HTMLDivElement | null; lab: HTMLLIElement | null }[]>([])
  const [id, setId] = useState(flavours[0].id)
  const f = flavours.find((x) => x.id === id)!
  const cur = useRef(f)
  cur.current = f

  const draw = useRef(() => {
    const fl = cur.current
    const n = fl.bands.length
    const box = stage.current?.querySelector<HTMLElement>(`.${s.slice}`)
    if (!box) return
    const H = box.clientHeight, W = box.clientWidth
    const k = gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, (progress.current - 0.08) / 0.62))
    const small = innerWidth < 901
    const gap = Math.min(H * (small ? 0.3 : 0.15), (stage.current!.clientHeight * (small ? 0.62 : 0.36)) / n)
    fl.bands.forEach((b, i) => {
      const p = parts.current[i]
      if (!p) return
      const y = (i - (n - 1) / 2) * gap * k
      const tilt = (i - (n - 1) / 2) * -0.6 * k
      if (p.band) p.band.style.transform = `translate3d(0, ${y}px, 0) rotate(${tilt}deg)`
      if (p.lab) {
        const top = i === 0 ? Math.max(0.04, b.to[1] - 0.14) : fl.bands[i - 1].to[1]
        const mid = (gsap.utils.clamp(0, 1, top) + gsap.utils.clamp(0, 1, b.to[1])) / 2
        const on = gsap.utils.clamp(0, 1, (k - 0.35 - i * 0.05) / 0.3)
        p.lab.style.opacity = String(on)
        p.lab.style.transform = `translate3d(${W * 0.98 + (1 - on) * 30}px, ${mid * H + y - H / 2}px, 0) translateY(-50%)`
      }
    })
  })

  useGSAP(() => {
    if (reduced()) {
      progress.current = 1
      draw.current()
      return
    }
    ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (t) => { progress.current = t.progress; draw.current() },
      onRefresh: () => draw.current(),
    })
    const ro = new ResizeObserver(() => draw.current())
    ro.observe(stage.current!)
    return () => ro.disconnect()
  }, { scope: root })

  // la schimbarea gustului, felia nouă intră din dreapta
  useGSAP(() => {
    draw.current()
    if (reduced()) return
    gsap.fromTo(`.${s.slice}`, { x: 160, rotate: 7, opacity: 0 }, { x: 0, rotate: 0, opacity: 1, duration: 1, ease: 'elastic.out(1,.85)' })
    gsap.fromTo('[data-txt]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' })
  }, { scope: root, dependencies: [id] })

  return (
    <section ref={root} data-dark className={s.root} aria-labelledby="straturi-t">
      <div ref={pin} className={s.pin}>
        <Crumbs key={id} src={f.image} progress={progress} />
        <div ref={stage} className={s.stage}><Slice key={id} f={f} reg={(i, band, lab) => { const o = parts.current[i] ?? { band: null, lab: null }; parts.current[i] = { band: band ?? o.band, lab: lab ?? o.lab } }} /></div>
        <div className={s.text}>
          <h2 id="straturi-t">Ce e înăuntru</h2>
          <div className={s.panel}>
            <h3 data-txt>{f.name}</h3>
            <p data-txt>{f.story}</p>
            <div data-txt className={s.cta}><BtnLink tone="lumina" href={`/torturi?gust=${f.id}`}><b>{f.pricePerKg} lei / kg</b><i className={s.sep} />Vezi torturile</BtnLink></div>
          </div>
        </div>
        <div className={s.dock}>
          <Liquid className={s.chips} dep={id} hover={false} label="Alege gustul">
            {flavours.map((x) => (
              <button key={x.id} data-liq data-active={x.id === id} aria-pressed={x.id === id} onClick={() => { parts.current = []; setId(x.id) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <i className={s.chipPic}><img src={x.image} alt="" loading="lazy" /></i><span>{x.name}</span>
              </button>
            ))}
          </Liquid>
        </div>
      </div>
    </section>
  )
}
