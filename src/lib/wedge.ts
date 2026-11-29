export type Pt = [number, number]

/** Poligon cu colțuri rotunjite: forma tăiată oblic din spatele produselor. */
export function roundPoly(pts: Pt[], r: number): string {
  const n = pts.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    const ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2)
    const s: Pt = [p[0] + ((a[0] - p[0]) * ra) / la, p[1] + ((a[1] - p[1]) * ra) / la]
    const e: Pt = [p[0] + ((b[0] - p[0]) * rb) / lb, p[1] + ((b[1] - p[1]) * rb) / lb]
    d += `${i ? 'L' : 'M'}${s[0].toFixed(2)} ${s[1].toFixed(2)}Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${e[0].toFixed(2)} ${e[1].toFixed(2)}`
  }
  return d + 'Z'
}

/** pe o pânză de 600 × 600 */
export const cuts: Record<string, Pt[]> = {
  urca: [[40, 210], [560, 24], [560, 576], [40, 576]],
  coboara: [[40, 24], [560, 250], [560, 576], [40, 576]],
  felie: [[30, 130], [570, 70], [500, 576], [100, 576]],
  usa: [[120, 24], [560, 90], [560, 576], [40, 576]],
  bloc: [[40, 120], [480, 24], [560, 520], [90, 576]],
}
