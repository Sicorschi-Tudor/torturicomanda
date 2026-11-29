# Bezea — site de torturi la comandă

Next.js, fără bază de date. Comenzile vin direct în Telegram, cu pozele clientului și notele puse de el pe ele.

## Pornire

```bash
npm install
npm run dev
```

Site-ul se deschide la http://localhost:3100.

## Legarea la Telegram (5 minute)

1. În Telegram deschide **@BotFather**, scrie `/newbot`, alege un nume și copiază tokenul.
2. Copiază `.env.example` ca `.env.local` și pune tokenul la `TELEGRAM_BOT_TOKEN`.
3. Scrie orice mesaj botului (sau adaugă-l în grupul echipei și scrie ceva acolo).
4. Rulează `npm run telegram:test`. Îți arată linia `TELEGRAM_CHAT_ID=…`; copiaz-o în `.env.local`.
5. Rulează încă o dată `npm run telegram:test`: trebuie să primești mesajul de probă.

Fără aceste două valori, formularul îi spune clientului să sune.

## Ce schimbi și unde

| Ce | Fișier |
|---|---|
| Nume, telefon, adresă, program, zile libere, rețele | `src/config/site.ts` |
| Torturi, prețuri, greutăți, categorii | `src/data/torturi.ts` |
| Gusturi, preț pe kg, alergeni, straturi | `src/data/gusturi.ts` |
| „Vrei unul ca în poză?”: câte poze, câte puncte, greutăți | `src/data/cerere.ts` |
| Ce torturi apar în prima pagină | `heroSlugs` și `homeSlugs`, la finalul `src/data/torturi.ts` |

Prețul unui tort = greutate × (preț gust + `decorPerKg`) + `decorFixed`.

**Tort nou:** pune poza decupată în `public/torturi/nume.webp` și adaugă un rând în `src/data/torturi.ts` (w și h sunt dimensiunile pozei).

## Publicare

Cel mai simplu pe Vercel: urcă proiectul pe GitHub, importă-l în Vercel, adaugă cele trei variabile din `.env.example` și leagă domeniul.

## Poze

Pozele sunt de pe Unsplash și Pexels (licențe gratuite, inclusiv comercial), decupate local. Sunt **provizorii**: arată torturi făcute de alți cofetari. Bento-urile și inima cu mesaj sunt fotomontaje. Înainte de lansare, înlocuiește-le cu pozele atelierului.

## Arhivă

Nimic nu s-a șters, doar nu mai apare pe site:

- `arhiva-cod/fa-ti-singur-tortul` — secțiunea „Fă-ți singur tortul” (motor, interfață, modele);
- `arhiva-cod/versiunea-roz-src.tar.gz` — codul întregii versiuni roz, dinainte de redesign;
- `arhiva-poze` — pozele scoase din vitrină, inclusiv felia de fistic.

## Limite

- Limita de cereri (10 comenzi la 10 minute de pe un IP) și recunoașterea unei comenzi trimise de două ori se țin în memorie, pe fiecare instanță. Numărul comenzii rămâne același la retrimitere.
- Pozele pleacă spre Telegram după ce clientul vede confirmarea. Dacă una nu ajunge, primești un avertisment în chat.
- Comenzile nu se salvează pe site; arhiva este chatul din Telegram.
