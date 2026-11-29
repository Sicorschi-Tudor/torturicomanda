/**
 * Datele afacerii. Totul de aici apare pe site — schimbă-le o singură dată.
 * ATENȚIE: numele, telefonul, adresa și rețelele sunt provizorii.
 */
export const site = {
  name: 'Bezea',
  tagline: 'Torturi la comandă în Chișinău',
  description:
    'Torturi la comandă în Chișinău: alegi gustul, greutatea și decorul, vezi prețul pe loc și lași precomanda în două minute.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100',
  city: 'Chișinău',

  phone: '+373 60 000 000',
  phoneRaw: '+37360000000',
  email: 'comenzi@bezea.md',
  address: 'str. București 00, Chișinău',

  social: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Facebook', href: 'https://facebook.com/' },
    { label: 'TikTok', href: 'https://tiktok.com/' },
  ],

  /** 0 = duminică … 6 = sâmbătă. `null` = închis (ziua nu poate fi aleasă în calendar). */
  hours: {
    1: ['09:00', '19:00'],
    2: ['09:00', '19:00'],
    3: ['09:00', '19:00'],
    4: ['09:00', '19:00'],
    5: ['09:00', '19:00'],
    6: ['10:00', '17:00'],
    0: null,
  } as Record<number, [string, string] | null>,

  /** Zile întregi când nu se primesc comenzi, format AAAA-LL-ZZ. */
  closedDates: ['2026-12-25', '2027-01-01', '2027-01-07'] as string[],

  /** Cât de departe în viitor se poate comanda. */
  maxDaysAhead: 90,

  timeSlots: ['09:00–12:00', '12:00–15:00', '15:00–17:00', '17:00–19:00'],

  delivery: {
    /** Costul se comunică la confirmare, în funcție de adresă. */
    note: 'Costul livrării îl confirmăm la telefon, după adresă.',
  },

  currency: 'lei',
} as const

export const dayNames = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă']
