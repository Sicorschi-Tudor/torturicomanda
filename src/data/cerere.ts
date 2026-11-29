import { WEIGHTS } from './greutati'

/** „Tort după poza ta”: limite și opțiuni, folosite și în browser, și pe server. */
export const MAX_PHOTOS = 4
/** cât poate avea o poză pregătită, în caractere base64 (~420 KB) */
export const PHOTO_CHARS = 560_000
/** limita acceptată de server pentru o poză */
export const MAX_PHOTO_CHARS = 900_000
/** toată comanda, în caractere; sub limita de 4,5 MB a găzduirii */
export const MAX_BODY = 4_200_000
export const requestWeights = WEIGHTS.map(String)
export const MAX_CAKE_TEXT = 40
