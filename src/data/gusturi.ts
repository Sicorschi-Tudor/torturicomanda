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
    short: 'Ciocolată, cheesecake cu caramel, caramel sărat',
    story:
      'Blat de ciocolată, cheesecake cu caramel și caramel sărat cu arahide. Deasupra, cremă de ciocolată și bucăți de ciocolată.',
    ingredients: ['blat de ciocolată', 'cheesecake cu caramel', 'caramel sărat', 'arahide', 'cremă de ciocolată'],
    allergens: ['gluten', 'ouă', 'lactate', 'arahide', 'soia'],
    layers: ['Cremă de ciocolată', 'Blat de ciocolată', 'Caramel sărat cu arahide', 'Blat de ciocolată', 'Cheesecake cu caramel', 'Blat de ciocolată', 'Caramel sărat cu arahide', 'Blat de ciocolată'],
  },
  {
    id: 'vanilie-capsuni',
    name: 'Plombir cu căpșuni',
    short: 'Pandișpan cu lapte, mousse și confit de căpșuni',
    story:
      'Pandișpan vanilat cu lapte, confit de căpșuni și mousse de căpșuni, cu cremă cream cheese între straturi și deasupra. Două straturi de căpșuni, între trei pandișpanuri.',
    ingredients: ['pandișpan vanilat cu lapte', 'confit de căpșuni', 'mousse de căpșuni', 'cremă cream cheese'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă cream cheese', 'Pandișpan vanilat cu lapte', 'Confit și mousse de căpșuni', 'Pandișpan vanilat cu lapte', 'Confit și mousse de căpșuni', 'Pandișpan vanilat cu lapte'],
  },
  {
    id: 'oreo',
    name: 'Oreo cu căpșuni',
    short: 'Ciocolată, cheesecake cu Oreo, căpșuni',
    story:
      'Blat de ciocolată, cheesecake și mousse cu Oreo, iar deasupra cremă cream cheese cu căpșuni. Bucățile de biscuit se văd în fiecare strat.',
    ingredients: ['blat de ciocolată', 'cheesecake', 'mousse Oreo', 'cremă cream cheese', 'căpșuni', 'biscuiți Oreo'],
    allergens: ['gluten', 'ouă', 'lactate', 'soia'],
    layers: ['Cremă cream cheese cu căpșuni', 'Blat de ciocolată', 'Mousse cheesecake cu Oreo', 'Blat de ciocolată', 'Mousse cheesecake cu Oreo', 'Blat de ciocolată', 'Mousse cheesecake cu Oreo', 'Blat de ciocolată'],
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
    short: 'Blat cu lapte, mousse de mango, maracuja',
    story:
      'Blat vanilat cu lapte, mousse de mango, confit de maracuja și confit de mango cu bucăți de fruct. Bun pentru cine nu vrea un tort prea dulce.',
    ingredients: ['blat vanilat cu lapte', 'mousse de mango', 'confit de maracuja', 'confit de mango', 'bucăți de mango'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă albă', 'Blat vanilat cu lapte', 'Mousse de mango', 'Blat vanilat cu lapte', 'Confit de maracuja', 'Blat vanilat cu lapte', 'Confit de mango cu bucăți de fruct', 'Blat vanilat cu lapte'],
  },
  {
    id: 'afine-lamaie',
    name: 'Afine și lămâie',
    short: 'Blat cu lămâie, cheesecake cu afine, lemon curd',
    story:
      'Blat cu lămâie, cheesecake cu afine, confit de afine și lemon curd, o cremă acrișoară de lămâie.',
    ingredients: ['blat cu lămâie', 'cheesecake cu afine', 'confit de afine', 'lemon curd'],
    allergens: ['gluten', 'ouă', 'lactate'],
    layers: ['Cremă albă', 'Blat cu lămâie', 'Confit de afine', 'Blat cu lămâie', 'Lemon curd', 'Blat cu lămâie', 'Cheesecake cu afine', 'Blat cu lămâie'],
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
