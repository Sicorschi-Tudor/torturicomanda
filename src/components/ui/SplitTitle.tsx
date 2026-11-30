'use client'
import { useRef, type ElementType } from 'react'
import { gsap, inView, late, reduced, useGSAP } from '@/lib/gsap'

/** Titlu ale cărui cuvinte urcă din spatele unei margini, o singură dată. */
export function SplitTitle({ as: Tag = 'h2', children, className, id }: { as?: ElementType; children: string; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (reduced() || (late() && inView(ref.current!))) return
    gsap.from(ref.current!.querySelectorAll('[data-w]'), {
      yPercent: 115, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
    })
  }, { scope: ref })
  return (
    <Tag ref={ref} className={className} id={id}>
      {children.split(' ').map((w, i) => <span key={i}><span className="cuv"><span data-w style={{ display: 'inline-block' }}>{w}</span></span>{' '}</span>)}
    </Tag>
  )
}
