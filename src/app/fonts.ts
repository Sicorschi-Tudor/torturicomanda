import { Hanken_Grotesk, Imperial_Script, Viaoda_Libre } from 'next/font/google'

/** același font și pentru rusă: declarația include și literele chirilice, deci nu se descarcă de două ori */
export const display = Viaoda_Libre({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-display', display: 'swap' })
const body = Hanken_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap', preload: false })
const script = Imperial_Script({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-script', display: 'swap', preload: false })
export const fonts = `${display.variable} ${body.variable} ${script.variable}`
