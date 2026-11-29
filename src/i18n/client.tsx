'use client'
import { createContext, useContext, useMemo } from 'react'
import { usePathname } from 'next/navigation'
import { barePath, dayMonth, kg, lei, localPath, longDate, monthName, portionsText, tr, trn, weekShort, type Lang, type Vars } from '.'

const Ctx = createContext<Lang>('ro')
export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <Ctx.Provider value={lang}>{children}</Ctx.Provider>

export function useLang() {
  const lang = useContext(Ctx)
  return useMemo(() => ({
    lang,
    t: (s: string, v?: Vars) => tr(lang, s, v),
    tn: (n: number, one: string, many: string, v?: Vars) => trn(lang, n, one, many, v),
    href: (p: string) => localPath(lang, p),
    lei: (n: number) => lei(lang, n),
    kg: (n: number) => kg(lang, n),
    portions: (n: number) => portionsText(lang, n),
    date: (iso: string) => longDate(lang, iso),
    dayMonth: (d: Date) => dayMonth(lang, d),
    month: (m: number) => monthName(lang, m),
    week: weekShort[lang],
  }), [lang])
}
/** adresa curentă fără prefixul limbii */
export const useBarePath = () => barePath(usePathname())
