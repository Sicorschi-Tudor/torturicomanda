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

/** „Tort după poza ta”: poza clientului și ce alege el pentru tort */
export type CakeRequest = { description: string; weight: string; flavour: string; text: string }

/** unde livrăm; gol = o pagină deschisă dinainte, care nu întreba */
export type Zone = 'chisinau' | 'suburbii' | ''

export type OrderForm = {
  firstName: string
  lastName: string
  phone: string
  date: string
  slot: string
  method: 'ridicare' | 'livrare'
  zone: Zone
  address: string
  notes: string
}
