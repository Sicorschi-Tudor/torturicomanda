'use client'
import { useLang } from '@/i18n/client'
import { cakeBySlug, homeSlugs } from '@/data/torturi'
import { Shelves } from '@/components/shop/Shelves'
import { BtnLink } from '@/components/ui/Btn'
import { SplitTitle } from '@/components/ui/SplitTitle'
import s from './home.module.css'

export function Vitrina() {
  const { t } = useLang()
  return (
    <section className={s.vitrina} aria-labelledby="vitrina-t">
      <div className="wrap">
        <SplitTitle id="vitrina-t" className={s.center}>{t('Din vitrină')}</SplitTitle>
        <div className={s.rand}><Shelves cols={4} cakes={homeSlugs.map((x) => cakeBySlug[x])} /></div>
        <div className={s.dupa}><BtnLink href="/torturi">{t('Vezi toate torturile')}</BtnLink></div>
      </div>
    </section>
  )
}
