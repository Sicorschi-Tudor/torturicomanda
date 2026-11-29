import { flavourById } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import type { CartItem } from './types'

export function describeItem(i: CartItem) {
  const c = cakeBySlug[i.slug]
  return { title: c?.name ?? i.slug, image: c?.image, weight: i.weight, flavour: flavourById[i.flavour]?.name ?? i.flavour, message: i.message }
}
