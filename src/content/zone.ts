import type { Lang } from '@/i18n'
import { pick } from './facts'

/** [română, rusă] */
const sectoare: [string, string][] = [['Botanica', 'Ботаника'], ['Centru', 'Центр'], ['Buiucani', 'Буюканы'], ['Rîșcani', 'Рышкановка'], ['Ciocana', 'Чеканы']]
/** orașele și comunele din jurul Chișinăului, de la cele mai apropiate */
const suburbii: [string, string][] = [['Sîngera', 'Сынжера'], ['Băcioi', 'Бачой'], ['Bubuieci', 'Бубуечь'], ['Codru', 'Кодру'], ['Durlești', 'Дурлешты'], ['Stăuceni', 'Ставчены'], ['Trușeni', 'Трушены'], ['Tohatin', 'Тогатин'], ['Colonița', 'Колоница'], ['Vatra', 'Ватра'], ['Ghidighici', 'Гидигич'], ['Budești', 'Будешты'], ['Cruzești', 'Крузешты'], ['Grătiești', 'Гратиешты'], ['Cricova', 'Криково'], ['Ciorescu', 'Чореску']]
/** mai departe: se confirmă la telefon */
const departe: [string, string][] = [['Vadul lui Vodă', 'Вадул-луй-Водэ'], ['Condrița', 'Кондрица'], ['Ialoveni', 'Яловены'], ['Strășeni', 'Страшены']]
const of = (lang: Lang, a: [string, string][]) => a.map((x) => pick(lang, x[0], x[1]))
export const zones = (lang: Lang) => ({ sectoare: of(lang, sectoare), suburbii: of(lang, suburbii), departe: of(lang, departe) })
