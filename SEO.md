# SEO și AEO: ce e gata și ce faci tu

Pe Google nimeni nu poate garanta locul 1. Site-ul e pregătit cât se poate; de aici contează mult pașii de mai jos, mai ales primii trei.

## Pașii tăi, în ordine

1. **Google Business Profile** (gratuit, cel mai important pentru „torturi Chișinău” pe hartă): https://business.google.com
   - Nume: `ChocoTort`, fără alte cuvinte. Categorie principală: **Magazin de prăjituri**; secundare: **Patiserie**, **Cofetărie**.
   - Adresa publică se arată doar dacă primești clienți acolo și ai o plăcuță permanentă cu numele. Altfel alegi „zonă deservită” (Chișinău și suburbiile, până la 20 de localități) și ascunzi adresa.
   - Telefon +373 67 117 948, program zilnic 09–21, link spre site, pozele tale reale.
   - Verificarea se face de obicei cu un video de cel puțin 30 de secunde: intrarea, plăcuța, bucătăria.
   - După fiecare comandă, trimite clientului linkul de recenzie. Doar recenzii adevărate; cele cumpărate sau inventate se pedepsesc.
2. **Domeniul torturicomanda.md.** Cu cât mai devreme, cu atât mai bine: o adresă .md e semnal de Moldova, iar ce se adună pe adresa Netlify trebuie apoi mutat. După cumpărare:
   - îl adaugi în Netlify la Domain management, ca domeniu principal;
   - schimbi `LIVE` în `src/config/site.ts` în `'https://torturicomanda.md'` și publici. Adresele, harta și datele pentru Google se schimbă singure;
   - redirecționarea adresei vechi: paginile vin din memoria Netlify înainte de regulile site-ului, deci adaugi și un fișier `netlify.toml` cu regula `from = "https://torturicomanda.netlify.app/*"`, `to = "https://torturicomanda.md/:splat"`, `status = 301`, `force = true`, apoi verifici că o pagină veche ajunge la cea nouă;
   - în Search Console adaugi domeniul și folosești „Change of address”.
3. **Google Search Console**: https://search.google.com/search-console → adaugi adresa, copiezi codul din meta tag în Netlify, la Environment variables, ca `GOOGLE_SITE_VERIFICATION`, republici, apoi trimiți harta `sitemap.xml` și ceri indexarea pentru: prima pagină, /torturi, /preturi, /torturi/bento, /livrare.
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

Ce nu e bine să faci: pagini aproape identice pentru fiecare suburbie, recenzii inventate, nume cu cuvinte-cheie în Google Business. Google le pedepsește.
