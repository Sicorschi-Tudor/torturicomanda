// Scris de `npm run preturi` (modelul de cost stă în folderul costuri/, care nu se publică).
// Lei, pe tort -> greutate (kg) -> gust. Un preț se poate schimba și direct aici, până la următoarea rulare.
export const prices: Record<string, Record<string, Record<string, number>>> = {
 'funda-roz': {
  2: { 'vanilie-capsuni': 830, 'red-velvet': 860, raffaello: 990 },
  '1.5': { 'vanilie-capsuni': 715, 'red-velvet': 735, raffaello: 830 },
  '2.5': { 'vanilie-capsuni': 955, 'red-velvet': 990, raffaello: 1160 }
 },
 'negru-auriu': {
  2: { snickers: 950, oreo: 1000, 'red-velvet': 990 },
  '1.5': { snickers: 810, oreo: 845, 'red-velvet': 840 },
  '2.5': { snickers: 1095, oreo: 1155, 'red-velvet': 1145 }
 },
 'buchet-mama': {
  2: { 'vanilie-capsuni': 805, medovik: 840, raffaello: 990 },
  '1.5': { 'vanilie-capsuni': 690, medovik: 715, raffaello: 825 },
  '2.5': { 'vanilie-capsuni': 925, medovik: 970, raffaello: 1160 }
 },
 'inima-rubin': {
  1: { 'red-velvet': 720, 'mango-maracuja': 735, raffaello: 770 },
  '1.5': { 'red-velvet': 905, 'mango-maracuja': 930, raffaello: 980 }
 },
 'ursulet-baloane': {
  2: { oreo: 845, 'vanilie-capsuni': 805, snickers: 800 },
  '1.5': { oreo: 725, 'vanilie-capsuni': 695, snickers: 690 },
  '2.5': { oreo: 980, 'vanilie-capsuni': 930, snickers: 915 }
 },
 lalele: {
  2: { 'vanilie-capsuni': 785, 'mango-maracuja': 865, medovik: 820 },
  '1.5': { 'vanilie-capsuni': 665, 'mango-maracuja': 725, medovik: 690 },
  '2.5': { 'vanilie-capsuni': 905, 'mango-maracuja': 1010, medovik: 950 }
 },
 'macarons-flori': {
  2: { raffaello: 950, 'vanilie-capsuni': 765, 'mango-maracuja': 850 },
  '1.5': { raffaello: 785, 'vanilie-capsuni': 645, 'mango-maracuja': 705 },
  '2.5': { raffaello: 1125, 'vanilie-capsuni': 890, 'mango-maracuja': 995 }
 },
 'doi-ursuleti': {
  1: { 'red-velvet': 615, snickers: 600, 'vanilie-capsuni': 600 },
  2: { 'red-velvet': 860, snickers: 820, 'vanilie-capsuni': 825 },
  '1.5': { 'red-velvet': 740, snickers: 710, 'vanilie-capsuni': 715 }
 },
 'fluturi-albi': {
  2: { raffaello: 895, 'vanilie-capsuni': 710, 'red-velvet': 740 },
  '1.5': { raffaello: 725, 'vanilie-capsuni': 585, 'red-velvet': 610 },
  '2.5': { raffaello: 1070, 'vanilie-capsuni': 835, 'red-velvet': 875 }
 },
 'inimi-rosii': {
  1: { 'red-velvet': 640, 'mango-maracuja': 665, oreo: 645 },
  2: { 'red-velvet': 955, 'mango-maracuja': 1005, oreo: 960 },
  '1.5': { 'red-velvet': 795, 'mango-maracuja': 835, oreo: 800 }
 },
 'bento-mesaj': {
  1: { 'vanilie-capsuni': 380, 'red-velvet': 395, oreo: 400 },
  '0.5': { 'vanilie-capsuni': 230, 'red-velvet': 240, oreo: 240 }
 },
 'doar-tu': {
  1: { 'red-velvet': 460, 'vanilie-capsuni': 445, oreo: 465 },
  '0.5': { 'red-velvet': 310, 'vanilie-capsuni': 305, oreo: 310 },
  '1.5': { 'red-velvet': 590, 'vanilie-capsuni': 570, oreo: 595 }
 },
 'pisica-somnoroasa': {
  1: { 'vanilie-capsuni': 445, oreo: 465, medovik: 465 },
  '0.5': { 'vanilie-capsuni': 310, oreo: 320, medovik: 320 }
 },
 'ursulet-inima': {
  1: { 'vanilie-capsuni': 485, snickers: 485, 'red-velvet': 500 },
  '0.5': { 'vanilie-capsuni': 345, snickers: 340, 'red-velvet': 350 },
  '1.5': { 'vanilie-capsuni': 600, snickers: 600, 'red-velvet': 625 }
 },
 'ursulet-nor': {
  2: { 'vanilie-capsuni': 855, medovik: 890, raffaello: 1040 },
  '1.5': { 'vanilie-capsuni': 740, medovik: 770, raffaello: 875 },
  '2.5': { 'vanilie-capsuni': 980, medovik: 1025, raffaello: 1215 }
 },
 'iepuras-nor': {
  2: { 'vanilie-capsuni': 860, raffaello: 1045, 'mango-maracuja': 940 },
  '1.5': { 'vanilie-capsuni': 745, raffaello: 880, 'mango-maracuja': 805 },
  '2.5': { 'vanilie-capsuni': 980, raffaello: 1215, 'mango-maracuja': 1090 }
 },
 'sfantul-botez': {
  2: { medovik: 1045, 'vanilie-capsuni': 1010, raffaello: 1195 },
  3: { medovik: 1305, 'vanilie-capsuni': 1255, raffaello: 1540 },
  '2.5': { medovik: 1180, 'vanilie-capsuni': 1135, raffaello: 1370 }
 },
 'inima-catifea': {
  1: { 'mango-maracuja': 765, 'red-velvet': 750, 'vanilie-capsuni': 740 },
  '1.5': { 'mango-maracuja': 960, 'red-velvet': 935, 'vanilie-capsuni': 920 }
 },
 'fluturi-perle': {
  2: { 'vanilie-capsuni': 725, raffaello: 910, 'mango-maracuja': 810 },
  '1.5': { 'vanilie-capsuni': 600, raffaello: 740, 'mango-maracuja': 665 },
  '2.5': { 'vanilie-capsuni': 850, raffaello: 1085, 'mango-maracuja': 955 }
 }
}

/** lei la kilogram, tort simplu de 2 kg, fără decor modelat */
export const perKg: Record<string, number> = { 'red-velvet': 325, snickers: 305, 'vanilie-capsuni': 305, oreo: 330, medovik: 325, 'mango-maracuja': 350, raffaello: 400 }
