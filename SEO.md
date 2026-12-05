# SEO și AEO: ce e gata și ce faci tu

Pe Google nimeni nu poate garanta locul 1. Site-ul e pregătit cât se poate; de aici contează mult pașii de mai jos, mai ales primii trei.

## Pașii tăi, în ordine

1. **Google Business Profile** (gratuit, cel mai important pentru „torturi Chișinău” pe hartă): https://business.google.com
   - Nume: `ChocoTort`, fără alte cuvinte. Categorie principală: **Magazin de prăjituri**; secundare: **Patiserie**, **Cofetărie**.
   - Adresa publică se arată doar dacă primești clienți acolo și ai o plăcuță permanentă cu numele. Altfel alegi „zonă deservită” (Chișinău și suburbiile, până la 20 de localități) și ascunzi adresa.
   - Telefon +373 67 117 948, program zilnic 09–21, link spre site, pozele tale reale.
   - Verificarea se face de obicei cu un video de cel puțin 30 de secunde: intrarea, plăcuța, bucătăria.
   - Zonă deservită: `Chișinău` plus cele 16 suburbii din `src/content/zone.ts` (Sîngera, Băcioi, Bubuieci, Codru, Durlești, Stăuceni, Trușeni, Tohatin, Colonița, Vatra, Ghidighici, Budești, Cruzești, Grătiești, Cricova, Ciorescu): 17 din cele 20 permise. Fără Vadul lui Vodă, Condrița, Ialoveni, Strășeni: acolo livrarea se confirmă la telefon.
   - Editează profilul → Contact → Profiluri sociale: Instagram, Facebook și TikTok, aceleași linkuri ca în `src/config/site.ts`.
   - Atribute: livrare, ridicare, comenzi online și metodele de plată pe care le primești.
   - Produse (opțional): câteva torturi reale cu pozele lor, fiecare cu linkul `https://chocotort.md/torturi/<tort>`. Dacă scrii și prețul, schimbă-l acolo de fiecare dată când se schimbă în `src/data/preturi.ts`.
   - După verificare, dacă adresa e publică: pune linkul locului din Google Maps (Distribuie → Copiază linkul) la `map` în `src/config/site.ts`. Atunci adresa de pe site deschide fișa cu recenzii. Verifică întâi că acul e pe bloc: căutarea după nume nimerește la 150 m.
   - După fiecare comandă, trimite clientului linkul de recenzie. Doar recenzii adevărate; cele cumpărate sau inventate se pedepsesc.
2. **Domeniul chocotort.md** e cumpărat (IPHOST, se reînnoiește singur pe 3 decembrie) și legat de Netlify prin nameserverele Netlify (`dns1`–`dns4.p01.nsone.net`). Site-ul e pe `https://chocotort.md`, `www` trimite spre el, iar adresa veche `torturicomanda.netlify.app` trimite fiecare pagină spre cea nouă (regula din `netlify.toml`). Ce mai rămâne:
   - în profilurile de Instagram, Facebook, TikTok și Google Business schimbi linkul pe `https://chocotort.md`.
3. **Google Search Console** e gata (5 decembrie 2026, contul Google personal): `chocotort.md` e confirmat ca „Domain” prin înregistrarea TXT `google-site-verification=…` din DNS-ul Netlify (nu o șterge, altfel se pierde confirmarea), harta `sitemap.xml` e trimisă (84 de pagini), indexarea cerută pentru prima pagină, /torturi, /preturi, /livrare, /ru, /torturi/zile-de-nastere, /torturi/bento, /torturi/pentru-copii, /tort-dupa-poza și /ru/torturi. Pentru celelalte (gusturi, /intrebari, /contact, paginile în rusă) Google ajunge singur prin sitemap; dacă vrei mai repede, cere-le câte 10 pe zi. Instagram și TikTok sunt legate tot acolo. De urmărit: Indexare → Pagini, o dată pe săptămână. Google primește cam 10 cereri de indexare pe zi; după texte noi ceri pentru paginile schimbate.
4. **Bing Webmaster Tools** (îl folosește și ChatGPT): https://www.bing.com/webmasters → „Import from Search Console”. Cod, dacă îl cere: `BING_VERIFICATION`. Apoi Bing Places.
5. **Apple Business** (Maps, Siri): https://business.apple.com. **OpenStreetMap**: un punct „pastry” la bd. Dacia 60/12; de acolo iau date map.md și alte aplicații.
6. **Locuri din Moldova** cu aceleași date (nume, adresă, telefon): ciupi.md (gratuit), lista.md (gratuit), 999.md (anunț la Torturi), makler.md. Cu plată: nunta.md, marry.md. Presa: kp.md și locals.md fac liste cu cofetării, pe care le citează și răspunsurile AI.
7. **Instagram, Facebook, TikTok**: același nume, același telefon, link spre site. La numele din profil poți scrie „ChocoTort | Torturi la comandă Chișinău”.
8. **Insigna „Powered by Netlify”**: Project configuration → General. Dacă nu se poate opri pe planul gratuit, dispare cu un plan plătit. Până atunci, bara de jos urcă deasupra ei.

După fiecare publicare cu texte noi: `npm run indexnow` (anunță Bing și Yandex). Google nu folosește IndexNow.

## Ce are site-ul

- 84 de adrese în hartă, română și rusă, fiecare cu titlu, descriere, adresă canonică, legătură între limbi și imagine proprie când trimiți linkul.
- Categorii cu adresa lor (`/torturi/bento`, `/torturi/pentru-copii`…), botez și cumătrie, cele 7 gusturi, prețuri, livrare, tort după poză, câte kg, ce scrii pe tort, întrebări, contact.
- Răspunsuri scurte, cu cifre, la ce caută oamenii; tabele cu toate prețurile. Cifrele vin din `src/data/preturi.ts`, deci se schimbă singure.
- Date structurate: atelierul, site-ul, produsele cu prețul lor, firul de navigare, listele, întrebările. Fără note și recenzii, pentru că nu există.
- `robots.txt` deschis pentru Google, Bing, ChatGPT, Claude, Perplexity; `llms.txt` generat din aceleași date.
- Pagina se vede și fără JavaScript.

## Când schimbi ceva

| Ce | Unde |
|---|---|
| Texte, titluri și descrieri de pagini | `src/content/pagini.ts`, `src/views/pagini.tsx` |
| Întrebări și răspunsuri | `src/content/faq.ts` |
| Mesaje pentru tort | `src/content/mesaje.ts` |
| Sectoare și suburbii | `src/content/zone.ts` |
| Data „Actualizat” (doar când se schimbă prețurile sau condițiile) | `UPDATED` în `src/content/facts.ts` |
| Tort nou: poze pentru Google și pentru linkuri | `npm run imagini` |
| Anul din titlul paginii de prețuri | se pune singur la publicare: în prima săptămână din ianuarie, Netlify → Deploys → Trigger deploy |
| Programul atelierului | `hours` în `src/config/site.ts`; dacă nu mai e zilnic, publicarea se oprește și spune ce texte cu „zilnic” trebuie schimbate |

Ce nu e bine să faci: pagini aproape identice pentru fiecare suburbie, recenzii inventate, nume cu cuvinte-cheie în Google Business. Google le pedepsește.
