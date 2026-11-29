'use client'
import { useState } from 'react'
import { site } from '@/config/site'
import { useLang } from '@/i18n/client'
import { normalizePhone } from '@/lib/validate'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { Btn } from '@/components/ui/Btn'
import { ChatLinks, SocialLinks } from '@/components/ui/Chat'
import { Check, Mail, Phone, Pin } from '@/components/ui/icons'
import s from './home.module.css'

/** „Te sunăm noi”: telefonul ajunge tot în Telegram. */
export function Contact() {
  const { t, lang } = useLang()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [hp, setHp] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle')

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const p = normalizePhone(phone)
    if (!p) return setErr('Numărul pare incomplet. Exemplu: 069 123 456.')
    setErr(null)
    setState('busy')
    try {
      const r = await fetch('/api/apel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone: p, lang, adresa2: hp }), signal: AbortSignal.timeout(45_000) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error)
      setState('ok')
    } catch (x) {
      setState('idle')
      setErr(x instanceof TypeError || (x as Error).name === 'TimeoutError' ? `Nu am putut trimite. Verifică internetul sau sună-ne la ${site.phone}.` : (x as Error).message || `Nu am putut trimite. Sună-ne la ${site.phone}.`)
    }
  }

  return (
    <section id="contact" className={s.contact} aria-labelledby="contact-t">
      <div className={`wrap ${s.contactGrid}`}>
        <div>
          <SplitTitle id="contact-t">{t('Ai o idee și nu știi de unde s-o apuci?')}</SplitTitle>
          <p className={s.lead}>{t('Lasă numărul. Te sunăm noi și o lămurim împreună.')}</p>
        </div>
        <div className={s.contactForm}>
          {state === 'ok' ? (
            <p className={s.okMsg} role="status"><i><Check size={22} /></i>{t('Am primit numărul. Te sunăm în programul de lucru.')}</p>
          ) : (
            <form className={s.callForm} onSubmit={send} noValidate>
              <input aria-label={t('Numele tău')} placeholder={t('Numele tău')} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
              <input aria-label={t('Telefon')} placeholder="069 123 456" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!err} maxLength={24} />
              <input className="sr" tabIndex={-1} aria-hidden="true" autoComplete="off" name="adresa2" value={hp} onChange={(e) => setHp(e.target.value)} />
              <Btn disabled={state === 'busy'}>{state === 'busy' ? t('Se trimite…') : t('Sunați-mă')}</Btn>
            </form>
          )}
          {err && <p className={s.errMsg} role="alert">{t(err)}</p>}
          <div className={s.direct}>
            <a className={`btn ${s.tel}`} href={`tel:${site.phoneRaw}`}><Phone size={20} /><span>{site.phone}</span></a>
            <ChatLinks className="btn lumina" size={21} />
          </div>
          <p className={s.where}><a href={site.map} target="_blank" rel="noopener noreferrer"><Pin size={19} />{t(site.address)}</a><span>{t('În fiecare zi')}, {site.hours[1]!.join('–')}</span><span>{t('Comenzi pe site')}: {t('non-stop')}</span><a href={`mailto:${site.email}`}><Mail size={19} />{site.email}</a></p>
          <p className={s.where}><SocialLinks size={19} /></p>
        </div>
      </div>
    </section>
  )
}
