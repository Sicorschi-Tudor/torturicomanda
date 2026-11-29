'use client'
import { useEffect, useRef, useState } from 'react'
import { gsap, reduced } from '@/lib/gsap'
import { useLang } from '@/i18n/client'

/** Prețul care numără până la noua valoare. */
export function Price({ value, className }: { value: number; className?: string }) {
  const { lei } = useLang()
  const [v, setV] = useState(value)
  const cur = useRef({ n: value })
  useEffect(() => {
    if (reduced()) { setV(value); cur.current.n = value; return }
    const t = gsap.to(cur.current, { n: value, duration: 0.6, ease: 'power3.out', onUpdate: () => setV(Math.round(cur.current.n)) })
    return () => { t.kill() }
  }, [value])
  return <span className={className}><span aria-hidden="true" style={{ fontVariantNumeric: 'tabular-nums' }}>{lei(v)}</span><span className="sr" aria-live="polite">{lei(value)}</span></span>
}
