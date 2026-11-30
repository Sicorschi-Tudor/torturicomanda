'use client'
import { site } from '@/config/site'
import { label, paths } from '@/content/legaturi'
import { occasions } from '@/data/torturi'
import { dayName } from '@/i18n'
import { useLang } from '@/i18n/client'
import { ChatLinks, SocialLinks } from '@/components/ui/Chat'
import { TLink } from './Glaze'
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
            <p className={s.titlu}>{t('Atelier')}</p>
            <p><a href={site.map} target="_blank" rel="noopener noreferrer">{t(site.address)}</a></p>
            <p><a href={`tel:${site.phoneRaw}`}>{site.phone}</a></p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <nav aria-label={t('Subsol')}>
            <p className={s.titlu}>{t('Torturi')}</p>
            <ul>{([['torturi', '/torturi'], ...occasions.map((o) => [o.id, `/torturi/${o.path}`]), ['botez', paths.botez]] as [string, string][]).map(([id, href]) => <li key={id}><TLink href={href}>{id === 'torturi' ? t('Toate torturile') : id === 'botez' ? label(lang, 'botez') : t(occasions.find((o) => o.id === id)!.name)}</TLink></li>)}</ul>
          </nav>
          <nav aria-label={t('De știut')}>
            <p className={s.titlu}>{t('De știut')}</p>
            <ul>{(['preturi', 'gusturi', 'livrare', 'poza', 'cate-kg', 'mesaje', 'intrebari', 'contact'] as const).map((id) => <li key={id}><TLink href={paths[id]}>{label(lang, id)}</TLink></li>)}</ul>
          </nav>
          <div>
            <p className={s.titlu}>{t('Scrie-ne')}</p>
            <div className={s.chat}><ChatLinks /><SocialLinks /></div>
          </div>
          <div>
            <p className={s.titlu}>{t('Program')}</p>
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
