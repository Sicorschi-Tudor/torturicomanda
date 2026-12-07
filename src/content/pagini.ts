import { site } from '@/config/site'
import { WEIGHTS } from '@/data/greutati'
import { flavourById, flavours } from '@/data/gusturi'
import { cakeBySlug, cakes, type Occasion } from '@/data/torturi'
import { MAX_CAKE_TEXT } from '@/data/cerere'
import { kg, lei, portions, tr, type Lang } from '@/i18n'
import { REQUEST_LEAD, cakeLead, catalogFrom, kgPrice, plain } from '@/lib/price'
import type { PageId } from './legaturi'
import { KG_MAX, KG_MIN, L, MAX_W, MID_W, MIN_W, baptism, cakeFrom, cakeName, cate, cheapest, hearts, hearts2, leadMin, list, occasionFrom, ofOccasion, pick, plainMin, range, ruN, topKg, weightFor, zile } from './facts'

/** titlu și descriere pentru căutare, titlul din pagină și primul paragraf */
export type Head = { title: string; desc: string; h1: string; lead: string }
export * from './legaturi'

/** anul în care s-a construit site-ul; se schimbă la primul build din an */
const YEAR = new Date().getFullYear()

export function head(lang: Lang, id: PageId): Head {
  const x = L(lang), n = cakes.length, g = flavours.length, from = x.lei(cheapest)
  const bot = x.lei(Math.min(...baptism.map(catalogFrom))), botKg = x.kg(topKg(baptism.map((s) => cakeBySlug[s])))
  const text = pick(lang, cate(MAX_CAKE_TEXT, 'caractere'), ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков']))
  const all: Record<PageId, [Head, Head]> = {
    acasa: [
      { title: `Torturi la comandă în Chișinău cu livrare, de la ${from}`, desc: `Torturi la comandă în Chișinău și suburbii: ${cate(n, 'modele')}, ${cate(g, 'gusturi')}, ${range(lang)}, cu prețul pe loc. Livrare ${x.city}, gratuită de la ${x.free}. Comenzi pe site non-stop.`, h1: 'Torturi la comandă în Chișinău', lead: '' },
      { title: `Торты на заказ в Кишинёве с доставкой, от ${from}`, desc: `Торты на заказ в Кишинёве и пригородах: ${ruN(n, ['модель', 'модели', 'моделей'])}, ${ruN(g, ['начинка', 'начинки', 'начинок'])}, ${range(lang)}, цена сразу на сайте. Доставка ${x.city}, от ${x.free} бесплатно. Заказы круглосуточно.`, h1: 'Торты на заказ в Кишинёве', lead: '' },
    ],
    torturi: [
      { title: `Tort la comandă: ${cate(n, 'modele')} cu preț, Chișinău`, desc: `Vitrina cu torturi la comandă în Chișinău: ${cate(n, 'modele')} de la ${from}, oricare cu oricare din ${cate(g, 'gusturi')}, de la ${x.kg(MIN_W)}, cele mai multe până la ${x.kg(MAX_W)}. Textul e inclus, livrăm în oraș și suburbii.`, h1: 'Torturi la comandă', lead: `Prețurile de aici sunt la ${x.kg(MIN_W)}. Gustul, greutatea și textul le alegi în pagina tortului.` },
      { title: `Торты на заказ: ${ruN(n, ['модель', 'модели', 'моделей'])} с ценами, Кишинёв`, desc: `Витрина тортов на заказ в Кишинёве: ${ruN(n, ['модель', 'модели', 'моделей'])} от ${from}, любая с любой из ${ruN(g, ['начинки', 'начинок', 'начинок'])}, вес от ${x.kg(MIN_W)}, большинство до ${x.kg(MAX_W)}. Выбираете онлайн, надпись включена, доставляем по городу и в пригороды.`, h1: 'Торты на заказ', lead: `Цены здесь указаны за ${x.kg(MIN_W)}. Начинку, вес и надпись вы выбираете на странице торта.` },
    ],
    gusturi: [
      { title: `Gusturi de tort: ${cate(g, 'umpluturi')} cu preț și compoziție`, desc: `${flavours.map((f) => f.name).join(', ')}: ce e înăuntru, alergeni și preț la fiecare greutate. Torturi la comandă în Chișinău.`, h1: 'Gusturile noastre', lead: `${cate(g, 'gusturi')}, oricare la orice tort din vitrină. La fiecare scrie ce e înăuntru, ce alergeni are și cât costă ${range(lang)}.` },
      { title: `Начинки для торта: ${ruN(g, ['вкус', 'вкуса', 'вкусов'])} с ценой и составом`, desc: `${flavours.map((f) => tr('ru', f.name)).join(', ')}: что внутри, аллергены и цена за каждый вес. Торты на заказ в Кишинёве.`, h1: 'Наши начинки', lead: `${ruN(g, ['начинка', 'начинки', 'начинок'])}, любая для любого торта с витрины. Для каждой указано, что внутри, какие аллергены и сколько стоит ${range(lang)}.` },
    ],
    preturi: [
      { title: `Cât costă un tort la comandă în Chișinău: prețuri ${YEAR}`, desc: `Prețuri la torturi în Chișinău: kilogramul de tort simplu, cu text, costă ${KG_MIN}–${x.lei(KG_MAX)}, adică de la ${x.lei(plainMin(0.5))} la 500 g și ${x.lei(plainMin(MID_W))} la ${x.kg(MID_W)}. Tabel cu toate gusturile, greutățile și decorul.`, h1: 'Cât costă un tort la comandă', lead: `Un tort simplu, cu text, costă între ${KG_MIN} și ${x.lei(KG_MAX)} kilogramul, după gust: de la ${x.lei(plainMin(0.5))} la 500 g, de la ${x.lei(plainMin(MID_W))} la ${x.kg(MID_W)} și de la ${x.lei(plainMin(2))} la 2 kg. Decorul din poză se adaugă separat, iar textul e inclus.` },
      { title: `Сколько стоит торт на заказ в Кишинёве: цены ${YEAR}`, desc: `Цены на торты в Кишинёве: килограмм простого торта с надписью стоит ${KG_MIN}–${x.lei(KG_MAX)}, это от ${x.lei(plainMin(0.5))} за 500 г и ${x.lei(plainMin(MID_W))} за ${x.kg(MID_W)}. Таблица: все начинки, вес и декор.`, h1: 'Сколько стоит торт на заказ', lead: `Простой торт с надписью стоит от ${KG_MIN} до ${x.lei(KG_MAX)} за килограмм, в зависимости от начинки: от ${x.lei(plainMin(0.5))} за 500 г, от ${x.lei(plainMin(MID_W))} за ${x.kg(MID_W)} и от ${x.lei(plainMin(2))} за 2 кг. Декор как на фото считается отдельно, надпись включена.` },
    ],
    livrare: [
      { title: `Livrare de torturi în Chișinău și suburbii: ${site.delivery.chisinau} și ${site.delivery.suburbii} lei`, desc: `Livrăm torturi la comandă în Chișinău cu ${x.city} și în suburbii cu ${x.suburb}, gratuit de la ${x.free}. Zilnic, ${x.hours}. Sau ridici gratuit din Botanica, bd. Dacia 60/12.`, h1: 'Livrare în Chișinău și suburbii', lead: `Livrarea costă ${x.city} în Chișinău și ${x.suburb} în suburbii. Pentru comenzi de la ${x.free}, e gratuită. Sau ridici tortul gratuit din atelier, din sectorul Botanica.` },
      { title: `Доставка тортов по Кишинёву и пригородам: ${site.delivery.chisinau} и ${site.delivery.suburbii} леев`, desc: `Доставляем торты на заказ по Кишинёву за ${x.city} и в пригороды за ${x.suburb}, от ${x.free} бесплатно. Ежедневно, ${x.hours}. Или самовывоз на Ботанике, бул. Дачия 60/12.`, h1: 'Доставка по Кишинёву и пригородам', lead: `Доставка стоит ${x.city} по Кишинёву и ${x.suburb} в пригороды. При заказе от ${x.free} она бесплатная. Или забирайте торт бесплатно из мастерской в секторе Ботаника.` },
    ],
    poza: [
      { title: 'Tort după poză, la comandă în Chișinău', desc: `Trimiți poza tortului pe care îl vrei, alegi greutatea, gustul și textul, iar noi te sunăm cu prețul înainte să decizi. Torturi personalizate în Chișinău, comandate cu cel puțin ${REQUEST_LEAD} zile înainte.`, h1: 'Tort după poza ta', lead: `Ai văzut un tort care ți-a plăcut? Trimite poza, alege greutatea și gustul, iar noi te sunăm cu prețul înainte să decizi.` },
      { title: 'Торт по вашему фото на заказ в Кишинёве', desc: `Присылаете фото торта, который хотите, выбираете вес, начинку и надпись, а мы звоним и называем цену до того, как вы примете решение. Торты по вашему эскизу в Кишинёве, минимум за ${REQUEST_LEAD} дня.`, h1: 'Торт по вашему фото', lead: 'Увидели торт, который понравился? Пришлите фото, выберите вес и начинку, и мы позвоним и назовём цену до того, как вы примете решение.' },
    ],
    'cate-kg': [
      { title: 'Câte kg de tort pentru 10, 20, 30 de persoane: tabel', desc: `Calculator și tabel: la câte persoane ajunge un tort de ${x.kg(MID_W)}, 2, 3 sau 4 kg și ce greutate alegi pentru 10, 15, 20 sau 25 de invitați. Porția e de ${x.portion}, cu prețuri în lei.`, h1: 'Câte kg de tort îți trebuie', lead: `Socotim cam ${x.portion} de tort de persoană: ${x.kg(MID_W)} înseamnă ${cate(portions(MID_W), 'porții')}, 2 kg ${portions(2)}, 3 kg ${portions(3)}. Spune câți invitați ai și vezi greutatea potrivită.` },
      { title: 'Сколько кг торта на 10, 20, 30 человек: таблица', desc: `Калькулятор и таблица: на сколько человек торт на ${x.kg(MID_W)}, 2, 3 или 4 кг и какой вес выбрать на 10, 15, 20 или 25 гостей. Порция ${x.portion}, цены в леях.`, h1: 'Сколько кг торта нужно', lead: `Считаем примерно ${x.portion} торта на человека: ${x.kg(MID_W)} – это ${ruN(portions(MID_W), ['порция', 'порции', 'порций'])}, 2 кг – ${portions(2)}, 3 кг – ${portions(3)}. Укажите число гостей и увидите подходящий вес.` },
    ],
    mesaje: [
      { title: 'Ce să scrii pe tort: mesaje pentru mama, soț, prieteni', desc: `Idei scurte de text pentru tort, de cel mult ${text}: zi de naștere, mama, soț, soție, copii, botez, nași, 8 martie și 14 februarie. Textul pe tort e inclus în preț.`, h1: 'Ce să scrii pe tort', lead: `Mesaje scurte, care încap pe tort: cel mult ${text}. Textul e inclus în preț la toate torturile pe care se poate scrie.` },
      { title: 'Что написать на торте: надписи маме, мужу, подруге', desc: `Короткие идеи надписей на торт, до ${text}: день рождения, маме, мужу, жене, детям, на крестины, крёстным, 8 марта и 14 февраля. Надпись на торте включена в цену.`, h1: 'Что написать на торте', lead: `Короткие надписи, которые помещаются на торте: до ${text}. Надпись включена в цену всех тортов, на которых можно писать.` },
    ],
    intrebari: [
      { title: 'Întrebări despre torturi la comandă în Chișinău', desc: `Preț, greutate, gusturi, alergeni, termen, livrare în Chișinău și suburbii, tort după poză: răspunsuri scurte, cu cifre, despre torturile la comandă de la ChocoTort.`, h1: 'Întrebări și răspunsuri', lead: 'Ce ne întreabă oamenii înainte să comande un tort, cu răspunsuri scurte și cu cifre.' },
      { title: 'Вопросы о тортах на заказ в Кишинёве', desc: `Цена, вес, начинки, аллергены, сроки, доставка по Кишинёву и пригородам, торт по фото: короткие ответы с цифрами о тортах на заказ от ChocoTort.`, h1: 'Вопросы и ответы', lead: 'Что у нас спрашивают перед заказом торта, с короткими ответами и цифрами.' },
    ],
    contact: [
      { title: 'Contact: atelier de torturi în Botanica, Chișinău', desc: `ChocoTort, atelier de torturi la comandă: bd. Dacia 60/12, sectorul Botanica, Chișinău. Telefon, Viber, WhatsApp, Telegram ${site.phone}. Zilnic ${x.hours}, comenzi pe site non-stop.`, h1: 'Atelierul ChocoTort, Botanica', lead: `Atelier de torturi la comandă pe bd. Dacia 60/12, sectorul Botanica, Chișinău. Zilnic ${x.hours}; pe site poți comanda la orice oră.` },
      { title: 'Контакты: мастерская тортов, Ботаника, Кишинёв', desc: `ChocoTort, мастерская тортов на заказ: бул. Дачия 60/12, сектор Ботаника, Кишинёв. Телефон, Viber, WhatsApp, Telegram ${site.phone}. Ежедневно ${x.hours}, заказы на сайте круглосуточно.`, h1: 'Мастерская ChocoTort, Ботаника', lead: `Мастерская тортов на заказ на бул. Дачия 60/12, сектор Ботаника, Кишинёв. Ежедневно ${x.hours}; на сайте заказ можно оставить в любое время.` },
    ],
    botez: [
      { title: `Tort de botez și cumătrie în Chișinău, de la ${bot}`, desc: `Torturi pentru botez și cumătrie la comandă în Chișinău: cu ursuleț sau iepuraș pe nor, cu botoșei și eucalipt, de la ${bot}. Pentru băieți și fetițe, ${cate(g, 'gusturi')}, până la ${botKg}, text inclus.`, h1: 'Torturi de botez și cumătrie', lead: `${cate(baptism.length, 'torturi')} pentru botez și cumătrie, de la ${bot}: cu urme bleu, cu urme roz sau cu eucalipt. Numele copilului îl scriem pe tort, fără cost în plus.` },
      { title: `Торт на крестины и кумэтрию в Кишинёве, от ${bot}`, desc: `Торты на крестины и кумэтрию на заказ в Кишинёве: мишка или зайчик на облаке, пинетки и эвкалипт, от ${bot}. Мальчику и девочке, ${ruN(g, ['начинка', 'начинки', 'начинок'])}, до ${botKg}, надпись включена.`, h1: 'Торты на крестины и кумэтрию', lead: `${ruN(baptism.length, ['торт', 'торта', 'тортов'])} на крестины и кумэтрию, от ${bot}: с голубыми мазками, с розовыми мазками или с эвкалиптом. Имя ребёнка пишем на торте без доплаты.` },
    ],
  }
  return pick(lang, ...all[id])
}

export type Cat = Head & { intro: string[]; faq: string[] }
export function category(lang: Lang, id: Occasion): Cat {
  const x = L(lang), of = ofOccasion(id), from = x.lei(occasionFrom(id)), n = of.length, g = flavours.length
  const nm = (s: string) => cakeName(lang, s)
  const p = (s: string, w = MIN_W) => x.lei(cakeFrom(s, w))
  const gusturi = cate(g, 'gusturi'), gGen = ruN(g, ['начинки', 'начинок', 'начинок'])
  const text = pick(lang, cate(MAX_CAKE_TEXT, 'caractere'), ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков']))
  const torturi = pick(lang, cate(n, 'torturi'), ruN(n, ['торт', 'торта', 'тортов']))
  /** cel mai repede tort din categorie, în zile */
  const fast = zile(lang, leadMin(of))
  /* inimile: cea mai ieftină, cea mai ieftină tăiată ca diamantul, de la ce greutate se face din două și până unde */
  const heart = x.lei(Math.min(...hearts.map(catalogFrom))), diamond = x.lei(Math.min(...hearts2.map((c) => catalogFrom(c.slug))))
  const two = hearts2[0], heartKg = x.kg(topKg(hearts.map((s) => cakeBySlug[s])))
  /** cel mai ieftin tort cu decor din categorie */
  const decorFrom = x.lei(Math.min(...of.filter((c) => c.decor).map((c) => catalogFrom(c.slug))))
  const all: Record<Occasion, [Cat, Cat]> = {
    bento: [
      { title: `Bento tort la comandă în Chișinău, de la ${from}`, desc: `Bento tort de ${x.kg(MIN_W)}, cu mesajul tău inclus, de la ${from}. ${gusturi}, gata în ${fast}. Ridici din Botanica sau livrăm în Chișinău și suburbii.`, h1: 'Bento torturi', lead: '',
        intro: [`Bento este tortul mic, de dat în dar: ${x.kg(MIN_W)}, cam ${cate(portions(MIN_W), 'porții')}, cu mesajul tău scris pe el. Prețul pornește de la ${from}, textul de până la ${text} e inclus, iar gustul îl alegi dintre cele ${g}.`, `${nm('bento-mesaj')} e cel mai simplu: cremă netedă, perle pe margine și cuvintele tale. ${nm('doar-tu')} e o inimă, ${nm('pisica-somnoroasa')} are o pisică sub plăpumioară, iar ${nm('ursulet-inima')} un ursuleț cu inimă. Merg pentru o zi de naștere, pentru iubit sau iubită, pentru o prietenă ori ca să-i rogi pe cei dragi să vă fie nași.`, `Se comandă cu ${fast} înainte. Îl ridici gratuit din atelierul din Botanica sau îl aducem noi, cu ${x.city} în Chișinău și ${x.suburb} în suburbii.`], faq: ['bento', 'bento-ce', 'text', 'termen', 'livrare'] },
      { title: `Бенто-торт на заказ в Кишинёве, от ${from}`, desc: `Бенто-торт ${x.kg(MIN_W)} с вашей надписью от ${from}. Надпись включена, ${ruN(g, ['начинка', 'начинки', 'начинок'])}, готов за ${fast}. Самовывоз на Ботанике или доставка по Кишинёву и пригородам.`, h1: 'Бенто-торты', lead: '',
        intro: [`Бенто – маленький торт в подарок: ${x.kg(MIN_W)}, примерно ${ruN(portions(MIN_W), ['порция', 'порции', 'порций'])}, с вашей надписью. Цена от ${from}, надпись до ${text} включена, начинку выбираете из ${g}.`, `${nm('bento-mesaj')} – самый простой: гладкий крем, жемчуг по краю и ваши слова. ${nm('doar-tu')} – сердце, ${nm('pisica-somnoroasa')} – с кошкой под одеяльцем, ${nm('ursulet-inima')} – с мишкой и сердцем. Подойдут на день рождения, парню или девушке, подруге или чтобы попросить стать крёстными.`, `Заказывать нужно за ${fast}. Забираете бесплатно из мастерской на Ботанике, или привезём: ${x.city} по Кишинёву и ${x.suburb} в пригороды.`], faq: ['bento', 'bento-ce', 'text', 'termen', 'livrare'] },
    ],
    '14-februarie': [
      { title: `Torturi de 14 februarie, inimi de la ${heart}`, desc: `Torturi de 14 februarie la comandă în Chișinău, de la ${from}. Tort în formă de inimă de la ${heart}, inimi tăiate ca un diamant, în velur de ciocolată, de la ${diamond}. Textul e inclus.`, h1: 'Torturi de 14 februarie', lead: '',
        intro: [`Pentru Ziua Îndrăgostiților avem ${torturi}, de la ${from}. Dintre ele, ${hearts.length} sunt în formă de inimă: ${list(lang, hearts.map((s) => `${nm(s)} (de la ${p(s)})`))}. ${list(lang, hearts2.map((c) => nm(c.slug)))} sunt tăiate ca un diamant și acoperite cu velur de ciocolată.`, `Dacă vrei ceva mic, ${nm('bento-mesaj')} pornește de la ${p('bento-mesaj')}, cu cuvintele tale scrise cu cremă. La inimile tăiate ca diamantul, de la ${x.kg(two.twoFrom!)} facem două inimi, nu una, și e nevoie de ${zile(lang, cakeLead(two.slug, two.twoFrom!))}. Torturile-inimă se fac până la ${heartKg}.`, `Pentru 14 februarie comenzile se adună repede: poți lăsa comanda cu până la ${cate(site.maxDaysAhead, 'zile')} înainte, iar în ultima clipă e nevoie de cel puțin ${fast}.`], faq: ['inima', 'text', 'termen', 'bento', 'livrare'] },
      { title: `Торты на 14 февраля, торт-сердце от ${heart}`, desc: `Торты на 14 февраля на заказ в Кишинёве, от ${from}. Торт-сердце от ${heart}, сердца с гранями бриллианта в шоколадном велюре от ${diamond}. Надпись включена.`, h1: 'Торты на 14 февраля', lead: '',
        intro: [`На День святого Валентина у нас ${torturi}, от ${from}. Из них ${hearts.length} в форме сердца: ${list(lang, hearts.map((s) => `${nm(s)} (от ${p(s)})`))}. ${list(lang, hearts2.map((c) => nm(c.slug)))} – с гранями бриллианта, в шоколадном велюре.`, `Если хочется маленький, ${nm('bento-mesaj')} стоит от ${p('bento-mesaj')}, с вашими словами из крема. У сердец с гранями при весе от ${x.kg(two.twoFrom!)} делаем два сердца, а не одно, и нужно ${zile(lang, cakeLead(two.slug, two.twoFrom!))}. Торты-сердца делаем до ${heartKg}.`, `К 14 февраля заказов много: оставить заказ можно уже за ${ruN(site.maxDaysAhead, ['день', 'дня', 'дней'])}, но не позднее чем за ${fast}.`], faq: ['inima', 'text', 'termen', 'bento', 'livrare'] },
    ],
    '8-martie': [
      { title: `Torturi de 8 martie pentru mama, de la ${from}`, desc: `Torturi de 8 martie la comandă în Chișinău, de la ${from}: lalele și buchete modelate de mână, fluturi, macarons. Mesaj pentru mama inclus, livrare în oraș și suburbii.`, h1: 'Torturi de 8 martie', lead: '',
        intro: [`Pentru 8 martie avem ${torturi}, de la ${from}: flori modelate de mână din pastă de zahăr, fluturi comestibili, macarons și mesajul tău pentru mama, bunica, soția sau colega.`, `${nm('lalele')} are florile modelate una câte una (de la ${p('lalele')}), iar ${nm('buchet-mama')}, frezii din pastă de zahăr (de la ${p('buchet-mama')}). ${nm('fluturi-albi')} e roz-pudră, ${nm('fluturi-perle')} e roz-pal, amândouă cu perle și foiță aurie. Un bento cu două cuvinte costă de la ${p('bento-mesaj')}.`, `Ziua e aglomerată, așa că lasă comanda din timp; pe site se poate la orice oră. Livrăm în Chișinău cu ${x.city}, în suburbii cu ${x.suburb}, gratuit de la ${x.free}.`], faq: ['martie', 'text', 'termen', 'devreme', 'livrare'] },
      { title: `Торты на 8 марта для мамы, от ${from}`, desc: `Торты на 8 марта на заказ в Кишинёве, от ${from}: тюльпаны и букеты ручной лепки, бабочки, макарон. Надпись для мамы включена, доставка по городу и в пригороды.`, h1: 'Торты на 8 марта', lead: '',
        intro: [`На 8 марта у нас ${torturi}, от ${from}: цветы ручной лепки из сахарной пасты, съедобные бабочки, макарон и ваша надпись для мамы, бабушки, жены или коллеги.`, `На торте ${nm('lalele')} каждый цветок вылеплен отдельно (от ${p('lalele')}), на ${nm('buchet-mama')} – фрезии из сахарной пасты (от ${p('buchet-mama')}). ${nm('fluturi-albi')} – пудрово-розовый, ${nm('fluturi-perle')} – бледно-розовый, оба с жемчугом и сусальным золотом. Бенто с двумя словами стоит от ${p('bento-mesaj')}.`, `День загруженный, поэтому оставляйте заказ заранее; на сайте это можно сделать в любое время. Доставка по Кишинёву ${x.city}, в пригороды ${x.suburb}, от ${x.free} бесплатно.`], faq: ['martie', 'text', 'termen', 'devreme', 'livrare'] },
    ],
    copii: [
      { title: `Torturi pentru copii la comandă în Chișinău, de la ${from}`, desc: `Torturi pentru copii în Chișinău, de la ${from}: ursuleți, iepurași, baloane și cifra vârstei. ${gusturi}, text inclus, sau tort după poza personajului preferat.`, h1: 'Torturi pentru copii', lead: '',
        intro: [`Torturile pentru copii pornesc de la ${from}. ${nm('ursulet-baloane')} are un ursuleț cu baloane și cifra zilei, modelate din pastă de zahăr, iar vârsta o alegi tu: de la ${p('ursulet-baloane')} la ${x.kg(MIN_W)} și ${p('ursulet-baloane', MID_W)} la ${x.kg(MID_W)}. Tortul ${nm('pisica-somnoroasa')} e mic, bun pentru o aniversare în familie.`, `Pentru botez și cumătrie sunt ${list(lang, baptism.map(nm))}, cu figurine din ciocolată. Le găsești și pe pagina lor, cu prețuri la fiecare greutate.`, `Copilul vrea alt personaj? Trimite o poză, alege greutatea și gustul, iar noi te sunăm cu prețul înainte să decizi. Pentru 10 invitați e nevoie de ${x.kg(weightFor(10)!)}, pentru 20, de ${x.kg(weightFor(20)!)}.`], faq: ['copii', 'botez', 'invitati', 'alergeni', 'termen', 'poza'] },
      { title: `Детские торты на заказ в Кишинёве, от ${from}`, desc: `Детские торты в Кишинёве, от ${from}: мишки, зайчики, шары и цифра возраста. ${ruN(g, ['начинка', 'начинки', 'начинок'])}, надпись включена, или торт по фото любимого персонажа.`, h1: 'Детские торты', lead: '',
        intro: [`Детские торты стоят от ${from}. На торте ${nm('ursulet-baloane')} – мишка с шарами и цифра возраста из сахарной пасты, возраст выбираете вы: от ${p('ursulet-baloane')} за ${x.kg(MIN_W)} и ${p('ursulet-baloane', MID_W)} за ${x.kg(MID_W)}. ${nm('pisica-somnoroasa')} – маленький торт для праздника в кругу семьи.`, `На крестины и кумэтрию есть ${list(lang, baptism.map(nm))} с фигурками из шоколада. Они собраны и на отдельной странице, с ценами за каждый вес.`, `Нужен другой персонаж? Пришлите фото, выберите вес и начинку, и мы позвоним и назовём цену до того, как вы примете решение. На 10 гостей нужно ${x.kg(weightFor(10)!)}, на 20 – ${x.kg(weightFor(20)!)}.`], faq: ['copii', 'botez', 'invitati', 'alergeni', 'termen', 'poza'] },
    ],
    'zi-de-nastere': [
      { title: `Tort aniversar și de zi de naștere în Chișinău, de la ${from}`, desc: `Tort de zi de naștere sau aniversar la comandă în Chișinău, de la ${from}: cu fundă, macarons, buchet sau negru cu auriu. Vezi prețul pe loc, textul e inclus.`, h1: 'Torturi de zi de naștere și aniversare', lead: '',
        intro: [`Un tort de zi de naștere sau aniversar costă de la ${from}, doar cu text, și de la ${decorFrom} cu decor. Sunt ${cate(n, 'modele')}, pe care le poți comanda cu oricare dintre cele ${gusturi}, ${range(lang, MIN_W, topKg(of))}.`, `Pentru mamă sau soție: ${nm('buchet-mama')}, ${nm('macarons-flori')} sau ${nm('funda-roz')}. Pentru soț, tată sau o aniversare de seară: ${nm('negru-auriu')}, cu foiță aurie și două toppere. Pentru copii: ${nm('ursulet-baloane')}. Pentru prieteni și colegi: ${nm('bento-mesaj')}, cu o glumă scrisă pe el.`, `Nu știi ce greutate să alegi? Socotește ${x.portion} de persoană: ${x.kg(MID_W)} ajunge la ${portions(MID_W)}, 2 kg la ${portions(2)}, 3 kg la ${portions(3)}.`], faq: ['nastere', 'pret-17', 'pret-2', 'invitati', 'termen', 'livrare'] },
      { title: `Торты на день рождения и юбилей в Кишинёве, от ${from}`, desc: `Торт на день рождения или юбилей на заказ в Кишинёве, от ${from}: с бантом, макарон, букетом или чёрный с золотом. Цена видна сразу, надпись включена.`, h1: 'Торты на день рождения и юбилей', lead: '',
        intro: [`Торт на день рождения или юбилей стоит от ${from}, только с надписью, и от ${decorFrom} с декором. У нас ${ruN(n, ['модель', 'модели', 'моделей'])}, каждую можно заказать с любой из ${gGen}, ${range(lang, MIN_W, topKg(of))}.`, `Маме или жене: ${nm('buchet-mama')}, ${nm('macarons-flori')} или ${nm('funda-roz')}. Мужу, папе или на вечерний юбилей: ${nm('negru-auriu')} с сусальным золотом и двумя топперами. Детям: ${nm('ursulet-baloane')}. Друзьям и коллегам: ${nm('bento-mesaj')} с шуткой.`, `Не знаете, какой вес выбрать? Считайте ${x.portion} на человека: ${x.kg(MID_W)} – ${ruN(portions(MID_W), ['порция', 'порции', 'порций'])}, 2 кг – ${portions(2)}, 3 кг – ${portions(3)}.`], faq: ['nastere', 'pret-17', 'pret-2', 'invitati', 'termen', 'livrare'] },
    ],
  }
  return pick(lang, ...all[id])
}

const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
export function flavourHead(lang: Lang, id: string): Head {
  const f = flavourById[id], name = tr(lang, f.name), from = lei(lang, plain(id, WEIGHTS[0])), perKg = lei(lang, kgPrice(id))
  return pick(lang,
    { title: `Tort ${name} la comandă în Chișinău, de la ${from}`, desc: `Tort ${name}: ${low(tr(lang, f.short))}. ${perKg} kilogramul: ${from} la ${kg(lang, MIN_W)}, până la ${kg(lang, MAX_W)}. Compoziție, alergeni și preț la fiecare greutate. Livrare în Chișinău și suburbii.`, h1: `Tort ${name}`, lead: tr(lang, f.story) },
    { title: `Торт «${name}» на заказ в Кишинёве, от ${from}`, desc: `Торт «${name}»: ${low(tr(lang, f.short))}. ${perKg} за килограмм: ${from} за ${kg(lang, MIN_W)}, до ${kg(lang, MAX_W)}. Состав, аллергены и цена за каждый вес. Доставка по Кишинёву и в пригороды.`, h1: `Торт «${name}»`, lead: tr(lang, f.story) })
}
export const weightText = (lang: Lang, w: number) => kg(lang, w)
