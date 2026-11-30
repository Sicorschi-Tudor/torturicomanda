// Anunță Bing, Yandex și celelalte motoare din IndexNow că paginile s-au schimbat. Rulează după publicare: npm run indexnow
// Google nu folosește IndexNow: acolo se trimite harta site-ului din Search Console.
import { readFileSync, readdirSync } from 'node:fs'
const base = (process.argv[2] ?? readFileSync('src/config/site.ts', 'utf8').match(/const LIVE = '([^']+)'/)[1]).replace(/\/$/, '')
const key = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4)
if (!key) throw new Error('lipsește public/<cheia>.txt')
const live = (await (await fetch(`${base}/${key}.txt`)).text()).trim()
if (live !== key) throw new Error('cheia nu e publicată încă')
const urls = [...(await (await fetch(`${base}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(base).host, key, keyLocation: `${base}/${key}.txt`, urlList: urls }) })
console.log(`${urls.length} adrese trimise, răspuns ${r.status}`)
