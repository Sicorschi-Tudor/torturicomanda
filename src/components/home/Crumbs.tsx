'use client'
import { useEffect, useRef } from 'react'
import { reduced } from '@/lib/gsap'

type Bit = { sp: HTMLCanvasElement; a: number; r: number; y: number; z: number; s: number; spin: number; ph: number }

/** Firimituri adevărate: bucăți mici tăiate din poza feliei, care se împrăștie când tortul se desface. */
export function Crumbs({ src, progress }: { src: string; progress: React.RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const x = cv.getContext('2d')!
    let alive = true, raf = 0, seen = false, bits: Bit[] = []
    const img = new Image()
    img.src = src
    img.decode().then(() => {
      if (!alive) return
      const k = 520 / Math.max(img.naturalWidth, img.naturalHeight)
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k)
      c.height = Math.round(img.naturalHeight * k)
      const cx = c.getContext('2d', { willReadFrequently: true })!
      cx.drawImage(img, 0, 0, c.width, c.height)
      const data = cx.getImageData(0, 0, c.width, c.height).data
      let seed = 7
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
      for (let tries = 0; bits.length < 84 && tries < 1500; tries++) {
        const px = Math.floor(rnd() * c.width), py = Math.floor(rnd() * c.height)
        if (data[(py * c.width + px) * 4 + 3] < 230) continue
        const z = rnd(), size = 7 + rnd() ** 3 * 46
        const sp = document.createElement('canvas')
        const near = z > 0.82, q = near ? 0.6 : 1 // cele foarte aproape sunt neclare
        sp.width = sp.height = Math.max(6, Math.round(size * 2 * q))
        const s = sp.getContext('2d')!
        const R = (sp.width / 2) * (near ? 0.7 : 1)
        s.translate(sp.width / 2, sp.width / 2)
        if (near) s.filter = `blur(${(R * 0.12).toFixed(1)}px)`
        s.beginPath()
        const n = 7 + Math.floor(rnd() * 4)
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, rr = R * (0.52 + rnd() * 0.4)
          if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
          else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr)
        }
        s.closePath()
        s.save()
        s.clip()
        s.drawImage(c, px - size * 0.5, py - size * 0.5, size, size, -R, -R, R * 2, R * 2)
        const g = s.createRadialGradient(-R * 0.4, -R * 0.5, 0, 0, 0, R * 1.1)
        g.addColorStop(0, 'rgba(255,255,255,.22)')
        g.addColorStop(0.5, 'rgba(255,255,255,0)')
        g.addColorStop(1, 'rgba(0,0,0,.6)')
        s.fillStyle = g
        s.fillRect(-R, -R, R * 2, R * 2)
        s.restore()
        bits.push({ sp, a: rnd() * Math.PI * 2, r: 0.22 + rnd() * 0.95, y: rnd() * 2 - 1, z, s: size * (z > 0.82 ? 2.1 : 0.7 + z * 0.6), spin: (rnd() - 0.5) * 1.6, ph: rnd() * 6 })
      }
      bits = bits.sort((p, q) => p.z - q.z)
      paint(0)
    }).catch(() => {})
    const size = () => {
      const d = Math.min(1.75, devicePixelRatio || 1)
      cv.width = Math.round(cv.clientWidth * d)
      cv.height = Math.round(cv.clientHeight * d)
    }
    const still = reduced()
    let cur = 0
    const paint = (t: number) => {
      const W = cv.width, H = cv.height, d = W / Math.max(1, cv.clientWidth)
      cur += ((progress.current ?? 0) - cur) * (still ? 1 : 0.1)
      const k = Math.max(0, Math.min(1, (cur - 0.06) / 0.6)), e = 1 - (1 - k) ** 3
      x.clearRect(0, 0, W, H)
      const narrow = W < H
      const ox = W * (narrow ? 0.36 : 0.29), oy = H * (narrow ? 0.56 : 0.5), U = Math.min(W * (narrow ? 0.6 : 0.36), H * 0.62)
      for (const b of bits) {
        const tt = still ? 0 : t * 0.001
        const rr = U * (0.18 + b.r * e)
        const bx = ox + Math.cos(b.a + tt * 0.05) * rr * 1.1, by = oy + (b.y * 0.8 + Math.sin(b.a) * 0.3) * U * (0.25 + 0.8 * e) + Math.sin(tt * 0.7 + b.ph) * 10 * d
        x.globalAlpha = Math.min(1, e * 1.6) * (0.55 + b.z * 0.45)
        // peste text, firimiturile aproape dispar
        if (!narrow) x.globalAlpha *= bx > W * 0.6 ? 0.1 : bx > W * 0.42 ? 0.4 : 1
        x.setTransform(1, 0, 0, 1, bx, by)
        x.rotate(b.ph + tt * b.spin * 0.6 + e * b.spin * 2)
        const s = b.s * d * (0.5 + 0.5 * e)
        x.drawImage(b.sp, -s / 2, -s / 2, s, s)
      }
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.globalAlpha = 1
    }
    const loop = (t: number) => {
      if (!alive) return
      if (seen) paint(t)
      raf = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(() => { size(); paint(performance.now()) })
    ro.observe(cv)
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting })
    io.observe(cv)
    if (!still) raf = requestAnimationFrame(loop)
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [src, progress])
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden="true" />
}
