import { Hanken_Grotesk, Pinyon_Script, Viaoda_Libre } from 'next/font/google'

export const display = Viaoda_Libre({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-display', display: 'swap' })
export const body = Hanken_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap' })
export const script = Pinyon_Script({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-script', display: 'swap' })
