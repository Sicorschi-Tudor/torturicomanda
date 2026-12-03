/**
 * Adresa publică. Când cumperi domeniul: leagă-l în Netlify, pune-l aici ('https://torturicomanda.md') și publică.
 * Adresele, harta site-ului și datele pentru Google se schimbă singure, iar adresa veche redirecționează spre cea nouă.
 */
const LIVE = 'https://torturicomanda.netlify.app'
/** adresele vechi, care vor trimite spre LIVE (vezi next.config.ts) */
export const OLD_HOSTS = ['torturicomanda.netlify.app', 'www.torturicomanda.md']
const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
// un „localhost” rămas în variabile nu are voie să ajungă pe site-ul public
const url = process.env.NODE_ENV === 'production' && (!envUrl || /\/\/(localhost|127\.)/.test(envUrl)) ? LIVE : envUrl || 'http://localhost:3100'

/**
 * Datele afacerii. Totul de aici apare pe site — schimbă-le o singură dată.
 * O rețea apare pe site abia când linkul duce la pagina ta, nu la prima pagină a rețelei.
 */
export const site = {
  name: 'ChocoTort',
  domain: 'torturicomanda.md',
  tagline: 'Torturi la comandă în Chișinău',
  description:
    'Torturi la comandă în Chișinău: alegi gustul, greutatea și decorul, vezi prețul pe loc și lași precomanda în două minute.',
  url,
  city: 'Chișinău',

  phone: '+373 67 117 948',
  phoneRaw: '+37367117948',
  email: 'chocotort.md@gmail.com',
  address: 'bd. Dacia 60/12, Chișinău',

  /** unde duce apăsarea pe adresă: punctul blocului. Căutarea după nume nimerește la 150 m. */
  map: 'https://www.google.com/maps/search/?api=1&query=46.94232%2C28.92246',

  /** același număr pe toate trei */
  chat: [
    { id: 'viber', label: 'Viber', href: 'viber://chat?number=%2B37367117948' },
    { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/37367117948' },
    { id: 'telegram', label: 'Telegram', href: 'https://t.me/+37367117948' },
  ],

  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/chocotort.md/' },
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61596677717837' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@chocotort.chisinau' },
  ],

  /** Programul atelierului. Comenzile pe site se primesc la orice oră, în orice zi.
   *  0 = duminică … 6 = sâmbătă. `null` = închis (ziua nu poate fi aleasă în calendar). */
  hours: {
    1: ['09:00', '21:00'],
    2: ['09:00', '21:00'],
    3: ['09:00', '21:00'],
    4: ['09:00', '21:00'],
    5: ['09:00', '21:00'],
    6: ['09:00', '21:00'],
    0: ['09:00', '21:00'],
  } as Record<number, [string, string] | null>,

  /** Zile întregi când nu se primesc comenzi, format AAAA-LL-ZZ. */
  closedDates: [] as string[],

  /** Cât de departe în viitor se poate comanda. */
  maxDaysAhead: 90,

  timeSlots: ['09:00–12:00', '12:00–15:00', '15:00–18:00', '18:00–21:00'],

  /** Livrarea, în lei: după zonă, gratuită de la o sumă în sus. */
  delivery: { chisinau: 50, suburbii: 70, freeFrom: 500 },

  currency: 'lei',
} as const

/** o rețea fără pagină proprie (doar instagram.com) nu se arată */
export const realSocial = () => site.social.filter((x) => new URL(x.href).pathname.length > 1)
