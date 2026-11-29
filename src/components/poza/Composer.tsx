'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_CAKE_TEXT, MAX_COLORS, MAX_NOTE, MAX_PHOTOS, MAX_PINS, requestWeights } from '@/data/cerere'
import { flavours } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import { formatKg, portions } from '@/lib/price'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { hydrate } from '@/lib/storage'
import { isFileDrag, usePhotos } from '@/lib/usePhotos'
import { useRequest, type Pin } from '@/store/request'
import { BtnLink } from '@/components/ui/Btn'
import { Camera, Check, Minus, Pin as PinIcon, Plus, Trash } from '@/components/ui/icons'
import s from './composer.module.css'

const light = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 > 150
const demo = cakeBySlug['cirese-sticla']
const demoPins = [
  { x: 37, y: 25, t: 'Doar cireșe' },
  { x: 62, y: 46, t: 'Mov în loc de roz' },
  { x: 44, y: 66, t: 'Scris: Ana, 7' },
]

/** Masa de lucru: poza clientului, punctele lui pe ea și fișa tortului. */
export function Composer({ id, cta = false, paste = false, invalid }: { id: string; cta?: boolean; paste?: boolean; invalid?: string }) {
  const r = useRequest()
  const { photos, pending } = r
  const [cur, setCur] = useState<string | null>(null)
  const [edit, setEdit] = useState<{ photo: string; pin: string } | null>(null)
  const [over, setOver] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const shot = useRef<HTMLInputElement>(null)
  const note = useRef<HTMLInputElement>(null)
  const fit = useRef<HTMLDivElement>(null)
  const depth = useRef(0)
  const drag = useRef<{ pin: string; moved: boolean } | null>(null)
  const added = useCallback(() => {
    const st = useRequest.getState()
    st.set({ on: true })
    setCur(st.photos[st.photos.length - 1]?.id ?? null)
  }, [])
  const { take, err, setErr, say, setSay } = usePhotos(added)

  useEffect(() => { hydrate(useRequest) }, [])
  useEffect(() => {
    if (!paste) return
    const on = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])]
      if (f.length) { e.preventDefault(); take(f) }
    }
    addEventListener('paste', on)
    return () => removeEventListener('paste', on)
  }, [paste, take])

  const photo = photos.find((p) => p.id === cur) ?? photos[0] ?? null
  const at = photo ? photos.indexOf(photo) : -1
  const pins = photo?.pins ?? []
  const open = edit && photos.find((p) => p.id === edit.photo)?.pins.find((k) => k.id === edit.pin)
  // numerele curg de la o poză la alta
  const number = (pin: string) => photos.flatMap((p) => p.pins).findIndex((k) => k.id === pin) + 1
  const touch = (p: Parameters<typeof r.set>[0]) => r.set({ ...p, on: true })

  useEffect(() => { if (edit) note.current?.focus({ preventScroll: true }) }, [edit])

  const close = () => {
    if (edit && open && !open.text.trim()) r.removePin(edit.photo, edit.pin)
    setEdit(null)
  }
  const put = (x: number, y: number) => {
    if (!photo) return
    if (edit && open && !open.text.trim()) r.removePin(edit.photo, edit.pin)
    const pid = r.addPin(photo.id, x, y)
    if (!pid) return setErr(`Cel mult ${MAX_PINS} puncte pe o poză.`)
    setErr(null)
    touch({})
    setEdit({ photo: photo.id, pin: pid })
  }
  const pos = (e: { clientX: number; clientY: number }) => {
    const b = fit.current!.getBoundingClientRect()
    return [gsap.utils.clamp(0.02, 0.98, (e.clientX - b.left) / b.width), gsap.utils.clamp(0.02, 0.98, (e.clientY - b.top) / b.height)] as const
  }
  const pinKeys = (e: React.KeyboardEvent, k: Pin) => {
    const m = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]
    if (m) { e.preventDefault(); r.editPin(photo!.id, k.id, { x: gsap.utils.clamp(0.02, 0.98, k.x + m[0]), y: gsap.utils.clamp(0.02, 0.98, k.y + m[1]) }) }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); r.removePin(photo!.id, k.id); setEdit(null) }
  }

  // lumina care citește poza, apoi culorile care ies din ea
  useGSAP(() => {
    if (reduced() || !photo) return
    gsap.timeline()
      .fromTo(`.${s.img}`, { scale: 1.06, opacity: 0, filter: 'blur(14px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter' })
      .fromTo(`.${s.scan}`, { yPercent: -100, opacity: 1 }, { yPercent: 420, duration: 1.3, ease: 'power2.inOut' }, 0.1)
      .set(`.${s.scan}`, { opacity: 0 })
      .fromTo('[data-swatch]', { scale: 0, y: 20 }, { scale: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'back.out(2)' }, 0.7)
  }, { scope: root, dependencies: [photo?.id] })

  // exemplul din starea goală
  useGSAP(() => {
    if (photo) return
    const el = gsap.utils.toArray<HTMLElement>('[data-demo]')
    if (reduced()) return
    gsap.set(el, { scale: 0, opacity: 0 })
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom top', toggleActions: 'play pause resume pause' } })
    el.forEach((x, i) => {
      tl.to(x, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 0.5 + i * 1.15)
      tl.fromTo(x.querySelector('span'), { clipPath: 'inset(0 100% 0 0 round 20px)' }, { clipPath: 'inset(0 0% 0 0 round 20px)', duration: 0.55, ease: 'power3.out' }, 0.8 + i * 1.15)
    })
    tl.to(el, { opacity: 0, scale: 0.6, duration: 0.5, stagger: 0.08 }, '+=2')
  }, { scope: root, dependencies: [!photo], revertOnUpdate: true })

  const wi = requestWeights.indexOf(r.weight)
  const notes = photos.flatMap((p) => p.pins.map((k) => ({ p, k })))
  const filled = photos.length > 0 || r.description.trim().length > 0

  return (
    <div ref={root} className={s.root} data-cta={cta}>
      {/* poza */}
      <div className={s.stage} data-over={over} data-some={!!photo} data-invalid={!!invalid}
        onDragEnter={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current++; setOver(true) }}
        onDragOver={(e) => { if (isFileDrag(e)) e.preventDefault() }}
        onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false) }}
        onDrop={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current = 0; setOver(false); take([...e.dataTransfer.files]) }}>
        <input ref={input} id={id} className="sr" type="file" accept="image/*" multiple tabIndex={-1} aria-label="Încarcă poze" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; take(f) }} />
        <input ref={shot} className="sr" type="file" accept="image/*" capture="environment" tabIndex={-1} aria-label="Fă o poză" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; take(f) }} />
        <i className={s.corner} data-c="tl" /><i className={s.corner} data-c="tr" /><i className={s.corner} data-c="bl" /><i className={s.corner} data-c="br" />

        {!photo ? (
          <>
            <div className={s.demo} aria-hidden="true">
              <div className={s.demoFit} style={{ aspectRatio: `${demo.w} / ${demo.h}` }}>
                <Image src={demo.image} alt="" width={demo.w} height={demo.h} sizes="420px" draggable={false} />
                {demoPins.map((p, i) => <div key={i} data-demo className={s.demoPin} data-side={p.x > 50 ? 'r' : 'l'} style={{ left: `${p.x}%`, top: `${p.y}%` }}><b>{i + 1}</b><span>{p.t}</span></div>)}
              </div>
            </div>
            <div className={s.emptyUi}>
              <div className={s.emptyBtns}>
                <button type="button" data-first className="btn clar" onClick={() => input.current?.click()} aria-describedby={`${id}-h`}><Camera size={21} /><span>{pending ? 'Se deschide…' : 'Încarcă poza'}</span></button>
                <button type="button" className={`btn clar ${s.shoot}`} onClick={() => shot.current?.click()}><span>Fă o poză</span></button>
              </div>
              <p id={`${id}-h`}>Trage-o aici, lipește-o sau alege-o. Apoi atinge poza unde vrei să schimbi ceva.</p>
            </div>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.blur} src={photo.url} alt="" aria-hidden="true" />
            <div className={s.fitBox}>
              <div ref={fit} className={s.fit} style={{ '--ar': photo.w / photo.h } as React.CSSProperties}
                onClick={(e) => { if ((e.target as HTMLElement).closest('[data-pin]')) return; put(...pos(e)) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={photo.id} className={s.img} src={photo.url} alt={`Poza ta ${at + 1}`} draggable={false} />
                <span className={s.scanBox} aria-hidden="true"><i className={s.scan} /></span>
                {pins.map((k) => (
                  <button key={k.id} type="button" data-pin className={s.pin} data-on={edit?.pin === k.id} style={{ left: `${k.x * 100}%`, top: `${k.y * 100}%` }}
                    aria-label={`Punctul ${number(k.id)}${k.text ? `: ${k.text}` : ''}. Se mută cu săgețile.`}
                    onPointerDown={(e) => { drag.current = { pin: k.id, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
                    onPointerMove={(e) => { const d = drag.current; if (!d || d.pin !== k.id || (!d.moved && Math.hypot(e.movementX, e.movementY) < 2)) return; d.moved = true; const [x, y] = pos(e); r.editPin(photo.id, k.id, { x, y }) }}
                    onPointerUp={() => { const d = drag.current; drag.current = null; if (d && !d.moved) { if (edit && edit.pin !== k.id) close(); setEdit({ photo: photo.id, pin: k.id }) } }}
                    onPointerCancel={() => { drag.current = null }}
                    onClick={(e) => { if (e.detail === 0) setEdit({ photo: photo.id, pin: k.id }) }}
                    onKeyDown={(e) => pinKeys(e, k)}>{number(k.id)}</button>
                ))}
              </div>
            </div>
            <div className={s.top}>
              <span className={`glass inchis ${s.hint}`}><PinIcon size={17} />{pins.length ? `${pins.length} din ${MAX_PINS} puncte` : 'Atinge unde vrei altfel'}</span>
              <div className={s.topBtns}>
                <button type="button" className="rotund clar" onClick={() => put(0.5, 0.5)} disabled={pins.length >= MAX_PINS} aria-label="Pune un punct în mijloc"><Plus size={20} /></button>
                <button type="button" className="rotund clar" onClick={() => { r.removePhoto(photo.id); setEdit(null); setErr(null); setSay('Poza a fost scoasă.'); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-first]')?.focus()) }} aria-label="Scoate poza"><Trash size={19} /></button>
              </div>
            </div>
            {open ? (
              <div className={`glass inchis ${s.note}`}>
                <b>{number(open.id)}</b>
                <input ref={note} value={open.text} maxLength={MAX_NOTE} placeholder="Ce vrei altfel aici?" aria-label={`Nota punctului ${number(open.id)}`} autoComplete="off"
                  onChange={(e) => r.editPin(edit!.photo, edit!.pin, { text: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); close() } }} />
                <button type="button" className="rotund clar" onClick={() => { r.removePin(edit!.photo, edit!.pin); setEdit(null) }} aria-label="Șterge punctul"><Trash size={18} /></button>
                <button type="button" className={`rotund ${s.okBtn}`} onClick={close} aria-label="Gata"><Check size={20} /></button>
              </div>
            ) : (
              <div className={`glass inchis ${s.dock}`}>
                <ul className={s.film}>
                  {photos.map((p, i) => (
                    <li key={p.id} data-photo><button type="button" data-first={i === 0 || undefined} aria-current={p.id === photo.id} aria-label={`Poza ${i + 1}`} onClick={() => setCur(p.id)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt="" draggable={false} />{p.pins.length > 0 && <em>{p.pins.length}</em>}</button></li>
                  ))}
                  {Array.from({ length: pending }, (_, i) => <li key={`b${i}`} className={s.wait} />)}
                  {photos.length + pending < MAX_PHOTOS && <li><button type="button" className={s.add} onClick={() => input.current?.click()} aria-label="Adaugă încă o poză"><Plus size={20} /></button></li>}
                </ul>
                {photo.colors.length > 0 && (
                  <div className={s.colors} role="group" aria-label="Culori din poză. Atinge-le pe cele pe care le vrei pe tort.">
                    {photo.colors.map((c) => <button type="button" key={photo.id + c} data-swatch aria-pressed={r.colors.includes(c)} aria-label={`Culoarea ${c}`} style={{ background: c, color: light(c) ? '#0b0b0c' : '#fff' }} disabled={!r.colors.includes(c) && r.colors.length >= MAX_COLORS} onClick={() => { r.toggleColor(c); touch({}) }}>{r.colors.includes(c) && <Check size={16} />}</button>)}
                  </div>
                )}
              </div>
            )}
          </>
        )}
        {over && <div className={s.dropHere}>Lasă poza aici</div>}
      </div>

      {/* fișa */}
      <div className={s.sheet}>
        <div className={s.sheetHead}><h3>Fișa tortului</h3><span>{photos.length ? `${photos.length} din ${MAX_PHOTOS} poze` : 'Nicio poză încă'}</span></div>
        {(err || invalid) && <p className="eroare" id={`e-${id}`} role="alert">{err || invalid}</p>}

        {notes.length > 0 && (
          <ol className={s.notes}>
            {notes.map(({ p, k }) => (
              <li key={k.id}><b>{number(k.id)}</b>
                <input value={k.text} maxLength={MAX_NOTE} placeholder="Ce vrei altfel aici?" aria-label={`Nota punctului ${number(k.id)}`} autoComplete="off" onFocus={() => setCur(p.id)} onChange={(e) => r.editPin(p.id, k.id, { text: e.target.value })} />
                <button type="button" onClick={() => { r.removePin(p.id, k.id); if (edit?.pin === k.id) setEdit(null) }} aria-label={`Șterge punctul ${number(k.id)}`}><Trash size={17} /></button></li>
            ))}
          </ol>
        )}
        {r.colors.length > 0 && <div className={s.picked}><span>Culori alese</span><div>{r.colors.map((c) => <button type="button" key={c} style={{ background: c }} onClick={() => r.toggleColor(c)} aria-label={`Scoate culoarea ${c}`} />)}</div></div>}

        <div className={s.row}>
          <span className={s.lab} id={`${id}-kg`}>Greutate</span>
          <div className={s.step} role="group" aria-labelledby={`${id}-kg`}>
            <button type="button" className="rotund" onClick={() => touch({ weight: wi <= 0 ? '' : requestWeights[wi - 1] })} disabled={wi < 0} aria-label="Mai puțin"><Minus size={18} /></button>
            <output aria-live="polite"><b>{wi < 0 ? 'Mă sfătuiți voi' : formatKg(Number(r.weight))}</b>{wi >= 0 && <small>{portions(Number(r.weight))} porții</small>}</output>
            <button type="button" className="rotund" onClick={() => touch({ weight: requestWeights[Math.min(requestWeights.length - 1, wi + 1)] })} disabled={wi === requestWeights.length - 1} aria-label="Mai mult"><Plus size={18} /></button>
          </div>
        </div>

        <div className={s.group}>
          <span className={s.lab} id={`${id}-gu`}>Gust</span>
          <div className={s.flavs} role="group" aria-labelledby={`${id}-gu`}>
            <button type="button" aria-pressed={!r.flavour} onClick={() => touch({ flavour: '' })}><i className={s.any}>?</i><span>Mă sfătuiți</span></button>
            {flavours.map((f) => <button type="button" key={f.id} aria-pressed={r.flavour === f.id} onClick={() => touch({ flavour: f.id })}><i><Image src={f.image} alt="" width={120} height={120} /></i><span>{f.name}</span></button>)}
          </div>
        </div>

        <div className="camp"><label htmlFor={`${id}-tx`}>Text pe tort</label><input id={`${id}-tx`} value={r.text} maxLength={MAX_CAKE_TEXT} placeholder="La mulți ani, Ana!" autoComplete="off" onChange={(e) => touch({ text: e.target.value })} /></div>
        <div className="camp"><label htmlFor={`${id}-de`}>Altceva de știut</label><textarea id={`${id}-de`} value={r.description} maxLength={900} placeholder="Ocazia, alergii, ce contează cel mai mult" onChange={(e) => touch({ description: e.target.value })} /></div>

        {cta && (
          <div className={s.cta}>
            <BtnLink wide href="/comanda?mod=poza">{filled ? 'Continuă comanda' : 'Comandă fără poză'}</BtnLink>
            <p>Prețul ți-l spunem la telefon, înainte să decizi.</p>
          </div>
        )}
      </div>
      <span className="sr" aria-live="polite">{pending ? 'Se pregătește poza.' : say}</span>
    </div>
  )
}
