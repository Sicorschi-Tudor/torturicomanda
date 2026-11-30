'use client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
  ScrollTrigger.config({ ignoreMobileResize: true })
}
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
let isLate: boolean | null = null
/** Scriptul a ajuns după ce cortina a plecat singură: pagina se vede, deci nu mai ascundem nimic ca să animăm. Doar la prima încărcare. */
export const late = () => {
  if (isLate === null) {
    const a = typeof document === 'undefined' ? undefined : document.querySelector('[data-glaze]')?.getAnimations?.()[0]
    isLate = Number(a?.currentTime ?? 0) > 1000
  }
  return isLate
}
export const onTime = () => { isLate = false }
/** pe ecran acum */
export const inView = (el: Element) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 }
export { gsap, ScrollTrigger, SplitText, useGSAP }
