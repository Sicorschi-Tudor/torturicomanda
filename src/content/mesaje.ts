import type { Lang } from '@/i18n'

/** Idei de text pentru tort: cel mult 40 de caractere, cât încape pe tort. */
type Set = { id: string; ro: [string, string[]]; ru: [string, string[]] }
const sets: Set[] = [
  { id: 'nastere', ro: ['Pentru zi de naștere', ['La mulți ani, Ana!', 'Încă un an de tine', '30 și tot mai frumoasă', 'Azi e despre tine', 'Majorat cu stil: 18!', 'Cincizeci, și abia începi']], ru: ['На день рождения', ['С днём рождения, Аня!', 'Сегодня твой день', '30 и только лучше', '18! Теперь всё можно', 'Полвека красоты', 'Загадай желание']] },
  { id: 'mama', ro: ['Pentru mama', ['Te iubesc, mamă', 'Pentru cea mai bună mamă', 'Mulțumim pentru tot, mamă', 'Mamei, cu drag', 'Ești inima casei', 'Bunicii noastre dragi']], ru: ['Для мамы', ['Мама, люблю тебя', 'Самой лучшей маме', 'Мамочка, спасибо за всё', 'Любимой бабушке', 'Ты – сердце нашего дома', 'Маме с любовью']] },
  { id: 'el', ro: ['Pentru soț sau iubit', ['Acasă ești tu', 'Al meu și punct', 'Cel mai bun soț din lume', 'Încă te aleg', 'Șeful la grătar', 'Cu tine, oricând']], ru: ['Для мужа или парня', ['Ты мой дом', 'Лучший муж на свете', 'Мой и точка', 'Выбираю тебя снова', 'Главный по шашлыку', 'С тобой хоть куда']] },
  { id: 'ea', ro: ['Pentru soție sau iubită', ['Doar tu', 'Ești specială', 'Te iubesc, atât', 'Mereu tu și eu', 'Frumoasa mea', 'Mărită-te cu mine?']], ru: ['Для жены или девушки', ['Только ты', 'Ты особенная', 'Люблю тебя', 'Всегда ты и я', 'Моя красавица', 'Выйдешь за меня?']] },
  { id: 'copii', ro: ['Pentru copii', ['La mulți ani, Matei, 5 ani!', 'Primul meu an', 'Sofia împlinește 3 ani', 'Micul nostru erou', 'Prințesa noastră', 'Hai la joacă!']], ru: ['Для детей', ['Матвею 5 лет!', 'Мой первый год', 'Софии 3 годика', 'Наш маленький герой', 'Наша принцесса', 'С днём рождения, малыш']] },
  { id: 'botez', ro: ['Botez, cumătrie, nași', ['Sfântul Botez, Daniel', 'Bun venit, îngerașule', 'Cumătria lui Andrei', 'Vreți să fiți nașii noștri?', 'Mulțumim, dragi nași', 'Să crești mare, puiule']], ru: ['Крестины, кумэтрия, крёстные', ['Крестины Даниила', 'Наш ангелочек', 'Кумэтрия Андрея', 'Будете нашими крёстными?', 'Спасибо, крёстные', 'Расти большим']] },
  { id: 'prieteni', ro: ['Pentru prieteni și colegi, cu umor', ['Zâmbește', 'Bătrân, dar cu tort', 'Ai scăpat de luni', 'Nu-l împărți cu nimeni', 'Felicitări, supraviețuitorule', 'Șefa a zis că da']], ru: ['Друзьям и коллегам, с юмором', ['Улыбнись', 'Старый, но с тортом', 'Понедельник отменён', 'Ни с кем не делись', 'Ты справился!', 'Шеф разрешил']] },
  { id: 'zile', ro: ['14 februarie și 8 martie', ['Fii Valentina mea', 'Te ador', 'Inima mea e aici', '8 Martie fericit!', 'O primăvară frumoasă', 'Pentru cea mai frumoasă']], ru: ['14 февраля и 8 марта', ['Будь моей Валентиной', 'Обожаю тебя', 'Моё сердце здесь', 'С 8 марта!', 'Прекрасной весны', 'Самой красивой']] },
]
export const messages = (lang: Lang) => sets.map((x) => ({ id: x.id, name: x[lang][0], items: x[lang][1] }))
