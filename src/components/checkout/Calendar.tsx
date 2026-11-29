'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '@/i18n/client'
import { addDays, isSelectable, maxDate, minDate, parseISO, toISO, todayInChisinau } from '@/lib/dates'
import { Chevron, ChevronL } from '@/components/ui/icons'
import s from './checkout.module.css'

export function Calendar({ value, lead, onChange, invalid }: { value: string; lead: number; onChange: (v: string) => void; invalid?: boolean }) {
  const { t, date, month, week } = useLang()
  const min = useMemo(() => minDate(lead), [lead])
  const [view, setView] = useState(() => { const d = value && isSelectable(parseISO(value), lead) ? parseISO(value) : min; return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [focus, setFocus] = useState(() => value || toISO(min))
  const grid = useRef<HTMLDivElement>(null)
  const move = useRef(false)
  const today = toISO(todayInChisinau())
  const start = addDays(view, -((view.getDay() + 6) % 7))
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))
  // mereu o zi la care se ajunge cu Tab, chiar dacă cea aleasă nu mai e bună
  const shown = days.map(toISO)
  const stop = shown.includes(focus) && isSelectable(parseISO(focus), lead) ? focus : shown.find((x) => isSelectable(parseISO(x), lead) && parseISO(x).getMonth() === view.getMonth())
  const prevOk = view > new Date(min.getFullYear(), min.getMonth(), 1)
  const nextOk = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= maxDate()

  useEffect(() => {
    if (!move.current) return
    move.current = false
    grid.current?.querySelector<HTMLElement>(`[data-d="${focus}"]`)?.focus()
  }, [focus, view])

  const key = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!step) return
    e.preventDefault()
    // sare peste zilele în care nu se poate
    let d = addDays(parseISO(stop ?? focus), step)
    while (d >= min && d <= maxDate() && !isSelectable(d, lead)) d = addDays(d, step)
    if (d < min || d > maxDate()) return
    move.current = true
    setFocus(toISO(d))
    if (d.getMonth() !== view.getMonth()) setView(new Date(d.getFullYear(), d.getMonth(), 1))
  }

  return (
    <div className={s.cal} data-invalid={invalid}>
      <div className={s.calHead}>
        <button type="button" className="rotund" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} disabled={!prevOk} aria-label={t('Luna anterioară')}><ChevronL /></button>
        <strong aria-live="polite">{month(view.getMonth())} {view.getFullYear()}</strong>
        <button type="button" className="rotund" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} disabled={!nextOk} aria-label={t('Luna următoare')}><Chevron /></button>
      </div>
      <div className={s.calWeek} aria-hidden="true">{week.map((w) => <span key={w}>{w}</span>)}</div>
      <div ref={grid} className={s.calGrid} role="group" aria-label={t('Ziua pentru care vrei tortul')} onKeyDown={key}>
        {days.map((d) => {
          const iso = toISO(d)
          const out = d.getMonth() !== view.getMonth()
          const ok = isSelectable(d, lead)
          return (
            <button
              key={iso} type="button" data-d={iso} disabled={!ok} aria-pressed={iso === value} data-out={out} data-today={iso === today} tabIndex={iso === stop ? 0 : -1}
              aria-label={ok ? date(iso) : t('{d}, indisponibil', { d: date(iso) })}
              onClick={() => { onChange(iso); setFocus(iso); if (out) setView(new Date(d.getFullYear(), d.getMonth(), 1)) }}
            >{d.getDate()}</button>
          )
        })}
      </div>
    </div>
  )
}
