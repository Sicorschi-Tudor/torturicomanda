import { Studio } from '@/components/studio/Studio'
import { SplitTitle } from '@/components/ui/SplitTitle'
import s from './home.module.css'

export function Atelier() {
  return (
    <section className={s.atelier} aria-labelledby="atelier-t">
      <div className="wrap">
        <div className={s.head}>
          <SplitTitle id="atelier-t">Fă-ți singur tortul</SplitTitle>
          <p className={s.lead}>Pornești de la un tort adevărat, fotografiat. Îi schimbi culoarea, scrii ce vrei și muți decorul cu degetul.</p>
        </div>
      </div>
      <div className={s.studioWrap}><Studio /></div>
    </section>
  )
}
