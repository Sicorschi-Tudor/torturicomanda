import { createHash } from 'node:crypto'
import { NextResponse, after } from 'next/server'
import { site } from '@/config/site'
import { flavourById } from '@/data/gusturi'
import { cakeBySlug } from '@/data/torturi'
import { MAX_BODY } from '@/data/cerere'
import { readJson } from '@/lib/body'
import { longDate, portionsText } from '@/i18n'
import { isSelectable, parseISO, slotsFor, todayInChisinau } from '@/lib/dates'
import { Once } from '@/lib/once'
import { cartTotal, catalogParts, deliveryFee, formatKg, formatLei, itemPrice, leadDays } from '@/lib/price'
import { ipOf, limited } from '@/lib/ratelimit'
import { cleanItems, cleanPhotos, cleanRequest } from '@/lib/sanitize'
import { esc, notify, sendPhotos, telegramReady, type Photo } from '@/lib/telegram'
import type { OrderForm, Zone } from '@/lib/types'
import { normalizePhone, validateForm, validateRequest } from '@/lib/validate'

export const runtime = 'nodejs'
export const maxDuration = 60

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const zones: Zone[] = ['chisinau', 'suburbii']
const zoneName = { chisinau: 'Chișinău', suburbii: 'suburbii', '': 'zonă nealeasă, întreabă clientul' }
/** „peste 8 zile”, ca să se vadă dintr-o privire cât de grabnic e */
const inDays = (iso: string) => {
  const n = Math.round((parseISO(iso).getTime() - todayInChisinau().getTime()) / 86_400_000)
  return n <= 1 ? 'mâine' : `peste ${n} ${n >= 20 ? 'de zile' : 'zile'}`
}
/** alergii și interdicții, în română, rusă și engleză; „alergător” și „alergăm” nu contează */
const FOOD = /al+erg(?![aăâ])|anafila|intoleran|celiac|gluten|lacto[zs]|diabet|ал+ерг|ал+ерж|анафила|непереносим|целиак|глют[еэ]н|лактоз|диабет/i
const orders = new Once<{ id: string; total: number; fee: number | null }>()

export async function POST(req: Request) {
  const read = await readJson(req, MAX_BODY + 200_000)
  if (!read.ok) return read.tooBig ? fail('Comanda e prea mare. Scoate o poză și încearcă din nou.', 413) : fail('Cerere neînțeleasă.')
  // pozele se trimit într-un timp limitat, numărat de când a ajuns toată comanda
  const t0 = Date.now()
  const body = read.body
  // câmpul ascuns e completat de boți; un om pe care l-a completat browserul trebuie să afle că nu a mers
  if (str(body.adresa2, 10)) return fail(`Nu am putut verifica formularul. Reîncarcă pagina sau sună la ${site.phone}.`, 422)
  if (limited('comanda:' + ipOf(req), 10, 10 * 60_000)) return fail(`Prea multe încercări. Așteaptă câteva minute sau sună la ${site.phone}.`, 429)

  const f = (body.form ?? {}) as Record<string, unknown>
  const form: OrderForm = {
    firstName: str(f.firstName, 60), lastName: str(f.lastName, 60), phone: str(f.phone, 24), date: str(f.date, 10), slot: str(f.slot, 20),
    method: f.method === 'livrare' ? 'livrare' : 'ridicare', zone: zones.find((z) => z === f.zone) ?? '', address: str(f.address, 160), notes: str(f.notes, 600),
  }
  const wantsRequest = body.request !== undefined && body.request !== null
  const request = wantsRequest ? cleanRequest(body.request) : null
  if (wantsRequest && !request) return fail('Cerere neînțeleasă.')
  const userPhotos = cleanPhotos(body.photos)
  if (!userPhotos) return NextResponse.json({ error: 'O poză nu a ajuns întreagă. Scoate-o și încarc-o din nou.', errors: { photos: 'O poză nu a ajuns întreagă. Scoate-o și încarc-o din nou.' } }, { status: 422 })
  const errors = { ...(request ? validateRequest(request, userPhotos.length) : {}), ...validateForm(form) }
  if (Object.keys(errors).length) return NextResponse.json({ error: 'Mai sunt câmpuri de completat.', errors }, { status: 422 })

  const items = cleanItems(body.items)
  if (!items) return fail('Coșul conține un produs care nu mai există. Golește coșul și adaugă din nou.', 422)
  if (!items.length && !request) return fail('Coșul e gol. Alege un tort sau trimite-ne o poză.', 422)

  const lead = leadDays(items, !!request)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || Number.isNaN(parseISO(form.date).getTime()) || !isSelectable(parseISO(form.date), lead))
    return NextResponse.json({ error: 'Ziua aleasă nu mai e disponibilă.', errors: { date: 'Alege altă zi din calendar.' } }, { status: 422 })
  if (!slotsFor(form.date).includes(form.slot))
    return NextResponse.json({ error: 'Intervalul ales nu e disponibil.', errors: { slot: 'Alege alt interval.' } }, { status: 422 })

  if (!telegramReady()) {
    console.error('[comanda] lipsesc TELEGRAM_BOT_TOKEN sau TELEGRAM_CHAT_ID')
    return fail(`Comenzile online nu sunt încă active. Sună-ne la ${site.phone}.`, 503)
  }

  const phone = normalizePhone(form.phone)!
  const ref = /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(str(body.ref, 40)) ? str(body.ref, 40) : crypto.randomUUID()
  // numărul vine din încercare, nu din zi: rămâne același și dacă clientul schimbă ziua
  const id = `CT-${ref.slice(0, 6).toUpperCase()}`
  const sum = cartTotal(items)
  // livrarea o socotim aici, nu după ce trimite browserul
  const fee = form.method === 'livrare' ? deliveryFee(form.zone, sum) : 0
  const total = items.length ? sum + (fee ?? 0) : 0
  const free = formatLei(site.delivery.freeFrom)
  const hash = createHash('sha256').update(JSON.stringify([form, items, request])).update(Buffer.concat(userPhotos)).digest('hex')

  try {
    const out = await orders.run(ref, hash, async (again) => {
      const n0 = userPhotos.length
      const album: Photo[] = userPhotos.map((data, k) => ({ data, caption: `${id}, ${n0 === 1 ? 'poza de la client' : `poza ${k + 1} din ${n0} de la client`}` }))
      const lines: string[] = [
        again ? `🔁 <b>Precomandă schimbată ${id}</b>` : `🎂 <b>Precomandă nouă ${id}</b>`,
        ...(again ? ['Înlocuiește mesajul și pozele de dinainte cu același număr.'] : []),
        '',
        `👤 <b>${esc(form.firstName)} ${esc(form.lastName)}</b>`,
        `📞 ${phone}`,
        `📅 <b>${longDate('ro', form.date)}</b>, ${esc(form.slot)} (${inDays(form.date)})`,
        form.method === 'livrare' ? `🚗 <b>Livrare, ${zoneName[form.zone]}:</b> ${esc(form.address)}` : '🏠 Ridicare din atelier',
      ]
      if (body.lang === 'ru') lines.push('🌐 Comandă făcută în rusă: vorbește cu clientul în rusă')
      if (form.notes) lines.push(`💬 <b>Mențiuni:</b> ${esc(form.notes)}`)
      // o alergie nu trebuie căutată prin mesaj
      const said = [form.notes, request?.description, request?.text, ...items.map((i) => i.message)].join(' ')
      if (FOOD.test(said)) lines.push('⚠️ <b>Clientul scrie despre alergii sau ce nu poate mânca. Citește tot mesajul.</b>')
      if (n0) lines.push(`📎 ${n0 === 1 ? 'O poză de la client, mai jos' : `${n0} poze de la client, mai jos`}`)
      if (request) {
        lines.push('', '🖼 <b>Tort după poza clientului</b>')
        lines.push(
          `<b>Greutate:</b> ${request.weight ? `${formatKg(Number(request.weight))}, ${portionsText('ro', Number(request.weight))}` : 'vrea sfat'}`,
          `<b>Gust:</b> ${request.flavour ? flavourById[request.flavour].name : 'vrea sfat'}`,
        )
        lines.push(`<b>Text pe tort:</b> ${request.text ? `„${esc(request.text)}”` : 'fără text'}`)
        if (request.description) lines.push(`<b>Altceva de știut:</b> ${esc(request.description)}`)
        lines.push('<b>Preț:</b> de stabilit la telefon')
      }
      lines.push('')
      items.forEach((i, n) => {
        const name = esc(cakeBySlug[i.slug].name)
        // pe site-ul publicat, numele duce la poza tortului
        lines.push(`🍰 <b>${n + 1}. ${site.url.startsWith('https://') ? `<a href="${site.url}/torturi/${i.slug}">${name}</a>` : name}</b>${i.qty > 1 ? ` × ${i.qty}` : ''}`, `${formatKg(i.weight)}${i.weight >= (cakeBySlug[i.slug].twoFrom ?? Infinity) ? ' (două inimi)' : ''}, ${flavourById[i.flavour].name}`)
        if (i.message) lines.push(`<b>Text pe tort:</b> „${esc(i.message)}”`)
        const p = catalogParts(i.slug, i.weight, i.flavour)
        lines.push(`${formatLei(itemPrice(i) * i.qty)}${p.decor ? ` (tort ${formatLei(p.base)} + decor ${formatLei(p.decor)}${i.qty > 1 ? ' bucata' : ''})` : i.qty > 1 ? ` (${formatLei(p.total)} bucata)` : ''}`, '')
      })
      if (form.method === 'livrare') {
        if (items.length) lines.push(`Torturi din vitrină: ${formatLei(sum)}`)
        lines.push(fee === null ? `Livrare: ${formatLei(site.delivery.chisinau)} în Chișinău, ${formatLei(site.delivery.suburbii)} în suburbii, gratuită de la ${free}`
          : fee ? `Livrare: ${formatLei(fee)}${request ? `, gratuită dacă toată comanda ajunge la ${free}` : ''}`
            : `Livrare: gratuită, comanda e de cel puțin ${free}`)
      }
      if (items.length) lines.push(`💰 <b>Total estimativ${request ? ' (fără tortul după poză)' : ''}: ${formatLei(total)}</b>`)
      const to = await notify(lines.join('\n'), [
        { text: 'WhatsApp', url: `https://wa.me/${phone.slice(1)}` },
        { text: 'Telegram', url: `https://t.me/${phone}` },
      ])
      if (album.length) after(() => sendPhotos(to, album, t0).catch((e) => console.error('[comanda] poze', e)))
      return { id, total, fee }
    })
    return NextResponse.json({ ok: true, ...out })
  } catch (e) {
    console.error('[comanda]', e)
    return fail(`Nu am putut trimite comanda. Încearcă din nou sau sună la ${site.phone}.`, 502)
  }
}
