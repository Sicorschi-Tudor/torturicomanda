import { site } from '@/config/site'
import { WEIGHTS } from '@/data/greutati'
import { cakes } from '@/data/torturi'
import { flavours } from '@/data/gusturi'
import { kg, lei, portions, type Lang } from '@/i18n'
import { REQUEST_LEAD, cakeLead, catalogFrom, catalogParts, plain } from '@/lib/price'
import { L, baptism, cakeFrom, cakeName, cakePrices, cate, cheapest, decorRange, flavourName, flavourPrices, list, occasionFrom, ofOccasion, pick, plainMax, plainMin, weightFor, withDecorFrom } from './facts'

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

const two = cakes.filter((c) => c.leadDays === 2)
const four = cakes.filter((c) => c.leadDays >= 4)
const small = cakes.filter((c) => c.maxKg)
const bento = ofOccasion('bento'), m8 = ofOccasion('8-martie'), kids = ofOccasion('copii').filter((c) => !baptism.includes(c.slug)), bday = ofOccasion('zi-de-nastere')
const hearts = ['doar-tu', 'inima-rubin', 'inima-catifea']
const hearts2 = cakes.filter((c) => c.twoFrom)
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
      `Poți comanda un tort la ChocoTort, un atelier din Chișinău, sectorul Botanica, ${site.address.split(',')[0]}. Alegi online din ${cate(cakes.length, 'torturi')} și ${flavours.length} gusturi, de la 500 g la 4 kg, cu prețul afișat pe loc, sau trimiți o poză. Comenzile pe site se primesc non-stop, iar atelierul lucrează zilnic, ${L(l).hours}.`,
      `Торт можно заказать в ChocoTort – мастерской в Кишинёве, сектор Ботаника, бул. Дачия 60/12. На сайте ${cakes.length} тортов и ${flavours.length} начинок, вес от 500 г до 4 кг, цена видна сразу. Можно прислать и фото торта, который вам понравился. Заказы на сайте принимаем круглосуточно, мастерская работает ежедневно, ${L(l).hours}.`) },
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
      `Nu, textul pe tort e inclus în preț. Îl scrii când alegi tortul, cu cel mult 40 de caractere, de exemplu „La mulți ani, Ana!”, sau lași câmpul gol. Un singur model din vitrină nu are text scris: ${cakeName(l, 'negru-auriu')}, care vine cu două toppere Happy Birthday.`,
      `Нет, надпись на торте включена в цену. Вы пишете её, когда выбираете торт: до 40 знаков, например «С днём рождения, Аня!». Поле можно оставить пустым. Только одна модель на витрине идёт без надписи: «Чёрный с золотом», на ней уже есть два топпера Happy Birthday.`) },
  { id: 'buget', g: 'pret', ro: 'Ce tort pot comanda cu 300 de lei?', ru: 'Какой торт можно заказать за 300 леев?',
    a: (l) => pick(l,
      `Cu 300 de lei poți comanda unul dintre aceste torturi de 500 g: ${cakePrices(l, budget.map((c) => c.slug))} lei. Textul e inclus. Ridicarea din atelier nu costă nimic, iar livrarea în Chișinău costă ${L(l).city}.`,
      `За 300 леев можно заказать один из этих тортов на 500 г: ${cakePrices(l, budget.map((c) => c.slug))} леев. Надпись включена. Самовывоз бесплатный, доставка по Кишинёву стоит ${L(l).city}.`) },
  { id: 'portii', g: 'pret', ro: 'La câte persoane ajunge un tort de 1 kg?', ru: 'На сколько человек торт на 1 кг?',
    a: (l) => pick(l,
      `Un tort de 1 kg ajunge cam pentru ${portions(1)} persoane, la aproximativ 140 g porția. În același calcul, numărul de porții este: ${portionList(l)}. Numărul apare și pe pagina fiecărui tort.`,
      `Торта на 1 кг хватает примерно на ${portions(1)} человек, если считать по 140 г на порцию. По тому же расчёту число порций такое: ${portionList(l)}. Число порций видно на странице каждого торта.`) },
  { id: 'invitati', g: 'pret', ro: 'Câte kg de tort trebuie pentru 10, 20 sau 30 de persoane?', ru: 'Сколько кг торта нужно на 10, 20 или 30 человек?',
    a: (l) => pick(l,
      `Pentru 10 persoane alege ${kg(l, weightFor(10)!)}, pentru 14 ajung ${kg(l, weightFor(14)!)}, pentru 20 e nevoie de ${kg(l, weightFor(20)!)}, iar pentru 25, de ${kg(l, weightFor(25)!)}. Pentru 30 de persoane trebuie puțin peste 4 kg: două torturi sau unul pe etaje. Porția e socotită la 140 g.`,
      `На 10 человек подойдёт ${kg(l, weightFor(10)!)}, на 14 хватит ${kg(l, weightFor(14)!)}, на 20 нужно ${kg(l, weightFor(20)!)}, на 25 – ${kg(l, weightFor(25)!)}. На 30 человек нужно чуть больше 4 кг: два торта или один ярусный. Порция считается по 140 г.`) },
  { id: 'mare', g: 'pret', ro: 'Faceți torturi mai mari de 4 kg sau pe etaje?', ru: 'Делаете ли вы торты больше 4 кг или ярусные?',
    a: (l) => pick(l,
      `Da, peste 4 kg tortul se face pe etaje, iar prețul se stabilește la telefon. Pe site se pot comanda direct torturi de la 500 g la 4 kg, adică până la ${portions(4)} de porții. La modelele care se fac până la 3 kg (${names(l, small)}) putem face două torturi la fel. Scrie-ne la ${site.phone}.`,
      `Да, торты тяжелее 4 кг делаем ярусными, цену называем по телефону. На сайте сразу можно заказать торт от 500 г до 4 кг, это до ${portions(4)} порций. Для моделей, которые делаем до 3 кг (${names(l, small)}), можем сделать два одинаковых торта. Напишите нам: ${site.phone}.`) },

  { id: 'cum', g: 'comanda', ro: 'Cum comand un tort la ChocoTort?', ru: 'Как заказать торт в ChocoTort?',
    a: (l) => pick(l,
      `Comanda se face pe site în patru pași: alegi un tort din vitrină sau trimiți o poză, lași numele, telefonul și ziua, te sunăm să confirmăm detaliile, prețul final și ora, apoi ridici tortul sau ți-l aducem. Durează cam două minute, fără cont. Poți scrie și pe Viber, WhatsApp sau Telegram, la ${site.phone}.`,
      `Заказ оформляется на сайте в четыре шага: выбираете торт с витрины или отправляете фото, оставляете имя, телефон и нужный день, мы звоним и подтверждаем детали, итоговую цену и время, затем вы забираете торт или мы привозим его. Это занимает около двух минут, без регистрации. Можно написать в Viber, WhatsApp или Telegram: ${site.phone}.`) },
  { id: 'termen', g: 'comanda', ro: 'Cu câte zile înainte trebuie comandat tortul?', ru: 'За сколько дней нужно заказывать торт?',
    a: (l) => pick(l,
      `Tortul se comandă cu 2–5 zile înainte. ${names(l, two)} au nevoie de două zile, cele mai multe torturi de trei, iar ${names(l, four)} de patru. De la 3 kg e nevoie de cel puțin ${cakeLead('lalele', 3)} zile, de la 3,5 kg de ${cakeLead('sfantul-botez', 3.5)}. La ${names(l, hearts2)}, de la 2 kg e nevoie de ${cakeLead('inima-rubin', 2)}. Tortul după poză cere ${REQUEST_LEAD} zile. Calendarul arată prima zi posibilă.`,
      `Торт заказывают за 2–5 дней. ${names(l, two)} – за два дня, большинство тортов – за три, ${names(l, four)} – за четыре. При весе от 3 кг нужно минимум ${cakeLead('lalele', 3)} дня, от 3,5 кг – ${cakeLead('sfantul-botez', 3.5)} дней. Модели ${names(l, hearts2)} весом от 2 кг – за ${cakeLead('inima-rubin', 2)} дней. Торт по фото – минимум ${REQUEST_LEAD} дня. Ближайшую дату показывает календарь.`) },
  { id: 'maine', g: 'comanda', ro: 'Pot comanda un tort urgent, pentru mâine?', ru: 'Можно ли срочно заказать торт на завтра?',
    a: (l) => pick(l,
      `Pe site, nu: cel mai rapid tort e gata în două zile. Cu două zile înainte poți comanda ${names(l, two)}, până la 2,5 kg. Dacă e urgent, sună la ${site.phone}, între ${L(l).hours.replace('–', ' și ')}, și îți spunem ce se poate. Comanda pe site o poți lăsa la orice oră, zi și noapte.`,
      `На сайте нельзя: самый быстрый торт будет готов за два дня. За два дня можно заказать ${names(l, two)} весом до 2,5 кг. Если срочно, позвоните по номеру ${site.phone} с ${L(l).hours.replace('–', ' до ')}, и мы скажем, что возможно. Заказ на сайте можно оставить в любое время суток.`) },
  { id: 'devreme', g: 'comanda', ro: 'Cât de devreme pot comanda un tort pentru o dată anume?', ru: 'Насколько заранее можно заказать торт?',
    a: (l) => pick(l,
      `Poți comanda un tort cu până la ${site.maxDaysAhead} de zile înainte. Atelierul lucrează în fiecare zi, ${L(l).hours}, așa că poți alege și sâmbăta, și duminica. Pentru 14 februarie, 8 martie și alte zile aglomerate, lasă comanda din timp.`,
      `Торт можно заказать максимум за ${site.maxDaysAhead} дней. Мастерская работает каждый день, ${L(l).hours}, поэтому можно выбрать и субботу, и воскресенье. На 14 февраля, 8 марта и другие загруженные дни оставляйте заказ заранее.`) },
  { id: 'plata', g: 'comanda', ro: 'Trebuie cont sau plată online ca să comand?', ru: 'Нужна ли регистрация или онлайн-оплата?',
    a: (l) => pick(l,
      `Nu, comanzi fără cont și fără plată online. Când lași comanda nu plătești nimic: te sunăm, confirmăm detaliile și prețul final, iar tortul îl plătești la ridicare sau la livrare. Ai nevoie doar de nume, telefon, ziua și intervalul dorit și, dacă vrei livrare, de adresă.`,
      `Нет, заказ оформляется без регистрации и без онлайн-оплаты. В момент заказа платить не нужно: мы звоним, подтверждаем детали и итоговую цену, а за торт вы платите при получении. Нужны только имя, телефон, желаемый день и время и, если нужна доставка, адрес.`) },
  { id: 'pastrare', g: 'gust', ro: 'Cât timp și cum se păstrează tortul?', ru: 'Сколько и как хранить торт?',
    a: (l) => pick(l,
      `Tortul se păstrează la frigider, 72 de ore. Scoate-l cu 30 de minute înainte de tăiere. Îl ridici din atelier sau ți-l aducem rece, gata de tăiat. Recomandarea e aceeași pentru toate cele șapte gusturi.`,
      `Торт хранится в холодильнике 72 часа. Достаньте его за 30 минут до подачи. Вы забираете торт из мастерской или мы привозим его охлаждённым, готовым к подаче. Рекомендация одинаковая для всех семи начинок.`) },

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
      `Tortul se livrează sau se ridică zilnic, în unul dintre patru intervale: ${site.timeSlots.join(', ')}. Intervalul îl alegi când lași comanda, iar ora exactă o stabilim la telefon. Atelierul e deschis în fiecare zi, inclusiv sâmbăta și duminica.`,
      `Торт привозим или отдаём в мастерской ежедневно в одном из четырёх промежутков: ${site.timeSlots.join(', ')}. Промежуток вы выбираете при оформлении заказа, а точное время уточняем по телефону. Мастерская открыта каждый день, включая субботу и воскресенье.`) },
  { id: 'ridicare', g: 'livrare', ro: 'De unde ridic tortul?', ru: 'Откуда забрать торт?',
    a: (l) => pick(l,
      `Tortul se ridică din atelierul ChocoTort, ${site.address.split(',')[0]}, sectorul Botanica, Chișinău, zilnic, ${L(l).hours}. Alegi „Îl ridic eu” când lași comanda, apoi ziua și intervalul de trei ore care ți se potrivesc. Ridicarea e gratuită, iar tortul îl plătești atunci.`,
      `Торт забирают из мастерской ChocoTort: бул. Дачия 60/12, сектор Ботаника, Кишинёв, ежедневно, ${L(l).hours}. При оформлении заказа выберите «Самовывоз», затем день и удобный трёхчасовой промежуток. Самовывоз бесплатный, за торт вы платите при получении.`) },

  { id: 'gusturi', g: 'gust', ro: 'Ce gusturi de tort puteți face?', ru: 'Какие начинки для тортов у вас есть?',
    a: (l) => pick(l,
      `ChocoTort are șapte gusturi: Red Velvet, Snickers (ciocolată, caramel sărat, arahide), Vanilie cu căpșuni, Oreo, Medovik (opt foi cu miere și cremă de smântână), Mango și maracuja, Raffaello (cocos, migdale, ciocolată albă). Oricare dintre ele se poate alege la orice tort din vitrină. Cel mai ieftin pornește de la ${L(l).lei(cheapest)}.`,
      `В ChocoTort семь начинок: «Красный бархат» (Red Velvet), «Сникерс» (шоколад, солёная карамель, арахис), «Ваниль с клубникой», «Орео», «Медовик» (восемь медовых коржей и сметанный крем), «Манго и маракуйя», «Рафаэлло» (кокос, миндаль, белый шоколад). Любую можно выбрать для любого торта с витрины. Цена от ${L(l).lei(cheapest)} за 500 г.`) },
  { id: 'combinatii', g: 'gust', ro: 'Pot alege orice gust și orice greutate pentru un tort din vitrină?', ru: 'Можно ли выбрать любую начинку и любой вес?',
    a: (l) => pick(l,
      `Da, oricare dintre cele ${cate(cakes.length, 'torturi')} se face cu oricare dintre cele ${flavours.length} gusturi, din 500 în 500 g, de la 500 g la 4 kg. Patru modele se fac până la 3 kg: ${names(l, small)}. Decorul se face pe măsura tortului.`,
      `Да, любой из ${cakes.length} тортов делаем с любой из ${flavours.length} начинок, с шагом 500 г, от 500 г до 4 кг. Четыре модели делаем только до 3 кг: ${names(l, small)}. Декор как на фото делаем под размер торта.`) },
  { id: 'dulce', g: 'gust', ro: 'Ce tort aleg dacă nu vreau să fie prea dulce?', ru: 'Какой торт выбрать, если не хочется слишком сладкого?',
    a: (l) => pick(l,
      `Alege ${flavourName(l, 'mango-maracuja')}: blat de vanilie, cubulețe de mango, maracuja acrișoară cu tot cu semințe și cremă ușoară de mascarpone. Costă ${L(l).lei(plain('mango-maracuja', 0.5))} la 500 g și ${L(l).lei(plain('mango-maracuja', 1))} la 1 kg, fără decor. Altă variantă e Red Velvet, cu cremă de brânză care taie din dulce.`,
      `Выберите ${flavourName(l, 'mango-maracuja')}: ванильный бисквит, кубики манго, кисленькая маракуйя с косточками и лёгкий крем с маскарпоне. Цена ${L(l).lei(plain('mango-maracuja', 0.5))} за 500 г и ${L(l).lei(plain('mango-maracuja', 1))} за 1 кг без декора. Другой вариант – «Красный бархат» со сливочно-сырным кремом, который смягчает сладость.`) },
  { id: 'alergeni', g: 'gust', ro: 'Ce alergeni conțin torturile?', ru: 'Какие аллергены есть в тортах?',
    a: (l) => pick(l,
      `Toate cele șapte gusturi conțin gluten, ouă și lactate. Snickers are în plus arahide și soia, Oreo are soia, iar Raffaello are migdale și soia. Decorul cu macarons, de la ${cakeName(l, 'negru-auriu')} și ${cakeName(l, 'macarons-flori')}, conține migdale. Lucrăm în același spațiu cu migdale, nuci, arahide, soia și gluten. Dacă ai o alergie, scrie-o la „Mențiuni”.`,
      `Во всех семи начинках есть глютен, яйца и молочные продукты. В «Сникерсе» есть ещё арахис и соя, в «Орео» соя, в «Рафаэлло» миндаль и соя. Декор с макарон на тортах «Чёрный с золотом» и «Макарон и цветы» содержит миндаль. Работаем в одном помещении с орехами, арахисом, соей и глютеном. Если есть аллергия, напишите о ней в поле «Примечания».`) },
  { id: 'post', g: 'gust', ro: 'Aveți torturi fără gluten, de post sau vegane?', ru: 'Есть ли торты без глютена, постные или веганские?',
    a: (l) => pick(l,
      `Nu avem în vitrină torturi fără gluten, de post sau vegane: toate cele șapte gusturi conțin gluten, ouă și lactate. Compoziția și alergenii fiecărui gust sunt scrise pe pagina lui, ca să poți alege în cunoștință de cauză.`,
      `На витрине нет тортов без глютена, постных или веганских: во всех семи начинках есть глютен, яйца и молочные продукты. Состав и аллергены каждой начинки указаны на её странице, чтобы вы могли выбрать осознанно.`) },

  { id: 'poza', g: 'poza', ro: 'Pot comanda un tort după o poză?', ru: 'Можно ли заказать торт как на фото?',
    a: (l) => pick(l,
      `Da, trimiți până la 4 poze pe site, alegi greutatea, gustul și textul, iar noi te sunăm cu prețul înainte să decizi. Poți lăsa gustul la recomandarea noastră. Tortul după poză are nevoie de cel puțin ${REQUEST_LEAD} zile și se face de la 500 g la 4 kg.`,
      `Да, отправьте на сайте до 4 фото, выберите вес, начинку и надпись, и мы позвоним и назовём цену до того, как вы решите. Если не знаете, какую начинку взять, мы посоветуем. На торт по фото нужно минимум ${REQUEST_LEAD} дня, делаем его весом от 500 г до 4 кг.`) },
  { id: 'poza-pret', g: 'poza', ro: 'Cât costă un tort făcut după poză?', ru: 'Сколько стоит торт по фото?',
    a: (l) => pick(l,
      `Prețul unui tort după poză se spune la telefon, înainte să decizi, pentru că depinde de decor. Ca reper, tortul fără decor costă de la ${L(l).lei(plainMin(0.5))} la 500 g, de la ${L(l).lei(plainMin(1))} la 1 kg și de la ${L(l).lei(plainMin(2))} la 2 kg, iar decorul se adaugă. Trimiterea pozei nu te obligă la nimic.`,
      `Цену торта по фото мы называем по телефону, до того как вы решите, потому что она зависит от декора. Для ориентира: торт без декора стоит от ${L(l).lei(plainMin(0.5))} за 500 г, от ${L(l).lei(plainMin(1))} за 1 кг и от ${L(l).lei(plainMin(2))} за 2 кг, декор считается отдельно. Отправка фото ни к чему не обязывает.`) },

  { id: 'bento', g: 'ocazii', ro: 'Cât costă un bento tort în Chișinău?', ru: 'Сколько стоит бенто-торт в Кишинёве?',
    a: (l) => pick(l,
      `Un bento tort de 500 g la ChocoTort costă de la ${L(l).lei(occasionFrom('bento'))}: ${cakePrices(l, bento.map((c) => c.slug))} lei. Are cam ${portions(0.5)} porții, textul e inclus, iar comanda se face cu cel puțin două zile înainte.`,
      `Бенто-торт на 500 г в ChocoTort стоит от ${L(l).lei(occasionFrom('bento'))}: ${cakePrices(l, bento.map((c) => c.slug))} леев. Это примерно ${portions(0.5)} порции, надпись включена, заказывать нужно минимум за два дня.`) },
  { id: 'bento-ce', g: 'ocazii', ro: 'Ce este un bento tort și la câte persoane ajunge?', ru: 'Что такое бенто-торт и на сколько человек он?',
    a: (l) => pick(l,
      `Bento este un tort mic, cu un mesaj scris pe el, bun de dat în dar sau de împărțit în doi. La ChocoTort bento are 500 g, adică cam ${portions(0.5)} porții. Poți alege oricare dintre cele șapte gusturi, iar mesajul, până la 40 de caractere, e inclus în preț.`,
      `Бенто – это маленький торт с надписью, который удобно подарить или разделить на двоих. В ChocoTort бенто весит 500 г, это примерно ${portions(0.5)} порции. Можно выбрать любую из семи начинок, а надпись до 40 знаков включена в цену.`) },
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
      `Un tort de botez sau de cumătrie costă de la ${L(l).lei(Math.min(...baptism.map(catalogFrom)))} la 500 g. La 1 kg: ${cakePrices(l, baptism, 1)} lei; la 2 kg: ${cakePrices(l, baptism, 2)} lei. Se comandă cu cel puțin patru zile înainte, iar textul e inclus.`,
      `Торт на крестины или кумэтрию стоит от ${L(l).lei(Math.min(...baptism.map(catalogFrom)))} за 500 г. За 1 кг: ${cakePrices(l, baptism, 1)} леев; за 2 кг: ${cakePrices(l, baptism, 2)} леев. Заказывать нужно минимум за четыре дня, надпись входит в цену.`) },
  { id: 'inima', g: 'ocazii', ro: 'Cât costă un tort în formă de inimă, pentru 14 februarie?', ru: 'Сколько стоит торт-сердце на 14 февраля?',
    a: (l) => pick(l,
      `Un tort în formă de inimă costă de la ${L(l).lei(catalogFrom(hearts[0]))} la 500 g (${cakeName(l, hearts[0])}). Inimile tăiate ca un diamant, în velur de ciocolată, pornesc de la ${L(l).lei(catalogFrom(hearts[1]))} (${cakeName(l, hearts[1])}) și ${L(l).lei(catalogFrom(hearts[2]))} (${cakeName(l, hearts[2])}). Se fac până la 3 kg și se comandă cu 2–5 zile înainte.`,
      `Торт-сердце стоит от ${L(l).lei(catalogFrom(hearts[0]))} за 500 г (${cakeName(l, hearts[0])}). Сердца с гранями бриллианта, в шоколадном велюре, стоят от ${L(l).lei(catalogFrom(hearts[1]))} (${cakeName(l, hearts[1])}) и от ${L(l).lei(catalogFrom(hearts[2]))} (${cakeName(l, hearts[2])}). Делаем их весом до 3 кг, заказывать нужно за 2–5 дней.`) },
  { id: 'martie', g: 'ocazii', ro: 'Ce torturi aveți pentru 8 martie și cât costă?', ru: 'Какие торты есть на 8 марта и сколько они стоят?',
    a: (l) => pick(l,
      `Pentru 8 martie avem ${m8.length} torturi, de la ${L(l).lei(occasionFrom('8-martie'))} la 500 g: ${cakePrices(l, m8.map((c) => c.slug))} lei. Le comanzi cu cel puțin două sau trei zile înainte, iar mesajul pentru mama e inclus în preț.`,
      `На 8 марта у нас ${m8.length} тортов, от ${L(l).lei(occasionFrom('8-martie'))} за 500 г: ${cakePrices(l, m8.map((c) => c.slug))} леев. Заказывайте минимум за два-три дня, надпись для мамы включена в цену.`) },
]
export const faqBy = (ids: string[]) => ids.map((id) => faq.find((x) => x.id === id)!)
export const answer = (lang: Lang, x: Item) => ({ id: x.id, q: pick(lang, x.ro, x.ru), a: x.a(lang).replace(/\s+/g, ' ') })
export type QA = ReturnType<typeof answer>
