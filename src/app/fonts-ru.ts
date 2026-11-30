import { Great_Vibes, Onest, Viaoda_Libre } from 'next/font/google'

// fonturile românești nu au chirilice complete: textul e în Onest, rândul scris de mână în Great Vibes
const display = Viaoda_Libre({ subsets: ['cyrillic', 'latin'], weight: '400', variable: '--font-display', display: 'swap', preload: false })
const body = Onest({ subsets: ['cyrillic', 'latin'], variable: '--font-body', display: 'swap', preload: false })
const script = Great_Vibes({ subsets: ['cyrillic'], weight: '400', variable: '--font-script', display: 'swap', preload: false })
export const fontsRu = `${display.variable} ${body.variable} ${script.variable}`
