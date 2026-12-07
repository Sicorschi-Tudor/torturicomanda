import { flavours } from './gusturi.ts'
import { WEIGHTS } from './greutati.ts'

export type Occasion = 'bento' | '14-februarie' | '8-martie' | 'copii' | 'zi-de-nastere'

/** `cake` = tortul din poza categoriei; `path` = adresa ei: /torturi/<path> */
export const occasions: { id: Occasion; path: string; name: string; line: string; cake: string }[] = [
  { id: 'bento', path: 'bento', name: 'Bento', line: 'Mici, pentru doi sau pentru un mesaj. Gata în două zile.', cake: 'pisica-somnoroasa' },
  { id: '14-februarie', path: '14-februarie', name: '14 februarie', line: 'Inimi tăiate ca diamantul și cuvinte scrise cu cremă, oricât de directe le vrei.', cake: 'inima-catifea' },
  { id: '8-martie', path: '8-martie', name: '8 martie', line: 'Flori modelate de mână, fluturi și cuvinte calde, pe torturi curate.', cake: 'buchet-mama' },
  { id: 'copii', path: 'pentru-copii', name: 'Pentru copii', line: 'Ursuleți, iepurași și baloane, pentru zile de naștere, cumătrii și botezuri.', cake: 'ursulet-baloane' },
  { id: 'zi-de-nastere', path: 'zile-de-nastere', name: 'Zile de naștere', line: 'De la discret la spectaculos, cu textul tău.', cake: 'funda-roz' },
]

type Raw = {
  slug: string
  name: string
  image: string
  w: number
  h: number
  alt: string
  story: string
  look: string[]
  /** gusturile recomandate; primul e cel ales la deschidere și trebuie să fie dintre cele mai ieftine, ca prețul de pe card să fie cel din pagină */
  flavours: string[]
  /** cât de greu se poate face, dacă nu merge până la capăt */
  maxKg?: number
  /** ce acoperă prețul decorului; lipsește la tortul care are doar text */
  decor?: string
  /** de la ce greutate e făcut din două bucăți */
  twoFrom?: number
  leadDays: number
  occasions: Occasion[]
  /** cât ocupă pe raft, 0..1 */
  scale: number
  canWrite: boolean
  /** alergeni din decor, pe lângă cei ai gustului */
  allergens?: string[]
  /** tort închis la culoare: forma din spate e deschisă, ca să se vadă */
  dark?: boolean
}

export type Cake = Raw & { weights: number[] }

const raw: Raw[] = [
  { slug: 'funda-roz', name: 'Fundă roz', image: '/torturi/n-funda-mare.webp', w: 1085, h: 1093,
    alt: 'Tort roz cu o fundă mare din pastă de zahăr, borduri din cremă și mesajul La mulți ani',
    story: 'O fundă mare din pastă de zahăr pe un tort roz, cu borduri în două culori și mesajul tău.',
    look: ['fundă din pastă de zahăr', 'borduri din cremă', 'inimi de ciocolată'], flavours: ['vanilie-capsuni', 'red-velvet', 'raffaello'],
    decor: 'fundă, borduri și inimi', leadDays: 3, occasions: ['zi-de-nastere', '8-martie'], scale: 1, canWrite: true },
  { slug: 'negru-auriu', name: 'Negru și auriu', image: '/torturi/n-noapte-aurie.webp', w: 782, h: 937,
    alt: 'Tort negru mat cu foiță aurie, macarons și două toppere Happy Birthday',
    story: 'Cremă neagră mată, margine de foiță aurie, trei macarons și două toppere Happy Birthday. Pentru o aniversare de seară.',
    look: ['foiță aurie', 'macarons', 'toppere Happy Birthday'], allergens: ['migdale'], flavours: ['red-velvet', 'snickers', 'oreo'],
    decor: 'foiță aurie, macarons și toppere', leadDays: 3, occasions: ['zi-de-nastere'], scale: 1, canWrite: false, dark: true },
  { slug: 'buchet-mama', name: 'Buchet pentru mama', image: '/torturi/n-buchet-mama.webp', w: 736, h: 746,
    alt: 'Tort alb cu un buchet de flori din pastă de zahăr, fundă și mesaj pentru mama',
    story: 'Un buchet de frezii din pastă de zahăr, legat cu o fundă, pe un tort alb. Mesajul îl alegi tu.',
    look: ['flori din pastă de zahăr', 'fundă din pastă de zahăr', 'perle de zahăr'], flavours: ['vanilie-capsuni', 'medovik', 'raffaello'],
    decor: 'flori și fundă din pastă de zahăr', leadDays: 3, occasions: ['8-martie', 'zi-de-nastere'], scale: 0.94, canWrite: true },
  { slug: 'inima-rubin', name: 'Inimă de rubin', image: '/torturi/n-inima-rosie.webp', w: 1167, h: 801,
    alt: 'Tort în formă de inimă cu fețe de diamant, roșu catifelat, pe disc negru cu mesaj auriu',
    story: 'O inimă tăiată ca un diamant, în catifea roșie, pe un disc negru cu mesajul tău scris auriu.',
    look: ['velur de ciocolată', 'perle de zahăr', 'mesaj scris elegant'], flavours: ['red-velvet', 'mango-maracuja', 'raffaello'],
    maxKg: 3, twoFrom: 1.7, decor: 'formă de diamant și velur', leadDays: 3, occasions: ['14-februarie'], scale: 0.8, canWrite: true, dark: true },
  { slug: 'ursulet-baloane', name: 'Ursuleț cu baloane', image: '/torturi/n-ursulet-baloane.webp', w: 787, h: 862,
    alt: 'Tort în culori pastelate cu ursuleț, baloane, cifra 5 și mesajul La mulți ani',
    story: 'Cremă pastelată, un ursuleț cu baloane și cifra zilei, modelate de mână. Vârsta o alegi tu.',
    look: ['ursuleț din pastă de zahăr', 'baloane din pastă de zahăr', 'confetti fin'], flavours: ['vanilie-capsuni', 'oreo', 'snickers'],
    decor: 'ursuleț, baloane și cifră', leadDays: 4, occasions: ['copii', 'zi-de-nastere'], scale: 0.97, canWrite: true },
  { slug: 'lalele', name: 'Lalele', image: '/torturi/n-lalele.webp', w: 769, h: 739,
    alt: 'Tort alb cu bază verde-pal, lalele roz și galbene și un mesaj de primăvară',
    story: 'Lalele roz și galbene, modelate una câte una, pe un tort alb care coboară în verde-pal.',
    look: ['lalele din pastă de zahăr', 'foiță aurie', 'mesaj scris elegant'], flavours: ['vanilie-capsuni', 'mango-maracuja', 'medovik'],
    decor: 'lalele și foiță aurie', leadDays: 3, occasions: ['8-martie'], scale: 0.92, canWrite: true },
  { slug: 'macarons-flori', name: 'Macarons și flori', image: '/torturi/n-macarons.webp', w: 846, h: 834,
    alt: 'Tort alb cu macarons roz, flori și foiță aurie, cu mesajul La mulți ani',
    story: 'Trei macarons roz, flori mici și puțină foiță aurie pe un tort alb, cu mesajul tău.',
    look: ['macarons', 'flori comestibile', 'foiță aurie'], allergens: ['migdale'], flavours: ['vanilie-capsuni', 'raffaello', 'mango-maracuja'],
    decor: 'macarons, flori și foiță aurie', leadDays: 3, occasions: ['zi-de-nastere', '8-martie'], scale: 0.92, canWrite: true },
  { slug: 'doi-ursuleti', name: 'Doi ursuleți', image: '/torturi/n-doi-ursuleti.webp', w: 857, h: 912,
    alt: 'Tort alb cu doi ursuleți care se țin de mână, inimi și mesajul Te ador',
    story: 'Doi ursuleți care se țin de mână, inimi colorate și două cuvinte scrise cu roșu.',
    look: ['ursuleți din ciocolată', 'inimi de ciocolată', 'mesaj scris de mână'], flavours: ['red-velvet', 'snickers', 'vanilie-capsuni'],
    decor: 'ursuleți și inimi din ciocolată', leadDays: 3, occasions: ['14-februarie'], scale: 0.97, canWrite: true },
  { slug: 'fluturi-albi', name: 'Fluturi albi', image: '/torturi/n-fluturi-mari.webp', w: 720, h: 716,
    alt: 'Tort roz-pudră cu fluturi albi, perle, foiță aurie și mesajul 8 Martie',
    story: 'Fluturi albi, subțiri ca hârtia, perle și foiță aurie pe un tort roz-pudră.',
    look: ['fluturi comestibili', 'perle de zahăr', 'foiță aurie'], flavours: ['vanilie-capsuni', 'raffaello', 'red-velvet'],
    decor: 'fluturi, perle și foiță aurie', leadDays: 3, occasions: ['8-martie'], scale: 0.92, canWrite: true },
  { slug: 'inimi-rosii', name: 'Inimi roșii', image: '/torturi/n-inimi-rosii.webp', w: 954, h: 799,
    alt: 'Tort alb cu inimi roșii de ciocolată, fundă și mesajul Te iubesc',
    story: 'Inimi de ciocolată roșie, o fundă și un mesaj scris mare, pe velur alb.',
    look: ['inimi de ciocolată', 'fundă din pastă de zahăr', 'velur de ciocolată'], flavours: ['red-velvet', 'mango-maracuja', 'oreo'],
    maxKg: 3, decor: 'velur, inimi din ciocolată și fundă', leadDays: 3, occasions: ['14-februarie'], scale: 0.86, canWrite: true },
  { slug: 'bento-mesaj', name: 'Bento cu mesaj', image: '/torturi/n-bento-mesaj.webp', w: 641, h: 616,
    alt: 'Bento mic, alb, cu perle pe margine și mesajul Zâmbește scris cu negru',
    story: 'Cremă netedă, perle pe margine și cuvintele tale, scrise de mână. Cel mai simplu fel de a spune ceva dulce.',
    look: ['cremă albă netedă', 'perle de zahăr', 'mesaj scris de mână'], flavours: ['vanilie-capsuni', 'red-velvet', 'oreo'],
    leadDays: 2, occasions: ['bento', 'zi-de-nastere', '14-februarie', '8-martie'], scale: 0.84, canWrite: true },
  { slug: 'doar-tu', name: 'Doar tu', image: '/torturi/n-doar-tu.webp', w: 681, h: 602,
    alt: 'Tort inimă roșu-zmeuriu cu borduri albe, inimi și mesajul Doar tu',
    story: 'Inimă roșu-zmeuriu cu borduri albe, inimi mici de ciocolată și un mesaj scurt. Se face și în mărime bento.',
    look: ['borduri din cremă', 'inimi de ciocolată', 'perle de zahăr'], flavours: ['red-velvet', 'vanilie-capsuni', 'oreo'],
    maxKg: 3, decor: 'formă de inimă, borduri și inimi', leadDays: 2, occasions: ['14-februarie', 'bento'], scale: 0.86, canWrite: true },
  { slug: 'pisica-somnoroasa', name: 'Pisica somnoroasă', image: '/torturi/n-pisica-2.webp', w: 641, h: 616,
    alt: 'Tort mic, alb, cu o pisică adormită sub plăpumioară și mesajul Zâmbește',
    story: 'O pisică adormită sub plăpumioară și un singur cuvânt. Mic, cald, bun de dat în dar.',
    look: ['pisică din pastă de zahăr', 'perle de zahăr', 'mesaj scris de mână'], flavours: ['vanilie-capsuni', 'oreo', 'medovik'],
    decor: 'pisică din pastă de zahăr', leadDays: 2, occasions: ['bento', 'copii'], scale: 0.84, canWrite: true },
  { slug: 'ursulet-inima', name: 'Ursuleț cu inimă', image: '/torturi/n-ursulet-inima.webp', w: 891, h: 938,
    alt: 'Tort alb cu un ursuleț care ține o inimă roșie, inimioare și mesajul Ești specială',
    story: 'Un ursuleț care ține o inimă, inimioare presărate și borduri albe din cremă.',
    look: ['ursuleț din ciocolată', 'inimioare din pastă de zahăr', 'borduri din cremă'], flavours: ['vanilie-capsuni', 'snickers', 'red-velvet'],
    decor: 'ursuleț din ciocolată și borduri', leadDays: 2, occasions: ['14-februarie', '8-martie', 'bento'], scale: 0.97, canWrite: true },
  { slug: 'ursulet-nor', name: 'Ursuleț pe nor', image: '/torturi/n-ursulet-nor.webp', w: 782, h: 873,
    alt: 'Tort de cumătrie, alb cu pete bleu, cu ursuleț pe nor, aripă și sfere de ciocolată',
    story: 'Pentru cumătrie: un ursuleț pe nor, o aripă și sfere de ciocolată, pe alb cu urme bleu și aurii.',
    look: ['ursuleț din ciocolată', 'aripă de ciocolată', 'sfere de ciocolată'], flavours: ['vanilie-capsuni', 'medovik', 'raffaello'],
    decor: 'ursuleț, aripă și sfere din ciocolată', leadDays: 4, occasions: ['copii'], scale: 0.97, canWrite: true },
  { slug: 'iepuras-nor', name: 'Iepuraș pe nor', image: '/torturi/n-iepuras-nor.webp', w: 739, h: 919,
    alt: 'Tort de cumătrie, alb cu pete roz, cu iepuraș pe nor, aripă și sfere',
    story: 'Pentru cumătrie: un iepuraș pe nor, o aripă și sfere roz, pe alb cu urme roz și aurii.',
    look: ['iepuraș din ciocolată', 'aripă de ciocolată', 'sfere de ciocolată'], flavours: ['vanilie-capsuni', 'raffaello', 'mango-maracuja'],
    decor: 'iepuraș, aripă și sfere din ciocolată', leadDays: 4, occasions: ['copii'], scale: 1, canWrite: true },
  { slug: 'sfantul-botez', name: 'Sfântul Botez', image: '/torturi/n-botez-eucalipt.webp', w: 901, h: 988,
    alt: 'Tort alb de botez cu eucalipt, un carusel cu botoșei și foiță aurie',
    story: 'Pentru botez: eucalipt, un carusel cu botoșei din ciocolată albă și foiță aurie, pe un tort alb.',
    look: ['eucalipt', 'carusel de ciocolată', 'foiță aurie'], flavours: ['vanilie-capsuni', 'medovik', 'raffaello'],
    decor: 'carusel din ciocolată și eucalipt', leadDays: 4, occasions: ['copii'], scale: 1, canWrite: true },
  { slug: 'inima-catifea', name: 'Inimă de catifea', image: '/torturi/n-inima-te-iubesc.webp', w: 1025, h: 683,
    alt: 'Tort inimă roz-zmeuriu cu fețe de diamant, pe disc alb, cu inimi și mesaj',
    story: 'O inimă cu fețe de diamant, în velur zmeuriu, cu inimi de ciocolată și mesajul scris pe disc.',
    look: ['velur de ciocolată', 'inimi de ciocolată', 'perle de zahăr'], flavours: ['red-velvet', 'mango-maracuja', 'vanilie-capsuni'],
    maxKg: 3, twoFrom: 1.7, decor: 'formă de diamant, velur și inimi', leadDays: 3, occasions: ['14-februarie'], scale: 0.8, canWrite: true },
  { slug: 'fluturi-perle', name: 'Fluturi și perle', image: '/torturi/n-fluturi-mici.webp', w: 1001, h: 930,
    alt: 'Tort roz-pal cu fluturi mici, perle, foiță aurie și mesajul 8 Martie',
    story: 'Fluturi roz și albi, perle mici și foiță aurie, pe un roz foarte pal.',
    look: ['fluturi comestibili', 'perle de zahăr', 'foiță aurie'], flavours: ['vanilie-capsuni', 'raffaello', 'mango-maracuja'],
    decor: 'fluturi, perle și foiță aurie', leadDays: 3, occasions: ['8-martie'], scale: 0.94, canWrite: true },
]

/** fiecare tort se poate comanda cu oricare dintre gusturi, la orice greutate */
export const cakes: Cake[] = raw.map((c) => ({
  ...c,
  flavours: [...c.flavours, ...flavours.map((f) => f.id).filter((id) => !c.flavours.includes(id))],
  weights: WEIGHTS.filter((w) => w <= (c.maxKg ?? Infinity)),
}))

export const cakeBySlug = Object.fromEntries(cakes.map((c) => [c.slug, c])) as Record<string, Cake>
/** torturile din primul ecran */
export const heroSlugs = ['funda-roz', 'buchet-mama', 'negru-auriu', 'inima-rubin', 'ursulet-baloane']
/** rândul „Din vitrină” de pe prima pagină */
export const homeSlugs = ['lalele', 'doi-ursuleti', 'macarons-flori', 'sfantul-botez']
