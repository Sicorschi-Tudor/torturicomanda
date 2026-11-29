import { felii, type Strat } from './felii.ts'

type Base = {
  id: string
  name: string
  short: string
  story: string
  ingredients: string[]
  allergens: string[]
  /** straturile din poză, de sus în jos; numele gol nu primește etichetă */
  layers: string[]
  /** lista scrisă din pagina tortului, când nu e aceeași cu etichetele din felie */
  list?: string[]
}

export type Flavour = Omit<Base, 'layers'> & {
  image: string
  w: number
  h: number
  /** `src` fără mărime: se adaugă -600, -800 sau -1200 */
  layers: { name: string; src: string; box: Strat }[]
}

const base: Base[] = [
  {
    id: 'red-velvet',
    name: 'Red Velvet',
    short: 'Blat roșu catifelat, cremă de brânză',
    story:
      'Patru blaturi umede, cu puțină cacao și lapte bătut, și cremă de brânză care taie din dulce. Deasupra, firimituri din același blat.',
    ingredients: ['blat red velvet cu cacao', 'cremă de brânză', 'lapte bătut', 'vanilie'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă de brânză și firimituri', 'Blat red velvet', 'Cremă de brânză', 'Blat red velvet', 'Cremă de brânză', 'Blat red velvet', 'Cremă de brânză', 'Blat red velvet'],
  },
  {
    id: 'snickers',
    name: 'Snickers',
    short: 'Ciocolată, caramel sărat, arahide prăjite',
    story:
      'Blat de ciocolată, cremă cu caramel, un vârf de sare și arahide prăjite care rămân crocante. Pe deasupra, ganache de ciocolată.',
    ingredients: ['blat de ciocolată', 'caramel sărat', 'arahide prăjite', 'cremă mascarpone', 'ganache de ciocolată'],
    allergens: ['gluten', 'ouă', 'lactate', 'arahide', 'soia'],
    layers: ['Ganache, caramel și arahide', 'Blat de ciocolată', 'Cremă, caramel și arahide', 'Blat de ciocolată', 'Cremă, caramel și arahide', 'Blat de ciocolată', 'Cremă, caramel și arahide', 'Blat de ciocolată'],
  },
  {
    id: 'vanilie-capsuni',
    name: 'Vanilie cu căpșuni',
    short: 'Pandișpan de vanilie, mascarpone, căpșuni',
    story:
      'Pandișpan pufos însiropat, cremă ușoară de mascarpone și confit de căpșuni între blaturi. Deasupra, căpșuni, proaspete în sezon.',
    ingredients: ['pandișpan de vanilie', 'cremă mascarpone', 'căpșuni', 'confit de căpșuni', 'frișcă naturală'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă și căpșuni', 'Pandișpan de vanilie', 'Căpșuni și mascarpone', 'Pandișpan de vanilie', 'Cremă mascarpone', 'Pandișpan de vanilie', 'Căpșuni și mascarpone', 'Pandișpan de vanilie'],
  },
  {
    id: 'oreo',
    name: 'Oreo',
    short: 'Ciocolată, cremă de brânză, biscuiți Oreo',
    story:
      'Blat de ciocolată și cremă de brânză cu biscuiți zdrobiți chiar înainte de asamblare, ca să se simtă când muști, nu doar la gust.',
    ingredients: ['blat de ciocolată', 'cremă de brânză', 'biscuiți Oreo', 'frișcă naturală'],
    allergens: ['gluten', 'ouă', 'lactate', 'soia'],
    layers: ['Cremă și biscuit Oreo', 'Blat de ciocolată', 'Cremă cu bucăți de Oreo', 'Blat de ciocolată', 'Cremă cu bucăți de Oreo', 'Blat de ciocolată', 'Cremă cu bucăți de Oreo', 'Blat de ciocolată'],
  },
  {
    id: 'medovik',
    name: 'Medovik',
    short: 'Foi de miere, cremă de smântână',
    story:
      'Opt foi subțiri cu miere și cremă de smântână, cu firimituri de miere pe deasupra. Stă o noapte la rece, ca foile să devină fragede.',
    ingredients: ['foi cu miere', 'cremă de smântână', 'miere', 'unt'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Firimituri de miere și cremă', 'Foaie cu miere', 'Cremă de smântână și foaie', '', '', '', '', '', 'A opta foaie'],
    list: ['Firimituri de miere și cremă', 'Foaie cu miere', 'Încă șapte foi, cu cremă de smântână între ele'],
  },
  {
    id: 'mango-maracuja',
    name: 'Mango și maracuja',
    short: 'Blat de vanilie, mango, maracuja',
    story:
      'Cubulețe de mango și maracuja cu tot cu semințe, acrișoare cât trebuie, pe cremă ușoară de mascarpone. Bun pentru cine nu vrea un tort prea dulce.',
    ingredients: ['blat de vanilie', 'mango', 'maracuja', 'cremă mascarpone'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă, mango și maracuja', 'Blat de vanilie', 'Mango, maracuja și cremă', 'Blat de vanilie', 'Cremă mascarpone', 'Blat de vanilie', 'Mango, maracuja și cremă', 'Blat de vanilie'],
  },
  {
    id: 'raffaello',
    name: 'Raffaello',
    short: 'Cocos, migdale, ciocolată albă',
    story:
      'Blat cu cocos, cremă de ciocolată albă, migdale și foi crocante de vafă. Fulgi de cocos pe deasupra, ca la bomboana care i-a dat numele.',
    ingredients: ['blat cu cocos', 'cremă de ciocolată albă', 'migdale', 'fulgi de cocos', 'vafă crocantă', 'bomboane Raffaello'],
    allergens: ['gluten', 'ouă', 'lactate', 'migdale', 'soia'],
    layers: ['Fulgi de cocos, migdale și Raffaello', 'Blat cu cocos', 'Cremă cu migdale și vafă', 'Blat cu cocos', 'Cremă cu migdale', 'Blat cu cocos', 'Cremă cu migdale și cocos', 'Blat cu cocos'],
  },
]

export const flavours: Flavour[] = base.map((b) => {
  const f = felii[b.id]
  return { ...b, image: `/torturi/felii/${b.id}.webp`, w: f.w, h: f.h, layers: f.straturi.map((box, i) => ({ name: b.layers[i], src: `/torturi/felii/${b.id}-${i + 1}`, box })) }
})

export const flavourById = Object.fromEntries(flavours.map((f) => [f.id, f])) as Record<string, Flavour>
