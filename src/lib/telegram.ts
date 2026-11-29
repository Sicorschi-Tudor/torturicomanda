import 'server-only'

const BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org'

export const telegramReady = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)

export const esc = (s: string) =>
  s.replace(/[\u0000-\u0009\u000b-\u001f\u007f‪-‮⁦-⁩]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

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

/** Repetă când Telegram cere să așteptăm sau are o problemă de moment. */
async function call(method: string, body: () => FormData | string, o: { timeout: number; retryUnsure: boolean }): Promise<Reply> {
  for (let i = 0; ; i++) {
    try {
      return await once(method, body, o.timeout)
    } catch (e) {
      const t = e as TgError
      const again = t.wait > 0 || (t.unsure && o.retryUnsure)
      if (!again || i >= 2) throw e
      await sleep(t.wait ? t.wait * 1000 + 200 : 900 * (i + 1))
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
  if (p.caption) f.append('caption', p.caption.slice(0, 1000))
  const r = replyTo(d)
  if (r) f.append('reply_parameters', JSON.stringify(r))
  f.append('photo', blob(p), 'poza.jpg')
  return f
}
const albumForm = (d: Delivery, photos: Photo[]) => () => {
  const f = new FormData()
  f.append('chat_id', d.chat)
  const r = replyTo(d)
  if (r) f.append('reply_parameters', JSON.stringify(r))
  f.append('media', JSON.stringify(photos.map((p, k) => ({ type: 'photo', media: `attach://p${k}`, ...(p.caption ? { caption: p.caption.slice(0, 1000) } : {}) }))))
  photos.forEach((p, k) => f.append(`p${k}`, blob(p), `poza${k + 1}.jpg`))
  return f
}

/**
 * Pozele pleacă după ce clientul a primit confirmarea, ca album, în răspuns la mesajul comenzii.
 * Dacă Telegram le refuză, una câte una. Dacă nu știm sigur că au ajuns, echipa e anunțată, fără să le dublăm.
 */
export async function sendPhotos(to: Delivery[], photos: Photo[]): Promise<void> {
  const opt = { timeout: 45_000, retryUnsure: false }
  await Promise.all(to.map(async (d) => {
    let lost = 0, unsure = 0
    const single = async (p: Photo) => {
      try { await call('sendPhoto', photoForm(d, p), opt) } catch (e) {
        console.error('[telegram] poza', e)
        if ((e as TgError).unsure) unsure++
        else lost++
      }
    }
    if (photos.length === 1) await single(photos[0])
    else if (photos.length) {
      try { await call('sendMediaGroup', albumForm(d, photos), opt) } catch (e) {
        console.error('[telegram] albumul', e)
        if ((e as TgError).unsure) unsure = photos.length
        else for (const p of photos) await single(p)
      }
    }
    if (!lost && !unsure) return
    const text = lost ? `⚠️ ${lost === 1 ? 'O poză nu a ajuns' : `${lost} poze nu au ajuns`}. Cere-le clientului pe WhatsApp.` : '⚠️ Pozele au întârziat. Dacă nu apar aici, cere-le clientului pe WhatsApp.'
    await call('sendMessage', () => JSON.stringify({ chat_id: d.chat, text, reply_parameters: replyTo(d) }), { timeout: 10_000, retryUnsure: true }).catch((e) => console.error('[telegram]', e))
  }))
}
