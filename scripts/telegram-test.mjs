// Verifică botul: npm run telegram:test (citește .env.local sau .env)
import { existsSync, readFileSync } from 'node:fs'
const file = ['.env.local', '.env'].find(existsSync)
if (!file) { console.error('Lipsește .env.local (sau .env)'); process.exit(1) }
const env = Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
const token = env.TELEGRAM_BOT_TOKEN
if (!token) { console.error('Lipsește TELEGRAM_BOT_TOKEN în fișierul de setări'); process.exit(1) }
const api = (m, b) => fetch(`https://api.telegram.org/bot${token}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b ?? {}) }).then((r) => r.json())
const me = await api('getMe')
if (!me.ok) { console.error('Tokenul nu este bun:', me.description); process.exit(1) }
console.log('Bot găsit:', '@' + me.result.username)
if (!env.TELEGRAM_CHAT_ID) {
  const u = await api('getUpdates')
  const chats = new Map()
  for (const x of u.result ?? []) { const c = (x.message ?? x.my_chat_member ?? x.channel_post)?.chat; if (c) chats.set(c.id, c.title ?? c.first_name ?? c.username) }
  if (!chats.size) console.log('Scrie un mesaj botului (sau adaugă-l în grup și scrie ceva), apoi rulează din nou.')
  for (const [id, name] of chats) console.log(`TELEGRAM_CHAT_ID=${id}   (${name})`)
  process.exit(0)
}
for (const id of env.TELEGRAM_CHAT_ID.split(',')) {
  const r = await api('sendMessage', { chat_id: id.trim(), text: '✅ Legătura cu site-ul funcționează. Aici vor veni precomenzile.' })
  console.log(id.trim(), r.ok ? 'mesaj trimis' : 'eroare: ' + r.description)
}
