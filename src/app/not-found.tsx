import { BtnLink } from '@/components/ui/Btn'
export default function NotFound() {
  return (
    <main id="continut" className="wrap" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 24 }}>
      <h1>S-a mâncat pagina asta</h1>
      <p style={{ fontSize: 'var(--t-lead)', maxWidth: '40ch' }}>Adresa nu mai există. Torturile sunt însă la locul lor.</p>
      <BtnLink href="/torturi">Vezi torturile</BtnLink>
    </main>
  )
}
