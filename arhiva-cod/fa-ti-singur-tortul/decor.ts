/** Opțiunile din „Fă-ți singur tortul". Modelele sunt poze reale, în public/modele (bază + straturi de culoare). */

export type Surface = {
  /** centrul suprafeței și axele ei, ca fracții din lățimea și înălțimea pozei */
  c: [number, number]
  u: [number, number]
  v: [number, number]
  /** cât de rotunjit e peretele, pentru scrisul din față */
  bend?: number
  /** limita în care se poate așeza decorul */
  limit: number
}

export type Model = {
  id: string
  name: string
  line: string
  w: number
  h: number
  zones: { name: string; hex: string }[]
  surface: Surface
  weights: number[]
  decorPerKg: number
  decorFixed: number
  leadDays: number
}

export const models: Model[] = [
  { id: 'bento', name: 'Bento în cutie', line: 'Mic, pentru 2–3 persoane', w: 1132, h: 1126, zones: [{ name: 'Culoarea cremei', hex: '' }], surface: { c: [0.475, 0.493], u: [0.318, 0], v: [0, 0.328], limit: 0.92 }, weights: [0.5, 1], decorPerKg: 30, decorFixed: 90, leadDays: 1 },
  { id: 'cirese', name: 'Inimă cu cireșe', line: 'Vintage, cu fundițe și cireșe', w: 943, h: 947, zones: [{ name: 'Culoarea tortului', hex: '' }], surface: { c: [0.485, 0.372], u: [0.262, 0], v: [0, 0.225], limit: 0.72 }, weights: [1, 1.5, 2], decorPerKg: 80, decorFixed: 90, leadDays: 3 },
  { id: 'scoici', name: 'Rotund cu scoici', line: 'Bordură groasă din cremă', w: 1502, h: 1536, zones: [{ name: 'Tort', hex: '' }, { name: 'Bordură', hex: '' }], surface: { c: [0.487, 0.402], u: [0.3, 0], v: [0, 0.244], limit: 0.95 }, weights: [1, 1.5, 2, 2.5], decorPerKg: 60, decorFixed: 60, leadDays: 2 },
  { id: 'inima', name: 'Inimă cu fluturi', line: 'Bordură groasă, trei fluturi', w: 887, h: 849, zones: [{ name: 'Culoarea tortului', hex: '' }], surface: { c: [0.49, 0.365], u: [0.3, -0.012], v: [0.03, 0.185], limit: 0.74 }, weights: [1, 1.5, 2], decorPerKg: 80, decorFixed: 90, leadDays: 3 },
  { id: 'lambeth', name: 'Lambeth', line: 'Ghirlande, perle și o ramă', w: 1438, h: 1409, zones: [{ name: 'Tort', hex: '' }, { name: 'Ghirlande', hex: '' }], surface: { c: [0.5, 0.342], u: [0.255, 0], v: [0, 0.152], limit: 0.95 }, weights: [1.5, 2, 2.5], decorPerKg: 100, decorFixed: 120, leadDays: 4 },
  { id: 'perla', name: 'Rotund vintage', line: 'Valuri de cremă pe margine', w: 1357, h: 1588, zones: [{ name: 'Tort', hex: '' }, { name: 'Bordură', hex: '' }], surface: { c: [0.504, 0.437], u: [0.262, -0.008], v: [0.006, 0.212], limit: 0.92 }, weights: [1, 1.5, 2, 2.5], decorPerKg: 70, decorFixed: 80, leadDays: 2 },
  { id: 'stelute', name: 'Cu steluțe aurii', line: 'Pentru cumătrie sau o zi mare', w: 1160, h: 1283, zones: [{ name: 'Culoarea tortului', hex: '' }], surface: { c: [0.505, 0.26], u: [0.285, -0.012], v: [0.014, 0.185], limit: 0.95 }, weights: [1.5, 2, 2.5, 3], decorPerKg: 70, decorFixed: 100, leadDays: 3 },
  { id: 'inalt', name: 'Înalt, cu scris în față', line: 'Numele copilului, mare', w: 1255, h: 1498, zones: [{ name: 'Culoarea tortului', hex: '' }], surface: { c: [0.5, 0.262], u: [0.325, 0], v: [0, 0.2], bend: 0.018, limit: 1 }, weights: [1.5, 2, 2.5, 3], decorPerKg: 60, decorFixed: 90, leadDays: 3 },
]
export const modelById = Object.fromEntries(models.map((m) => [m.id, m])) as Record<string, Model>

export const palette = [
  { name: 'Ca în poză', hex: '' },
  { name: 'Frișcă', hex: '#FFFAF5' },
  { name: 'Pudră', hex: '#FCD5E0' },
  { name: 'Bezea', hex: '#F79DBB' },
  { name: 'Zmeură', hex: '#DE3B7C' },
  { name: 'Roșu', hex: '#D4152F' },
  { name: 'Piersică', hex: '#FFC7A3' },
  { name: 'Vanilie', hex: '#FBE7B2' },
  { name: 'Fistic', hex: '#CBDDA0' },
  { name: 'Mentă', hex: '#B8E3D2' },
  { name: 'Cer', hex: '#B9D9F5' },
  { name: 'Lavandă', hex: '#D0C0F2' },
  { name: 'Ciocolată', hex: '#6B4130' },
]

/** culorile pentru scris și decorul din cremă */
export const inks = [
  { name: 'Negru', hex: '#2B1B20' },
  { name: 'Roșu', hex: '#D4152F' },
  { name: 'Zmeură', hex: '#DE3B7C' },
  { name: 'Roz', hex: '#F79DBB' },
  { name: 'Alb', hex: '#FFFDFA' },
  { name: 'Auriu', hex: '#C99A3B' },
  { name: 'Galben', hex: '#F6C945' },
  { name: 'Verde', hex: '#7FA557' },
  { name: 'Albastru', hex: '#5E9BD6' },
  { name: 'Lila', hex: '#9C7FD6' },
  { name: 'Ciocolată', hex: '#5A3322' },
]

export const fonts = [
  { id: 'mana', name: 'De mână', css: '--font-script' },
  { id: 'elegant', name: 'Elegant', css: '--font-elegant' },
  { id: 'simplu', name: 'Simplu', css: '--font-body' },
] as const

export const patterns = [
  { id: 'fara', name: 'Doar text', price: 0, kind: '' },
  { id: 'inimioare', name: 'Inimioare', price: 40, kind: 'inima' },
  { id: 'buline', name: 'Buline', price: 30, kind: 'bulina' },
  { id: 'margarete', name: 'Margarete', price: 60, kind: 'margareta' },
  { id: 'stele', name: 'Steluțe', price: 40, kind: 'stea' },
  { id: 'perle', name: 'Perle', price: 50, kind: 'perla' },
  { id: 'fundite', name: 'Fundițe', price: 60, kind: 'fundita' },
] as const

export type Sticker = { id: string; name: string; price: number; type: 'crema' | 'foto'; size: number; tinted: boolean }
export const stickers: Sticker[] = [
  { id: 'inima', name: 'Inimă', price: 10, type: 'crema', size: 0.15, tinted: true },
  { id: 'inima-contur', name: 'Inimă contur', price: 15, type: 'crema', size: 0.28, tinted: true },
  { id: 'fundita', name: 'Fundiță', price: 15, type: 'crema', size: 0.24, tinted: true },
  { id: 'margareta', name: 'Margaretă', price: 15, type: 'crema', size: 0.17, tinted: true },
  { id: 'floare', name: 'Floare', price: 15, type: 'crema', size: 0.18, tinted: true },
  { id: 'fluture', name: 'Fluture', price: 15, type: 'crema', size: 0.22, tinted: true },
  { id: 'stea', name: 'Stea', price: 10, type: 'crema', size: 0.14, tinted: true },
  { id: 'coroana', name: 'Coroană', price: 20, type: 'crema', size: 0.26, tinted: true },
  { id: 'zambet', name: 'Zâmbet', price: 15, type: 'crema', size: 0.3, tinted: true },
  { id: 'ursulet', name: 'Ursuleț', price: 30, type: 'crema', size: 0.46, tinted: true },
  { id: 'iepuras', name: 'Iepuraș', price: 30, type: 'crema', size: 0.46, tinted: true },
  { id: 'cruciulita', name: 'Cruciuliță', price: 15, type: 'crema', size: 0.24, tinted: true },
  { id: 'ramura', name: 'Ramură', price: 20, type: 'crema', size: 0.36, tinted: true },
  { id: 'bulina', name: 'Bulină', price: 5, type: 'crema', size: 0.06, tinted: true },
  { id: 'perla', name: 'Perlă', price: 5, type: 'crema', size: 0.055, tinted: false },
  { id: 'cireasa', name: 'Cireașă', price: 15, type: 'foto', size: 0.24, tinted: false },
  { id: 'capsuna', name: 'Căpșună', price: 20, type: 'foto', size: 0.22, tinted: false },
  { id: 'zmeura', name: 'Zmeură', price: 15, type: 'foto', size: 0.14, tinted: false },
]
export const stickerById = Object.fromEntries(stickers.map((x) => [x.id, x])) as Record<string, Sticker>

export const textIdeas = ['La mulți ani!', 'Te iubesc', 'Mama, te iubesc', 'Bun venit, Matei', 'Doar pentru tine', '30, și ce dacă?']
export const MAX_TEXT = 40
export const MAX_ITEMS = 24
/** ~140 g la o porție */
export const portions = (kg: number) => Math.round(kg / 0.14)
