/** Numele culorii, pe înțelesul cofetarului. Un cod ca #E9E5E2 nu spune nimic la telefon. */
const names: [string, string][] = [
  ['alb', '#FFFFFF'], ['alb-crem', '#F6F1E6'], ['crem', '#EFE2C6'], ['ivoriu', '#E9E5E2'], ['bej', '#D9C3A0'], ['caramel', '#C08A4E'], ['cafeniu', '#8A5A3C'], ['ciocolatiu', '#4E2F22'],
  ['gri deschis', '#CFCFCF'], ['gri', '#9A9A9A'], ['gri închis', '#5A5A5C'], ['negru', '#17171A'],
  ['roz foarte pal', '#F7DDE1'], ['roz pal', '#F0BFC8'], ['roz', '#EC94AC'], ['roz aprins', '#E0457F'], ['roz prăfuit', '#B4756B'], ['roz-piersică', '#F2B5A0'], ['piersică', '#F4B183'],
  ['corai', '#EE6F57'], ['roșu', '#CF1F28'], ['roșu închis', '#8E1420'], ['vișiniu', '#6B1226'], ['cărămiziu', '#A4452F'], ['portocaliu', '#F08A24'], ['galben pal', '#F7E7A1'], ['galben', '#F4CB3B'], ['auriu', '#C79A3B'],
  ['verde pal', '#CFDCC0'], ['verde-salvie', '#9DB094'], ['verde', '#5C9A54'], ['verde închis', '#2E5236'], ['turcoaz', '#7CCFCB'], ['bleu', '#BFDDEA'], ['albastru', '#4F8FC9'], ['bleumarin', '#26324D'],
  ['lila', '#D9C6E6'], ['mov', '#9B6FB5'], ['mov închis', '#573A70'],
]
/** CIELAB: distanța dintre culori, cum o vede ochiul */
function lab(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92
  })
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const table = names.map(([n, h]) => [n, lab(h)] as const)
export function colorName(hex: string): string {
  const c = lab(hex)
  return table.reduce((best, [n, l]) => { const d = Math.hypot(c[0] - l[0], c[1] - l[1], c[2] - l[2]); return d < best.d ? { n, d } : best }, { n: '', d: Infinity }).n
}
