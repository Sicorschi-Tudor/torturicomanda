/** Produs din catalog, în coș */
export type CatalogItem = {
  key: string
  type: 'catalog'
  slug: string
  flavour: string
  weight: number
  message: string
  qty: number
}

export type CartItem = CatalogItem

/** „Tort după poza ta”: fără model din vitrină, cu descriere și poze */
export type CakeRequest = { description: string; weight: string; flavour: string; text: string }
/** Un punct pus de client pe poză: ce vrea schimbat acolo */
export type PhotoNote = { photo: number; n: number; text: string }
/** Cererea, așa cum ajunge la server */
export type SentRequest = CakeRequest & { notes: PhotoNote[]; colors: string[] }

export type OrderForm = {
  firstName: string
  lastName: string
  phone: string
  date: string
  slot: string
  method: 'ridicare' | 'livrare'
  address: string
  notes: string
}
