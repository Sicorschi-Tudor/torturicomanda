import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { site } from '@/config/site'
import { WEIGHTS } from '@/data/greutati'
import { flavourById, flavours } from '@/data/gusturi'
import { cakeBySlug, cakes, occasions } from '@/data/torturi'
import { MAX_CAKE_TEXT, MAX_PHOTOS } from '@/data/cerere'
import { PORTION_G, kg, lei, portions, tr, type Lang } from '@/i18n'
import { own } from '@/lib/own'
import { REQUEST_LEAD, catalogFrom, kgPrice, plain } from '@/lib/price'
import { bakery, crumbs, faqPage, graph, itemList, page, type Crumb } from '@/lib/jsonld'
import { KG_MAX, KG_MIN, L, MAX_W, MID_W, MIN_W, UPDATED, baptism, baptismLead, cakeName, cate, decorRange, flavourName, list, pick, plainMin, range, ruN, weightChoices, weightFor, zile } from '@/content/facts'
import { answer, faq, faqBy, groups, type QA } from '@/content/faq'
import { flavourHead, head, label, paths, type Head, type PageId } from '@/content/pagini'
import { messages } from '@/content/mesaje'
import { zones } from '@/content/zone'
import { Calculator } from '@/components/pagini/Calculator'
import { Chips, Facts, Faq, Ld, Links, PageHead, Paras, Sec, Table, pageStyles as s } from '@/components/pagini/Pagina'
import { CakePrices, PlainPrices } from '@/components/pagini/Tabele'
import { Contact } from '@/components/home/Contact'
import { Poza } from '@/components/home/Poza'
import { Shelves } from '@/components/shop/Shelves'
import { TLink } from '@/components/shell/Glaze'
import { BtnLink } from '@/components/ui/Btn'
import { ChatLinks, SocialLinks } from '@/components/ui/Chat'
import { pageMeta } from './meta'

const trail = (lang: Lang, ...ids: PageId[]): Crumb[] => (['acasa', ...ids] as PageId[]).map((id) => ({ name: label(lang, id), path: paths[id] }))
const qa = (lang: Lang, ids: string[]): QA[] => faqBy(ids).map((x) => answer(lang, x))
const ld = (lang: Lang, path: string, h: Head, t: Crumb[], items: QA[] = [], ...more: object[]) => graph(page(lang, path, h.h1, h.desc, UPDATED), crumbs(lang, t), ...(items.length ? [faqPage(items)] : []), ...more)
/** legături utile între pagini */
const linkTo = (lang: Lang, ...ids: PageId[]) => ids.map((id) => {
  const x = L(lang), chars = pick(lang, cate(MAX_CAKE_TEXT, 'caractere'), ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков']))
  const text: Record<PageId, string> = {
    acasa: '', torturi: pick(lang, `${cate(cakes.length, 'modele')}, cu prețul la ${x.kg(MIN_W)}`, `${ruN(cakes.length, ['модель', 'модели', 'моделей'])} с ценой за ${x.kg(MIN_W)}`),
    gusturi: pick(lang, 'Ce e înăuntru, alergeni și preț', 'Что внутри, аллергены и цена'), preturi: pick(lang, `${KG_MIN}–${x.lei(KG_MAX)} kilogramul, de la ${x.lei(plainMin(0.5))} la 500 g`, `${KG_MIN}–${x.lei(KG_MAX)} за килограмм, от ${x.lei(plainMin(0.5))} за 500 г`),
    livrare: pick(lang, `${x.city} în oraș, ${x.suburb} în suburbii, gratuită de la ${x.free}`, `${x.city} по городу, ${x.suburb} в пригороды, от ${x.free} бесплатно`), poza: pick(lang, 'Trimiți poza, te sunăm cu prețul', 'Присылаете фото, мы называем цену'),
    'cate-kg': pick(lang, 'Tabel și calculator după invitați', 'Таблица и калькулятор по числу гостей'), mesaje: pick(lang, `Idei scurte, de cel mult ${chars}`, `Короткие идеи, до ${chars}`),
    intrebari: pick(lang, `${cate(faq.length, 'răspunsuri')} scurte, cu cifre`, `${ruN(faq.length, ['короткий ответ', 'коротких ответа', 'коротких ответов'])} с цифрами`), contact: pick(lang, 'Botanica, bd. Dacia 60/12', 'Ботаника, бул. Дачия 60/12'), botez: pick(lang, `${cate(baptism.length, 'modele')}, de la ${x.lei(Math.min(...baptism.map(catalogFrom)))}`, `${ruN(baptism.length, ['модель', 'модели', 'моделей'])}, от ${x.lei(Math.min(...baptism.map(catalogFrom)))}`),
  }
  return { href: paths[id], name: label(lang, id), text: text[id] }
})
const More = ({ lang, ids }: { lang: Lang; ids: PageId[] }) => <Sec id="mai-mult" wide title={pick(lang, 'Mai departe', 'Дальше')}><Links items={linkTo(lang, ...ids)} /></Sec>
const Q = ({ lang, items }: { lang: Lang; items: QA[] }) => <Sec id="intrebari" title={pick(lang, 'Întrebări', 'Вопросы')}><Faq items={items} /></Sec>
const meta = (id: PageId, share: string) => (lang: Lang): Metadata => pageMeta(lang, paths[id], head(lang, id), share)
type P = { lang: Lang }

/* ---------- prețuri ---------- */
export const preturiMeta = meta('preturi', 'funda-roz')
export function PreturiView({ lang }: P) {
  const h = head(lang, 'preturi'), t = trail(lang, 'preturi'), x = L(lang), items = qa(lang, ['pret', 'calcul', 'pret-17', 'pret-2', 'kg', 'text', 'buget', 'mare'])
  /** gustul cu kilogramul cel mai scump */
  const top = flavours.reduce((a, f) => (kgPrice(f.id) > kgPrice(a.id) ? f : a)).id
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="funda-roz" cut="coboara" updated><BtnLink href="/torturi">{pick(lang, 'Alege tortul', 'Выбрать торт')}</BtnLink><BtnLink tone="lumina" href={paths.poza}>{label(lang, 'poza')}</BtnLink></PageHead>
      <Sec id="simplu" wide title={pick(lang, 'Tort simplu, cu text', 'Простой торт с надписью')}><PlainPrices lang={lang} /><p className={s.small}>{pick(lang, `Porția e socotită la cam ${x.portion}. Kilogramul costă la fel la orice greutate, ${KG_MIN}–${x.lei(KG_MAX)}, după gust. Prețul final îl confirmăm la telefon.`, `Порция считается примерно по ${x.portion}. Килограмм стоит одинаково при любом весе, ${KG_MIN}–${x.lei(KG_MAX)}, в зависимости от начинки. Итоговую цену подтверждаем по телефону.`)}</p></Sec>
      <Sec id="decor" wide title={pick(lang, 'Torturile din vitrină, cu decor', 'Торты с витрины, с декором')}><CakePrices lang={lang} /><p className={s.small}>{pick(lang, `Prețurile sunt cu gustul cel mai ieftin, ${x.lei(KG_MIN)} kilogramul. Cu ${flavourName(lang, top)}, cel mai scump, tortul costă cu ${plain(top, 0.5) - plainMin(0.5)} lei mai mult la 500 g și cu ${plain(top, 3) - plainMin(3)} lei mai mult la 3 kg.`, `Цены указаны с самой недорогой начинкой, ${x.lei(KG_MIN)} за килограмм. С самой дорогой, ${flavourName(lang, top)}, торт дороже на ${plain(top, 0.5) - plainMin(0.5)} леев при 500 г и на ${plain(top, 3) - plainMin(3)} леев при 3 кг.`)}</p></Sec>
      <Sec id="calcul" title={pick(lang, 'Ce intră în preț', 'Что входит в цену')}>
        <Facts items={[
          [pick(lang, 'Tort', 'Торт'), pick(lang, 'Blat și cremă, după gust și greutate', 'Бисквит и крем; цена зависит от начинки и веса')],
          [pick(lang, 'Decor', 'Декор'), pick(lang, `${decorRange(0.5)[0]}–${x.lei(decorRange(0.5)[1])} la 500 g, după model; zero la tortul care are doar text`, `${decorRange(0.5)[0]}–${x.lei(decorRange(0.5)[1])} за 500 г, в зависимости от модели; ноль, если на торте только надпись`)],
          [pick(lang, 'Text pe tort', 'Надпись'), pick(lang, `Inclus, până la ${cate(MAX_CAKE_TEXT, 'caractere')}`, `Включена, до ${ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков'])}`)],
          [pick(lang, 'Livrare', 'Доставка'), pick(lang, `${x.city} în Chișinău, ${x.suburb} în suburbii, gratuită de la ${x.free}`, `${x.city} по Кишинёву, ${x.suburb} в пригороды, от ${x.free} бесплатно`)],
          [pick(lang, 'Ridicare', 'Самовывоз'), pick(lang, 'Gratuită, bd. Dacia 60/12, Botanica', 'Бесплатно, бул. Дачия 60/12, Ботаника')],
          [pick(lang, 'Plată', 'Оплата'), pick(lang, 'La ridicare sau la livrare, fără plată online', 'При получении, без онлайн-оплаты')],
        ]} />
      </Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['cate-kg', 'gusturi', 'livrare', 'torturi']} />
      <Contact />
      <Ld json={ld(lang, paths.preturi, h, t, items)} />
    </main>
  )
}

/* ---------- livrare ---------- */
export const livrareMeta = meta('livrare', 'macarons-flori')
export function LivrareView({ lang }: P) {
  const h = head(lang, 'livrare'), t = trail(lang, 'livrare'), x = L(lang), z = zones(lang), items = qa(lang, ['livrare', 'gratuit', 'ore', 'ridicare', 'maine', 'plata'])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="macarons-flori" cut="bloc" updated><BtnLink href="/torturi">{pick(lang, 'Alege tortul', 'Выбрать торт')}</BtnLink></PageHead>
      <Sec id="cost" title={pick(lang, 'Cât costă', 'Сколько стоит')}>
        <Table text sticky={false} caption={pick(lang, 'Livrarea torturilor, în lei', 'Доставка тортов, в леях')} head={[pick(lang, 'Unde', 'Куда'), pick(lang, 'Comandă sub', 'Заказ до') + ` ${x.free}`, pick(lang, 'Comandă de la', 'Заказ от') + ` ${x.free}`]}
          rows={[
            { key: 'c', cells: [pick(lang, 'Chișinău', 'Кишинёв'), x.city, pick(lang, 'gratuit', 'бесплатно')] },
            { key: 's', cells: [pick(lang, 'Suburbiile Chișinăului', 'Пригороды Кишинёва'), x.suburb, pick(lang, 'gratuit', 'бесплатно')] },
            { key: 'r', cells: [pick(lang, 'Ridicare din atelier, Botanica', 'Самовывоз из мастерской, Ботаника'), pick(lang, 'gratuit', 'бесплатно'), pick(lang, 'gratuit', 'бесплатно')] },
          ]} />
        <Paras items={[pick(lang, `Ziua și intervalul le alegi când lași comanda: ${site.timeSlots.join(', ')}. Ora exactă o stabilim la telefon, iar tortul ajunge rece, gata de tăiat.`, `День и промежуток вы выбираете при заказе: ${site.timeSlots.join(', ')}. Точное время согласуем по телефону, торт приедет охлаждённым, готовым к подаче.`)]} />
      </Sec>
      <Sec id="oras" title={pick(lang, 'În Chișinău', 'По Кишинёву')}><Paras items={[pick(lang, `Livrăm în toate cele ${cate(z.sectoare.length, 'sectoare')}, cu ${x.city}. Atelierul e în Botanica, pe bd. Dacia 60/12, iar dacă stai aproape poți ridica tortul gratuit, zilnic, ${x.hours}.`, `Доставляем во все ${ruN(z.sectoare.length, ['сектор', 'сектора', 'секторов'])} за ${x.city}. Мастерская находится на Ботанике, бул. Дачия 60/12; если вы рядом, торт можно забрать бесплатно, ежедневно, ${x.hours}.`)]} /><Chips items={z.sectoare} /></Sec>
      <Sec id="suburbii" title={pick(lang, 'În suburbii', 'В пригороды')}><Paras items={[pick(lang, `Livrăm și în suburbiile Chișinăului, cu ${x.suburb}, în aceleași intervale. Localitatea și ora le confirmăm la telefon. Localități în care ajungem:`, `Доставляем и в пригороды Кишинёва за ${x.suburb}, в те же промежутки времени. Населённый пункт и время подтверждаем по телефону. Куда привозим:`)]} /><Chips items={z.suburbii} /><Paras items={[pick(lang, `${z.departe.join(', ')} sau altă localitate? Întreabă-ne înainte la ${site.phone}: îți spunem dacă ajungem și cât costă.`, `${z.departe.join(', ')} или другой населённый пункт? Спросите заранее: ${site.phone}. Скажем, сможем ли приехать и сколько это стоит.`)]} /></Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['preturi', 'contact', 'poza', 'intrebari']} />
      <Contact />
      <Ld json={ld(lang, paths.livrare, h, t, items, bakery(lang))} />
    </main>
  )
}

/* ---------- tort după poză ---------- */
export const pozaMeta = meta('poza', 'ursulet-baloane')
export function PozaView({ lang }: P) {
  const h = head(lang, 'poza'), t = trail(lang, 'poza'), x = L(lang), items = qa(lang, ['poza', 'poza-pret', 'termen', 'text', 'mare'])
  const steps: [string, string][] = pick<[string, string][]>(lang,
    [['Încarci poza', `Până la ${cate(MAX_PHOTOS, 'poze')}: un tort văzut pe internet, o schiță, invitația de la eveniment.`], ['Alegi greutatea și gustul', `${weightChoices(lang)}, cu oricare din cele ${cate(flavours.length, 'gusturi')}. Dacă nu știi, te sfătuim noi.`], ['Scrii textul și ce vrei altfel', `Textul e inclus, până la ${cate(MAX_CAKE_TEXT, 'caractere')}. La „Altceva de știut” scrii ce vrei schimbat față de poză și dacă ai alergii.`], ['Te sunăm cu prețul', 'Îți spunem prețul înainte să decizi. Trimiterea pozei nu te obligă la nimic.']],
    [['Загружаете фото', `До ${MAX_PHOTOS} фото: торт из интернета, эскиз, приглашение на праздник.`], ['Выбираете вес и начинку', `${weightChoices(lang)}, с любой из ${ruN(flavours.length, ['начинки', 'начинок', 'начинок'])}. Если сомневаетесь, посоветуем.`], ['Пишете надпись и что изменить', `Надпись включена, до ${ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков'])}. В поле «Что ещё важно» напишите, что сделать иначе, чем на фото, и есть ли аллергии.`], ['Звоним и называем цену', 'Называем цену до того, как вы решите. Отправка фото ни к чему не обязывает.']])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="ursulet-baloane" cut="usa"><BtnLink href="/comanda?mod=poza">{pick(lang, 'Trimite poza', 'Отправить фото')}</BtnLink></PageHead>
      <Poza id="poza" />
      <Sec id="cum-e" title={pick(lang, 'Cum merge', 'Как это работает')}><ol className={s.steps}>{steps.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}</ol></Sec>
      <Sec id="cat" title={pick(lang, 'Cât costă și cât durează', 'Сколько стоит и сколько ждать')}>
        <Facts items={[
          [pick(lang, 'Preț', 'Цена'), pick(lang, 'La telefon, în funcție de decor', 'По телефону, зависит от декора')],
          [pick(lang, 'Reper, fără decor', 'Ориентир, без декора'), pick(lang, `${KG_MIN}–${x.lei(KG_MAX)} kilogramul: de la ${x.lei(plainMin(0.5))} la 500 g, ${x.lei(plainMin(MID_W))} la ${x.kg(MID_W)}, ${x.lei(plainMin(2))} la 2 kg`, `${KG_MIN}–${x.lei(KG_MAX)} за килограмм: от ${x.lei(plainMin(0.5))} за 500 г, ${x.lei(plainMin(MID_W))} за ${x.kg(MID_W)}, ${x.lei(plainMin(2))} за 2 кг`)],
          [pick(lang, 'Timp', 'Срок'), pick(lang, `Cel puțin ${zile(lang, REQUEST_LEAD)}`, `Минимум ${zile(lang, REQUEST_LEAD)}`)],
          [pick(lang, 'Livrare', 'Доставка'), pick(lang, `${x.city} în Chișinău, ${x.suburb} în suburbii, gratuită de la ${x.free}`, `${x.city} по Кишинёву, ${x.suburb} в пригороды, от ${x.free} бесплатно`)],
        ]} />
        <Paras items={[pick(lang, 'Refacem modelul din poză cu gustul și greutatea alese de tine. Dacă ceva nu se poate face la fel, îți spunem la telefon și găsim împreună o variantă.', 'Повторяем модель с фото с вашей начинкой и вашим весом. Если что-то повторить нельзя, скажем по телефону и вместе найдём вариант.')]} />
      </Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['torturi', 'gusturi', 'preturi', 'cate-kg']} />
      <Contact />
      <Ld json={ld(lang, paths.poza, h, t, items)} />
    </main>
  )
}

/* ---------- cât tort ---------- */
export const cateMeta = meta('cate-kg', 'negru-auriu')
export function CateView({ lang }: P) {
  const h = head(lang, 'cate-kg'), t = trail(lang, 'cate-kg'), x = L(lang), items = qa(lang, ['invitati', 'portii', 'pret-17', 'pret-2', 'mare'])
  const people = [4, 6, 8, 10, 12, 15, 18, 20, 25, 29]
  /** 10 copii câte 100 g și 6 adulți câte o porție întreagă */
  const mixed = WEIGHTS.find((w) => w * 1000 >= 10 * 100 + 6 * PORTION_G) ?? MAX_W
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="buchet-mama" cut="felie" updated />
      <Sec id="calculator" wide title={pick(lang, 'Calculator', 'Калькулятор')}><Calculator /></Sec>
      <Sec id="greutate" title={pick(lang, 'După greutate', 'По весу')}>
        <Table sticky={false} caption={pick(lang, 'La câte persoane ajunge tortul', 'На сколько человек хватит торта')} head={[pick(lang, 'Greutate', 'Вес'), pick(lang, `Porții de ${x.portion}`, `Порций по ${x.portion}`), pick(lang, 'Preț, de la', 'Цена, от')]} rows={WEIGHTS.map((w) => ({ key: String(w), cells: [kg(lang, w), portions(w), x.lei(plainMin(w))] }))} note={pick(lang, 'Preț pentru un tort simplu, cu text, cu gustul cel mai ieftin. Decorul se adaugă.', 'Цена простого торта с надписью и самой недорогой начинкой. Декор считается отдельно.')} />
      </Sec>
      <Sec id="invitati" title={pick(lang, 'După invitați', 'По числу гостей')}>
        <Table sticky={false} caption={pick(lang, 'Ce greutate alegi', 'Какой вес выбрать')} head={[pick(lang, 'Persoane', 'Человек'), pick(lang, 'Greutate', 'Вес'), pick(lang, 'Preț, de la', 'Цена, от')]} rows={[...people.map((n) => ({ key: String(n), cells: [n, kg(lang, weightFor(n)!), x.lei(plainMin(weightFor(n)!))] })), { key: '30', cells: [30, pick(lang, `peste ${x.kg(MAX_W)}`, `больше ${x.kg(MAX_W)}`), pick(lang, 'la telefon', 'по телефону')] }]} />
        <Paras items={pick(lang, ['Dacă după masă mai sunt și alte dulciuri, poți socoti 100 g de persoană. Dacă tortul e singurul desert, ia 180 g.', `Copiii mănâncă mai puțin: pentru 10 copii (câte 100 g) și 6 adulți (câte ${x.portion}) ajung ${x.kg(mixed)}.`], ['Если после еды есть и другие сладости, можно считать по 100 г на человека. Если торт – единственный десерт, берите 180 г.', `Дети едят меньше: на 10 детей (по 100 г) и 6 взрослых (по ${x.portion}) хватит ${x.kg(mixed)}.`])} />
      </Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['preturi', 'torturi', 'gusturi', 'mesaje']} />
      <Contact />
      <Ld json={ld(lang, paths['cate-kg'], h, t, items)} />
    </main>
  )
}

/* ---------- ce scrii pe tort ---------- */
export const mesajeMeta = meta('mesaje', 'bento')
export function MesajeView({ lang }: P) {
  const h = head(lang, 'mesaje'), t = trail(lang, 'mesaje'), items = qa(lang, ['text', 'bento-ce', 'bento'])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="bento-mesaj" cut="coboara"><BtnLink href="/torturi/bento">{pick(lang, 'Vezi bento torturile', 'Смотреть бенто-торты')}</BtnLink></PageHead>
      <Sec id="idei" wide title={pick(lang, 'Idei de text', 'Идеи надписей')}><div className={s.msgs}>{messages(lang).map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{g.items.map((m) => <li key={m}>{m}</li>)}</ul></div>)}</div></Sec>
      <Sec id="sfat" title={pick(lang, 'Ca să se citească bine', 'Чтобы хорошо читалось')}><Paras items={pick(lang, ['Scurt e mai bine: două, trei cuvinte arată cel mai frumos pe un bento de 500 g. Pe un tort de 1,7 kg sau mai mare încap și două rânduri.', 'Scrie numele exact cum vrei să apară, cu diacritice. Textul se scrie cu cremă, de mână, și e inclus în preț.', 'Vrei un mesaj pe disc sau o cifră? Scrie la „Mențiuni” când lași comanda și îți confirmăm la telefon.'], ['Короче – лучше: два-три слова красивее всего смотрятся на бенто 500 г. На торте от 1,7 кг помещаются и две строки.', 'Пишите имя точно так, как оно должно выглядеть. Надпись делаем кремом, от руки, она включена в цену.', 'Хотите надпись на подложке или цифру? Напишите в поле «Примечания» при заказе, и мы подтвердим по телефону.'])} /></Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['torturi', 'botez', 'preturi', 'intrebari']} />
      <Contact />
      <Ld json={ld(lang, paths.mesaje, h, t, items)} />
    </main>
  )
}

/* ---------- întrebări ---------- */
export const intrebariMeta = meta('intrebari', 'fluturi-albi')
export function IntrebariView({ lang }: P) {
  const h = head(lang, 'intrebari'), t = trail(lang, 'intrebari'), all = faq.map((x) => answer(lang, x))
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="fluturi-albi" cut="urca" updated />
      {groups.map((g) => <Sec key={g.id} id={g.id} title={pick(lang, g.ro, g.ru)}><Faq items={faq.filter((x) => x.g === g.id).map((x) => answer(lang, x))} /></Sec>)}
      <More lang={lang} ids={['preturi', 'livrare', 'poza', 'cate-kg']} />
      <Contact />
      <Ld json={ld(lang, paths.intrebari, h, t, all)} />
    </main>
  )
}

/* ---------- contact ---------- */
export const contactMeta = meta('contact', 'lalele')
export function ContactView({ lang }: P) {
  const h = head(lang, 'contact'), t = trail(lang, 'contact'), x = L(lang), items = qa(lang, ['unde', 'ridicare', 'ore', 'cum', 'livrare'])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="lalele" cut="bloc"><a className="btn" href={`tel:${site.phoneRaw}`}><span>{site.phone}</span></a><ChatLinks className="btn lumina" size={20} /></PageHead>
      <Sec id="date" title={pick(lang, 'Datele atelierului', 'О мастерской')}>
        <Facts items={[
          [pick(lang, 'Ce facem', 'Что делаем'), pick(lang, `Torturi la comandă, ${range(lang)}`, `Торты на заказ, ${range(lang)}`)],
          [pick(lang, 'Adresă', 'Адрес'), <a key="a" href={site.map} target="_blank" rel="noopener noreferrer">{tr(lang, site.address)}, {pick(lang, 'sectorul Botanica', 'сектор Ботаника')}, MD-2026</a>],
          [pick(lang, 'Program atelier', 'Часы работы'), pick(lang, `Zilnic, ${x.hours}`, `Ежедневно, ${x.hours}`)],
          [pick(lang, 'Comenzi pe site', 'Заказы на сайте'), pick(lang, 'Non-stop', 'Круглосуточно')],
          [pick(lang, 'Telefon, Viber, WhatsApp, Telegram', 'Телефон, Viber, WhatsApp, Telegram'), <a key="t" href={`tel:${site.phoneRaw}`}>{site.phone}</a>],
          ['Email', <a key="e" href={`mailto:${site.email}`}>{site.email}</a>],
          [pick(lang, 'Livrare', 'Доставка'), <TLink key="l" href={paths.livrare}>{pick(lang, 'Chișinău și suburbii', 'Кишинёв и пригороды')}</TLink>],
          [pick(lang, 'Preț', 'Цена'), <TLink key="p" href={paths.preturi}>{pick(lang, `de la ${x.lei(plainMin(0.5))}`, `от ${x.lei(plainMin(0.5))}`)}</TLink>],
        ]} />
        <p className={s.chips}><SocialLinks className="btn lumina mic" size={19} /></p>
      </Sec>
      <Sec id="despre" title={pick(lang, 'Despre ChocoTort', 'О ChocoTort')}><Paras items={pick(lang, [`ChocoTort este un atelier de torturi la comandă din Chișinău, sectorul Botanica. În vitrină sunt ${cate(cakes.length, 'torturi')}, fiecare cu oricare dintre cele ${cate(flavours.length, 'gusturi')}, iar dacă vrei altceva, îl facem după poza ta.`, `Prețul îl vezi pe site înainte să comanzi, iar textul de pe tort e inclus. Comanzi fără cont și fără plată online: te sunăm, confirmăm detaliile și plătești la ridicare sau la livrare.`], [`ChocoTort – мастерская тортов на заказ в Кишинёве, сектор Ботаника. На витрине ${ruN(cakes.length, ['торт', 'торта', 'тортов'])}, каждый с любой из ${ruN(flavours.length, ['начинки', 'начинок', 'начинок'])}, а если хочется другого, сделаем по вашему фото.`, `Цену вы видите на сайте до заказа, надпись на торте включена. Заказ без регистрации и онлайн-оплаты: мы звоним, подтверждаем детали, а платите вы при получении.`])} /></Sec>
      <Q lang={lang} items={items} />
      <Contact />
      <Ld json={ld(lang, paths.contact, h, t, items, bakery(lang))} />
    </main>
  )
}

/* ---------- gusturi ---------- */
export const gusturiMeta = meta('gusturi', 'gust-red-velvet')
export function GusturiView({ lang }: P) {
  const h = head(lang, 'gusturi'), t = trail(lang, 'gusturi'), items = qa(lang, ['gusturi', 'combinatii', 'dulce', 'alergeni', 'post', 'pastrare'])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} flavour="red-velvet" cut="felie" />
      <Sec id="lista" wide title={pick(lang, 'Alege gustul', 'Выберите начинку')}>
        <nav className={s.flavs}>{flavours.map((f) => <TLink key={f.id} href={`/gusturi/${f.id}`}><figure><Image src={f.image} alt={tr(lang, 'Felie de tort {name}, cu interiorul la vedere', { name: tr(lang, f.name) })} width={f.w} height={f.h} sizes="(max-width: 620px) 90vw, 30vw" /></figure><div><b>{tr(lang, f.name)}</b><span>{tr(lang, f.short)}</span><em>{pick(lang, `de la ${lei(lang, plain(f.id, 0.5))} la 500 g`, `от ${lei(lang, plain(f.id, 0.5))} за 500 г`)}</em></div></TLink>)}</nav>
      </Sec>
      <Sec id="preturi" wide title={pick(lang, 'Preț la fiecare greutate', 'Цена за каждый вес')}><PlainPrices lang={lang} /></Sec>
      <Sec id="alergeni" title={pick(lang, 'Alergeni', 'Аллергены')}>
        <Table text sticky={false} caption={pick(lang, 'Ce alergeni are fiecare gust', 'Аллергены в каждой начинке')} head={[pick(lang, 'Gust', 'Начинка'), pick(lang, 'Alergeni', 'Аллергены')]} rows={flavours.map((f) => ({ key: f.id, cells: [tr(lang, f.name), f.allergens.map((a) => tr(lang, a)).join(', ')] }))} note={tr(lang, 'Lucrăm în același spațiu cu migdale, nuci, arahide, soia și gluten.')} />
      </Sec>
      <Q lang={lang} items={items} />
      <More lang={lang} ids={['torturi', 'preturi', 'cate-kg', 'poza']} />
      <Contact />
      <Ld json={ld(lang, paths.gusturi, h, t, items)} />
    </main>
  )
}

type Id = { params: Promise<{ id: string }> }
export const gustParams = () => flavours.map((f) => ({ id: f.id }))
export async function gustMeta(lang: Lang, { params }: Id): Promise<Metadata> {
  const f = own(flavourById, (await params).id)
  return f ? pageMeta(lang, `/gusturi/${f.id}`, flavourHead(lang, f.id), `gust-${f.id}`) : {}
}
export async function GustView({ lang, params }: P & Id) {
  const f = own(flavourById, (await params).id)
  if (!f) notFound()
  const h = flavourHead(lang, f.id), name = tr(lang, f.name), x = L(lang), path = `/gusturi/${f.id}`
  const t = [...trail(lang, 'gusturi'), { name, path }]
  const with_ = cakes.filter((c) => c.flavours.indexOf(f.id) < 3).slice(0, 4)
  const own_: QA[] = [
    { id: 'pret-gust', q: pick(lang, `Cât costă un tort ${name}?`, `Сколько стоит торт «${name}»?`), a: pick(lang, `Un tort ${name} costă ${x.lei(kgPrice(f.id))} kilogramul, la orice greutate: ${x.lei(plain(f.id, 0.5))} la 500 g, ${x.lei(plain(f.id, MID_W))} la ${x.kg(MID_W)}, ${x.lei(plain(f.id, 2))} la 2 kg și ${x.lei(plain(f.id, 3))} la 3 kg, cu textul inclus și fără decor. Decorul se plătește separat: la un tort de ${x.kg(MID_W)}, de la ${x.lei(decorRange(MID_W)[0])}, după model.`, `Торт «${name}» стоит ${x.lei(kgPrice(f.id))} за килограмм при любом весе: ${x.lei(plain(f.id, 0.5))} за 500 г, ${x.lei(plain(f.id, MID_W))} за ${x.kg(MID_W)}, ${x.lei(plain(f.id, 2))} за 2 кг и ${x.lei(plain(f.id, 3))} за 3 кг, с надписью и без декора. Декор считается отдельно: для торта на ${x.kg(MID_W)} – от ${x.lei(decorRange(MID_W)[0])}, в зависимости от модели.`) },
    { id: 'ce-are', q: pick(lang, `Ce conține tortul ${name}?`, `Что входит в торт «${name}»?`), a: pick(lang, `${tr(lang, f.story)} Ingrediente principale: ${f.ingredients.map((i) => tr(lang, i)).join(', ')}. Alergeni: ${f.allergens.map((a) => tr(lang, a)).join(', ')}.`, `${tr(lang, f.story)} Основные ингредиенты: ${f.ingredients.map((i) => tr(lang, i)).join(', ')}. Аллергены: ${f.allergens.map((a) => tr(lang, a)).join(', ')}.`) },
  ]
  const items = [...own_, ...qa(lang, ['combinatii', 'pastrare', 'termen', 'livrare'])]
  const others = flavours.filter((o) => o.id !== f.id)
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} flavour={f.id} cut={['urca', 'felie', 'usa'][flavours.indexOf(f) % 3]} updated><BtnLink href={`/torturi?gust=${f.id}`}>{pick(lang, 'Alege un tort cu acest gust', 'Выбрать торт с этой начинкой')}</BtnLink></PageHead>
      <Sec id="inauntru" title={pick(lang, 'Ce e înăuntru', 'Что внутри')}>
        <div className={s.two}>
          <div><h3>{pick(lang, 'Straturi, de sus în jos', 'Слои, сверху вниз')}</h3><ol className={s.bands}>{(f.list ?? f.layers.map((l) => l.name)).filter(Boolean).map((l, i) => <li key={i}>{tr(lang, l)}</li>)}</ol></div>
          <div><h3>{pick(lang, 'Ingrediente', 'Ингредиенты')}</h3><ul className={s.bands}>{f.ingredients.map((i) => <li key={i}>{tr(lang, i)}</li>)}</ul></div>
        </div>
        <Facts items={[[pick(lang, 'Alergeni', 'Аллергены'), f.allergens.map((a) => tr(lang, a)).join(', ')], [pick(lang, 'Păstrare', 'Хранение'), tr(lang, 'La frigider, 72 de ore. Scoate-l cu 30 de minute înainte de tăiere.')]]} />
      </Sec>
      <Sec id="pret" wide title={pick(lang, `Cât costă un tort ${name}`, `Сколько стоит торт «${name}»`)}><PlainPrices lang={lang} only={f.id} /><p className={s.small}>{pick(lang, 'Prețul e pentru tortul simplu, cu textul tău. Decorul din poză se adaugă și îl vezi în pagina fiecărui tort.', 'Цена за простой торт с вашей надписью. Декор как на фото считается отдельно, его стоимость указана на странице каждого торта.')}</p></Sec>
      <Sec id="torturi" wide title={pick(lang, `Torturi care se potrivesc cu ${name}`, `Торты, к которым подходит «${name}»`)}><Shelves cakes={with_} cols={4} flavour={f.id} /></Sec>
      <Q lang={lang} items={items} />
      <Sec id="alte" wide title={pick(lang, 'Celelalte gusturi', 'Другие начинки')}><Links items={others.map((o) => ({ href: `/gusturi/${o.id}`, name: tr(lang, o.name), text: tr(lang, o.short) }))} /></Sec>
      <Contact />
      <Ld json={ld(lang, path, h, t, items)} />
    </main>
  )
}

/* ---------- botez și cumătrie ---------- */
export const botezMeta = meta('botez', 'sfantul-botez')
export function BotezView({ lang }: P) {
  const h = head(lang, 'botez'), t: Crumb[] = trail(lang, 'torturi', 'botez'), x = L(lang), list_ = baptism.map((b) => cakeBySlug[b]), items = qa(lang, ['botez', 'invitati', 'termen', 'text', 'mare', 'poza'])
  return (
    <main id="continut">
      <PageHead lang={lang} head={h} trail={t} cake="sfantul-botez" cut="usa" updated />
      <Sec id="modele" wide title={pick(lang, 'Modelele noastre', 'Наши модели')}><Shelves cakes={list_} cols={3} priority={3} /></Sec>
      <Sec id="pret" wide title={pick(lang, 'Preț la fiecare greutate', 'Цена за каждый вес')}><CakePrices lang={lang} slugs={baptism} weights={WEIGHTS} /></Sec>
      <Sec id="alegi" title={pick(lang, 'Cum alegi', 'Как выбрать')}><Paras items={pick(lang,
        [`${cakeName(lang, 'ursulet-nor')} e alb cu urme bleu, ${cakeName(lang, 'iepuras-nor')} e alb cu urme roz, iar ${cakeName(lang, 'sfantul-botez')} are eucalipt, un carusel cu botoșei și foiță aurie. Ursulețul și iepurașul au o aripă și sfere, iar figurinele sunt din ciocolată.`, `Pentru 20 de invitați e nevoie de ${kg(lang, weightFor(20)!)}, pentru 25, de ${kg(lang, weightFor(25)!)}. Dacă masa e mai mare, facem tortul pe etaje sau două torturi, iar prețul ți-l spunem la telefon.`, `Se comandă cu cel puțin ${zile(lang, baptismLead)} înainte. Poți scrie pe tort numele copilului și data, sau „Vreți să fiți nașii noștri?” pe un bento, de la ${x.lei(catalogFrom('bento-mesaj'))}. Livrarea e gratuită de la ${x.free}, în Chișinău și în suburbii.`],
        [`${cakeName(lang, 'ursulet-nor')} – белый с голубыми мазками, ${cakeName(lang, 'iepuras-nor')} – с розовыми, а ${cakeName(lang, 'sfantul-botez')} – с эвкалиптом, каруселью с пинетками и сусальным золотом. У мишки и зайчика есть крыло и сферы, фигурки сделаны из шоколада.`, `На 20 гостей нужно ${kg(lang, weightFor(20)!)}, на 25 – ${kg(lang, weightFor(25)!)}. Если гостей больше, сделаем ярусный торт или два торта, цену назовём по телефону.`, `Заказывать нужно минимум за ${zile(lang, baptismLead)}. На торте можно написать имя ребёнка и дату, а на бенто – «Будете нашими крёстными?», от ${x.lei(catalogFrom('bento-mesaj'))}. Доставка бесплатная от ${x.free}, по Кишинёву и в пригороды.`])} /></Sec>
      <Q lang={lang} items={items} />
      <Sec id="alte" wide title={pick(lang, 'Alte ocazii', 'Другие поводы')}><Links items={occasions.map((o) => ({ href: `/torturi/${o.path}`, name: tr(lang, o.name), text: tr(lang, o.line) }))} /></Sec>
      <Contact />
      <Ld json={ld(lang, paths.botez, h, t, items, itemList(lang, list_))} />
    </main>
  )
}
