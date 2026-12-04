import { Great_Vibes, Onest } from 'next/font/google'
import { display } from './fonts'

// fonturile românești nu au chirilice complete: textul e în Onest, rândul scris de mână în Great Vibes
const body = Onest({ subsets: ['cyrillic', 'latin'], variable: '--font-body', display: 'swap', preload: false })
const script = Great_Vibes({ subsets: ['cyrillic'], weight: '400', variable: '--font-script', display: 'swap', preload: false })
export const fontsRu = `${display.variable} ${body.variable} ${script.variable}`
