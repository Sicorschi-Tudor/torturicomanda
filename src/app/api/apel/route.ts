import { NextResponse } from 'next/server'
import { site } from '@/config/site'
import { readJson } from '@/lib/body'
import { ipOf, limited } from '@/lib/ratelimit'
import { esc, notify, telegramReady } from '@/lib/telegram'
import { normalizePhone } from '@/lib/validate'

export const runtime = 'nodejs'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function POST(req: Request) {
  const read = await readJson(req, 4_000)
  if (!read.ok) return fail('Cerere neînțeleasă.', read.tooBig ? 413 : 400)
  const b = read.body
  if (typeof b.adresa2 === 'string' && b.adresa2) return fail(`Nu am putut verifica formularul. Sună-ne la ${site.phone}.`, 422)
  if (limited('apel:' + ipOf(req), 4, 10 * 60_000)) return fail(`Prea multe încercări. Sună-ne la ${site.phone}.`, 429)
  const phone = normalizePhone(typeof b.phone === 'string' ? b.phone : '')
  if (!phone) return fail('Numărul pare incomplet. Exemplu: 069 123 456.', 422)
  const name = typeof b.name === 'string' ? b.name.trim().slice(0, 60) : ''
  if (!telegramReady()) {
    console.error('[apel] lipsesc TELEGRAM_BOT_TOKEN sau TELEGRAM_CHAT_ID')
    return fail(`Formularul nu e încă activ. Sună-ne la ${site.phone}.`, 503)
  }
  try {
    await notify(`📞 <b>Cere să fie sunat</b>\n${name ? esc(name) + '\n' : ''}${phone}${b.lang === 'ru' ? '\n🌐 Vorbește rusa' : ''}`, [{ text: 'WhatsApp', url: `https://wa.me/${phone.slice(1)}` }])
  } catch (e) {
    console.error('[apel]', e)
    return fail(`Nu am putut trimite. Sună-ne la ${site.phone}.`, 502)
  }
  return NextResponse.json({ ok: true })
}
