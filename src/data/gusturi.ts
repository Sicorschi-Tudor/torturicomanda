export type Flavour = {
  id: string
  name: string
  short: string
  story: string
  pricePerKg: number
  ingredients: string[]
  allergens: string[]
  image: string
  w: number
  h: number
  /** Straturile din poză, de sus în jos. `to` = unde se termină stratul, la marginea stângă și dreaptă (0..1 din înălțime). */
  bands: { name: string; to: [number, number] }[]
}

export const flavours: Flavour[] = [
  {
    id: 'red-velvet',
    name: 'Red Velvet',
    short: 'Blat roșu catifelat, cremă de brânză, zmeură',
    story:
      'Blat umed cu puțin cacao și lapte bătut, cremă de brânză care taie din dulce și un strat subțire de zmeură.',
    pricePerKg: 590,
    ingredients: ['blat red velvet cu cacao', 'cremă de brânză', 'piure de zmeură', 'vanilie'],
    allergens: ['gluten', 'ouă', 'lactate'],
    image: '/torturi/felie-red-velvet.webp', w: 1500, h: 1178,
    bands: [{ name: 'Frișcă și zmeură', to: [0.318, 0.325] }, { name: 'Blat red velvet', to: [0.505, 0.455] }, { name: 'Cremă de brânză', to: [0.53, 0.5] }, { name: 'Blat red velvet', to: [0.745, 0.675] }, { name: 'Cremă de brânză', to: [0.865, 0.82] }, { name: 'Blat red velvet', to: [1.1, 1.1] }],
  },
  {
    id: 'snickers',
    name: 'Snickers',
    short: 'Ciocolată, caramel sărat, arahide prăjite',
    story:
      'Blat de ciocolată, caramel cu un vârf de sare și arahide prăjite care rămân crocante.',
    pricePerKg: 570,
    ingredients: ['blat de ciocolată', 'caramel sărat', 'arahide prăjite', 'cremă mascarpone'],
    allergens: ['gluten', 'ouă', 'lactate', 'arahide'],
    image: '/torturi/felie-snickers.webp', w: 1339, h: 1101,
    bands: [{ name: 'Caramel și arahide prăjite', to: [0.375, 0.79] }, { name: 'Blat de ciocolată', to: [0.5, 0.845] }, { name: 'Cremă cu caramel', to: [0.735, 0.985] }, { name: 'Blat de ciocolată', to: [1.1, 1.2] }],
  },
  {
    id: 'vanilie-capsuni',
    name: 'Vanilie cu căpșuni',
    short: 'Pandișpan de vanilie, mascarpone, căpșuni',
    story:
      'Pandișpan pufos însiropat, cremă ușoară de mascarpone și căpșuni, proaspete în sezon, confit în restul anului.',
    pricePerKg: 540,
    ingredients: ['pandișpan de vanilie', 'cremă mascarpone', 'căpșuni', 'frișcă naturală'],
    allergens: ['gluten', 'ouă', 'lactate'],
    image: '/torturi/felie-vanilie-capsuni.webp', w: 1222, h: 1047,
    bands: [{ name: 'Frișcă și căpșună', to: [0.58, 0.3] }, { name: 'Pandișpan de vanilie', to: [0.715, 0.45] }, { name: 'Căpșuni și mascarpone', to: [0.76, 0.508] }, { name: 'Pandișpan de vanilie', to: [0.86, 0.622] }, { name: 'Mascarpone', to: [0.905, 0.655] }, { name: 'Pandișpan de vanilie', to: [1.3, 1.1] }],
  },
  {
    id: 'oreo',
    name: 'Oreo',
    short: 'Ciocolată, cremă de brânză, biscuiți Oreo',
    story:
      'Cremă de brânză cu biscuiți zdrobiți chiar înainte de asamblare, ca să se simtă când muști, nu doar la gust.',
    pricePerKg: 560,
    ingredients: ['blat de ciocolată', 'cremă de brânză', 'biscuiți Oreo', 'ganache'],
    allergens: ['gluten', 'ouă', 'lactate', 'soia'],
    image: '/torturi/felie-oreo.webp', w: 1196, h: 1500,
    bands: [{ name: 'Biscuiți Oreo', to: [0.475, 0.145] }, { name: 'Cremă de brânză cu Oreo', to: [0.6, 0.47] }, { name: 'Cremă cu biscuiți zdrobiți', to: [0.94, 0.69] }, { name: 'Bază de biscuiți', to: [1.2, 1.2] }],
  },
  {
    id: 'medovik',
    name: 'Medovik',
    short: 'Foi de miere, cremă de smântână, nuci',
    story:
      'Foi subțiri cu miere și cremă de smântână. Stă o noapte la rece, ca foile să devină fragede.',
    pricePerKg: 480,
    ingredients: ['foi cu miere', 'cremă de smântână', 'nuci', 'unt'],
    allergens: ['gluten', 'ouă', 'lactate', 'nuci'],
    image: '/torturi/felie-medovik.webp', w: 1500, h: 966,
    bands: [{ name: 'Firimituri de miere', to: [0.345, 0.335] }, { name: 'Cremă de smântână', to: [0.485, 0.478] }, { name: 'Foaie cu miere', to: [0.6, 0.595] }, { name: 'Cremă și foaie', to: [0.72, 0.715] }, { name: 'Cremă și foaie', to: [0.835, 0.83] }, { name: 'Foaie cu miere', to: [1.1, 1.1] }],
  },
  {
    id: 'mango-maracuja',
    name: 'Mango și maracuja',
    short: 'Blat de vanilie, mousse de mango, maracuja',
    story:
      'Mousse de mango copt și un miez de maracuja, acru cât trebuie. Bun pentru cine nu vrea un tort prea dulce.',
    pricePerKg: 680,
    ingredients: ['blat de vanilie', 'mousse de mango', 'confit de maracuja', 'mascarpone'],
    allergens: ['gluten', 'ouă', 'lactate'],
    image: '/torturi/felie-mango-maracuja.webp', w: 1388, h: 1381,
    bands: [{ name: 'Oglindă de mango și maracuja', to: [0.665, 0.085] }, { name: 'Blat de vanilie', to: [0.83, 0.235] }, { name: 'Cremă de mango', to: [0.92, 0.305] }, { name: 'Blat și cremă de mango', to: [1.05, 0.47] }, { name: 'Blat de vanilie', to: [1.6, 1.3] }],
  },
  {
    id: 'raffaello',
    name: 'Raffaello',
    short: 'Cocos, migdale, ciocolată albă',
    story:
      'Blat alb cu cocos, cremă de ciocolată albă și fulgi de migdale prăjiți. Alb pe dinăuntru, alb pe dinafară.',
    pricePerKg: 650,
    ingredients: ['blat cu cocos', 'cremă de ciocolată albă', 'migdale', 'fulgi de cocos'],
    allergens: ['gluten', 'ouă', 'lactate', 'migdale'],
    image: '/torturi/felie-raffaello.webp', w: 1480, h: 1413,
    bands: [{ name: 'Ciocolată albă și Raffaello', to: [0.665, 0.285] }, { name: 'Blat cu cocos', to: [0.74, 0.41] }, { name: 'Cremă de ciocolată albă', to: [0.835, 0.525] }, { name: 'Miez cremos', to: [0.975, 0.665] }, { name: 'Blat cu migdale', to: [1.4, 1.2] }],
  },
]

export const flavourById = Object.fromEntries(flavours.map((f) => [f.id, f])) as Record<string, Flavour>
