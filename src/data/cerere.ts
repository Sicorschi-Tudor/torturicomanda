/** „Tort după poza ta”: limite și opțiuni, folosite și în browser, și pe server. */
export const MAX_PHOTOS = 4
/** cât poate avea o poză pregătită, în caractere base64 (~420 KB) */
export const PHOTO_CHARS = 560_000
/** limita acceptată de server pentru o poză */
export const MAX_PHOTO_CHARS = 900_000
/** toată comanda, în caractere; sub limita de 4,5 MB a găzduirii */
export const MAX_BODY = 4_200_000
export const requestWeights = ['0.5', '1', '1.5', '2', '2.5', '3', '4']
/** puncte pe o poză */
export const MAX_PINS = 6
export const MAX_NOTE = 120
export const MAX_COLORS = 5
export const MAX_CAKE_TEXT = 40
