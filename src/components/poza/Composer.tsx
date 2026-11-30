'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_CAKE_TEXT, MAX_PHOTOS, requestWeights } from '@/data/cerere'
import { flavours } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import { useLang } from '@/i18n/client'
import { gsap, reduced, useGSAP } from '@/lib/gsap'
import { hydrate } from '@/lib/storage'
import { isFileDrag, usePhotos } from '@/lib/usePhotos'
import { useRequest } from '@/store/request'
import { useGlaze } from '@/components/shell/Glaze'
import { BtnLink } from '@/components/ui/Btn'
import { Camera, Minus, Plus, Trash } from '@/components/ui/icons'
import s from './composer.module.css'

/** torturile care se perindă prin vizor cât nu e încă nicio poză */
const demo = ['funda-roz', 'ursulet-baloane', 'lalele', 'macarons-flori'].map((x) => cakeBySlug[x])

/** Poza clientului și fișa tortului: greutate, gust, text și ce mai e de știut. */
export function Composer({ id, cta = false, paste = false, invalid }: { id: string; cta?: boolean; paste?: boolean; invalid?: string }) {
  const r = useRequest()
  const { t, kg, portions } = useLang()
  const { photos, pending } = r
  const [cur, setCur] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const shot = useRef<HTMLInputElement>(null)
  const depth = useRef(0)
  const { lenis } = useGlaze()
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
      const f = [...(e.clipboardData?.files ?? [])], box = root.current?.getBoundingClientRect()
      if (!f.length || !box) return
      e.preventDefault()
      // lipită de oriunde din pagină: arătăm unde a ajuns
      if (box.top > innerHeight * 0.7 || box.bottom < innerHeight * 0.3) lenis() ? lenis()!.scrollTo(root.current!, { offset: -100 }) : root.current!.scrollIntoView()
      take(f)
    }
    addEventListener('paste', on)
    return () => removeEventListener('paste', on)
  }, [paste, take, lenis])

  // o eroare la încărcare trebuie văzută, chiar dacă poza e sub marginea ecranului
  const msg = err || invalid
  const alert = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = alert.current
    if (!err || !el) return
    const b = el.getBoundingClientRect()
    if (b.top > 90 && b.bottom < innerHeight - 110) return
    lenis() ? lenis()!.scrollTo(el, { offset: -innerHeight * 0.45 }) : el.scrollIntoView({ block: 'center' })
  }, [err, lenis])

  const photo = photos.find((p) => p.id === cur) ?? photos[0] ?? null
  const at = photo ? photos.indexOf(photo) : -1
  const touch = (p: Parameters<typeof r.set>[0]) => r.set({ ...p, on: true })
  const remove = () => {
    if (!photo) return
    r.removePhoto(photo.id)
    setErr(null)
    setSay(t('Poza a fost scoasă.'))
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-first]')?.focus())
  }

  // lumina care trece peste poza nouă
  useGSAP(() => {
    if (reduced() || !photo) return
    gsap.timeline()
      .fromTo(`.${s.img}`, { scale: 1.06, opacity: 0, filter: 'blur(14px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter' })
      .fromTo(`.${s.scan}`, { yPercent: -100, opacity: 1 }, { yPercent: 420, duration: 1.3, ease: 'power2.inOut' }, 0.1)
      .set(`.${s.scan}`, { opacity: 0 })
  }, { scope: root, dependencies: [photo?.id] })

  // vizorul gol: torturile intră pe rând în focus
  useGSAP(() => {
    if (photo || reduced()) return
    const el = gsap.utils.toArray<HTMLElement>('[data-demo]')
    gsap.set(el.slice(1), { opacity: 0 })
    const tl = gsap.timeline({ repeat: -1, scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom top', toggleActions: 'play pause resume pause' } })
    el.forEach((x, i) => {
      const next = el[(i + 1) % el.length]
      tl.to(x, { opacity: 0, scale: 0.96, filter: 'blur(16px)', duration: 0.6, ease: 'power2.in' }, '+=2.6')
        .to(`.${s.frame}`, { scale: 0.96, duration: 0.6, ease: 'power2.in' }, '<')
        .fromTo(next, { opacity: 0, scale: 1.06, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out', immediateRender: false }, '-=0.1')
        .to(`.${s.frame}`, { scale: 1, duration: 0.8, ease: 'expo.out' }, '<')
    })
  }, { scope: root, dependencies: [!photo], revertOnUpdate: true })

  const wi = requestWeights.indexOf(r.weight)
  const filled = photos.length > 0 || r.description.trim().length > 0

  return (
    <div ref={root} className={s.root} data-cta={cta}>
      {/* poza */}
      <div className={s.stage} data-over={over} data-some={!!photo} data-invalid={!!invalid} style={photo ? { '--tall': Math.min(...photos.map((p) => p.w / p.h)) } as React.CSSProperties : undefined}
        onDragEnter={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current++; setOver(true) }}
        onDragOver={(e) => { if (isFileDrag(e)) e.preventDefault() }}
        onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false) }}
        onDrop={(e) => { if (!isFileDrag(e)) return; e.preventDefault(); depth.current = 0; setOver(false); take([...e.dataTransfer.files]) }}>
        <input ref={input} id={id} className="sr" type="file" accept="image/*" multiple tabIndex={-1} aria-label={t('Încarcă poze')} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; take(f) }} />
        <input ref={shot} className="sr" type="file" accept="image/*" capture="environment" tabIndex={-1} aria-label={t('Fă o poză')} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; take(f) }} />
        <div className={s.frame} aria-hidden="true"><i className={s.corner} data-c="tl" /><i className={s.corner} data-c="tr" /><i className={s.corner} data-c="bl" /><i className={s.corner} data-c="br" /></div>

        {!photo ? (
          <>
            <div className={s.demo} aria-hidden="true">
              {demo.map((c, i) => <div key={c.slug} data-demo className={s.demoFit}><Image src={c.image} alt="" width={c.w} height={c.h} sizes="420px" draggable={false} loading={i ? 'lazy' : undefined} /></div>)}
            </div>
            <div className={s.emptyUi}>
              {msg && <p ref={alert} className={s.alert} id={`e-${id}`} role="alert">{msg}</p>}
              <div className={s.emptyBtns}>
                <button type="button" data-first className="btn clar" onClick={() => input.current?.click()} aria-describedby={msg ? `e-${id} ${id}-h` : `${id}-h`}><Camera size={21} /><span>{pending ? t('Se deschide…') : t('Încarcă poza')}</span></button>
                <button type="button" className={`btn clar ${s.shoot}`} onClick={() => shot.current?.click()}><span>{t('Fă o poză')}</span></button>
              </div>
              <p id={`${id}-h`}><span className={s.mouse}>{t('Trage-o aici, lipește-o sau alege-o. Până la {max} poze.', { max: MAX_PHOTOS })}</span><span className={s.touch}>{t('Alege o poză sau fă una acum. Până la {max} poze.', { max: MAX_PHOTOS })}</span></p>
            </div>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.blur} src={photo.url} alt="" aria-hidden="true" />
            <div className={s.fitBox}>
              <div className={s.fit} style={{ '--ar': photo.w / photo.h } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={photo.id} className={s.img} src={photo.url} alt={t('Poza ta {n}', { n: at + 1 })} draggable={false} />
                <span className={s.scanBox} aria-hidden="true"><i className={s.scan} /></span>
              </div>
            </div>
            <div className={s.top}>
              <span className={`glass inchis ${s.hint}`}>{t('Poza {n} din {max}', { n: at + 1, max: photos.length })}</span>
              <button type="button" className="rotund clar" onClick={remove} aria-label={t('Scoate poza')}><Trash size={19} /></button>
            </div>
            {msg && <p ref={alert} className={s.alert} id={`e-${id}`} role="alert">{msg}</p>}
            <div className={`glass inchis ${s.dock}`}>
              <ul className={s.film}>
                {photos.map((p, i) => (
                  <li key={p.id} data-photo><button type="button" data-first={i === 0 || undefined} aria-current={p.id === photo.id} aria-label={t('Poza {n}', { n: i + 1 })} onClick={() => { setCur(p.id); setErr(null) }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" draggable={false} /></button></li>
                ))}
                {Array.from({ length: pending }, (_, i) => <li key={`b${i}`} className={s.wait} />)}
                {photos.length + pending < MAX_PHOTOS && <li><button type="button" className={s.add} onClick={() => input.current?.click()} aria-label={t('Adaugă încă o poză')}><Plus size={20} /></button></li>}
              </ul>
            </div>
          </>
        )}
        {over && <div className={s.dropHere}>{t('Lasă poza aici')}</div>}
      </div>

      {/* fișa */}
      <div className={s.sheet}>
        <div className={s.sheetHead}><h3>{t('Fișa tortului')}</h3><span>{photos.length ? t('{n} din {max} poze', { n: photos.length, max: MAX_PHOTOS }) : t('Nicio poză încă')}</span></div>

        <div className={s.row}>
          <span className={s.lab} id={`${id}-kg`}>{t('Greutate')}</span>
          <div className={s.step} role="group" aria-labelledby={`${id}-kg`}>
            <button type="button" className="rotund" onClick={() => touch({ weight: wi <= 0 ? '' : requestWeights[wi - 1] })} disabled={wi < 0} aria-label={t('Mai puțin')}><Minus size={18} /></button>
            <output aria-live="polite"><b>{wi < 0 ? t('Mă sfătuiți voi') : kg(Number(r.weight))}</b>{wi >= 0 && <small>{portions(Number(r.weight))}</small>}</output>
            <button type="button" className="rotund" onClick={() => touch({ weight: requestWeights[Math.min(requestWeights.length - 1, wi + 1)] })} disabled={wi === requestWeights.length - 1} aria-label={t('Mai mult')}><Plus size={18} /></button>
          </div>
        </div>

        <div className={s.group}>
          <span className={s.lab} id={`${id}-gu`}>{t('Gust')}</span>
          <div className={s.flavs} role="group" aria-labelledby={`${id}-gu`}>
            <button type="button" aria-pressed={!r.flavour} onClick={() => touch({ flavour: '' })}><i className={s.any}>?</i><span>{t('Mă sfătuiți')}</span></button>
            {flavours.map((f) => <button type="button" key={f.id} aria-pressed={r.flavour === f.id} onClick={() => touch({ flavour: f.id })}><i><Image src={f.image} alt="" width={120} height={120} sizes="72px" /></i><span>{t(f.name)}</span></button>)}
          </div>
        </div>

        <div className="camp"><label htmlFor={`${id}-tx`}>{t('Text pe tort')}</label><input id={`${id}-tx`} value={r.text} maxLength={MAX_CAKE_TEXT} placeholder={t('La mulți ani, Ana!')} autoComplete="off" onChange={(e) => touch({ text: e.target.value })} /></div>
        <div className="camp"><label htmlFor={`${id}-de`}>{t('Altceva de știut')}</label><textarea id={`${id}-de`} value={r.description} maxLength={900} placeholder={t('Ce vrei altfel decât în poză, alergii, ocazia')} onChange={(e) => touch({ description: e.target.value })} /></div>

        {cta && (
          <div className={s.cta}>
            <BtnLink wide href="/comanda?mod=poza">{filled ? t('Continuă precomanda') : t('Comandă fără poză')}</BtnLink>
            <p>{t('Prețul ți-l spunem la telefon, înainte să decizi.')}</p>
          </div>
        )}
      </div>
      <span className="sr" aria-live="polite">{pending ? t('Se pregătește poza.') : say}</span>
    </div>
  )
}
