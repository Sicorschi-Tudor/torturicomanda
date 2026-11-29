'use client'
import { site } from '@/config/site'
import { dayName } from '@/i18n'
import { useLang } from '@/i18n/client'
import { ChatLinks, SocialLinks } from '@/components/ui/Chat'
import { TLink } from './Glaze'
import { nav } from './nav'
import s from './footer.module.css'

export function Footer() {
  const { t, lang } = useLang()
  const order = [1, 2, 3, 4, 5, 6, 0]
  const text = (d: number) => { const h = site.hours[d]; return h ? `${h[0]}–${h[1]}` : t('închis') }
  // același program toată săptămâna: un singur rând
  const same = order.every((d) => text(d) === text(1))
  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.cols}>
          <div>
            <h2>{t('Atelier')}</h2>
            <p><a href={site.map} target="_blank" rel="noopener noreferrer">{t(site.address)}</a></p>
            <p><a href={`tel:${site.phoneRaw}`}>{site.phone}</a></p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <nav aria-label={t('Subsol')}>
            <h2>{t('Pagini')}</h2>
            <ul>{nav.map((n) => <li key={n.href}><TLink href={n.href}>{t(n.label)}</TLink></li>)}</ul>
          </nav>
          <div>
            <h2>{t('Scrie-ne')}</h2>
            <div className={s.chat}><ChatLinks /><SocialLinks /></div>
          </div>
          <div>
            <h2>{t('Program')}</h2>
            <dl className={s.hours} data-same={same}>
              {same ? <div><dt>{t('În fiecare zi')}</dt><dd>{text(1)}</dd></div> : order.map((d) => <div key={d}><dt>{dayName(lang, d)}</dt><dd>{text(d)}</dd></div>)}
              <div><dt>{t('Comenzi pe site')}</dt><dd>{t('non-stop')}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <div className={`wrap ${s.legal}`}>
        <span>© {new Date().getFullYear()} {site.name}</span>
        <TLink href="/confidentialitate">{t('Datele tale')}</TLink>
      </div>
    </footer>
  )
}
