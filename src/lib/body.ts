import 'server-only'

/** Citește corpul cererii cu o limită reală, chiar dacă antetul cu mărimea lipsește sau minte. */
export async function readJson(req: Request, max: number): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; tooBig: boolean }> {
  if (Number(req.headers.get('content-length') ?? 0) > max) return { ok: false, tooBig: true }
  const reader = req.body?.getReader()
  if (!reader) return { ok: false, tooBig: false }
  const parts: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > max) {
        await reader.cancel().catch(() => {})
        return { ok: false, tooBig: true }
      }
      parts.push(value)
    }
    const body = JSON.parse(Buffer.concat(parts).toString('utf8'))
    return body && typeof body === 'object' && !Array.isArray(body) ? { ok: true, body } : { ok: false, tooBig: false }
  } catch {
    return { ok: false, tooBig: false }
  }
}
