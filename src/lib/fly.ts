'use client'
import { gsap, reduced } from './gsap'

/** Tortul zboară în coș. */
export function flyToCart(src: HTMLElement | null) {
  // pe telefon coșul e în bara de jos
  const target = [...document.querySelectorAll<HTMLElement>('[data-cart-button]')].find((x) => x.offsetWidth > 0)
  if (!src || !target || reduced()) return
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect()
  if (!a.width) return
  const n = src.cloneNode(true) as HTMLElement
  n.removeAttribute('id')
  Object.assign(n.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: '0', zIndex: '150', pointerEvents: 'none', objectFit: 'contain', transform: 'none', maxWidth: 'none',
  })
  document.body.appendChild(n)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const tl = gsap.timeline({ onComplete: () => n.remove() })
  tl.to(n, { x: dx, duration: 0.85, ease: 'power1.in' }, 0)
    .to(n, { y: dy, duration: 0.85, ease: 'back.in(1.3)' }, 0)
    .to(n, { scale: 34 / Math.max(a.width, a.height), rotate: 18, duration: 0.85, ease: 'power2.in' }, 0)
    .to(n, { opacity: 0, duration: 0.12 }, 0.75)
    .fromTo(target, { scale: 1 }, { scale: 1.28, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.8)
}
