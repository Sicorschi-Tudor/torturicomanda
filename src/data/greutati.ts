/**
 * Greutățile la care se face orice tort, în kg. Se folosesc la torturile din vitrină și la „Tort după poza ta”.
 * Pe site: două butoane fixe (0,5 și 1,7 kg) și „Altă greutate”, pe care clientul o alege singur, de la 2 kg, din 0,5 în 0,5 kg.
 * Peste 4 kg se trece la etaje, deci prețul se stabilește la telefon.
 */
export const FIXED_WEIGHTS = [0.5, 1.7]
/** de unde începe greutatea aleasă de client și cu ce pas crește */
export const CUSTOM_MIN = 2
export const CUSTOM_STEP = 0.5
export const MAX_WEIGHT = 4

export const WEIGHTS = [...FIXED_WEIGHTS, ...Array.from({ length: Math.round((MAX_WEIGHT - CUSTOM_MIN) / CUSTOM_STEP) + 1 }, (_, i) => CUSTOM_MIN + i * CUSTOM_STEP)]
