import type { Lang } from '@/i18n'

const pick = (lang: Lang, ro: string, ru: string) => (lang === 'ru' ? ru : ro)
export type PageId = 'acasa' | 'torturi' | 'gusturi' | 'preturi' | 'livrare' | 'poza' | 'cate-kg' | 'mesaje' | 'intrebari' | 'contact' | 'botez'
export const paths: Record<PageId, string> = { acasa: '/', torturi: '/torturi', gusturi: '/gusturi', preturi: '/preturi', livrare: '/livrare', poza: '/tort-dupa-poza', 'cate-kg': '/cate-kg-de-tort', mesaje: '/ce-scrii-pe-tort', intrebari: '/intrebari', contact: '/contact', botez: '/torturi/botez-cumatrie' }
/** numele scurt, pentru legături și firul de navigare */
export const label = (lang: Lang, id: PageId) => ({
  acasa: pick(lang, 'Acasă', 'Главная'), torturi: pick(lang, 'Vitrina', 'Витрина'), gusturi: pick(lang, 'Gusturi', 'Начинки'), preturi: pick(lang, 'Prețuri', 'Цены'), livrare: pick(lang, 'Livrare', 'Доставка'), poza: pick(lang, 'Tort după poză', 'Торт по фото'),
  'cate-kg': pick(lang, 'Cât tort îți trebuie', 'Сколько торта нужно'), mesaje: pick(lang, 'Ce scrii pe tort', 'Что написать на торте'), intrebari: pick(lang, 'Întrebări', 'Вопросы'), contact: pick(lang, 'Contact', 'Контакты'), botez: pick(lang, 'Botez și cumătrie', 'Крестины и кумэтрия'),
}[id])
