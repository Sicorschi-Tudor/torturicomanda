'use client'
import { useLang } from '@/i18n/client'
import { Composer } from '@/components/poza/Composer'
import { SplitTitle } from '@/components/ui/SplitTitle'
import s from './poza.module.css'

export function Poza({ id = 'poza' }: { id?: string }) {
  const { t } = useLang()
  return (
    <section className={s.root} aria-labelledby={`${id}-t`}>
      <div className="wrap">
        <div className={s.head}>
          <SplitTitle id={`${id}-t`}>{t('Vrei un tort ca în poză?')}</SplitTitle>
          <p>{t('Încarcă poza, atinge locurile pe care le vrei altfel și scrie cum. Cofetarul primește poza cu notele tale pe ea, apoi te sunăm cu prețul.')}</p>
        </div>
        <Composer id={id} cta paste />
      </div>
    </section>
  )
}
