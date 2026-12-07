import { site } from '@/config/site'
import { WEIGHTS } from '@/data/greutati'
import { flavours } from '@/data/gusturi'
import { cakes, occasions } from '@/data/torturi'
import { PORTION_G, kg, localPath, portions } from '@/i18n'
import { REQUEST_LEAD, catalogFrom, kgPrice, plain } from '@/lib/price'
import { LEAD_MAX, LEAD_MIN, MIN_W, UPDATED, cate, range, weightChoices, zile, zileRange } from '@/content/facts'
import { label, paths, type PageId } from '@/content/pagini'

export const dynamic = 'force-static'

/** Rezumat pentru motoarele cu AI care îl citesc; cifrele vin din aceleași tabele ca paginile. */
export function GET() {
  const u = (p: string) => site.url + p
  const ids: PageId[] = ['torturi', 'preturi', 'livrare', 'poza', 'gusturi', 'cate-kg', 'mesaje', 'intrebari', 'contact', 'botez']
  const text = `# ${site.name}

> ${site.name} este un atelier de torturi la comandă din Chișinău, Republica Moldova (${site.address.split(',')[0]}, sectorul Botanica). ${cate(cakes.length, 'torturi')} în vitrină, ${cate(flavours.length, 'gusturi')}, ${range('ro')}, și torturi după poza clientului. Prețuri în lei moldovenești (MDL). Site în română și rusă.

Actualizat: ${UPDATED}

## Date de bază
- Adresă: ${site.address}, sectorul Botanica, Republica Moldova
- Telefon, Viber, WhatsApp, Telegram: ${site.phone}
- Email: ${site.email}
- Program atelier: zilnic ${site.hours[1]!.join('–')}; comenzi pe site non-stop
- Comandă: fără cont și fără plată online; plata la ridicare sau la livrare, după confirmarea la telefon
- Livrare: ${site.delivery.chisinau} lei în Chișinău, ${site.delivery.suburbii} lei în suburbii, gratuită de la ${site.delivery.freeFrom} lei; ridicare gratuită din atelier
- Termen: ${zileRange('ro', LEAD_MIN, LEAD_MAX)} înainte, după model și greutate; tort după poză cel puțin ${zile('ro', REQUEST_LEAD)}; cel mult ${zile('ro', site.maxDaysAhead)} înainte

## Prețuri, tort simplu cu text, fără decor
Kilogramul costă la fel la orice greutate. Greutăți: ${weightChoices('ro')}.
${flavours.map((f) => `- ${f.name}: ${kgPrice(f.id)} lei/kg; ${WEIGHTS.map((w) => `${kg('ro', w)} ${plain(f.id, w)}`).join(', ')} lei`).join('\n')}
Porții (cam ${PORTION_G} g): ${WEIGHTS.map((w) => `${kg('ro', w)} = ${portions(w)}`).join(', ')}.

## Torturi din vitrină, preț de la, la ${kg('ro', MIN_W)}
${cakes.map((c) => `- [${c.name}](${u(`/torturi/${c.slug}`)}): de la ${catalogFrom(c.slug)} lei`).join('\n')}

## Categorii
${occasions.map((o) => `- [${o.name}](${u(`/torturi/${o.path}`)}): ${o.line}`).join('\n')}

## Pagini
${ids.map((id) => `- [${label('ro', id)}](${u(paths[id])}) | [${label('ru', id)}](${u(localPath('ru', paths[id]))})`).join('\n')}
`
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
