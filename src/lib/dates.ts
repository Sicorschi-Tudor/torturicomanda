import { site } from '@/config/site'

export const months = [
  'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie',
  'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie',
]
export const weekdaysShort = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du']

/** Data de azi la Chișinău, indiferent de fusul vizitatorului sau al serverului */
export function todayInChisinau(): Date {
  const s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Chisinau' }).format(new Date())
  return parseISO(s)
}
export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}
export function isOpen(d: Date): boolean {
  return site.hours[d.getDay()] !== null && !site.closedDates.includes(toISO(d))
}
export function minDate(lead: number): Date {
  let d = addDays(todayInChisinau(), lead)
  while (!isOpen(d)) d = addDays(d, 1)
  return d
}
export function maxDate(): Date {
  return addDays(todayInChisinau(), site.maxDaysAhead)
}
export function isSelectable(d: Date, lead: number): boolean {
  return d >= minDate(lead) && d <= maxDate() && isOpen(d)
}
export function formatDate(iso: string, withDay = true): string {
  const d = parseISO(iso)
  const days = ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă']
  return `${withDay ? days[d.getDay()] + ', ' : ''}${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
}
/** Intervalele zilei, tăiate după program: dacă deschidem mai târziu, primul începe la deschidere. */
export function slotsFor(iso: string): string[] {
  const h = site.hours[parseISO(iso).getDay()]
  if (!h) return []
  return site.timeSlots.flatMap((s) => {
    const [a, b] = s.split('–')
    const from = a < h[0] ? h[0] : a, to = b > h[1] ? h[1] : b
    return from < to ? [`${from}–${to}`] : []
  })
}
