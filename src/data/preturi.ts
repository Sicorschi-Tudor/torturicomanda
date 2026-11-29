// Scris de `npm run preturi` (modelul de cost stă în folderul costuri/, care nu se publică).
// Lei, pe tort -> greutate (kg) -> gust. Un preț se poate schimba și direct aici, până la următoarea rulare.
export const prices: Record<string, Record<string, Record<string, number>>> = {
 'funda-roz': {
  2: { 'vanilie-capsuni': 830, 'red-velvet': 820, raffaello: 1025 },
  '1.5': { 'vanilie-capsuni': 715, 'red-velvet': 705, raffaello: 855 },
  '2.5': { 'vanilie-capsuni': 955, 'red-velvet': 945, raffaello: 1205 }
 },
 'negru-auriu': {
  2: { snickers: 970, oreo: 990, 'red-velvet': 950 },
  '1.5': { snickers: 825, oreo: 840, 'red-velvet': 810 },
  '2.5': { snickers: 1120, oreo: 1145, 'red-velvet': 1095 }
 },
 'buchet-mama': {
  2: { 'vanilie-capsuni': 805, medovik: 815, raffaello: 1035 },
  '1.5': { 'vanilie-capsuni': 690, medovik: 695, raffaello: 860 },
  '2.5': { 'vanilie-capsuni': 925, medovik: 935, raffaello: 1215 }
 },
 'inima-rubin': {
  1: { 'red-velvet': 705, 'mango-maracuja': 730, raffaello: 785 },
  '1.5': { 'red-velvet': 885, 'mango-maracuja': 920, raffaello: 1000 }
 },
 'ursulet-baloane': {
  2: { oreo: 835, 'vanilie-capsuni': 805, snickers: 815 },
  '1.5': { oreo: 715, 'vanilie-capsuni': 695, snickers: 700 },
  '2.5': { oreo: 965, 'vanilie-capsuni': 930, snickers: 940 }
 },
 lalele: {
  2: { 'vanilie-capsuni': 785, 'mango-maracuja': 850, medovik: 790 },
  '1.5': { 'vanilie-capsuni': 665, 'mango-maracuja': 715, medovik: 670 },
  '2.5': { 'vanilie-capsuni': 905, 'mango-maracuja': 995, medovik: 915 }
 },
 'macarons-flori': {
  2: { raffaello: 995, 'vanilie-capsuni': 765, 'mango-maracuja': 835 },
  '1.5': { raffaello: 815, 'vanilie-capsuni': 645, 'mango-maracuja': 695 },
  '2.5': { raffaello: 1180, 'vanilie-capsuni': 890, 'mango-maracuja': 980 }
 },
 'doi-ursuleti': {
  1: { 'red-velvet': 595, snickers: 605, 'vanilie-capsuni': 600 },
  2: { 'red-velvet': 815, snickers: 835, 'vanilie-capsuni': 825 },
  '1.5': { 'red-velvet': 710, snickers: 725, 'vanilie-capsuni': 715 }
 },
 'fluturi-albi': {
  2: { raffaello: 940, 'vanilie-capsuni': 710, 'red-velvet': 700 },
  '1.5': { raffaello: 755, 'vanilie-capsuni': 585, 'red-velvet': 580 },
  '2.5': { raffaello: 1125, 'vanilie-capsuni': 835, 'red-velvet': 820 }
 },
 'inimi-rosii': {
  1: { 'red-velvet': 620, 'mango-maracuja': 655, oreo: 640 },
  2: { 'red-velvet': 910, 'mango-maracuja': 990, oreo: 950 },
  '1.5': { 'red-velvet': 765, 'mango-maracuja': 825, oreo: 795 }
 },
 'bento-mesaj': {
  1: { 'vanilie-capsuni': 380, 'red-velvet': 375, oreo: 395 },
  '0.5': { 'vanilie-capsuni': 230, 'red-velvet': 230, oreo: 240 }
 },
 'doar-tu': {
  1: { 'red-velvet': 445, 'vanilie-capsuni': 445, oreo: 460 },
  '0.5': { 'red-velvet': 300, 'vanilie-capsuni': 305, oreo: 310 },
  '1.5': { 'red-velvet': 560, 'vanilie-capsuni': 570, oreo: 590 }
 },
 'pisica-somnoroasa': {
  1: { 'vanilie-capsuni': 445, oreo: 460, medovik: 450 },
  '0.5': { 'vanilie-capsuni': 310, oreo: 320, medovik: 315 }
 },
 'ursulet-inima': {
  1: { 'vanilie-capsuni': 485, snickers: 490, 'red-velvet': 480 },
  '0.5': { 'vanilie-capsuni': 345, snickers: 345, 'red-velvet': 340 },
  '1.5': { 'vanilie-capsuni': 600, snickers: 610, 'red-velvet': 595 }
 },
 'ursulet-nor': {
  2: { 'vanilie-capsuni': 855, medovik: 865, raffaello: 1085 },
  '1.5': { 'vanilie-capsuni': 740, medovik: 745, raffaello: 910 },
  '2.5': { 'vanilie-capsuni': 980, medovik: 990, raffaello: 1270 }
 },
 'iepuras-nor': {
  2: { 'vanilie-capsuni': 860, raffaello: 1090, 'mango-maracuja': 930 },
  '1.5': { 'vanilie-capsuni': 745, raffaello: 915, 'mango-maracuja': 795 },
  '2.5': { 'vanilie-capsuni': 980, raffaello: 1275, 'mango-maracuja': 1070 }
 },
 'sfantul-botez': {
  2: { medovik: 1020, 'vanilie-capsuni': 1010, raffaello: 1240 },
  3: { medovik: 1265, 'vanilie-capsuni': 1255, raffaello: 1605 },
  '2.5': { medovik: 1145, 'vanilie-capsuni': 1135, raffaello: 1425 }
 },
 'inima-catifea': {
  1: { 'mango-maracuja': 760, 'red-velvet': 735, 'vanilie-capsuni': 740 },
  '1.5': { 'mango-maracuja': 955, 'red-velvet': 915, 'vanilie-capsuni': 920 }
 },
 'fluturi-perle': {
  2: { 'vanilie-capsuni': 725, raffaello: 955, 'mango-maracuja': 795 },
  '1.5': { 'vanilie-capsuni': 600, raffaello: 770, 'mango-maracuja': 655 },
  '2.5': { 'vanilie-capsuni': 850, raffaello: 1140, 'mango-maracuja': 940 }
 }
}
