// Verifică traducerea: ce texte din site nu au pereche în src/i18n/ru.ts (și ce traduceri nu mai folosește nimeni).
// Rulează: npm run texte
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const files = []
const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) && files.push(join(d, e.name))))
walk('src')
const keys = new Map()
const add = (s, f) => s && !keys.has(s) && keys.set(s, f)
const un = (s) => s.replace(/\\'/g, "'").replace(/\\u00a0/g, ' ')
for (const f of files) {
  if (f.includes('i18n/')) continue
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/\b(?:t|tx)\(\s*'((?:[^'\\]|\\.)+)'/g)) add(un(m[1]), f)
  for (const m of src.matchAll(/\? t\('((?:[^'\\]|\\.)+)'\) : t\('((?:[^'\\]|\\.)+)'\)/g)) { add(un(m[1]), f); add(un(m[2]), f) }
  for (const m of src.matchAll(/\btr\(\s*\w+,\s*'((?:[^'\\]|\\.)+)'/g)) add(un(m[1]), f)
  for (const m of src.matchAll(/\btn\(\s*[^,]*?(?:\([^()]*\)[^,]*)?(?:, 0\))?,\s*'((?:[^'\\]|\\.)+)',\s*'((?:[^'\\]|\\.)+)'/g)) add(`${un(m[1])}|${un(m[2])}`, f)
  for (const m of src.matchAll(/(?:PhotoError|error:|photos:|fail\()\s*\(?['`]([^'`]+)['`]/g)) if (/[a-zăâîșț] /.test(m[1]) && f.includes('photos')) add(m[1], f)
}
const field = (f, names) => {
  const src = readFileSync(f, 'utf8')
  for (const n of names) {
    for (const m of src.matchAll(new RegExp(`\\b${n}:\\s*'((?:[^'\\\\]|\\\\.)+)'`, 'g'))) add(un(m[1]), f)
    for (const m of src.matchAll(new RegExp(`\\b${n}:\\s*\\[([^\\]]+)\\]`, 'g'))) for (const q of m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)) add(un(q[1]), f)
  }
}
field('src/data/torturi.ts', ['name', 'line', 'alt', 'story', 'look', 'allergens', 'decor'])
field('src/data/gusturi.ts', ['name', 'short', 'story', 'ingredients', 'allergens', 'layers', 'list'])
field('src/components/shell/nav.ts', ['label'])
field('src/components/home/Cum.tsx', ['t', 'd'])
field('src/components/shop/Catalog.tsx', ['line', 'label'])
for (const m of readFileSync('src/components/shop/Catalog.tsx', 'utf8').matchAll(/id: '(?:des)?crescator', name: '([^']+)'/g)) add(m[1], 'src/components/shop/Catalog.tsx')
for (const m of readFileSync('src/views/confidentialitate.tsx', 'utf8').matchAll(/^\s+\['((?:[^'\\]|\\.)+)', '((?:[^'\\]|\\.)+)'\]/gm)) { add(un(m[1]), 'date'); add(un(m[2]), 'date') }
for (const m of readFileSync('src/lib/validate.ts', 'utf8').matchAll(/e\.\w+ = '([^']+)'|description: '([^']+)'/g)) add(m[1] ?? m[2], 'validate')
const site = readFileSync('src/config/site.ts', 'utf8')
for (const n of ['description', 'city', 'address', 'note']) { const m = site.match(new RegExp(`${n}:\\s*'([^']+)'`)); if (m) add(m[1], 'site') }
for (const m of readFileSync('src/components/checkout/Checkout.tsx', 'utf8').matchAll(/\['(?:ridicare|livrare)', '([^']+)'/g)) add(m[1], 'checkout')
const phone = site.match(/phone: '([^']+)'/)[1]
for (const f of ['src/app/api/comanda/route.ts', 'src/app/api/apel/route.ts', 'src/components/home/Contact.tsx', 'src/components/checkout/Checkout.tsx']) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/(?:fail\(|error: |errors: \{ \w+: |setErr\(|\|\| |\? )[`']([A-ZĂÎȘȚ][^`']+)[`']/g)) add(m[1].replaceAll('${site.phone}', phone), f)
}
add('Toate', 'src/components/shop/Catalog.tsx')
for (const k of ['Chișinău', 'suburbii', 'Suburbiile Chișinăului']) add(k, 'src/components/checkout/Checkout.tsx')
// textele pentru echipă rămân în română
for (const k of [...keys.keys()]) if (k.startsWith('O poză de la client') || k.startsWith('Livrare: ') || k.startsWith('Poza ${')) keys.delete(k)
const ruSrc = readFileSync('src/i18n/ru.ts', 'utf8')
const ru = new Set([...ruSrc.matchAll(/^\s+(?:'((?:[^'\\]|\\.)+)'|\[`([^`]+)`\]|(\w+)):/gm)].map((m) => un(m[1] ?? (m[2] ?? m[3]).replaceAll('${site.phone}', phone))))
const missing = [...keys].filter(([k]) => !ru.has(k))
const extra = [...ru].filter((k) => !keys.has(k))
console.log(`${keys.size} texte, ${missing.length} netraduse, ${extra.length} nefolosite`)
if (process.argv.includes('--lista')) for (const [k] of keys) console.log(k)
else { for (const [k, f] of missing) console.log('LIPSĂ', f.replace('src/', ''), '|', k); for (const k of extra) console.log('NEFOLOSIT', '|', k) }
process.exit(missing.length ? 1 : 0)
