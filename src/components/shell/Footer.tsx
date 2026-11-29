import { dayNames, site } from '@/config/site'
import { TLink } from './Glaze'
import { nav } from './nav'
import s from './footer.module.css'

export function Footer() {
  const order = [1, 2, 3, 4, 5, 6, 0]
  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.cols}>
          <div>
            <h2>Atelier</h2>
            <p>{site.address}</p>
            <p><a href={`tel:${site.phoneRaw}`}>{site.phone}</a></p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <nav aria-label="Subsol">
            <h2>Pagini</h2>
            <ul>{nav.map((n) => <li key={n.href}><TLink href={n.href}>{n.label}</TLink></li>)}</ul>
          </nav>
          <div>
            <h2>Ne găsești</h2>
            <ul>{site.social.map((x) => <li key={x.label}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></li>)}</ul>
          </div>
          <div>
            <h2>Program</h2>
            <dl className={s.hours}>
              {order.map((d) => {
                const h = site.hours[d]
                return <div key={d}><dt>{dayNames[d]}</dt><dd>{h ? `${h[0]}–${h[1]}` : 'închis'}</dd></div>
              })}
            </dl>
          </div>
        </div>
      </div>
      <div className={`wrap ${s.legal}`}>
        <span>© {new Date().getFullYear()} {site.name}</span>
        <TLink href="/confidentialitate">Datele tale</TLink>
      </div>
    </footer>
  )
}
