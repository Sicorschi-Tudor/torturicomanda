import type { Metadata } from 'next'
import { site } from '@/config/site'

export const metadata: Metadata = { title: 'Datele tale', alternates: { canonical: '/confidentialitate' } }

const blocks: [string, string][] = [
  ['Ce date cerem', 'Numele, prenumele, telefonul, ziua și ora dorite, adresa (doar pentru livrare), mențiunile și pozele pe care alegi să le trimiți. La „Sunați-mă” cerem doar numele și telefonul.'],
  ['De ce', 'Ca să te sunăm, să pregătim comanda și să o predăm. Nu le folosim pentru reclame și nu le vindem.'],
  ['Unde ajung', 'Comanda și pozele sunt trimise echipei noastre prin Telegram. Din poze scoatem datele ascunse, cum ar fi locul în care au fost făcute. Site-ul nu păstrează o bază de date cu clienți.'],
  ['Ce rămâne în browserul tău', 'Coșul, pozele, notele de pe ele și ce ai completat în formular (până închizi fila) și datele de contact completate ultima dată, ca să nu le scrii din nou. Le poți șterge oricând, golind datele site-ului din browser. Nu folosim cookie-uri de urmărire.'],
  ['Drepturile tale', `Poți cere oricând să îți spunem ce date avem, să le corectăm sau să le ștergem. Scrie la ${site.email} sau sună la ${site.phone}.`],
]
export default function Page() {
  return (
    <main id="continut" className="wrap" style={{ padding: 'clamp(140px,14vw,210px) var(--gutter) var(--sect)', maxWidth: 980 }}>
      <h1 style={{ marginBottom: 48 }}>Datele tale</h1>
      <div style={{ display: 'grid', gap: 34 }}>
        {blocks.map(([t, d]) => (
          <section key={t}>
            <h2 style={{ fontFamily: 'var(--font-text)', fontWeight: 600, fontSize: 'var(--t-3)', lineHeight: 1.3, letterSpacing: 0, marginBottom: 8 }}>{t}</h2>
            <p style={{ maxWidth: '64ch', color: 'var(--text-2)' }}>{d}</p>
          </section>
        ))}
      </div>
    </main>
  )
}
