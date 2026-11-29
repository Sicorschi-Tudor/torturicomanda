import type { CakeRequest, OrderForm } from './types'

/** Acceptă 0XXXXXXXX, 373XXXXXXXX, +373XXXXXXXX și numere internaționale cu +. Întoarce forma +373… sau null. */
export function normalizePhone(raw: string): string | null {
  const s = raw.replace(/[\s().-]/g, '')
  if (/^0[2-9]\d{7}$/.test(s)) return '+373' + s.slice(1)
  if (/^[67]\d{7}$/.test(s)) return '+373' + s
  if (/^(00)?373[2-9]\d{7}$/.test(s)) return '+' + s.replace(/^00/, '')
  if (/^\+373[2-9]\d{7}$/.test(s)) return s
  if (/^\+(?!373)\d{9,14}$/.test(s)) return s
  return null
}

export type FormErrors = Partial<Record<keyof OrderForm | 'description' | 'photos', string>>

export function validateForm(f: OrderForm): FormErrors {
  const e: FormErrors = {}
  if (f.firstName.trim().length < 2) e.firstName = 'Scrie prenumele.'
  if (f.lastName.trim().length < 2) e.lastName = 'Scrie numele de familie.'
  if (!normalizePhone(f.phone)) e.phone = 'Numărul pare incomplet. Exemplu: 069 123 456.'
  if (!f.date) e.date = 'Alege ziua pentru care vrei tortul.'
  if (!f.slot) e.slot = 'Alege intervalul orar.'
  if (f.method === 'livrare' && f.address.trim().length < 5) e.address = 'Scrie strada și numărul pentru livrare.'
  return e
}

/** Cererea după poză are nevoie de ceva din care să înțelegem tortul: o poză sau câteva cuvinte. */
export function validateRequest(r: CakeRequest, photos: number): FormErrors {
  if (photos > 0 || r.description.trim().length >= 10) return {}
  return { description: 'Încarcă o poză sau descrie tortul în câteva cuvinte.' }
}
