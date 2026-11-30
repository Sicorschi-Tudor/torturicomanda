'use client'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { flavours } from '@/data/gusturi'
import { site } from '@/config/site'
import { useLang } from '@/i18n/client'
import { isSelectable, parseISO, slotsFor } from '@/lib/dates'
import { describeItem } from '@/lib/describe'
import { cartTotal, deliveryFee, itemPrice, leadDays } from '@/lib/price'
import { gsap, reduced } from '@/lib/gsap'
import type { OrderForm, Zone } from '@/lib/types'
import { hydrate } from '@/lib/storage'
import { validateForm, validateRequest, type FormErrors } from '@/lib/validate'
import { useCart } from '@/store/cart'
import { useRequest } from '@/store/request'
import { Composer } from '@/components/poza/Composer'
import { Btn, BtnLink } from '@/components/ui/Btn'
import { Camera, Chevron } from '@/components/ui/icons'
import { PhotoDrop } from '@/components/ui/PhotoDrop'
import { Price } from '@/components/ui/Price'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { TLink, useGlaze } from '@/components/shell/Glaze'
import { Calendar } from './Calendar'
import { Done, type DoneProps } from './Done'
import s from './checkout.module.css'

const blank: OrderForm = { firstName: '', lastName: '', phone: '', date: '', slot: '', method: 'ridicare', zone: 'chisinau', address: '', notes: '' }
const KEY = 'chocotort-client'
const DRAFT = 'chocotort-ciorna'
const REF = 'chocotort-ref'
const SENT = 'chocotort-gata'
/** numărul încercării: rămâne același până ajunge comanda, chiar dacă pagina se reîncarcă */
const orderRef = () => {
  try {
    const old = sessionStorage.getItem(REF)
    if (old) return old
    const id = crypto.randomUUID?.() ?? ''
    sessionStorage.setItem(REF, id)
    return id
  } catch { return '' }
}
/** doar o poză sau câteva cuvinte înseamnă că vrea tortul; o greutate atinsă din greșeală, nu */
const filled = (r: { photos: unknown[]; description: string; text: string }) => r.photos.length > 0 || !!(r.description.trim() || r.text.trim())

function Err({ k, err }: { k: string; err: FormErrors }) {
  const { t } = useLang()
  const m = err[k as keyof FormErrors]
  return m ? <span className="eroare" id={`e-${k}`} role="alert">{t(m)}</span> : null
}

/** are sens să vorbim de zile libere doar dacă există */
const hasClosed = site.closedDates.length > 0 || Object.values(site.hours).some((h) => !h)

export function Checkout() {
  const { items, clear, setQty, remove } = useCart()
  const params = useSearchParams()
  const { t, tn, lang, href, lei, kg, date } = useLang()
  const { lenis } = useGlaze()
  const [mounted, setMounted] = useState(false)
  const [mode, setMode] = useState(false)
  const [f, setF] = useState<OrderForm>(blank)
  const [err, setErr] = useState<FormErrors>({})
  const [fail, setFail] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [hp, setHp] = useState('')
  const [done, setDone] = useState<DoneProps | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const req = useRequest()
  const { photos, pending } = req
  // fără nimic în coș, comanda este după poză
  const only = items.length === 0
  const wants = mode || only
  const lead = leadDays(items, wants)
  const total = cartTotal(items)
  const { chisinau, suburbii, freeFrom } = site.delivery
  const fee = f.method === 'livrare' ? deliveryFee(f.zone, total) ?? 0 : 0
  const left = freeFrom - total

  useEffect(() => {
    hydrate(useCart, true)
    hydrate(useRequest)
    const r = useRequest.getState()
    if (r.on && filled(r)) setMode(true)
    setMounted(true)
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null')
      const x = d ?? JSON.parse(localStorage.getItem(KEY) || '{}')
      const str = (v: unknown) => (typeof v === 'string' ? v : '')
      setF((v) => ({ ...v, firstName: str(x.firstName), lastName: str(x.lastName), phone: str(x.phone), address: str(x.address), notes: str(x.notes), method: x.method === 'livrare' ? 'livrare' : 'ridicare', zone: x.zone === 'suburbii' ? 'suburbii' : 'chisinau', date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '', slot: str(x.slot) }))
    } catch {}
  }, [])
  // o legătură nouă spre pagina asta începe o comandă nouă
  useEffect(() => {
    const g = params.get('gata')
    if (g) {
      try {
        const d = JSON.parse(sessionStorage.getItem(SENT) || 'null')
        if (d?.id === g) setDone((x) => x ?? d)
      } catch {}
      return
    }
    setDone(null)
    if (params.get('mod') === 'poza') setMode(true)
  }, [params])
  useEffect(() => {
    if (!mounted || done) return
    try { sessionStorage.setItem(DRAFT, JSON.stringify(f)) } catch {}
  }, [f, mounted, done])

  // dacă se schimbă comanda, ziua aleasă poate să nu mai fie bună
  useEffect(() => {
    if (!mounted || !f.date) return
    if (!isSelectable(parseISO(f.date), lead)) {
      setF((v) => ({ ...v, date: '', slot: '' }))
      setErr((e) => ({ ...e, date: tn(lead, 'Ce ai ales are nevoie de o zi. Alege din nou ziua.', 'Ce ai ales are nevoie de {n} zile. Alege din nou ziua.') }))
    } else if (f.slot && !slotsFor(f.date).includes(f.slot)) setF((v) => ({ ...v, slot: '' }))
  }, [lead, mounted, f.date, f.slot, tn])
  // ce s-a completat între timp nu mai e greșit
  const desc = req.description
  useEffect(() => {
    setErr(({ description: _d, photos: _p, ...rest }) => rest)
    setFail(null)
  }, [photos.length, desc])

  const up = (p: Partial<OrderForm>) => {
    setF((v) => ({ ...v, ...p }))
    setErr((e) => { const n = { ...e }; for (const k of Object.keys(p)) delete n[k as keyof OrderForm]; return n })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy || pending) return
    setFail(null)
    const v = { ...(wants ? validateRequest(req, photos.length) : {}), ...validateForm(f) }
    setErr(v)
    if (Object.keys(v).length) return focusFirst(v)
    setBusy(true)
    try {
      // pozele pleacă exact cum se văd pe ecran, nimic nu se desenează pe ele
      const list = photos.map((p) => p.url)
      const request = wants ? { description: req.description, weight: req.weight, flavour: req.flavour, text: req.text } : undefined
      const r = await fetch('/api/comanda', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({ ref: orderRef(), lang, form: f, items, request, photos: list, adresa2: hp }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.id) {
        if (j.errors) { setErr(j.errors); focusFirst(j.errors) }
        throw new Error(t(j.error || `Nu am putut trimite comanda. Încearcă din nou sau sună la ${site.phone}.`))
      }
      try {
        localStorage.setItem(KEY, JSON.stringify({ firstName: f.firstName, lastName: f.lastName, phone: f.phone, address: f.address }))
        sessionStorage.removeItem(DRAFT)
        sessionStorage.removeItem(REF)
        // o reîncărcare arată tot confirmarea, nu formularul gol
        sessionStorage.setItem(SENT, JSON.stringify({ id: j.id, total: j.total, fee: j.fee, form: f, request: wants, photos: [] }))
      } catch {}
      setDone({ id: j.id, total: j.total, fee: j.fee, form: f, request: wants, photos: list })
      history.replaceState(null, '', href(`/comanda?gata=${encodeURIComponent(j.id)}`))
      setMode(false)
      setF((x) => ({ ...x, date: '', slot: '', notes: '' }))
      clear()
      req.reset()
      lenis() ? lenis()!.scrollTo(0, { immediate: true, force: true }) : scrollTo({ top: 0 })
    } catch (x) {
      const n = (x as Error).name
      setFail(
        n === 'TimeoutError' || n === 'AbortError' ? t('Trimiterea durează prea mult. Încearcă încă o dată sau sună la {tel}.', { tel: site.phone })
          : x instanceof TypeError ? t('Conexiunea s-a întrerupt. Verifică internetul și încearcă încă o dată sau sună la {tel}.', { tel: site.phone })
            : (x as Error).message,
      )
      if (!reduced()) gsap.fromTo('[data-submit]', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.4,.25)' })
    } finally {
      setBusy(false)
    }
  }

  const reveal = (el: HTMLElement | null | undefined, block: 'center' | 'start' = 'center') => {
    if (!el) return
    const l = lenis()
    if (l) l.scrollTo(el, { offset: block === 'start' ? -120 : -innerHeight * 0.36, duration: 0.9, force: true })
    else el.scrollIntoView({ block })
  }
  const focusFirst = (v: FormErrors) => {
    const order = ['photos', 'description', 'firstName', 'lastName', 'phone', 'date', 'slot', 'address']
    const k = order.find((x) => x in v) ?? Object.keys(v)[0]
    requestAnimationFrame(() => {
      const el = root.current?.querySelector<HTMLElement>(`[data-f="${k}"]`) ?? root.current?.querySelector<HTMLElement>('[data-f="photos"]')
      // la poze, mesajul stă chiar pe vizor, lângă buton
      reveal(k === 'photos' || k === 'description' ? document.getElementById('e-poze') ?? el : el, 'center')
      el?.querySelector<HTMLElement>('[data-first],input:not([type=file]),textarea,button[tabindex="0"],button:not([disabled])')?.focus({ preventScroll: true })
    })
  }
  const wantPhoto = () => {
    setMode(true)
    req.set({ on: true })
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById('c0')
      reveal(el?.parentElement, 'start')
      el?.focus({ preventScroll: true })
    }))
  }

  if (done) return <Done {...done} />
  if (!mounted) return <div style={{ minHeight: '100svh' }} />
  const slots = f.date ? slotsFor(f.date) : []
  const d = (k: keyof FormErrors) => (err[k] ? `e-${k}` : undefined)

  return (
    <div ref={root} className={s.root}>
      <div className="wrap">
        <div className={s.top}>
          <SplitTitle as="h1" key={String(only)}>{only ? t('Tort după poza ta') : t('Precomanda ta')}</SplitTitle>
          {only && <div className={s.intro}><p>{t('Arată-ne tortul care ți-a plăcut. Te sunăm cu prețul și detaliile, apoi decizi.')}</p><BtnLink small tone="lumina" href="/torturi">{t('Alege din vitrină')}</BtnLink></div>}
        </div>

        {wants && (
          <section className={s.poza} aria-labelledby="c0" data-f="photos" inert={busy}>
            <div className={s.secHead}>
              <h2 id="c0" tabIndex={-1}>{only ? t('Poza și detaliile') : t('Tortul după poză')}</h2>
              {!only && <button type="button" className={s.text} onClick={() => { setMode(false); req.set({ on: false }); history.replaceState(null, '', href('/comanda')) }}>{t('Renunță la tortul după poză')}</button>}
            </div>
            <Composer id="poze" paste invalid={t(err.photos || err.description || '')} />
          </section>
        )}

        <div className={s.grid}>
          <form className={s.form} onSubmit={submit} noValidate>
            <section aria-labelledby="c1" inert={busy}>
              <h2 id="c1">{t('Pe cine sunăm')}</h2>
              <div className={s.body}>
                <div className={s.two}>
                  <div className="camp" data-f="firstName"><label htmlFor="fn">{t('Prenume')}</label><input id="fn" autoComplete="given-name" value={f.firstName} maxLength={60} onChange={(e) => up({ firstName: e.target.value })} aria-invalid={!!err.firstName} aria-describedby={d('firstName')} /><Err k="firstName" err={err} /></div>
                  <div className="camp" data-f="lastName"><label htmlFor="ln">{t('Nume')}</label><input id="ln" autoComplete="family-name" value={f.lastName} maxLength={60} onChange={(e) => up({ lastName: e.target.value })} aria-invalid={!!err.lastName} aria-describedby={d('lastName')} /><Err k="lastName" err={err} /></div>
                </div>
                <div className="camp" data-f="phone"><label htmlFor="ph">{t('Telefon')}</label><input id="ph" type="tel" inputMode="tel" autoComplete="tel" placeholder="069 123 456" value={f.phone} maxLength={24} onChange={(e) => up({ phone: e.target.value })} aria-invalid={!!err.phone} aria-describedby={d('phone')} /><Err k="phone" err={err} /></div>
                <input className="sr" tabIndex={-1} aria-hidden="true" autoComplete="off" name="adresa2" value={hp} onChange={(e) => setHp(e.target.value)} />
              </div>
            </section>

            <section aria-labelledby="c2" inert={busy}>
              <h2 id="c2">{t('Pentru când')}</h2>
              <div className={s.body}>
                <p className={s.note}>{only ? tn(lead, 'Avem nevoie de o zi ca să vorbim și să-l pregătim.', 'Avem nevoie de {n} zile ca să vorbim și să-l pregătim.') : tn(lead, 'Avem nevoie de o zi pentru ce ai comandat.', 'Avem nevoie de {n} zile pentru ce ai comandat.')} {hasClosed && t('Zilele în care nu lucrăm sunt estompate.')}</p>
                <div data-f="date"><Calendar key={lead} value={f.date} lead={lead} onChange={(x) => up({ date: x, slot: slotsFor(x).includes(f.slot) ? f.slot : '' })} invalid={!!err.date} /><Err k="date" err={err} /></div>
                {f.date && (
                  <div data-f="slot" className={s.slots}>
                    <span className="eticheta">{t('{d}, la ce oră?', { d: date(f.date) })}</span>
                    <div role="group" aria-label={t('Interval orar')}>{slots.map((x) => <button type="button" key={x} aria-pressed={f.slot === x} onClick={() => up({ slot: x })}>{x}</button>)}</div>
                    <Err k="slot" err={err} />
                  </div>
                )}
              </div>
            </section>

            <section aria-labelledby="c3" inert={busy}>
              <h2 id="c3">{t('Cum ajunge la tine')}</h2>
              <div className={s.body}>
                <div className={s.method} role="radiogroup" aria-labelledby="c3">
                  {([['ridicare', 'Îl ridic eu', site.address], ['livrare', 'Livrare', '']] as const).map(([id, n, x]) => (
                    <label key={id} data-on={f.method === id}><input type="radio" className="sr" name="m" checked={f.method === id} onChange={() => up({ method: id })} /><i aria-hidden="true" /><b>{t(n)}</b><small>{x ? t(x) : t('{a} în Chișinău, {b} în suburbii, gratuită de la {c}', { a: lei(chisinau), b: lei(suburbii), c: lei(freeFrom) })}</small></label>
                  ))}
                </div>
                {f.method === 'livrare' && (
                  <div className={s.zone}>
                    <span className="eticheta" id="c3z">{t('Unde livrăm')}</span>
                    <div className={s.method} role="radiogroup" aria-labelledby="c3z">
                      {([['chisinau', 'Chișinău', chisinau], ['suburbii', 'Suburbiile Chișinăului', suburbii]] as [Zone, string, number][]).map(([id, n, p]) => (
                        <label key={id} data-on={f.zone === id}><input type="radio" className="sr" name="z" checked={f.zone === id} onChange={() => up({ zone: id })} /><i aria-hidden="true" /><b>{t(n)}</b><small>{left <= 0 ? t('gratuită') : lei(p)}</small></label>
                      ))}
                    </div>
                    <p className={s.note}>{left <= 0 ? t('De la {p}, livrarea e gratuită.', { p: lei(freeFrom) }) : wants ? t('Dacă toată comanda ajunge la {p}, livrarea e gratuită.', { p: lei(freeFrom) }) : t('Încă {p} și livrarea e gratuită.', { p: lei(left) })}</p>
                  </div>
                )}
                {f.method === 'livrare' && <div className="camp" data-f="address"><label htmlFor="ad">{t('Adresa')}</label><input id="ad" autoComplete="street-address" value={f.address} maxLength={160} onChange={(e) => up({ address: e.target.value })} aria-invalid={!!err.address} aria-describedby={d('address')} /><Err k="address" err={err} /></div>}
                <div className="camp"><label htmlFor="no">{t('Mențiuni')} <span className={s.opt}>{t('(opțional)')}</span></label><textarea id="no" value={f.notes} maxLength={600} placeholder={t('Alergii, un detaliu important, cum te găsim')} onChange={(e) => up({ notes: e.target.value })} /></div>
              </div>
            </section>

            {!wants && (
              <section aria-labelledby="c4" inert={busy}>
                <h2 id="c4">{t('Ai o poză?')}</h2>
                <div className={s.body}>
                  <p className={s.note}>{t('O idee de decor, un desen, invitația de la eveniment. Ajunge la noi odată cu precomanda.')}</p>
                  <div data-f="photos"><PhotoDrop id="poze" paste invalid={!!err.photos} /><Err k="photos" err={err} /></div>
                  <button type="button" className={s.also} onClick={wantPhoto}><i><Camera size={21} /></i><span><b>{t('Vreau și un tort după poză')}</b><small>{t('Pe lângă ce am în coș, cu preț stabilit la telefon')}</small></span><Chevron size={20} /></button>
                </div>
              </section>
            )}

            <div className={s.send} data-submit>
              {fail && <p className={s.fail} role="alert">{fail}</p>}
              <Btn wide disabled={busy || pending > 0}>{busy ? t('Se trimite…') : pending ? t('Se pregătesc pozele…') : t('Trimite precomanda')}</Btn>
              <p className={s.note}>{t('Nu plătești nimic acum. Trimițând, ești de acord să folosim datele doar pentru această comandă.')} <TLink href="/confidentialitate">{t('Detalii')}</TLink></p>
            </div>
          </form>

          <aside className={s.sum} aria-label={t('Ce ai comandat')} inert={busy}>
            <ul>
              {wants && (
                <li>
                  <div className={s.pic} data-photo={photos.length > 0}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {photos[0] ? <img src={photos[0].url} alt="" draggable={false} /> : <Camera size={30} />}
                    {photos.length > 1 && <em>+{photos.length - 1}</em>}
                  </div>
                  <div className={s.it}>
                    <strong>{t('Tort după poza ta')}</strong>
                    <span>{[req.weight && kg(Number(req.weight)), t(flavours.find((x) => x.id === req.flavour)?.name ?? '')].filter(Boolean).join(', ') || t('Greutatea și gustul le alegem împreună')}</span>
                    {req.text.trim() && <span>„{req.text.trim()}”</span>}
                    {req.description.trim() && <span className={s.clip}>{req.description.trim()}</span>}
                    <b className={s.tbd}>{t('Preț la telefon')}</b>
                  </div>
                </li>
              )}
              {items.map((i) => {
                const x = describeItem(i)
                return (
                  <li key={i.key}>
                    <div className={s.pic}>{x.image && <Image src={x.image} alt="" width={220} height={220} sizes="110px" />}</div>
                    <div className={s.it}>
                      <strong>{t(x.title)}</strong>
                      <span>{kg(x.weight)}, {t(x.flavour)}</span>
                      {x.message && <span>„{x.message}”</span>}
                      <div className={s.itRow}>
                        <label><span className="sr">{t('Cantitate')}</span><select value={i.qty} onChange={(e) => setQty(i.key, Number(e.target.value))}>{Array.from({ length: Math.max(10, i.qty) }, (_, k) => <option key={k + 1} value={k + 1}>{t('{n} buc.', { n: k + 1 })}</option>)}</select></label>
                        <button type="button" className={s.text} onClick={() => remove(i.key)} aria-label={t('Scoate {name}', { name: t(x.title) })}>{t('Scoate')}</button>
                        <b>{lei(itemPrice(i) * i.qty)}</b>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            {!wants && photos.length > 0 && <p className={s.attach}><Camera size={18} />{tn(photos.length, 'O poză atașată', '{n} poze atașate')}</p>}
            {f.method === 'livrare' && (
              <dl className={s.rows}>
                {!only && <div><dt>{wants ? t('Din vitrină') : t('Torturi')}</dt><dd>{lei(total)}</dd></div>}
                <div><dt>{t('Livrare, {z}', { z: t(f.zone === 'suburbii' ? 'suburbii' : 'Chișinău') })}</dt><dd>{fee ? lei(fee) : t('gratuită')}</dd></div>
              </dl>
            )}
            {!only && <div className={s.tot}><span>{wants ? t('Estimativ, fără tortul după poză') : t('Total estimativ')}</span><Price value={total + fee} className={s.totV} /></div>}
            <p className={s.note}>{t('Prețul final îl confirmăm la telefon.')}</p>
          </aside>
        </div>
      </div>
    </div>
  )
}
