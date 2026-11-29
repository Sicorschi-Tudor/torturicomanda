import type { Metadata } from 'next'
import { tr, type Lang } from '@/i18n'
import { BtnLink } from '@/components/ui/Btn'

export const lipsaMeta = (lang: Lang): Metadata => ({ title: tr(lang, 'Pagina nu a fost găsită') })
export function LipsaView({ lang }: { lang: Lang }) {
  return (
    <main id="continut" className="wrap" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 24 }}>
      <h1>{tr(lang, 'Pagina nu a fost găsită')}</h1>
      <p style={{ fontSize: 'var(--t-lead)', maxWidth: '40ch' }}>{tr(lang, 'Adresa nu mai există sau a fost scrisă greșit.')}</p>
      <BtnLink href="/torturi">{tr(lang, 'Vezi torturile')}</BtnLink>
    </main>
  )
}
