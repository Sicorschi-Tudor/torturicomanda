// Imaginile pentru Google și pentru linkurile trimise pe Telegram, Viber, WhatsApp, Facebook.
// Rulează după ce adaugi un tort: npm run imagini
//   public/foto/<slug>.jpg   1200 × 1200, tortul pe fundal alb
//   public/share/<nume>.jpg  1200 × 630, tortul pe forma tăiată a site-ului
import { mkdirSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { cakes, cakeBySlug, occasions } from '../src/data/torturi.ts'
import { flavours } from '../src/data/gusturi.ts'
import { cuts, roundPoly } from '../src/lib/wedge.ts'

mkdirSync('public/foto', { recursive: true })
mkdirSync('public/share', { recursive: true })
const order = ['urca', 'felie', 'coboara', 'usa', 'bloc']
const logo = readFileSync('src/components/ui/Logo.tsx', 'utf8')
const letters = [...logo.matchAll(/<path (?:transform="([^"]+)" )?d="([^"]+)"/g)].map((m) => `<path ${m[1] ? `transform="${m[1]}"` : ''} d="${m[2]}"/>`).join('')
const shadow = (cx, cy, rx, ry, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#140f0e" opacity="${o}" filter="url(#b)"/>`
const blur = '<defs><filter id="b" x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation="16"/></filter></defs>'
const fit = async (src, w, h) => sharp('public' + src).resize({ width: w, height: h, fit: 'inside' }).toBuffer({ resolveWithObject: true })

async function foto(src, out) {
  const { data, info } = await fit(src, 980, 980)
  const left = Math.round((1200 - info.width) / 2), top = Math.round((1200 - info.height) / 2)
  await sharp({ create: { width: 1200, height: 1200, channels: 3, background: '#ffffff' } })
    .composite([{ input: Buffer.from(`<svg width="1200" height="1200">${blur}${shadow(600, top + info.height - 14, info.width * 0.36, 22, 0.22)}</svg>`) }, { input: data, left, top }])
    .jpeg({ quality: 82, mozjpeg: true }).toFile(`public/foto/${out}.jpg`)
}
async function share(src, out, i, dark) {
  const { data, info } = await fit(src, 620, 500)
  const left = Math.round(790 - info.width / 2), top = 630 - 46 - info.height
  const bg = `<svg width="1200" height="630">${blur}<rect width="1200" height="630" fill="#fafaf8"/>
    <g transform="translate(560 44) scale(.98)"><path d="${roundPoly(cuts[order[i % 5]], 26)}" fill="${dark ? '#dedcd7' : '#161617'}"/></g>
    ${shadow(790, 630 - 56, info.width * 0.38, 18, 0.45)}
    <g transform="translate(96 210) scale(2.1)"><circle cx="50" cy="50" r="50" fill="#0b0b0c"/><g fill="#fff">${letters}</g></g></svg>`
  await sharp(Buffer.from(bg)).composite([{ input: data, left, top }]).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/share/${out}.jpg`)
}
for (const [i, c] of cakes.entries()) { await foto(c.image, c.slug); await share(c.image, c.slug, i, c.dark) }
for (const [i, o] of occasions.entries()) await share(cakeBySlug[o.cake].image, o.path, i, cakeBySlug[o.cake].dark)
for (const [i, f] of flavours.entries()) { await foto(f.image, `felie-${f.id}`); await share(f.image, `gust-${f.id}`, i, false) }
const mono = (n) => sharp(Buffer.from(`<svg width="${n}" height="${n}" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0b0b0c"/><g fill="#fff" transform="translate(50 50) scale(1.12) translate(-50 -50)">${letters}</g></svg>`)).png()
await mono(512).toFile('public/logo.png')
await mono(180).toFile('src/app/apple-icon.png')
console.log(`${cakes.length + flavours.length} poze, ${cakes.length + occasions.length + flavours.length} imagini de trimis`)
