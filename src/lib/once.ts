import 'server-only'

type Entry<T> = { at: number; hash: string; result: Promise<T> }
const KEEP = 20 * 60_000

/**
 * Aceeași comandă, trimisă de două ori (buton apăsat din nou, rețea care cade după ce comanda a plecat), se face o singură dată.
 * Dacă între timp clientul a schimbat ceva, comanda pleacă din nou, cu `again` = true.
 */
export class Once<T> {
  private seen = new Map<string, Entry<T>>()
  run(key: string, hash: string, job: (again: boolean) => Promise<T>): Promise<T> {
    const now = Date.now()
    if (this.seen.size > 500) for (const [k, v] of this.seen) if (now - v.at > KEEP) this.seen.delete(k)
    const old = this.seen.get(key)
    if (old && now - old.at < KEEP && old.hash === hash) return old.result
    const result = job(!!old && now - old.at < KEEP)
    const entry = { at: now, hash, result }
    this.seen.set(key, entry)
    // o încercare nereușită se poate repeta
    result.catch(() => {
      if (this.seen.get(key) !== entry) return
      if (old) this.seen.set(key, old)
      else this.seen.delete(key)
    })
    return result
  }
}
