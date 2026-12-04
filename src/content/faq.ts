import { site } from '@/config/site'
import { WEIGHTS } from '@/data/greutati'
import { cakeBySlug, cakes } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { MAX_CAKE_TEXT, MAX_PHOTOS } from '@/data/cerere'
import { kg, lei, portions, type Lang } from '@/i18n'
import { REQUEST_LEAD, cakeLead, catalogFrom, catalogParts, plain } from '@/lib/price'
import { L, LEAD_MAX, LEAD_MIN, MAX_W, MIN_W, SMALL, STEP_W, baptism, baptismLead, cakeFrom, cakeName, cakePrices, cate, cheapest, decorRange, flavourName, flavourPrices, hearts, hearts2, leadMax, leadMin, list, occasionFrom, ofOccasion, pick, plainMax, plainMin, range, ruN, topKg, weightFor, withDecorFrom, zile, zileRange } from './facts'

export type Group = 'pret' | 'comanda' | 'livrare' | 'gust' | 'poza' | 'ocazii'
export const groups: { id: Group; ro: string; ru: string }[] = [
  { id: 'pret', ro: 'Preț și greutate', ru: 'Цена и вес' },
  { id: 'comanda', ro: 'Cum comanzi', ru: 'Как заказать' },
  { id: 'livrare', ro: 'Livrare și ridicare', ru: 'Доставка и самовывоз' },
  { id: 'gust', ro: 'Gusturi și compoziție', ru: 'Начинки и состав' },
  { id: 'poza', ro: 'Tort după poză', ru: 'Торт по фото' },
  { id: 'ocazii', ro: 'Ocazii', ru: 'Поводы' },
]
type Item = { id: string; g: Group; ro: string; ru: string; a: (l: Lang) => string }

/** după zilele de care are nevoie modelul: cele mai rapide, câte zile cer cele mai multe și cele mai lente */
const two = cakes.filter((c) => c.leadDays === LEAD_MIN)
const withLead = (d: number) => cakes.filter((c) => c.leadDays === d).length
const usual = [...new Set(cakes.map((c) => c.leadDays))].reduce((a, d) => (withLead(d) > withLead(a) ? d : a))
const slow = Math.max(...cakes.map((c) => c.leadDays))
const four = cakes.filter((c) => c.leadDays === slow)
/** cel mai greu tort care se face tot în cele mai puține zile */
const fastKg = Math.max(...WEIGHTS.filter((w) => two.every((c) => cakeLead(c.slug, w) === LEAD_MIN)))
const smallKg = Math.max(...SMALL.map((c) => c.maxKg!))
const g = flavours.length
/** gusturile în rusă, cu forma potrivită: „из 7 начинок” */
const gRu = (forms: [string, string, string]) => ruN(g, forms)
const text = (l: Lang) => pick(l, cate(MAX_CAKE_TEXT, 'caractere'), ruN(MAX_CAKE_TEXT, ['знака', 'знаков', 'знаков']))
const bento = ofOccasion('bento'), m8 = ofOccasion('8-martie'), kids = ofOccasion('copii').filter((c) => !baptism.includes(c.slug)), bday = ofOccasion('zi-de-nastere')
const heartCakes = hearts.map((s) => cakeBySlug[s]), heartKg = topKg(heartCakes)
const names = (l: Lang, a: { slug: string }[]) => list(l, a.map((c) => cakeName(l, c.slug)))
const perKg = (w: number) => Math.round(plainMin(w) / w)
const ex = catalogParts('lalele', 1, 'vanilie-capsuni')
const budget = cakes.filter((c) => catalogFrom(c.slug) <= 300)
const freeKg = WEIGHTS.find((w) => plainMin(w) >= site.delivery.freeFrom)!
/** „4 porții la 500 g, 7 la 1 kg…” */
const portionList = (l: Lang) => WEIGHTS.map((w) => `${kg(l, w)} – ${portions(w)}`).join(', ')

export const faq: Item[] = [
  { id: 'unde', g: 'comanda', ro: 'Unde pot comanda un tort în Chișinău?', ru: 'Где заказать торт в Кишинёве?',
    a: (l) => pick(l,
      `Poți comanda un tort la ChocoTort, un atelier din Chișinău, sectorul Botanica, ${site.address.split(',')[0]}. Alegi online din ${cate(cakes.length, 'torturi')} și ${cate(g, 'gusturi')}, ${range(l)}, cu prețul afișat pe loc, sau trimiți o poză. Comenzile pe site se primesc non-stop, iar atelierul lucrează zilnic, ${L(l).hours}.`,
      `Торт можно заказать в ChocoTort – мастерской в Кишинёве, сектор Ботаника, бул. Дачия 60/12. На сайте ${ruN(cakes.length, ['торт', 'торта', 'тортов'])} и ${gRu(['начинка', 'начинки', 'начинок'])}, вес ${range(l)}, цена видна сразу. Можно прислать и фото торта, который вам понравился. Заказы на сайте принимаем круглосуточно, мастерская работает ежедневно, ${L(l).hours}.`) },
  { id: 'pret', g: 'pret', ro: 'Cât costă un tort la comandă în Chișinău?', ru: 'Сколько стоит торт на заказ в Кишинёве?',
    a: (l) => pick(l,
      `La ChocoTort, un tort simplu cu text costă de la ${L(l).lei(plainMin(0.5))} la 500 g, de la ${L(l).lei(plainMin(1))} la 1 kg și de la ${L(l).lei(plainMin(2))} la 2 kg. Cu decor din vitrină, prețul pornește de la ${L(l).lei(withDecorFrom)} la 500 g. Suma depinde de gust, greutate și decor și se vede pe site înainte de comandă.`,
      `В ChocoTort простой торт с надписью стоит от ${L(l).lei(plainMin(0.5))} за 500 г, от ${L(l).lei(plainMin(1))} за 1 кг и от ${L(l).lei(plainMin(2))} за 2 кг. Торты с витрины с декором стоят от ${L(l).lei(withDecorFrom)} за 500 г. Сумма зависит от начинки, веса и декора и видна на сайте до заказа.`) },
  { id: 'pret-1', g: 'pret', ro: 'Cât costă un tort de 1 kg?', ru: 'Сколько стоит торт на 1 кг?',
    a: (l) => pick(l,
      `Un tort de 1 kg costă între ${plainMin(1)} și ${L(l).lei(plainMax(1))} fără decor: ${flavourPrices(l, 1)} lei. Decorul din vitrină adaugă între ${decorRange(1)[0]} și ${L(l).lei(decorRange(1)[1])}, iar textul e inclus. Un kilogram înseamnă cam ${portions(1)} porții.`,
      `Торт на 1 кг стоит от ${plainMin(1)} до ${L(l).lei(plainMax(1))} без декора: ${flavourPrices(l, 1)} леев. Декор с витрины добавляет от ${decorRange(1)[0]} до ${L(l).lei(decorRange(1)[1])}, надпись включена. Килограмм – это примерно ${portions(1)} порций.`) },
  { id: 'pret-2', g: 'pret', ro: 'Cât costă un tort de 2 kg?', ru: 'Сколько стоит торт на 2 кг?',
    a: (l) => pick(l,
      `Un tort de 2 kg costă între ${plainMin(2)} și ${L(l).lei(plainMax(2))} fără decor: ${flavourPrices(l, 2)} lei. Are cam ${portions(2)} porții, iar livrarea e gratuită, pentru că suma trece de ${L(l).free}. Decorul se adaugă separat.`,
      `Торт на 2 кг стоит от ${plainMin(2)} до ${L(l).lei(plainMax(2))} без декора: ${flavourPrices(l, 2)} леев. Это примерно ${portions(2)} порций, а доставка бесплатная, потому что сумма больше ${L(l).free}. Декор считается отдельно.`) },
  { id: 'kg', g: 'pret', ro: 'Cât costă kilogramul de tort la comandă?', ru: 'Сколько стоит килограмм торта на заказ?',
    a: (l) => pick(l,
      `Kilogramul pornește de la ${L(l).lei(perKg(1))} fără decor, la un tort de 1 kg, și se ieftinește odată cu greutatea: cam ${perKg(2)} lei pe kilogram la 2 kg, ${perKg(3)} la 3 kg și ${perKg(4)} la 4 kg. La 500 g iese cam ${L(l).lei(perKg(0.5))} pe kilogram. Decorul se plătește separat.`,
      `Килограмм стоит от ${L(l).lei(perKg(1))} без декора, если торт весит 1 кг, и дешевеет с весом: около ${perKg(2)} леев за килограмм при 2 кг, ${perKg(3)} при 3 кг и ${perKg(4)} при 4 кг. При 500 г выходит около ${L(l).lei(perKg(0.5))} за килограмм. Декор оплачивается отдельно.`) },
  { id: 'calcul', g: 'pret', ro: 'Cum se calculează prețul unui tort?', ru: 'Как считается цена торта?',
    a: (l) => pick(l,
      `Prețul este suma dintre tort (gust și greutate) și decorul din poză. De exemplu, la ${cakeName(l, 'lalele')} de 1 kg, cu gustul ${flavourName(l, 'vanilie-capsuni')}, tortul costă ${L(l).lei(ex.base)} și decorul ${L(l).lei(ex.decor)}, adică ${L(l).lei(ex.total)}. Textul e inclus. Pagina fiecărui tort arată cele două sume separat, iar prețul final îl confirmăm la telefon.`,
      `Цена складывается из торта (начинка и вес) и декора с фото. Например, «Тюльпаны» на 1 кг с начинкой «Ваниль с клубникой»: ${ex.base} леев торт плюс ${ex.decor} леев декор, всего ${L(l).lei(ex.total)}. Надпись включена. На странице торта обе суммы показаны отдельно, итоговую цену мы подтверждаем по телефону.`) },
  { id: 'text', g: 'pret', ro: 'Costă în plus textul scris pe tort?', ru: 'Надпись на торте оплачивается отдельно?',
    a: (l) => pick(l,
      `Nu, textul pe tort e inclus în preț. Îl scrii când alegi tortul, cu cel mult ${text(l)}, de exemplu „La mulți ani, Ana!”, sau lași câmpul gol. Un singur model din vitrină nu are text scris: ${cakeName(l, 'negru-auriu')}, care vine cu două toppere Happy Birthday.`,
      `Нет, надпись на торте включена в цену. Вы пишете её, когда выбираете торт: до ${text(l)}, например «С днём рождения, Аня!». Поле можно оставить пустым. Только одна модель на витрине идёт без надписи: «Чёрный с золотом», на ней уже есть два топпера Happy Birthday.`) },
  { id: 'buget', g: 'pret', ro: 'Ce tort pot comanda cu 300 de lei?', ru: 'Какой торт можно заказать за 300 леев?',
    a: (l) => pick(l,
      `Cu 300 de lei poți comanda unul dintre aceste torturi de 500 g: ${cakePrices(l, budget.map((c) => c.slug))} lei. Textul e inclus. Ridicarea din atelier nu costă nimic, iar livrarea în Chișinău costă ${L(l).city}.`,
      `За 300 леев можно заказать один из этих тортов на 500 г: ${cakePrices(l, budget.map((c) => c.slug))} леев. Надпись включена. Самовывоз бесплатный, доставка по Кишинёву стоит ${L(l).city}.`) },
  { id: 'portii', g: 'pret', ro: 'La câte persoane ajunge un tort de 1 kg?', ru: 'На сколько человек торт на 1 кг?',
    a: (l) => pick(l,
      `Un tort de 1 kg ajunge cam pentru ${portions(1)} persoane, la aproximativ ${L(l).portion} porția. În același calcul, numărul de porții este: ${portionList(l)}. Numărul apare și pe pagina fiecărui tort.`,
      `Торта на 1 кг хватает примерно на ${portions(1)} человек, если считать по ${L(l).portion} на порцию. По тому же расчёту число порций такое: ${portionList(l)}. Число порций видно на странице каждого торта.`) },
  { id: 'invitati', g: 'pret', ro: 'Câte kg de tort trebuie pentru 10, 20 sau 30 de persoane?', ru: 'Сколько кг торта нужно на 10, 20 или 30 человек?',
    a: (l) => pick(l,
      `Pentru 10 persoane alege ${kg(l, weightFor(10)!)}, pentru 14 ajung ${kg(l, weightFor(14)!)}, pentru 20 e nevoie de ${kg(l, weightFor(20)!)}, iar pentru 25, de ${kg(l, weightFor(25)!)}. Pentru 30 de persoane trebuie puțin peste ${kg(l, MAX_W)}: două torturi sau unul pe etaje. Porția e socotită la ${L(l).portion}.`,
      `На 10 человек подойдёт ${kg(l, weightFor(10)!)}, на 14 хватит ${kg(l, weightFor(14)!)}, на 20 нужно ${kg(l, weightFor(20)!)}, на 25 – ${kg(l, weightFor(25)!)}. На 30 человек нужно чуть больше ${kg(l, MAX_W)}: два торта или один ярусный. Порция считается по ${L(l).portion}.`) },
  { id: 'mare', g: 'pret', ro: `Faceți torturi mai mari de ${kg('ro', MAX_W)} sau pe etaje?`, ru: `Делаете ли вы торты больше ${kg('ru', MAX_W)} или ярусные?`,
    a: (l) => pick(l,
      `Da, peste ${kg(l, MAX_W)} tortul se face pe etaje, iar prețul se stabilește la telefon. Pe site se pot comanda direct torturi ${range(l)}, adică până la ${cate(portions(MAX_W), 'porții')}. La modelele care se fac până la ${kg(l, smallKg)} (${names(l, SMALL)}) putem face două torturi la fel. Scrie-ne la ${site.phone}.`,
      `Да, торты тяжелее ${kg(l, MAX_W)} делаем ярусными, цену называем по телефону. На сайте сразу можно заказать торт ${range(l)}, это до ${ruN(portions(MAX_W), ['порции', 'порций', 'порций'])}. Для моделей, которые делаем до ${kg(l, smallKg)} (${names(l, SMALL)}), можем сделать два одинаковых торта. Напишите нам: ${site.phone}.`) },

  { id: 'cum', g: 'comanda', ro: 'Cum comand un tort la ChocoTort?', ru: 'Как заказать торт в ChocoTort?',
    a: (l) => pick(l,
      `Comanda se face pe site în patru pași: alegi un tort din vitrină sau trimiți o poză, lași numele, telefonul și ziua, te sunăm să confirmăm detaliile, prețul final și ora, apoi ridici tortul sau ți-l aducem. Durează cam două minute, fără cont. Poți scrie și pe Viber, WhatsApp sau Telegram, la ${site.phone}.`,
      `Заказ оформляется на сайте в четыре шага: выбираете торт с витрины или отправляете фото, оставляете имя, телефон и нужный день, мы звоним и подтверждаем детали, итоговую цену и время, затем вы забираете торт или мы привозим его. Это занимает около двух минут, без регистрации. Можно написать в Viber, WhatsApp или Telegram: ${site.phone}.`) },
  { id: 'termen', g: 'comanda', ro: 'Cu câte zile înainte trebuie comandat tortul?', ru: 'За сколько дней нужно заказывать торт?',
    a: (l) => pick(l,
      `Tortul se comandă cu ${zileRange(l, LEAD_MIN, LEAD_MAX)} înainte. ${names(l, two)} au nevoie de ${zile(l, LEAD_MIN)}, cele mai multe torturi de ${usual}, iar ${names(l, four)} de ${slow}. De la 3 kg e nevoie de cel puțin ${zile(l, cakeLead('lalele', 3))}, de la 3,5 kg de ${cakeLead('sfantul-botez', 3.5)}. La ${names(l, hearts2)}, de la ${kg(l, hearts2[0].twoFrom!)} e nevoie de ${cakeLead(hearts2[0].slug, hearts2[0].twoFrom!)}. Tortul după poză cere ${zile(l, REQUEST_LEAD)}. Calendarul arată prima zi posibilă.`,
      `Торт заказывают за ${zileRange(l, LEAD_MIN, LEAD_MAX)}. ${names(l, two)} – за ${zile(l, LEAD_MIN)}, большинство тортов – за ${usual}, ${names(l, four)} – за ${slow}. При весе от 3 кг нужно минимум ${zile(l, cakeLead('lalele', 3))}, от 3,5 кг – ${zile(l, cakeLead('sfantul-botez', 3.5))}. Модели ${names(l, hearts2)} весом от ${kg(l, hearts2[0].twoFrom!)} – за ${zile(l, cakeLead(hearts2[0].slug, hearts2[0].twoFrom!))}. Торт по фото – минимум ${zile(l, REQUEST_LEAD)}. Ближайшую дату показывает календарь.`) },
  { id: 'maine', g: 'comanda', ro: 'Pot comanda un tort urgent, pentru mâine?', ru: 'Можно ли срочно заказать торт на завтра?',
    a: (l) => pick(l,
      `Pe site, nu: cel mai rapid tort e gata în ${zile(l, LEAD_MIN)}. Cu ${zile(l, LEAD_MIN)} înainte poți comanda ${names(l, two)}, până la ${kg(l, fastKg)}. Dacă e urgent, sună la ${site.phone}, între ${L(l).hours.replace('–', ' și ')}, și îți spunem ce se poate. Comanda pe site o poți lăsa la orice oră, zi și noapte.`,
      `На сайте нельзя: самый быстрый торт будет готов за ${zile(l, LEAD_MIN)}. За ${zile(l, LEAD_MIN)} можно заказать ${names(l, two)} весом до ${kg(l, fastKg)}. Если срочно, позвоните по номеру ${site.phone} с ${L(l).hours.replace('–', ' до ')}, и мы скажем, что возможно. Заказ на сайте можно оставить в любое время суток.`) },
  { id: 'devreme', g: 'comanda', ro: 'Cât de devreme pot comanda un tort pentru o dată anume?', ru: 'Насколько заранее можно заказать торт?',
    a: (l) => pick(l,
      `Poți comanda un tort cu până la ${zile(l, site.maxDaysAhead)} înainte. Atelierul lucrează în fiecare zi, ${L(l).hours}, așa că poți alege și sâmbăta, și duminica. Pentru 14 februarie, 8 martie și alte zile aglomerate, lasă comanda din timp.`,
      `Торт можно заказать максимум за ${zile(l, site.maxDaysAhead)}. Мастерская работает каждый день, ${L(l).hours}, поэтому можно выбрать и субботу, и воскресенье. На 14 февраля, 8 марта и другие загруженные дни оставляйте заказ заранее.`) },
  { id: 'plata', g: 'comanda', ro: 'Trebuie cont sau plată online ca să comand?', ru: 'Нужна ли регистрация или онлайн-оплата?',
    a: (l) => pick(l,
      `Nu, comanzi fără cont și fără plată online. Când lași comanda nu plătești nimic: te sunăm, confirmăm detaliile și prețul final, iar tortul îl plătești la ridicare sau la livrare. Ai nevoie doar de nume, telefon, ziua și intervalul dorit și, dacă vrei livrare, de adresă.`,
      `Нет, заказ оформляется без регистрации и без онлайн-оплаты. В момент заказа платить не нужно: мы звоним, подтверждаем детали и итоговую цену, а за торт вы платите при получении. Нужны только имя, телефон, желаемый день и время и, если нужна доставка, адрес.`) },
  { id: 'pastrare', g: 'gust', ro: 'Cât timp și cum se păstrează tortul?', ru: 'Сколько и как хранить торт?',
    a: (l) => pick(l,
      `Tortul se păstrează la frigider, 72 de ore. Scoate-l cu 30 de minute înainte de tăiere. Îl ridici din atelier sau ți-l aducem rece, gata de tăiat. Recomandarea e aceeași pentru toate cele ${cate(g, 'gusturi')}.`,
      `Торт хранится в холодильнике 72 часа. Достаньте его за 30 минут до подачи. Вы забираете торт из мастерской или мы привозим его охлаждённым, готовым к подаче. Рекомендация одинаковая для всех ${gRu(['начинки', 'начинок', 'начинок'])}.`) },

  { id: 'livrare', g: 'livrare', ro: 'Cât costă livrarea tortului în Chișinău și în suburbii?', ru: 'Сколько стоит доставка торта по Кишинёву и в пригороды?',
    a: (l) => pick(l,
      `Livrarea costă ${L(l).city} în Chișinău și ${L(l).suburb} în suburbii. Pentru comenzi de la ${L(l).free}, livrarea e gratuită în ambele zone. Dacă ridici tortul din atelier, de pe ${site.address.split(',')[0]}, sectorul Botanica, nu plătești nimic pentru livrare. Ziua și intervalul orar le alegi când lași comanda.`,
      `Доставка стоит ${L(l).city} по Кишинёву и ${L(l).suburb} в пригороды. При заказе от ${L(l).free} доставка бесплатная в обеих зонах. Если вы забираете торт сами из мастерской на бул. Дачия 60/12, сектор Ботаника, платить за доставку не нужно. День и время вы выбираете при оформлении заказа.`) },
  { id: 'gratuit', g: 'livrare', ro: 'De la ce sumă livrarea tortului e gratuită?', ru: 'С какой суммы доставка торта бесплатная?',
    a: (l) => pick(l,
      `Livrarea e gratuită de la ${L(l).free}, în Chișinău și în suburbii. Ca reper, un tort simplu ajunge la această sumă de la ${kg(l, freeKg)}, cu gustul cel mai ieftin, iar orice tort de 2 kg o trece. Sub această sumă, livrarea costă ${L(l).city} în oraș și ${L(l).suburb} în suburbii.`,
      `Доставка бесплатная от ${L(l).free}, по Кишинёву и в пригороды. Для ориентира: простой торт с самой недорогой начинкой достигает этой суммы при ${kg(l, freeKg)}, а любой торт на 2 кг её превышает. При меньшей сумме доставка стоит ${L(l).city} по городу и ${L(l).suburb} в пригороды.`) },
  { id: 'ore', g: 'livrare', ro: 'La ce ore pot primi sau ridica tortul?', ru: 'В какое время можно получить торт?',
    a: (l) => pick(l,
      `Tortul se livrează sau se ridică zilnic, în unul dintre cele ${cate(site.timeSlots.length, 'intervale')}: ${site.timeSlots.join(', ')}. Intervalul îl alegi când lași comanda, iar ora exactă o stabilim la telefon. Atelierul e deschis în fiecare zi, inclusiv sâmbăta și duminica.`,
      `Торт привозим или отдаём в мастерской ежедневно в одном из ${ruN(site.timeSlots.length, ['промежутка', 'промежутков', 'промежутков'])}: ${site.timeSlots.join(', ')}. Промежуток вы выбираете при оформлении заказа, а точное время уточняем по телефону. Мастерская открыта каждый день, включая субботу и воскресенье.`) },
  { id: 'ridicare', g: 'livrare', ro: 'De unde ridic tortul?', ru: 'Откуда забрать торт?',
    a: (l) => pick(l,
      `Tortul se ridică din atelierul ChocoTort, ${site.address.split(',')[0]}, sectorul Botanica, Chișinău, zilnic, ${L(l).hours}. Alegi „Îl ridic eu” când lași comanda, apoi ziua și intervalul de trei ore care ți se potrivesc. Ridicarea e gratuită, iar tortul îl plătești atunci.`,
      `Торт забирают из мастерской ChocoTort: бул. Дачия 60/12, сектор Ботаника, Кишинёв, ежедневно, ${L(l).hours}. При оформлении заказа выберите «Самовывоз», затем день и удобный трёхчасовой промежуток. Самовывоз бесплатный, за торт вы платите при получении.`) },

  { id: 'gusturi', g: 'gust', ro: 'Ce gusturi de tort puteți face?', ru: 'Какие начинки для тортов у вас есть?',
    a: (l) => pick(l,
      `ChocoTort are ${cate(g, 'gusturi')}: Red Velvet, Snickers (ciocolată, caramel sărat, arahide), Vanilie cu căpșuni, Oreo, Medovik (opt foi cu miere și cremă de smântână), Mango și maracuja, Raffaello (cocos, migdale, ciocolată albă). Oricare dintre ele se poate alege la orice tort din vitrină. Cel mai ieftin pornește de la ${L(l).lei(cheapest)}.`,
      `В ChocoTort ${gRu(['начинка', 'начинки', 'начинок'])}: «Красный бархат» (Red Velvet), «Сникерс» (шоколад, солёная карамель, арахис), «Ваниль с клубникой», «Орео», «Медовик» (восемь медовых коржей и сметанный крем), «Манго и маракуйя», «Рафаэлло» (кокос, миндаль, белый шоколад). Любую можно выбрать для любого торта с витрины. Цена от ${L(l).lei(cheapest)} за 500 г.`) },
  { id: 'combinatii', g: 'gust', ro: 'Pot alege orice gust și orice greutate pentru un tort din vitrină?', ru: 'Можно ли выбрать любую начинку и любой вес?',
    a: (l) => pick(l,
      `Da, oricare dintre cele ${cate(cakes.length, 'torturi')} se face cu oricare dintre cele ${cate(g, 'gusturi')}, din ${STEP_W * 1000} în ${STEP_W * 1000} g, ${range(l)}. ${cate(SMALL.length, 'modele')} se fac până la ${kg(l, smallKg)}: ${names(l, SMALL)}. Decorul se face pe măsura tortului.`,
      `Да, любой из ${ruN(cakes.length, ['торта', 'тортов', 'тортов'])} делаем с любой из ${gRu(['начинки', 'начинок', 'начинок'])}, с шагом ${kg(l, STEP_W)}, ${range(l)}. ${ruN(SMALL.length, ['модель', 'модели', 'моделей'])} делаем только до ${kg(l, smallKg)}: ${names(l, SMALL)}. Декор как на фото делаем под размер торта.`) },
  { id: 'dulce', g: 'gust', ro: 'Ce tort aleg dacă nu vreau să fie prea dulce?', ru: 'Какой торт выбрать, если не хочется слишком сладкого?',
    a: (l) => pick(l,
      `Alege ${flavourName(l, 'mango-maracuja')}: blat de vanilie, cubulețe de mango, maracuja acrișoară cu tot cu semințe și cremă ușoară de mascarpone. Costă ${L(l).lei(plain('mango-maracuja', 0.5))} la 500 g și ${L(l).lei(plain('mango-maracuja', 1))} la 1 kg, fără decor. Altă variantă e Red Velvet, cu cremă de brânză care taie din dulce.`,
      `Выберите ${flavourName(l, 'mango-maracuja')}: ванильный бисквит, кубики манго, кисленькая маракуйя с косточками и лёгкий крем с маскарпоне. Цена ${L(l).lei(plain('mango-maracuja', 0.5))} за 500 г и ${L(l).lei(plain('mango-maracuja', 1))} за 1 кг без декора. Другой вариант – «Красный бархат» со сливочно-сырным кремом, который смягчает сладость.`) },
  { id: 'alergeni', g: 'gust', ro: 'Ce alergeni conțin torturile?', ru: 'Какие аллергены есть в тортах?',
    a: (l) => pick(l,
      `Toate cele ${cate(g, 'gusturi')} conțin gluten, ouă și lactate. Snickers are în plus arahide și soia, Oreo are soia, iar Raffaello are migdale și soia. Decorul cu macarons, de la ${cakeName(l, 'negru-auriu')} și ${cakeName(l, 'macarons-flori')}, conține migdale. Lucrăm în același spațiu cu migdale, nuci, arahide, soia și gluten. Dacă ai o alergie, scrie-o la „Mențiuni”.`,
      `Во всех ${gRu(['начинке', 'начинках', 'начинках'])} есть глютен, яйца и молочные продукты. В «Сникерсе» есть ещё арахис и соя, в «Орео» соя, в «Рафаэлло» миндаль и соя. Декор с макарон на тортах «Чёрный с золотом» и «Макарон и цветы» содержит миндаль. Работаем в одном помещении с орехами, арахисом, соей и глютеном. Если есть аллергия, напишите о ней в поле «Примечания».`) },
  { id: 'post', g: 'gust', ro: 'Aveți torturi fără gluten, de post sau vegane?', ru: 'Есть ли торты без глютена, постные или веганские?',
    a: (l) => pick(l,
      `Nu avem în vitrină torturi fără gluten, de post sau vegane: toate cele ${cate(g, 'gusturi')} conțin gluten, ouă și lactate. Compoziția și alergenii fiecărui gust sunt scrise pe pagina lui, ca să poți alege în cunoștință de cauză.`,
      `На витрине нет тортов без глютена, постных или веганских: во всех ${gRu(['начинке', 'начинках', 'начинках'])} есть глютен, яйца и молочные продукты. Состав и аллергены каждой начинки указаны на её странице, чтобы вы могли выбрать осознанно.`) },

  { id: 'poza', g: 'poza', ro: 'Pot comanda un tort după o poză?', ru: 'Можно ли заказать торт как на фото?',
    a: (l) => pick(l,
      `Da, trimiți până la ${cate(MAX_PHOTOS, 'poze')} pe site, alegi greutatea, gustul și textul, iar noi te sunăm cu prețul înainte să decizi. Poți lăsa gustul la recomandarea noastră. Tortul după poză are nevoie de cel puțin ${zile(l, REQUEST_LEAD)} și se face ${range(l)}.`,
      `Да, отправьте на сайте до ${MAX_PHOTOS} фото, выберите вес, начинку и надпись, и мы позвоним и назовём цену до того, как вы решите. Если не знаете, какую начинку взять, мы посоветуем. На торт по фото нужно минимум ${zile(l, REQUEST_LEAD)}, делаем его весом ${range(l)}.`) },
  { id: 'poza-pret', g: 'poza', ro: 'Cât costă un tort făcut după poză?', ru: 'Сколько стоит торт по фото?',
    a: (l) => pick(l,
      `Prețul unui tort după poză se spune la telefon, înainte să decizi, pentru că depinde de decor. Ca reper, tortul fără decor costă de la ${L(l).lei(plainMin(0.5))} la 500 g, de la ${L(l).lei(plainMin(1))} la 1 kg și de la ${L(l).lei(plainMin(2))} la 2 kg, iar decorul se adaugă. Trimiterea pozei nu te obligă la nimic.`,
      `Цену торта по фото мы называем по телефону, до того как вы решите, потому что она зависит от декора. Для ориентира: торт без декора стоит от ${L(l).lei(plainMin(0.5))} за 500 г, от ${L(l).lei(plainMin(1))} за 1 кг и от ${L(l).lei(plainMin(2))} за 2 кг, декор считается отдельно. Отправка фото ни к чему не обязывает.`) },

  { id: 'bento', g: 'ocazii', ro: 'Cât costă un bento tort în Chișinău?', ru: 'Сколько стоит бенто-торт в Кишинёве?',
    a: (l) => pick(l,
      `Un bento tort de ${kg(l, MIN_W)} la ChocoTort costă de la ${L(l).lei(occasionFrom('bento'))}: ${cakePrices(l, bento.map((c) => c.slug))} lei. Are cam ${cate(portions(MIN_W), 'porții')}, textul e inclus, iar comanda se face cu cel puțin ${zile(l, leadMin(bento))} înainte.`,
      `Бенто-торт на ${kg(l, MIN_W)} в ChocoTort стоит от ${L(l).lei(occasionFrom('bento'))}: ${cakePrices(l, bento.map((c) => c.slug))} леев. Это примерно ${ruN(portions(MIN_W), ['порция', 'порции', 'порций'])}, надпись включена, заказывать нужно минимум за ${zile(l, leadMin(bento))}.`) },
  { id: 'bento-ce', g: 'ocazii', ro: 'Ce este un bento tort și la câte persoane ajunge?', ru: 'Что такое бенто-торт и на сколько человек он?',
    a: (l) => pick(l,
      `Bento este un tort mic, cu un mesaj scris pe el, bun de dat în dar sau de împărțit în doi. La ChocoTort bento are ${kg(l, MIN_W)}, adică cam ${cate(portions(MIN_W), 'porții')}. Poți alege oricare dintre cele ${cate(g, 'gusturi')}, iar mesajul, până la ${text(l)}, e inclus în preț.`,
      `Бенто – это маленький торт с надписью, который удобно подарить или разделить на двоих. В ChocoTort бенто весит ${kg(l, MIN_W)}, это примерно ${ruN(portions(MIN_W), ['порция', 'порции', 'порций'])}. Можно выбрать любую из ${gRu(['начинки', 'начинок', 'начинок'])}, а надпись до ${text(l)} включена в цену.`) },
  { id: 'copii', g: 'ocazii', ro: 'Cât costă un tort pentru copii?', ru: 'Сколько стоит детский торт на заказ?',
    a: (l) => pick(l,
      `Un tort pentru copii costă de la ${L(l).lei(catalogFrom(kids[0].slug))} la 500 g (${cakeName(l, kids[0].slug)}) și de la ${L(l).lei(catalogFrom(kids[1].slug))} pentru ${cakeName(l, kids[1].slug)}. La 1 kg, aceleași modele pornesc de la ${cakeFrom(kids[0].slug, 1)} și ${L(l).lei(cakeFrom(kids[1].slug, 1))}, iar la 2 kg, de la ${cakeFrom(kids[0].slug, 2)} și ${L(l).lei(cakeFrom(kids[1].slug, 2))}. Pentru alt personaj, trimite o poză și îți spunem prețul la telefon.`,
      `Детский торт стоит от ${L(l).lei(catalogFrom(kids[0].slug))} за 500 г (${cakeName(l, kids[0].slug)}) и от ${L(l).lei(catalogFrom(kids[1].slug))} за модель ${cakeName(l, kids[1].slug)}. За 1 кг те же модели стоят от ${cakeFrom(kids[0].slug, 1)} и ${L(l).lei(cakeFrom(kids[1].slug, 1))}, за 2 кг от ${cakeFrom(kids[0].slug, 2)} и ${L(l).lei(cakeFrom(kids[1].slug, 2))}. Если нужен другой персонаж, пришлите фото, и мы назовём цену по телефону.`) },
  { id: 'nastere', g: 'ocazii', ro: 'Cât costă un tort pentru zi de naștere?', ru: 'Сколько стоит торт на день рождения?',
    a: (l) => pick(l,
      `Un tort pentru zi de naștere costă de la ${L(l).lei(occasionFrom('zi-de-nastere'))} la 500 g, doar cu text, și de la ${L(l).lei(catalogFrom(bday.find((c) => c.decor)!.slug))} cu decor. La 1 kg, cu gustul cel mai ieftin: ${cakePrices(l, bday.filter((c) => c.decor).map((c) => c.slug), 1)} lei.`,
      `Торт на день рождения стоит от ${L(l).lei(occasionFrom('zi-de-nastere'))} за 500 г, только с надписью, и от ${L(l).lei(catalogFrom(bday.find((c) => c.decor)!.slug))} с декором. За 1 кг с самой недорогой начинкой: ${cakePrices(l, bday.filter((c) => c.decor).map((c) => c.slug), 1)} леев.`) },
  { id: 'botez', g: 'ocazii', ro: 'Cât costă un tort de botez sau de cumătrie?', ru: 'Сколько стоит торт на крестины или кумэтрию?',
    a: (l) => pick(l,
      `Un tort de botez sau de cumătrie costă de la ${L(l).lei(Math.min(...baptism.map(catalogFrom)))} la 500 g. La 1 kg: ${cakePrices(l, baptism, 1)} lei; la 2 kg: ${cakePrices(l, baptism, 2)} lei. Se comandă cu cel puțin ${zile(l, baptismLead)} înainte, iar textul e inclus.`,
      `Торт на крестины или кумэтрию стоит от ${L(l).lei(Math.min(...baptism.map(catalogFrom)))} за 500 г. За 1 кг: ${cakePrices(l, baptism, 1)} леев; за 2 кг: ${cakePrices(l, baptism, 2)} леев. Заказывать нужно минимум за ${zile(l, baptismLead)}, надпись входит в цену.`) },
  { id: 'inima', g: 'ocazii', ro: 'Cât costă un tort în formă de inimă, pentru 14 februarie?', ru: 'Сколько стоит торт-сердце на 14 февраля?',
    a: (l) => pick(l,
      `Un tort în formă de inimă costă de la ${L(l).lei(catalogFrom(hearts[0]))} la 500 g (${cakeName(l, hearts[0])}). Inimile tăiate ca un diamant, în velur de ciocolată, pornesc de la ${L(l).lei(catalogFrom(hearts[1]))} (${cakeName(l, hearts[1])}) și ${L(l).lei(catalogFrom(hearts[2]))} (${cakeName(l, hearts[2])}). Se fac până la ${kg(l, heartKg)} și se comandă cu ${zileRange(l, leadMin(heartCakes), leadMax(heartCakes))} înainte.`,
      `Торт-сердце стоит от ${L(l).lei(catalogFrom(hearts[0]))} за 500 г (${cakeName(l, hearts[0])}). Сердца с гранями бриллианта, в шоколадном велюре, стоят от ${L(l).lei(catalogFrom(hearts[1]))} (${cakeName(l, hearts[1])}) и от ${L(l).lei(catalogFrom(hearts[2]))} (${cakeName(l, hearts[2])}). Делаем их весом до ${kg(l, heartKg)}, заказывать нужно за ${zileRange(l, leadMin(heartCakes), leadMax(heartCakes))}.`) },
  { id: 'martie', g: 'ocazii', ro: 'Ce torturi aveți pentru 8 martie și cât costă?', ru: 'Какие торты есть на 8 марта и сколько они стоят?',
    a: (l) => pick(l,
      `Pentru 8 martie avem ${cate(m8.length, 'torturi')}, de la ${L(l).lei(occasionFrom('8-martie'))} la 500 g: ${cakePrices(l, m8.map((c) => c.slug))} lei. Le comanzi cu cel puțin ${zileRange(l, leadMin(m8), Math.max(...m8.map((c) => c.leadDays)))} înainte, iar mesajul pentru mama e inclus în preț.`,
      `На 8 марта у нас ${ruN(m8.length, ['торт', 'торта', 'тортов'])}, от ${L(l).lei(occasionFrom('8-martie'))} за 500 г: ${cakePrices(l, m8.map((c) => c.slug))} леев. Заказывайте минимум за ${zileRange(l, leadMin(m8), Math.max(...m8.map((c) => c.leadDays)))}, надпись для мамы включена в цену.`) },
]
export const faqBy = (ids: string[]) => ids.map((id) => faq.find((x) => x.id === id)!)
export const answer = (lang: Lang, x: Item) => ({ id: x.id, q: pick(lang, x.ro, x.ru), a: x.a(lang).replace(/\s+/g, ' ') })
export type QA = ReturnType<typeof answer>
