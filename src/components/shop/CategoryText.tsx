'use client'
import type { Occasion } from '@/data/torturi'
import { answer, faqBy } from '@/content/faq'
import { KG_MAX, KG_MIN, L, MID_W, MIN_W, pick, plainMin, weightChoices } from '@/content/facts'
import { category, head, label, paths, type PageId } from '@/content/pagini'
import { useLang } from '@/i18n/client'
import { Faq, Links, Paras, Sec } from '@/components/pagini/Pagina'

const all = ['pret', 'termen', 'livrare', 'combinatii', 'poza', 'plata']
/** Sub torturi: ce e bine de știut despre categorie, cu cifre. */
export function CategoryText({ occ }: { occ: Occasion | 'toate' }) {
  const { lang, t } = useLang()
  const x = L(lang)
  const c = occ === 'toate' ? null : category(lang, occ)
  const intro = c?.intro ?? pick(lang,
    [`Toate torturile se fac la comandă, în atelierul nostru din Botanica, Chișinău. Prețul de pe card e la ${x.kg(MIN_W)}, cu gustul cel mai ieftin și cu decorul din poză; în pagina tortului alegi gustul, greutatea (${weightChoices(lang)}) și textul, iar prețul se schimbă pe loc.`, `Un tort simplu, doar cu text, costă ${KG_MIN}–${x.lei(KG_MAX)} kilogramul, după gust: de la ${x.lei(plainMin(0.5))} la 500 g, ${x.lei(plainMin(MID_W))} la ${x.kg(MID_W)} și ${x.lei(plainMin(2))} la 2 kg. Livrăm în Chișinău cu ${x.city} și în suburbii cu ${x.suburb}, gratuit de la ${x.free}, sau ridici tortul din atelier.`],
    [`Все торты делаем на заказ, в нашей мастерской на Ботанике, Кишинёв. Цена на карточке указана за ${x.kg(MIN_W)}, с самой недорогой начинкой и декором как на фото; на странице торта вы выбираете начинку, вес (${weightChoices(lang)}) и надпись, и цена меняется сразу.`, `Простой торт, только с надписью, стоит ${KG_MIN}–${x.lei(KG_MAX)} за килограмм, в зависимости от начинки: от ${x.lei(plainMin(0.5))} за 500 г, ${x.lei(plainMin(MID_W))} за ${x.kg(MID_W)} и ${x.lei(plainMin(2))} за 2 кг. Доставка по Кишинёву ${x.city}, в пригороды ${x.suburb}, от ${x.free} бесплатно, или самовывоз из мастерской.`])
  const ids: PageId[] = occ === 'copii' ? ['botez', 'poza', 'cate-kg', 'gusturi'] : occ === 'bento' ? ['mesaje', 'gusturi', 'livrare', 'preturi'] : ['preturi', 'gusturi', 'cate-kg', 'livrare']
  const items = faqBy(c?.faq ?? all).map((q) => answer(lang, q))
  return (
    <>
      <Sec id="despre" title={c ? pick(lang, `${c.h1} în Chișinău`, `${c.h1}: Кишинёв и пригороды`) : pick(lang, 'Torturi la comandă în Chișinău', 'Торты на заказ в Кишинёве')}><Paras items={intro} /></Sec>
      <Sec id="intrebari" title={t('Întrebări')}><Faq items={items} /></Sec>
      <Sec id="mai-mult" wide title={t('Mai departe')}><Links items={ids.map((id) => ({ href: paths[id], name: label(lang, id), text: head(lang, id).lead }))} /></Sec>
    </>
  )
}
