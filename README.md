# ChocoTort — site de torturi la comandă

Next.js, fără bază de date. Comenzile vin direct în Telegram, cu pozele clientului și notele puse de el pe ele.

## Pornire

```bash
npm install
npm run dev
```

Site-ul se deschide la http://localhost:3100.

## Legarea la Telegram (5 minute)

1. În Telegram deschide **@BotFather**, scrie `/newbot`, alege un nume și copiază tokenul.
2. Copiază `.env.example` ca `.env.local` (merge și `.env`) și pune tokenul la `TELEGRAM_BOT_TOKEN`.
3. Scrie orice mesaj botului (sau adaugă-l în grupul echipei și scrie ceva acolo).
4. Rulează `npm run telegram:test`. Îți arată linia `TELEGRAM_CHAT_ID=…`; copiaz-o în același fișier.
5. Rulează încă o dată `npm run telegram:test`: trebuie să primești mesajul de probă.

Fără aceste două valori, formularul îi spune clientului să sune.

## Ce schimbi și unde

| Ce | Fișier |
|---|---|
| Nume, telefon, adresă, program, zile libere, rețele | `src/config/site.ts` |
| Torturi, greutăți, gusturi oferite, categorii | `src/data/torturi.ts` |
| Prețurile | `costuri/` + `npm run preturi` (mai jos), sau direct în `src/data/preturi.ts` |
| Gusturi, alergeni, straturi | `src/data/gusturi.ts` |
| „Vrei un tort ca în poză?”: câte poze, câte puncte, greutăți | `src/data/cerere.ts` |
| Traducerea rusă (cheia este textul românesc) | `src/i18n/ru.ts` |
| Ce torturi apar în prima pagină | `heroSlugs` și `homeSlugs`, la finalul `src/data/torturi.ts` |

**Tort nou:** pune poza decupată în `public/torturi/nume.webp`, adaugă un rând în `src/data/torturi.ts` (w și h sunt dimensiunile pozei), decorul lui în `costuri/torturi.mjs`, traducerea în `src/i18n/ru.ts`, apoi rulează `npm run preturi`.

## Prețuri

Prețul fiecărui tort pleacă de la ce costă el: ingrediente, decor, ambalaj, curent, gaz, apă, pierderi, uzura aparatelor, muncă. Calculul stă în folderul `costuri/`, **numai pe calculatorul tău**: e în `.gitignore`, ca rețetele și costurile să nu ajungă pe GitHub. Fă-ți o copie de rezervă.

| Ce schimbi | Fișier |
|---|---|
| Prețul fiecărui ingredient | `costuri/ingrediente.mjs` |
| Decor, cutii, discuri, velur | `costuri/ambalaj-decor.mjs` |
| Rețeta fiecărui gust, la 1 kg | `costuri/retete.mjs` |
| Ce decor și câte ore cere fiecare tort | `costuri/torturi.mjs` |
| Adaosul, ora de muncă, energia, pierderile | sus, în `costuri/calcul.mjs` |

Apoi `npm run preturi`: rescrie `src/data/preturi.ts` (ce vede site-ul) și `costuri/RAPORT.md` (tot calculul, tort cu tort).

## Publicare

Cel mai simplu pe Vercel: urcă proiectul pe GitHub, importă-l în Vercel, adaugă cele trei variabile din `.env.example` și leagă domeniul.

## Limbi

Româna stă la rădăcină (`/`), rusa sub `/ru`. Paginile sunt aceleași, în `src/views`; textele se scriu în română direct în cod, iar perechea lor rusă în `src/i18n/ru.ts`. După ce schimbi un text sau adaugi un tort, rulează:

```bash
npm run texte
```

Îți spune ce nu are încă traducere. Mesajele din Telegram rămân în română; dacă clientul a comandat în rusă, apare o linie care spune asta.

## Poze

Torturile și feliile sunt din pozele tale, decupate. Fiecare felie e tăiată pe straturi în `public/torturi/felii` (poza întreagă plus fiecare strat la 600, 800 și 1200 px, cu măsurile în `src/data/felii.ts`); din ele se desface tortul la „Ce e înăuntru”. Tort nou: pune poza decupată (fundal transparent) în `public/torturi`, adaugă un rând în `src/data/torturi.ts` și traducerea în `src/i18n/ru.ts`. Pentru un tort foarte închis la culoare pune `dark: true`.

## Arhivă

Nimic nu s-a șters, doar nu mai apare pe site:

- `arhiva-cod/fa-ti-singur-tortul` — secțiunea „Fă-ți singur tortul” (motor, interfață, modele);
- `arhiva-cod/versiunea-roz-src.tar.gz` — codul întregii versiuni roz, dinainte de redesign;
- `arhiva-poze` — pozele scoase din vitrină, inclusiv felia de fistic; `arhiva-poze/vitrina-stoc` sunt torturile de dinaintea pozelor tale.

## Limite

- Limita de cereri (10 comenzi la 10 minute de pe un IP) și recunoașterea unei comenzi trimise de două ori se țin în memorie, pe fiecare instanță. Numărul comenzii rămâne același la retrimitere.
- Pozele pleacă spre Telegram după ce clientul vede confirmarea. Dacă una nu ajunge, primești un avertisment în chat.
- Comenzile nu se salvează pe site; arhiva este chatul din Telegram.
