import 'server-only'

const BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org'

export const telegramReady = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)

export const esc = (s: string) =>
  s.replace(/\t/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u007f‪-‮⁦-⁩]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** `unsure` = nu știm dacă Telegram a primit (conexiune căzută sau răspuns întârziat) */
class TgError extends Error {
  constructor(message: string, readonly unsure: boolean, readonly wait = 0) { super(message) }
}
type Reply = { ok?: boolean; result?: { message_id?: number }; parameters?: { retry_after?: number }; description?: string }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function once(method: string, body: () => FormData | string, timeout: number): Promise<Reply> {
  const b = body()
  let r: Response
  try {
    r = await fetch(`${BASE}/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
      method: 'POST', headers: typeof b === 'string' ? { 'Content-Type': 'application/json' } : undefined, body: b, signal: AbortSignal.timeout(timeout),
    })
  } catch (e) {
    throw new TgError(`Telegram ${method}: ${(e as Error).name}`, true)
  }
  const j = (await r.json().catch(() => ({}))) as Reply
  if (r.ok && j.ok !== false) return j
  throw new TgError(`Telegram ${method} ${r.status}: ${(j.description ?? '').slice(0, 200)}`, r.status >= 500, r.status === 429 ? Math.min(20, j.parameters?.retry_after ?? 2) : 0)
}

/** Repetă când Telegram cere să așteptăm sau are o problemă de moment; `end` = ora după care nu mai are rost. */
async function call(method: string, body: () => FormData | string, o: { timeout: number; retryUnsure: boolean; end?: number }): Promise<Reply> {
  for (let i = 0; ; i++) {
    try {
      return await once(method, body, Math.min(o.timeout, o.end ? Math.max(1_000, o.end - Date.now()) : o.timeout))
    } catch (e) {
      const t = e as TgError
      const again = t.wait > 0 || (t.unsure && o.retryUnsure)
      const pause = t.wait ? t.wait * 1000 + 200 : 900 * (i + 1)
      if (!again || i >= 2 || (o.end && Date.now() + pause > o.end - 1_000)) throw e
      await sleep(pause)
    }
  }
}

const chats = () => process.env.TELEGRAM_CHAT_ID!.split(',').map((x) => x.trim()).filter(Boolean)

function chunks(text: string, max = 3900): string[] {
  const out: string[] = []
  let cur = ''
  for (const line of text.split('\n')) {
    if (cur && cur.length + line.length + 1 > max) {
      out.push(cur)
      cur = ''
    }
    cur += (cur ? '\n' : '') + line
  }
  return cur ? [...out, cur] : out
}

export type Photo = { data: Buffer; caption: string }
type Delivery = { chat: string; message?: number }

const blob = (p: Photo) => new Blob([new Uint8Array(p.data)], { type: 'image/jpeg' })
const replyTo = (d: Delivery) => (d.message ? { message_id: d.message, allow_sending_without_reply: true } : undefined)

/** Trimite textul la toate chaturile. Comanda e primită dacă a ajuns măcar la unul. */
export async function notify(text: string, buttons: { text: string; url: string }[] = []): Promise<Delivery[]> {
  const parts = chunks(text)
  const sent = await Promise.all(chats().map(async (chat): Promise<Delivery | null> => {
    const d: Delivery = { chat }
    try {
      for (let i = 0; i < parts.length; i++) {
        const r = await call('sendMessage', () => JSON.stringify({
          chat_id: chat, text: parts[i], parse_mode: 'HTML', link_preview_options: { is_disabled: true },
          ...(i === parts.length - 1 && buttons.length ? { reply_markup: { inline_keyboard: [buttons] } } : {}),
        }), { timeout: 10_000, retryUnsure: true })
        d.message = r.result?.message_id ?? d.message
      }
      return d
    } catch (e) {
      console.error('[telegram] chatul', chat, e)
      return null
    }
  }))
  const ok = sent.filter((d): d is Delivery => !!d)
  if (!ok.length) throw new Error('Telegram: niciun chat nu a primit mesajul')
  return ok
}

const photoForm = (d: Delivery, p: Photo) => () => {
  const f = new FormData()
  f.append('chat_id', d.chat)
  f.append('caption', p.caption)
  const r = replyTo(d)
  if (r) f.append('reply_parameters', JSON.stringify(r))
  f.append('photo', blob(p), 'poza.jpg')
  return f
}
/** cât poate dura totul, de la începutul cererii: funcția de pe server se oprește la 60 de secunde */
const PHOTOS_MS = 45_000

/**
 * Pozele pleacă după ce clientul a primit confirmarea, una câte una, în răspuns la mesajul comenzii,
 * exact cum le-a încărcat clientul: într-un album Telegram le taie marginile.
 * Dacă nu știm sigur că o poză a ajuns, echipa e anunțată, fără să o dublăm.
 */
export async function sendPhotos(to: Delivery[], photos: Photo[], start: number): Promise<void> {
  const end = start + PHOTOS_MS
  await Promise.all(to.map(async (d) => {
    const lost: number[] = [], unsure: number[] = []
    for (let k = 0; k < photos.length; k++) {
      if (end - Date.now() < 2_000) { lost.push(k + 1); continue }
      try { await call('sendPhoto', photoForm(d, photos[k]), { timeout: 25_000, retryUnsure: false, end }) } catch (e) {
        console.error('[telegram] poza', k + 1, e)
        ;((e as TgError).unsure ? unsure : lost).push(k + 1)
      }
    }
    if (!lost.length && !unsure.length) return
    const which = (l: number[]) => (photos.length === 1 ? 'Poza' : l.length === 1 ? `Poza ${l[0]}` : `Pozele ${l.slice(0, -1).join(', ')} și ${l[l.length - 1]}`)
    const text = [
      lost.length ? `⚠️ ${which(lost)} nu ${lost.length === 1 ? 'a' : 'au'} ajuns. Cere-${lost.length === 1 ? 'o' : 'le'} clientului pe WhatsApp.` : '',
      unsure.length ? `⚠️ ${which(unsure)} ${unsure.length === 1 ? 'a' : 'au'} întârziat. Dacă nu apar${unsure.length === 1 ? 'e' : ''} aici, cere-${unsure.length === 1 ? 'o' : 'le'} clientului pe WhatsApp.` : '',
    ].filter(Boolean).join('\n')
    await call('sendMessage', () => JSON.stringify({ chat_id: d.chat, text, reply_parameters: replyTo(d) }), { timeout: 8_000, retryUnsure: true }).catch((e) => console.error('[telegram]', e))
  }))
}
