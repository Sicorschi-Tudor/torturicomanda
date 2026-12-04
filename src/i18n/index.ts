import { ru } from './ru'

export type Lang = 'ro' | 'ru'
export type Vars = Record<string, string | number>

const fill = (s: string, v?: Vars) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s)
const has = (s: string) => Object.prototype.hasOwnProperty.call(ru, s)

/** Textul românesc este cheia. Ce nu are încă traducere rămâne în română. */
export const tr = (lang: Lang, s: string, v?: Vars) => fill(lang === 'ru' && has(s) ? ru[s] : s, v)

/** forma de plural în rusă: 1 торт, 2 торта, 5 тортов */
export const ruForm = (n: number) => {
  const a = Math.abs(n) % 100, b = a % 10
  return a > 10 && a < 20 ? 2 : b === 1 ? 0 : b > 1 && b < 5 ? 1 : 2
}
/** `one` pentru 1, `many` pentru rest; în rusă, cheia „one|many” are trei forme. */
export const trn = (lang: Lang, n: number, one: string, many: string, v?: Vars) => {
  const vars = { n, ...v }
  const key = `${one}|${many}`
  if (lang === 'ru' && has(key)) return fill(ru[key].split('|')[ruForm(n)], vars)
  return fill(n === 1 ? one : many, vars)
}

/** Adresa paginii în limba aleasă: româna stă la rădăcină, rusa sub /ru. */
export const localPath = (lang: Lang, path: string) => {
  if (lang === 'ro' || !path.startsWith('/') || /^\/(ru|api)(\/|$|\?|#)/.test(path)) return path
  return path === '/' ? '/ru' : `/ru${path.startsWith('/#') || path.startsWith('/?') ? path.slice(1) : path}`
}
export const barePath = (path: string) => (/^\/ru(\/|$)/.test(path) ? path.slice(3) || '/' : path)

const months = {
  ro: ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  de: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
}
const days = {
  ro: ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă'],
  ru: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
}
export const weekShort = { ro: ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] }
export const monthName = (lang: Lang, m: number) => months[lang][m]
export const dayName = (lang: Lang, d: number) => days[lang][d].charAt(0).toUpperCase() + days[lang][d].slice(1)
/** „3 decembrie” / „3 декабря” */
export const dayMonth = (lang: Lang, d: Date) => `${d.getDate()} ${lang === 'ru' ? months.de[d.getMonth()] : months.ro[d.getMonth()]}`
export const longDate = (lang: Lang, iso: string) => {
  const [y, m, n] = iso.split('-').map(Number)
  const d = new Date(y, m - 1, n)
  return `${days[lang][d.getDay()]}, ${dayMonth(lang, d)} ${y}`
}

const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
export const lei = (lang: Lang, n: number) => `${group(n)} ${lang === 'ru' ? ['лей', 'лея', 'леев'][ruForm(n)] : 'lei'}`
export const kg = (lang: Lang, n: number) => (n < 1 ? `${n * 1000} ${lang === 'ru' ? 'г' : 'g'}` : `${String(n).replace('.', ',')} ${lang === 'ru' ? 'кг' : 'kg'}`)
/** cât tort socotim de persoană, în grame; din el ies porțiile și greutatea potrivită pentru invitați */
export const PORTION_G = 140
export const portions = (kgs: number) => Math.round((kgs * 1000) / PORTION_G)
export const portionsText = (lang: Lang, kgs: number) => {
  const n = portions(kgs)
  return lang === 'ru' ? `${n} ${['порция', 'порции', 'порций'][ruForm(n)]}` : `${n} ${n >= 20 ? 'de porții' : 'porții'}`
}
