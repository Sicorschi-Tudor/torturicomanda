import { occasions } from '@/data/torturi'
import { barePath } from '@/i18n'

/** adresa unei categorii din vitrină */
export const shelfPath = (id: string) => { const o = occasions.find((x) => x.id === id); return o ? `/torturi/${o.path}` : '/torturi' }
/** categoria din adresă; în afara unei categorii, undefined */
export const shelfOccasion = (path: string) => occasions.find((o) => barePath(path) === `/torturi/${o.path}`)

/** Unde era clientul în vitrină: filtrele și cât derulase, ca „Înapoi” să-l ducă exact acolo. */
const KEY = 'chocotort-vitrina'
const BACK = 'chocotort-inapoi'
export const isShelf = (path: string) => /^(\/ru)?\/torturi$/.test(path) || !!shelfOccasion(path)

export function rememberShelf() {
  if (!isShelf(location.pathname)) return
  try { sessionStorage.setItem(KEY, JSON.stringify({ p: location.pathname, q: location.search, y: Math.round(scrollY) })) } catch {}
}
function read(): { p: string; q: string; y: number } | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return o && typeof o.p === 'string' && isShelf(o.p) && typeof o.q === 'string' && Number.isFinite(o.y) ? o : null
  } catch { return null }
}
export const shelfHref = () => { const r = read(); return r ? barePath(r.p) + r.q : '/torturi' }
/** apăsat pe „Înapoi la vitrină”; într-o filă nouă nu schimbă nimic aici */
export function askShelf(e?: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return
  try { sessionStorage.setItem(BACK, '1') } catch {}
}
/** cât se derulează vitrina la întoarcere; 0 = de sus. `popped` = butonul înapoi al browserului */
export function shelfScroll(popped: boolean): number {
  let back = popped
  try {
    back ||= sessionStorage.getItem(BACK) === '1'
    sessionStorage.removeItem(BACK)
  } catch {}
  const r = read()
  return back && r && barePath(r.p) === barePath(location.pathname) && r.q === location.search ? r.y : 0
}
/** pleacă în altă parte decât vitrina: „Înapoi” nu mai e valabil */
export function dropShelf() {
  try { sessionStorage.removeItem(BACK) } catch {}
}

/** ai schimbat categoria fără să pleci din vitrină: pagina rămâne pe loc, fără tranziție */
let inside = ''
export const moveShelf = (path: string) => { inside = path }
export const movedShelf = () => { const v = inside !== '' && inside === location.pathname; inside = ''; return v }
