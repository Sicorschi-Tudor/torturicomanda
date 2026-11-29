import { Composer } from '@/components/poza/Composer'
import { SplitTitle } from '@/components/ui/SplitTitle'
import s from './poza.module.css'

export function Poza({ id = 'poza' }: { id?: string }) {
  return (
    <section className={s.root} aria-labelledby={`${id}-t`}>
      <div className="wrap">
        <div className={s.head}>
          <SplitTitle id={`${id}-t`}>Vrei unul ca în poză?</SplitTitle>
          <p>Încarcă poza, atinge locurile pe care le vrei altfel și scrie cum. Cofetarul primește poza cu notele tale pe ea, apoi te sunăm cu prețul.</p>
        </div>
        <Composer id={id} cta />
      </div>
    </section>
  )
}
