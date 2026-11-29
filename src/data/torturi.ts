export type Occasion = 'bento' | '14-februarie' | '8-martie' | 'copii' | 'zi-de-nastere'

/** `cake` = tortul din poza categoriei */
export const occasions: { id: Occasion; name: string; line: string; cake: string }[] = [
  { id: 'bento', name: 'Bento', line: 'Mici, în cutie, gata de a doua zi. Pentru doi sau pentru un mesaj.', cake: 'bento-margarete' },
  { id: '14-februarie', name: '14 februarie', line: 'Inimi vintage și cuvinte scrise cu cremă, atât de direct cât vrei.', cake: 'inima-mesaj' },
  { id: '8-martie', name: '8 martie', line: 'Flori din cremă și flori proaspete, pe torturi simple.', cake: 'volane-corai' },
  { id: 'copii', name: 'Pentru copii', line: 'Desene curate, culori calme și gusturi pe care le știu.', cake: 'stelute-lemn' },
  { id: 'zi-de-nastere', name: 'Zile de naștere', line: 'De la discret la spectaculos, cu textul tău.', cake: 'cirese-sticla' },
]

export type Cake = {
  slug: string
  name: string
  image: string
  w: number
  h: number
  alt: string
  story: string
  look: string[]
  /** primul gust este cel recomandat */
  flavours: string[]
  weights: number[]
  /** lei în plus la fiecare kg, pentru decor */
  decorPerKg: number
  /** lei în plus, o singură dată */
  decorFixed: number
  leadDays: number
  occasions: Occasion[]
  /** cât ocupă pe raft, 0..1 */
  scale: number
  canWrite: boolean
}

export const cakes: Cake[] = [
  { slug: 'cirese-sticla', name: 'Cireșe de sticlă', image: '/torturi/t-cirese-sticla.webp', w: 1011, h: 1500,
    alt: 'Tort înalt roz cu cireșe lucioase și bezele deasupra, pe platou alb',
    story: 'Roz-pal, înalt, cu cireșe de caramel ca de sticlă și o coroană de bezele.',
    look: ['cireșe de caramel', 'bezele din cremă', 'confetti fin'], flavours: ['vanilie-capsuni', 'red-velvet', 'snickers'], weights: [1.5, 2, 2.5],
    decorPerKg: 100, decorFixed: 130, leadDays: 3, occasions: ['zi-de-nastere', '14-februarie'], scale: 1, canWrite: false },
  { slug: 'bento-inimioare', name: 'Bento cu inimioare', image: '/torturi/t-bento-inimioare.webp', w: 1117, h: 1035,
    alt: 'Bento alb în cutie, cu inimioare roșii și mesajul te iubesc',
    story: 'Alb curat, inimioare roșii și două cuvinte. Mesajul îl alegi tu.',
    look: ['inimioare din cremă', 'mesaj scris de mână', 'cutie bento'], flavours: ['vanilie-capsuni', 'red-velvet', 'oreo'], weights: [0.5, 1],
    decorPerKg: 40, decorFixed: 100, leadDays: 1, occasions: ['bento', '14-februarie'], scale: 0.82, canWrite: true },
  { slug: 'volane-corai', name: 'Volan corai', image: '/torturi/t-volane-corai.webp', w: 1272, h: 1500,
    alt: 'Tort alb cu o floare mare din volane corai, pe platou alb',
    story: 'O singură floare din volane corai pe un tort alb. Atât, și se vede din capătul mesei.',
    look: ['volane din pastă de zahăr', 'cremă albă'], flavours: ['vanilie-capsuni', 'red-velvet', 'raffaello'], weights: [1.5, 2, 2.5],
    decorPerKg: 90, decorFixed: 120, leadDays: 3, occasions: ['8-martie', 'zi-de-nastere'], scale: 0.96, canWrite: false },
  { slug: 'bento-margarete', name: 'Bento cu margarete', image: '/torturi/t-bento-margarete.webp', w: 1117, h: 1035,
    alt: 'Bento roz în cutie, cu margarete și mesajul La mulți ani',
    story: 'Roz moale, margarete în cerc și mesajul tău, scris cu alb.',
    look: ['margarete din cremă', 'mesaj scris elegant', 'cutie bento'], flavours: ['vanilie-capsuni', 'mango-maracuja', 'raffaello'], weights: [0.5, 1],
    decorPerKg: 40, decorFixed: 110, leadDays: 1, occasions: ['bento', '8-martie'], scale: 0.82, canWrite: true },
  { slug: 'sfere-roz', name: 'Sfere aurii', image: '/torturi/t-sfere-roz.webp', w: 1172, h: 1500,
    alt: 'Tort roz-pudră cu sfere aurii de ciocolată, pe platou alb',
    story: 'Roz-pudră, o urmă de foiță aurie și sfere de ciocolată care urcă.',
    look: ['sfere de ciocolată', 'foiță aurie'], flavours: ['raffaello', 'vanilie-capsuni', 'oreo'], weights: [1.5, 2, 2.5],
    decorPerKg: 100, decorFixed: 130, leadDays: 3, occasions: ['zi-de-nastere', 'copii'], scale: 1, canWrite: false },
  { slug: 'inima-mesaj', name: 'Inimă cu cireșe', image: '/torturi/t-inima-mesaj.webp', w: 943, h: 947,
    alt: 'Tort inimă roz-piersică, vintage, cu cireșe, fundițe și mesaj',
    story: 'Inimă vintage cu borduri groase, fundițe de satin și cireșe lucioase.',
    look: ['borduri vintage', 'fundițe de satin', 'cireșe'], flavours: ['red-velvet', 'vanilie-capsuni', 'raffaello'], weights: [1, 1.5, 2],
    decorPerKg: 80, decorFixed: 90, leadDays: 3, occasions: ['14-februarie'], scale: 0.88, canWrite: true },
  { slug: 'bento-ursulet', name: 'Bento cu ursuleț', image: '/torturi/t-bento-ursulet.webp', w: 1117, h: 1035,
    alt: 'Bento albastru în cutie, cu ursuleț desenat în linie',
    story: 'Un ursuleț dintr-o singură linie, cu obraji roșii, pe albastru de cer.',
    look: ['desen în linie', 'inimioare din cremă', 'cutie bento'], flavours: ['oreo', 'vanilie-capsuni', 'snickers'], weights: [0.5, 1],
    decorPerKg: 40, decorFixed: 120, leadDays: 1, occasions: ['bento', 'copii'], scale: 0.82, canWrite: true },
  { slug: 'bujori-naked', name: 'Bujori albi', image: '/torturi/t-bujori-naked.webp', w: 1500, h: 1319,
    alt: 'Tort semi-naked cu bujori albi, pe platou de marmură',
    story: 'Semi-naked, cu bujori albi proaspeți. Pentru o masă liniștită.',
    look: ['bujori proaspeți', 'semi-naked'], flavours: ['medovik', 'vanilie-capsuni', 'raffaello'], weights: [1.5, 2, 2.5],
    decorPerKg: 80, decorFixed: 120, leadDays: 3, occasions: ['8-martie'], scale: 0.9, canWrite: false },
  { slug: 'stelute-lemn', name: 'Cer cu stele', image: '/torturi/t-stelute-lemn.webp', w: 1307, h: 1500,
    alt: 'Tort galben-pal cu biscuiți stele, pe platou de lemn',
    story: 'Stele din biscuiți cu miere, decorate de mână, pe cremă de vanilie.',
    look: ['biscuiți cu miere', 'perle de zahăr'], flavours: ['medovik', 'vanilie-capsuni', 'snickers'], weights: [1.5, 2, 2.5],
    decorPerKg: 70, decorFixed: 110, leadDays: 3, occasions: ['copii', 'zi-de-nastere'], scale: 0.94, canWrite: false },
]

export const cakeBySlug = Object.fromEntries(cakes.map((c) => [c.slug, c])) as Record<string, Cake>
/** torturile din primul ecran */
export const heroSlugs = ['cirese-sticla', 'volane-corai', 'sfere-roz', 'bujori-naked', 'stelute-lemn']
/** rândul „Din vitrină” de pe prima pagină */
export const homeSlugs = ['cirese-sticla', 'bento-inimioare', 'volane-corai', 'sfere-roz']
