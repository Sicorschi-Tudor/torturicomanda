import Image from 'next/image'
import type { ReactNode } from 'react'
import { cakeBySlug } from '@/data/torturi'
import { flavourById } from '@/data/gusturi'
import { dayMonth, type Lang } from '@/i18n'
import { UPDATED, nb, pick } from '@/content/facts'
import type { Head } from '@/content/pagini'
import type { Crumb } from '@/lib/jsonld'
import { cuts, roundPoly } from '@/lib/wedge'
import { TLink } from '@/components/shell/Glaze'
import { SplitTitle } from '@/components/ui/SplitTitle'
import { ArrowUpRight } from '@/components/ui/icons'
import type { QA } from '@/content/faq'
import s from './pagini.module.css'

/** Capul unei pagini de text: firul de navigare, titlul, răspunsul pe scurt și un tort pe forma tăiată. */
export function PageHead({ lang, head, trail, cake, flavour, cut = 'urca', updated, children }: { lang: Lang; head: Head; trail: Crumb[]; cake?: string; flavour?: string; cut?: string; updated?: boolean; children?: ReactNode }) {
  const c = cake ? cakeBySlug[cake] : undefined, f = flavour ? flavourById[flavour] : undefined
  const d = new Date(`${UPDATED}T12:00:00`)
  return (
    <header className={s.top}>
      <div className={`wrap ${s.topGrid}`}>
        <div className={s.copy}>
          <nav className={s.crumbs} aria-label={pick(lang, 'Unde ești', 'Вы здесь')}>
            <ol>{trail.map((x, i) => <li key={x.path}>{i < trail.length - 1 ? <TLink href={x.path}>{x.name}</TLink> : <span aria-current="page">{x.name}</span>}</li>)}</ol>
          </nav>
          <SplitTitle as="h1" className={s.h1}>{head.h1}</SplitTitle>
          <p className={s.lead}>{nb(head.lead)}</p>
          {updated && <p className={s.upd}>{pick(lang, 'Actualizat', 'Обновлено')} <time dateTime={UPDATED}>{dayMonth(lang, d)} {d.getFullYear()}</time></p>}
          {children && <div className={s.act}>{children}</div>}
        </div>
        {(c || f) && (
          <div className={s.art} aria-hidden="true" data-light={!!c?.dark}>
            <svg viewBox="0 0 600 600"><path d={roundPoly(cuts[cut], 24)} /></svg>
            <div className={s.artCake}>{c ? <Image src={c.image} alt="" width={c.w} height={c.h} priority sizes="(max-width: 980px) 70vw, 36vw" style={{ height: `${c.scale * 100}%` }} /> : <Image src={f!.image} alt="" width={f!.w} height={f!.h} priority sizes="(max-width: 980px) 70vw, 36vw" style={{ height: '78%' }} />}</div>
          </div>
        )}
      </div>
    </header>
  )
}

/** O secțiune: titlul în stânga, textul în dreapta; `wide` = pe toată lățimea. */
export function Sec({ id, title, wide, children }: { id: string; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={s.sec} aria-labelledby={`${id}-t`}>
      <div className="wrap">
        <div className={wide ? s.wide : s.secGrid}>
          <h2 id={`${id}-t`}>{title}</h2>
          <div className={s.body}>{children}</div>
        </div>
      </div>
    </section>
  )
}
export const Text = ({ children }: { children: ReactNode }) => <div className={s.text}>{children}</div>
export function Paras({ items }: { items: string[] }) {
  return <Text>{items.map((x) => <p key={x}>{nb(x)}</p>)}</Text>
}
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return <dl className={s.facts}>{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{typeof v === 'string' ? nb(v) : v}</dd></div>)}</dl>
}
export function Chips({ items }: { items: string[] }) {
  return <ul className={s.chips}>{items.map((x) => <li key={x}>{x}</li>)}</ul>
}
export function Faq({ items }: { items: QA[] }) {
  return (
    <div className={s.faq}>
      {items.map((x) => <details key={x.id} id={`q-${x.id}`}><summary><h3>{nb(x.q)}</h3><i aria-hidden="true" /></summary><p>{nb(x.a)}</p></details>)}
    </div>
  )
}
export function Links({ items }: { items: { href: string; name: string; text: string }[] }) {
  return <nav className={s.links}>{items.map((x) => <TLink key={x.href} href={x.href}><b>{x.name}</b><span>{nb(x.text)}</span><ArrowUpRight size={20} /></TLink>)}</nav>
}
export function Table({ caption, head, rows, text, sticky = true, note }: { caption: string; head: string[]; rows: { key: string; cells: ReactNode[] }[]; text?: boolean; sticky?: boolean; note?: string }) {
  return (
    <>
      <div className={s.scroll} role="region" aria-label={caption} tabIndex={0} data-lenis-prevent-touch>
        <table className={s.table} data-text={text || undefined} data-sticky={sticky || undefined}>
          <caption><span>{caption}</span></caption>
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.key}>{r.cells.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
        </table>
      </div>
      {note && <p className={s.small}>{nb(note)}</p>}
    </>
  )
}
export function Ld({ json }: { json: string }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
export { s as pageStyles }
