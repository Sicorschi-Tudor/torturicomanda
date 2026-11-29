'use client'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flavourById, flavours } from '@/data/gusturi'
import { MAX_ITEMS, MAX_TEXT, fonts as FONTS, inks, modelById, models, palette, patterns, portions, stickerById, stickers, textIdeas } from '@/data/decor'
import { starters } from '@/data/default-cake'
import { customPrice, formatKg, formatLei } from '@/lib/price'
import { gsap, reduced } from '@/lib/gsap'
import { hydrate } from '@/lib/storage'
import { useCart } from '@/store/cart'
import { useStudio } from '@/store/studio'
import { sprite } from '@/studio/cream'
import { hit, loadAssets, loadFonts, render, snapshot, toSurface, viewOf, type Assets, type Fonts } from '@/studio/render'
import { Btn } from '@/components/ui/Btn'
import { Price } from '@/components/ui/Price'
import { CakeBox, CakeIcon, Check, Close, Heart, Minus, Pencil, Plus, Undo, Wand, Leaf } from '@/components/ui/icons'
import s from './studio.module.css'

const steps = [
  { id: 'model', label: 'Model', icon: <CakeIcon size={19} /> },
  { id: 'culoare', label: 'Culoare', icon: <Wand size={19} /> },
  { id: 'text', label: 'Text', icon: <Pencil size={19} /> },
  { id: 'decor', label: 'Decor', icon: <Heart size={19} /> },
  { id: 'gust', label: 'Gust', icon: <Leaf size={19} /> },
] as const
type Step = (typeof steps)[number]['id']

function Dots({ list, value, onPick, label, free = true }: { list: readonly { name: string; hex: string }[]; value: string; onPick: (h: string) => void; label: string; free?: boolean }) {
  const custom = value !== '' && !list.some((p) => p.hex === value)
  return (
    <div className={s.dots} role="group" aria-label={label}>
      {list.map((p) => (
        <button key={p.name} aria-pressed={value === p.hex} aria-label={p.name} title={p.name} data-auto={p.hex === ''} style={p.hex ? { background: p.hex } : undefined} onClick={() => onPick(p.hex)} />
      ))}
      {free && (
        <label data-on={custom} title="Altă culoare" style={custom ? { background: value } : undefined}>
          <span className="sr">Altă culoare</span>
          <input type="color" value={value || '#f79dbb'} onChange={(e) => onPick(e.target.value.toUpperCase())} />
        </label>
      )}
    </div>
  )
}

/** Miniatura unui decor, desenată cu aceeași cremă ca pe tort. */
function Thumb({ kind, color }: { kind: string; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const sp = sprite(kind, color, 120)
    if (!c || !sp) return
    c.width = c.height = 120
    const x = c.getContext('2d')!
    x.shadowColor = 'rgba(70,12,34,.3)'
    x.shadowBlur = 6
    x.shadowOffsetY = 3
    x.drawImage(sp, 8, 8, 104, 104)
  }, [kind, color])
  return <canvas ref={ref} aria-hidden="true" />
}

export function Studio({ page = false }: { page?: boolean }) {
  const { config: c, past, set, setModel, setColor, addItem, editItem, removeItem, load, undo } = useStudio()
  const addCustom = useCart((x) => x.addCustom)
  const setOpen = useCart((x) => x.setOpen)
  const root = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [assets, setAssets] = useState<Assets | null>(null)
  const [fonts, setFonts] = useState<Fonts | null>(null)
  const [near, setNear] = useState(page)
  const [step, setStep] = useState<Step>('model')
  const [sel, setSel] = useState<number | 'text' | null>(null)
  const [ink, setInk] = useState('#D4152F')
  const [added, setAdded] = useState(false)
  const [visited, setVisited] = useState<Set<Step>>(new Set(['model']))
  const m = modelById[c.model]
  const price = useMemo(() => customPrice(c), [c])
  const frame = useRef(0)

  useEffect(() => {
    hydrate(useStudio)
    if (page) return
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '90% 0px' })
    o.observe(root.current!)
    return () => o.disconnect()
  }, [page])
  useEffect(() => { if (near) loadFonts().then(setFonts) }, [near])

  // schimbarea modelului: tortul vechi iese, cel nou cade pe platou
  useEffect(() => {
    if (!near) return
    let alive = true
    loadAssets(c.model).then((a) => {
      if (!alive) return
      setAssets(a)
      if (!reduced() && cv.current) gsap.fromTo(cv.current, { y: -46, scale: 0.94, opacity: 0.2 }, { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'bounce.out' })
    }).catch(() => {})
    return () => { alive = false }
  }, [c.model, near])

  const paint = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = cv.current
      if (!el || !assets || assets.model.id !== c.model) return
      render(el.getContext('2d')!, el.width, el.height, assets, c, fonts, { selected: typeof sel === 'number' ? sel : undefined, textSelected: sel === 'text' })
    })
  }, [assets, c, fonts, sel])
  useEffect(() => { paint() }, [paint])
  useEffect(() => {
    const fit = () => {
      const el = cv.current, b = box.current
      if (!el || !b) return
      const d = Math.min(2, devicePixelRatio || 1)
      el.width = Math.round(b.clientWidth * d)
      el.height = Math.round(b.clientHeight * d)
      paint()
    }
    fit()
    const o = new ResizeObserver(fit)
    if (box.current) o.observe(box.current)
    return () => o.disconnect()
  }, [paint])

  // decorul se mută cu degetul
  const drag = useRef<{ what: number | 'text'; dx: number; dy: number; moved: boolean } | null>(null)
  const at = (e: React.PointerEvent) => {
    const el = cv.current!
    const r = el.getBoundingClientRect()
    const v = viewOf(m, el.width, el.height)
    const px = ((e.clientX - r.left) / r.width) * el.width, py = ((e.clientY - r.top) / r.height) * el.height
    return toSurface(m, (px - v.x) / v.k, (py - v.y) / v.k)
  }
  const down = (e: React.PointerEvent) => {
    const [x, y] = at(e)
    const h = hit(m, c, fonts, x, y)
    setSel(h)
    if (h === null) return
    e.preventDefault()
    cv.current!.setPointerCapture(e.pointerId)
    const o = h === 'text' ? { x: c.textX, y: c.textY } : c.items[h]
    drag.current = { what: h, dx: o.x - x, dy: o.y - y, moved: false }
  }
  const move = (e: React.PointerEvent) => {
    const [x, y] = at(e)
    if (!drag.current) {
      cv.current!.style.cursor = hit(m, c, fonts, x, y) === null ? 'default' : 'grab'
      return
    }
    const d = drag.current
    let nx = x + d.dx, ny = y + d.dy
    const L = m.surface.limit, r = Math.hypot(nx, ny)
    if (r > L) { nx *= L / r; ny *= L / r }
    const first = !d.moved
    d.moved = true
    if (d.what === 'text') set({ textX: nx, textY: ny }, first)
    else editItem(d.what, { x: nx, y: ny }, first)
  }
  const up = () => { drag.current = null }
  const keys = (e: React.KeyboardEvent) => {
    if (sel === null) return
    const k = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key]
    if (k) {
      e.preventDefault()
      if (sel === 'text') set({ textX: c.textX + k[0], textY: c.textY + k[1] }, false)
      else editItem(sel, { x: c.items[sel].x + k[0], y: c.items[sel].y + k[1] })
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && typeof sel === 'number') { removeItem(sel); setSel(null) }
    if (e.key === 'Escape') setSel(null)
  }

  const go = (id: Step) => {
    setStep(id)
    setVisited((v) => new Set(v).add(id))
    if (id !== 'decor') setSel(id === 'text' && c.text ? 'text' : null)
    const p = panel.current
    if (p) {
      p.scrollTo({ top: 0 })
      if (!reduced()) gsap.fromTo(p.children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power3.out', clearProps: 'all' })
    }
  }
  const add = () => {
    if (!assets) return
    setSel(null)
    setAdded(true)
    let snap: string | undefined
    try { snap = snapshot(assets, c, fonts, 760) } catch {}
    addCustom(c, snap)
    if (!reduced() && cv.current) gsap.fromTo(cv.current, { scale: 1 }, { scale: 0.9, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' })
    setTimeout(() => setOpen(true), reduced() ? 0 : 500)
    setTimeout(() => setAdded(false), 1800)
  }
  const item = typeof sel === 'number' ? c.items[sel] : null
  const idx = steps.findIndex((x) => x.id === step)

  return (
    <div ref={root} className={s.root} data-page={page}>
      <div className={s.backdrop} aria-hidden="true"><i /><i /><i /></div>
      <div className={s.glass}>
        {/* scena */}
        <div className={s.stage}>
          <div className={s.stageTop}>
            <div className={s.pill}><small>Modelul</small><b>{m.name}</b></div>
            <div className={s.pillDots}><Dots list={palette.slice(0, 8)} value={c.colors[0] ?? ''} onPick={(h) => setColor(0, h)} label={m.zones[0].name} free={false} /></div>
          </div>
          <div ref={box} className={s.canvasBox}>
            <canvas ref={cv} tabIndex={0} role="img" aria-label={`${m.name}. ${c.text ? `Text: ${c.text}. ` : ''}Decorul se poate muta cu degetul sau cu săgețile.`}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys} style={{ touchAction: sel === null ? 'pan-y' : 'none' }} />
            {!assets && <span className={s.loading}>Aducem tortul pe masă…</span>}
          </div>
          <div className={s.stageBottom}>
            <span className={s.chip}>{formatKg(c.weight)}</span>
            <span className={s.chip}>{portions(c.weight)} porții</span>
            <span className={s.chip}>{flavourById[c.flavour].name}</span>
            <button className={s.round} onClick={() => { undo(); setSel(null) }} disabled={!past.length} aria-label="Înapoi un pas"><Undo size={19} /></button>
          </div>
          {item && (
            <div className={s.edit}>
              <button className={s.round} onClick={() => editItem(sel as number, { s: Math.max(0.4, item.s - 0.15) }, true)} aria-label="Mai mic"><Minus size={18} /></button>
              <b>{stickerById[item.k].name}</b>
              <button className={s.round} onClick={() => editItem(sel as number, { s: Math.min(2.2, item.s + 0.15) }, true)} aria-label="Mai mare"><Plus size={18} /></button>
              <button className={s.round} data-del onClick={() => { removeItem(sel as number); setSel(null) }} aria-label={`Scoate ${stickerById[item.k].name}`}><Close size={18} /></button>
            </div>
          )}
        </div>

        {/* opțiuni */}
        <div className={s.controls}>
          <div ref={panel} id="studio-pas" role="tabpanel" aria-labelledby={`st-${step}`} className={s.panel} data-lenis-prevent>
            {step === 'model' && (
              <>
                <div className={s.group}>
                  <span className={s.lab}>Pornește de la o idee</span>
                  <div className={s.ideas}>{starters.map((x) => <button key={x.id} onClick={() => { load(x.config); setSel(null) }}>{x.name}</button>)}</div>
                </div>
                <div className={s.group}>
                  <span className={s.lab}>Sau alege tortul de bază</span>
                  <div className={s.models} role="group" aria-label="Modele">
                    {models.map((x) => (
                      <button key={x.id} aria-pressed={c.model === x.id} onClick={() => { setModel(x.id); setSel(null) }}>
                        <Image src={`/modele/${x.id}.webp`} alt="" width={x.w} height={x.h} sizes="140px" />
                        <span><b>{x.name}</b><small>{x.line}</small></span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 'culoare' && m.zones.map((z, i) => (
              <div key={z.name} className={s.group}>
                <span className={s.lab}>{z.name}</span>
                <Dots list={palette} value={c.colors[i] ?? ''} onPick={(h) => setColor(i, h)} label={z.name} />
              </div>
            ))}

            {step === 'text' && (
              <>
                <div className={s.group}>
                  <label className={s.lab} htmlFor={`stx-${page}`}>Ce scriem pe tort</label>
                  <div className={s.field}>
                    <input id={`stx-${page}`} value={c.text} maxLength={MAX_TEXT} placeholder="La mulți ani!" autoComplete="off" onChange={(e) => { set({ text: e.target.value }, false); setSel(e.target.value ? 'text' : null) }} />
                    <span>{c.text.length}/{MAX_TEXT}</span>
                  </div>
                  <div className={s.ideas}>{textIdeas.map((t) => <button key={t} onClick={() => { set({ text: t }); setSel('text') }}>{t}</button>)}</div>
                </div>
                <div className={s.group}>
                  <span className={s.lab}>Scrisul</span>
                  <div className={s.seg} role="group" aria-label="Scrisul">
                    {FONTS.map((f) => <button key={f.id} aria-pressed={c.font === f.id} onClick={() => set({ font: f.id })} style={{ fontFamily: `var(${f.css})` }}>{f.name}</button>)}
                  </div>
                </div>
                <div className={s.group}>
                  <span className={s.lab}>Culoarea scrisului</span>
                  <Dots list={inks} value={c.textColor} onPick={(h) => set({ textColor: h })} label="Culoarea scrisului" />
                </div>
                <div className={s.group}>
                  <label className={s.lab} htmlFor={`sts-${page}`}>Mărimea</label>
                  <input id={`sts-${page}`} className={s.range} type="range" min={0.5} max={1.8} step={0.05} value={c.textSize} style={{ '--p': (c.textSize - 0.5) / 1.3 } as React.CSSProperties} onChange={(e) => set({ textSize: Number(e.target.value) }, false)} />
                </div>
              </>
            )}

            {step === 'decor' && (
              <>
                <div className={s.group}>
                  <span className={s.lab}>Peste tot</span>
                  <div className={s.patterns} role="group" aria-label="Model peste tot">
                    {patterns.map((p) => (
                      <button key={p.id} aria-pressed={c.pattern === p.id} onClick={() => set({ pattern: p.id })}>
                        <i>{p.kind ? <Thumb kind={p.kind} color={p.kind === 'margareta' ? '#FFFDFA' : c.patternColor} /> : <Pencil size={22} />}</i>
                        <b>{p.name}</b>{p.price > 0 && <small>+{p.price} lei</small>}
                      </button>
                    ))}
                  </div>
                  {c.pattern !== 'fara' && c.pattern !== 'perle' && <Dots list={inks} value={c.patternColor} onPick={(h) => set({ patternColor: h })} label="Culoarea decorului" />}
                </div>
                <div className={s.group}>
                  <span className={s.lab}>Adaugă și mută unde vrei</span>
                  <Dots list={inks} value={item?.c || ink} onPick={(h) => { setInk(h); if (item && stickerById[item.k].tinted) editItem(sel as number, { c: h }, true) }} label="Culoarea piesei" />
                  <div className={s.stickers}>
                    {stickers.map((x) => (
                      <button key={x.id} disabled={c.items.length >= MAX_ITEMS} title={`${x.name}, +${x.price} lei`} aria-label={`Adaugă ${x.name}, ${x.price} lei`} onClick={() => setSel(addItem(x.id, ink))}>
                        {x.type === 'foto' ? <Image src={`/accente/${x.id}.webp`} alt="" width={80} height={80} /> : <Thumb kind={x.id} color={x.tinted ? ink : '#fff'} />}
                        <small>+{x.price}</small>
                      </button>
                    ))}
                  </div>
                  <p className={s.hint}>{c.items.length ? 'Trage piesele pe tort ca să le muți. Atinge una ca s-o mărești sau s-o scoți.' : 'Atinge o piesă și apare pe tort.'}</p>
                </div>
              </>
            )}

            {step === 'gust' && (
              <>
                <div className={s.group}>
                  <span className={s.lab}>Greutate</span>
                  <div className={s.kgs} role="group" aria-label="Greutate">
                    {m.weights.map((w) => <button key={w} aria-pressed={c.weight === w} onClick={() => set({ weight: w })}><b>{formatKg(w)}</b><small>{portions(w)} porții</small></button>)}
                  </div>
                </div>
                <div className={s.group}>
                  <span className={s.lab}>Ce e înăuntru</span>
                  <div className={s.flavs} role="group" aria-label="Gust">
                    {flavours.map((f) => (
                      <button key={f.id} aria-pressed={c.flavour === f.id} onClick={() => set({ flavour: f.id })}>
                        <i style={{ background: f.tint }}><Image src={f.image} alt="" width={120} height={120} /></i>
                        <span><b>{f.name}</b><small>{f.short}</small></span>
                        <em>{f.pricePerKg} lei/kg</em>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* rezumat */}
        <div className={s.summary}>
          <div className={s.sumHead}><h3>Tortul tău</h3><span>{price.lines.length} poziții</span></div>
          <ul data-lenis-prevent>{price.lines.map((l) => <li key={l.label}><span>{l.label}</span><b>{formatLei(l.value)}</b></li>)}</ul>
          <div className={s.sumTotal}><span>Total estimativ</span><Price value={price.total} className={s.total} /></div>
          <Btn wide tone="visina" onClick={add} disabled={added || !assets} icon={added ? <Check size={20} /> : <CakeBox size={21} />}>{added ? 'În coș' : 'Adaugă în coș'}</Btn>
          <p className={s.hint}>Gata în {m.leadDays === 1 ? 'o zi' : `${m.leadDays} zile`}. Plătești la ridicare.</p>
        </div>

        {/* pași */}
        <div className={s.dock} role="tablist" aria-label="Pașii">
          {steps.map((x, i) => (
            <button key={x.id} id={`st-${x.id}`} role="tab" aria-selected={step === x.id} aria-controls="studio-pas" tabIndex={step === x.id ? 0 : -1} data-done={visited.has(x.id) && step !== x.id} onClick={() => go(x.id)}
              onKeyDown={(e) => {
                const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                if (!d) return
                const n = steps[(i + d + steps.length) % steps.length].id
                go(n)
                document.getElementById(`st-${n}`)?.focus()
              }}>
              <i>{visited.has(x.id) && step !== x.id ? <Check size={17} /> : x.icon}</i><span>{x.label}</span>
            </button>
          ))}
          {idx < steps.length - 1 && <button className={s.nextBtn} onClick={() => go(steps[idx + 1].id)} aria-label={`Mai departe: ${steps[idx + 1].label}`}><Plus size={0} /><span>Mai departe</span></button>}
        </div>
      </div>
    </div>
  )
}
