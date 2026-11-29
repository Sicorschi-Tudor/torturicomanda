import type { CakeConfig } from '@/lib/types'

export const defaultCake: CakeConfig = {
  model: 'bento', colors: [''], flavour: 'vanilie-capsuni', weight: 0.5,
  text: 'te iubesc', textColor: '#2B1B20', font: 'mana', textSize: 1, textX: 0, textY: 0.02,
  pattern: 'inimioare', patternColor: '#D4152F', items: [],
}

/** idei gata făcute, de la care poți porni */
export const starters: { id: string; name: string; config: Partial<CakeConfig> }[] = [
  { id: 'bento', name: 'Bento „te iubesc”', config: { ...defaultCake } },
  { id: 'mama', name: 'Pentru mama', config: { ...defaultCake, model: 'scoici', colors: ['#FFFAF5', '#F79DBB'], weight: 1.5, text: 'Mama, te iubesc', font: 'elegant', textColor: '#DE3B7C', pattern: 'margarete', patternColor: '#FFFDFA', flavour: 'fistic-zmeura' } },
  { id: 'inima', name: 'Inimă vintage', config: { ...defaultCake, model: 'cirese', colors: ['#F79DBB'], weight: 1, text: 'iubita mea', textColor: '#FFFDFA', font: 'elegant', pattern: 'fara', flavour: 'red-velvet', textSize: 0.9 } },
  { id: 'cumatrie', name: 'Cumătrie', config: { ...defaultCake, model: 'inalt', colors: ['#FFFAF5'], weight: 2, text: 'Matei', textColor: '#C99A3B', font: 'elegant', pattern: 'fara', flavour: 'raffaello', textSize: 1.3 } },
  { id: 'ursulet', name: 'Ursuleț', config: { ...defaultCake, model: 'bento', colors: ['#B9D9F5'], weight: 0.5, text: 'La mulți ani!', textColor: '#2B1B20', textY: 0.45, pattern: 'fara', items: [{ k: 'ursulet', x: 0, y: -0.22, s: 1.15, c: '#2B1B20' }], flavour: 'oreo', textSize: 0.8 } },
]
