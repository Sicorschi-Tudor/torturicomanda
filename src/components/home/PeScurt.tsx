import { site } from '@/config/site'
import { cakes, occasions } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { tr, type Lang } from '@/i18n'
import { L, LEAD_MAX, LEAD_MIN, MAX_W, MIN_W, cate, cheapest, pick, plainMin, ruN, zileRange } from '@/content/facts'
import type { QA } from '@/content/faq'
import { head, label, paths, type PageId } from '@/content/pagini'
import { Facts, Faq, Links, Paras, Sec } from '@/components/pagini/Pagina'
import { TLink } from '@/components/shell/Glaze'

/** Tot ce trebuie știut despre atelier, pe scurt: fapte, întrebări, legături. */
export function PeScurt({ lang, items }: { lang: Lang; items: QA[] }) {
  const x = L(lang), ids: PageId[] = ['preturi', 'livrare', 'poza', 'cate-kg', 'botez', 'intrebari']
  return (
    <>
      <Sec id="pe-scurt" title={pick(lang, 'Torturi la comandă, pe scurt', 'Коротко о тортах на заказ')}>
        <Paras items={[pick(lang, `ChocoTort este un atelier din Chișinău, sectorul Botanica, care face torturi la comandă pentru zile de naștere, botez și cumătrie, 14 februarie, 8 martie sau doar pentru doi. Alegi dintre ${cate(cakes.length, 'modele')} și ${cate(flavours.length, 'gusturi')} ori trimiți o poză, iar tortul îl ridici din atelier sau ți-l aducem în Chișinău și în suburbii.`, `ChocoTort – мастерская в Кишинёве, сектор Ботаника, где делают торты на заказ на день рождения, крестины и кумэтрию, 14 февраля, 8 марта или просто на двоих. Выбираете из ${ruN(cakes.length, ['модели', 'моделей', 'моделей'])} и ${ruN(flavours.length, ['начинки', 'начинок', 'начинок'])} или присылаете фото, а торт забираете из мастерской или мы привозим его по Кишинёву и в пригороды.`)]} />
        <Facts items={[
          [pick(lang, 'Preț', 'Цена'), pick(lang, `De la ${x.lei(cheapest)} (${x.kg(MIN_W)}), ${x.lei(plainMin(1))} la 1 kg`, `От ${x.lei(cheapest)} (${x.kg(MIN_W)}), ${x.lei(plainMin(1))} за 1 кг`)],
          [pick(lang, 'Greutate', 'Вес'), pick(lang, `De la ${x.kg(MIN_W)} la ${x.kg(MAX_W)}; pe etaje, la telefon`, `От ${x.kg(MIN_W)} до ${x.kg(MAX_W)}; ярусные – по телефону`)],
          [pick(lang, 'Când', 'Когда'), pick(lang, `Cu ${zileRange(lang, LEAD_MIN, LEAD_MAX)} înainte, comenzi non-stop`, `За ${zileRange(lang, LEAD_MIN, LEAD_MAX)}, заказы круглосуточно`)],
          [pick(lang, 'Livrare', 'Доставка'), pick(lang, `${x.city} în Chișinău, ${x.suburb} în suburbii, gratuită de la ${x.free}`, `${x.city} по Кишинёву, ${x.suburb} в пригороды, от ${x.free} бесплатно`)],
          [pick(lang, 'Ridicare', 'Самовывоз'), pick(lang, `Gratuit, bd. Dacia 60/12, Botanica, ${x.hours}`, `Бесплатно, бул. Дачия 60/12, Ботаника, ${x.hours}`)],
          [pick(lang, 'Plată', 'Оплата'), pick(lang, 'La ridicare sau la livrare', 'При получении')],
          [pick(lang, 'Ocazii', 'Поводы'), <span key="o">{occasions.map((o, i) => <span key={o.id}>{i > 0 && ', '}<TLink href={`/torturi/${o.path}`}>{tr(lang, o.name)}</TLink></span>)}, <TLink href={paths.botez}>{label(lang, 'botez')}</TLink></span>],
          [pick(lang, 'Gusturi', 'Начинки'), <span key="g">{flavours.map((f, i) => <span key={f.id}>{i > 0 && ', '}<TLink href={`/gusturi/${f.id}`}>{tr(lang, f.name)}</TLink></span>)}</span>],
          [pick(lang, 'Telefon', 'Телефон'), <a key="t" href={`tel:${site.phoneRaw}`}>{site.phone}</a>],
        ]} />
      </Sec>
      <Sec id="intrebari" title={pick(lang, 'Întrebări', 'Вопросы')}><Faq items={items} /></Sec>
      <Sec id="mai-mult" wide title={pick(lang, 'Bine de știut', 'Полезно знать')}><Links items={ids.map((id) => ({ href: paths[id], name: label(lang, id), text: head(lang, id).lead }))} /></Sec>
    </>
  )
}
