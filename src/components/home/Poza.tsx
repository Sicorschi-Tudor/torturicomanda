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
          <p>{t('Încarcă poza, alege greutatea și gustul și scrie ce text vrei pe tort. Te sunăm cu prețul, apoi decizi.')}</p>
        </div>
        <Composer id={id} cta paste />
      </div>
    </section>
  )
}
