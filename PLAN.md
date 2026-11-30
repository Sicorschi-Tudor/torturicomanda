# Plan — site pentru torturi la comandă (Chișinău)

> **Revizia 2 (după primul feedback).** S-au schimbat: catalogul (54 de torturi, majoritatea bento și torturi simple cu decor bogat, fără etaje), categoriile (14 februarie, 8 martie, cumătrie, cununie…), „Ce e înăuntru” (felii reale care se desfac, nu 3D), „Gusturi” (panouri care se deschid, cu interiorul la vedere), „Fă-ți singur tortul” (pe poze reale, cu recolorare, scris și decor din cremă; constructorul 3D a fost scos), butoanele și pagina produsului (lut moale + sticlă). Generarea de imagini cu Claude nu este posibilă: API-ul Claude înțelege imagini, dar nu le creează. Textul de mai jos este planul inițial.
>
> **Revizia 3.** Hero deschis (doar titlul și torturile), 15 torturi alese, categorii în galerie 3D curbată, carduri cu podium și reflector în mozaic, pagină de produs pe tot ecranul cu panou de sticlă, meniu cu picătură lichidă, bară de comandă fixă pe telefon.
>
> **Revizia 4 (redesign).** Direcția s-a schimbat: primul ecran trandafiriu (ca „Layers of Love”), restul alb, cu negru și gri (ca Markone). Fonturi: Viaoda Libre și Hanken Grotesk. Butoane din sticlă, ca în iOS. Categorii: Bento, 14 februarie, 8 martie, Pentru copii, Zile de naștere. 9 torturi, 7 gusturi (fără fistic). „Fă-ți singur tortul” a fost scos și arhivat. Secțiunea nouă „Vrei unul ca în poză?”: clientul încarcă poza, pune puncte numerotate pe ea cu ce vrea altfel, alege culori din poză, gustul și greutatea; cofetarul primește în Telegram poza cu punctele desenate. Din textul de mai jos rămân valabile doar cercetarea, precomanda și partea tehnică.
>
> **Revizia 5.** Primul ecran: text și butoane în stânga, torturi care se rotesc pe un cerc în dreapta. Pe telefon, bara de jos cu bula paginii active, mereu vizibilă. Site în română și rusă (`/ru`). 18 torturi din pozele clientului, în cele cinci categorii.
>
> **Revizia 6.** Numele și logoul ChocoTort. Prețuri calculate din costul fiecărui tort (folderul privat `costuri/`, `npm run preturi`), un bento nou, simplu, cu mesaj. Mesajul din Telegram e mai clar: etichete, culori numite, note grupate pe poze, numere mai mari pe poze.
>
> **Revizia 7.** Feliile vechi au fost scoase; cele șapte gusturi folosesc pozele clientului, decupate. „Ce e înăuntru”: fiecare felie e tăiată pe linia dintre blat și cremă, fiecare strat are și fața de sus, iar la derulare straturile se ridică pe rând. Descrierile și compoziția fiecărui gust urmează pozele.
>
> **Revizia 8.** Telefon, Viber, WhatsApp și Telegram, adresa și programul reale. Orice tort se poate comanda cu oricare din cele 7 gusturi, de la 500 g la 4 kg (inimile și formele speciale până la 3 kg); prețul = tort simplu + decor, iar textul e gratuit. Vitrina arată prețurile la 500 g. Buton „Înapoi la vitrină”, care întoarce clientul exact unde era. Pozele comenzii vin pe Telegram una câte una, întregi.
>
> **Revizia 9.** Fișa după poză e mai simplă: clientul încarcă poza, alege greutatea și gustul, scrie textul de pe tort și ce mai e de știut, apoi datele de contact, ziua, livrarea și mențiunile. Nu se mai apasă pe poză. Pe Telegram vine poza neatinsă și toate detaliile. Varianta cu puncte, note și culori e în `arhiva-cod/poza-cu-puncte`. Vitrina se poate ordona după preț, crescător sau descrescător. Emailul și rețelele reale sunt pe site.
>
> **Revizia 10.** SEO și AEO: adrese proprii pentru categorii și gusturi, pagini de prețuri, livrare, tort după poză, câte kg, mesaje, întrebări și contact, în română și rusă; date structurate, hartă, imagini pentru linkuri; prima pagină se vede imediat, fără sărituri. Pașii din afara site-ului sunt în `SEO.md`.

Numele este **ChocoTort** (planul de mai jos a fost scris când numele de lucru era Bezea).
Numele, telefonul, adresa, programul și rețelele stau într-un singur fișier, `src/config/site.ts`, și se schimbă în două minute.

---

## 1. Pentru cine și ce trebuie să facă

**Vizitatorul:** cineva din Chișinău care are o zi de naștere, o cununie sau o surpriză peste 2–10 zile. Intră de pe telefon, din Instagram, și vrea să știe repede: cum arată, din ce e făcut, cât costă, pentru când se poate.

**Trebuie să poată, fără cont:**
1. să vadă torturile cu preț, greutate și compoziție;
2. să pună în coș și să lase o precomandă (nume, prenume, telefon, data dorită);
3. să-și facă singur tortul și să-l vadă în 3D în timp ce îl face;
4. comanda să ajungă imediat în Telegram, cu tot cu poza tortului creat.

---

## 2. Cercetare: ce se cere în Moldova

Meniuri verificate: Emy's Cakes, Vanilla Bloom, Magnolia, Miller's Cake, Délice d'Ange.

| Gust | Apare la | Preț pe piață (lei/kg) | Prețul nostru de pornire |
|---|---|---|---|
| Red Velvet | 4 din 4 | 590–620 | 590 |
| Snickers | 4 din 4 | 530–700 | 570 |
| Oreo | 4 din 4 | 550–600 | 560 |
| Fistic cu zmeură | 4 din 4 | 680–820 | 690 |
| Medovik | 3 din 4 | 400–550 | 480 |
| Mango–maracuja | 3 din 4 | 680–700 | 680 |
| Vanilie cu căpșuni | 3 din 4 | 480–600 | 540 |
| Raffaello | 1 (preț clar) | 700 | 650 |

Bento: 300–500 g, 260–500 lei. Pornim de la 390 lei / 500 g.
Toate prețurile sunt orientative și se schimbă în `src/data/`.

---

## 3. Direcția de design

### Ce luăm din referințe
- **Layers of Love / Nike / Agrumea** → primul ecran: cadru rotunjit cu gradient, titlu cât tot ecranul, tortul decupat în față, selector jos, produse care se rotesc pe un arc.
- **Markone (3 cadre)** → restul paginii: mult alb, titluri Didone mari, forma tăiată oblic din spatele produsului, butonul rotund cu text care se învârte, o bandă întunecată cu obiecte care zboară, slider cu săgeți, footer cu program.

### Ideea proprie
Tot site-ul pleacă de la **felie** și **strat**:
- titlul principal: „Strat cu strat”;
- fontul de titlu, **Stardom**, este un Didone tăiat cu „cuțitul” (stencil) — fiecare literă pare feliată;
- forma oblică din spatele produselor este o felie de tort;
- discul din hero este **platoul rotativ** pe care se decorează torturile;
- secțiunea de mijloc desface un tort 3D în straturi, pe măsură ce derulezi;
- catalogul arată ca o **vitrină**: torturile stau pe rafturi, cu etichetă de preț;
- tranziția dintre pagini este **glazură** care se scurge peste ecran.

### Culori
| Nume | Hex | Rol |
|---|---|---|
| Frișcă | `#FFFFFF` | fundalul principal |
| Spumă | `#FFF4F7` | suprafețe secundare |
| Pudră | `#FFDDE7` | gradient, stări hover |
| Bezea | `#FFAFC8` | gradient, forme |
| Zmeură | `#D4286B` | butoane, accente (text alb peste: 4.9:1) |
| Vișină | `#4A0A24` | text și banda întunecată (în loc de negru) |
| Fistic | `#CFE0A6` | accent mic, doar pentru „selectat / gata” |

### Font
- **Stardom** — titluri (Fontshare, licență gratuită comercială; ă â î ș ț verificate)
- **Onest** — text și interfață (are și chirilice, dacă se adaugă rusa)

### Mișcare
1. Intrarea: glazura se scurge de pe ecran → literele urcă → platoul se rotește și aduce torturile.
2. Hero: platou rotativ cu drag / săgeți / autoplay, fructe cu paralaxă la mouse.
3. Straturi: tortul 3D se desface la scroll (secțiune fixată).
4. Vitrina: tortul se ridică de pe raft; la „adaugă” zboară în coș.
5. Constructor: fiecare alegere schimbă tortul cu o mică animație elastică; „vezi secțiunea” taie o felie.
6. Glazură între pagini.
`prefers-reduced-motion` este respectat peste tot.

### Schița paginii principale
```
┌───────────────────────────────────────────────┐
│ ╭───────────────────────────────────────────╮ │  HERO în cadru roz
│ │ bezea      torturi creează gusturi    (2) │ │
│ │   S T R A T   C U   S T R A T             │ │  titlu cât ecranul
│ │ text         ╭──────╮            Red Velvet│ │
│ │ [CTA]   🍓   │ TORT │   🍓        590 lei/kg│ │
│ │       ╭──────┴──────┴──────╮     [în coș]  │ │
│ │    tort     platou         tort            │ │
│ ╰───────────────────────────────────────────╯ │
│  Din vitrină                    toate →       │
│   🎂      🎂      🎂      🎂                  │
│ ══════════════════════════════════ raft ═════ │
│ ▓▓▓▓▓▓▓▓▓ STRATURI 3D (vișină, pinned) ▓▓▓▓▓▓ │
│  Fă-ți tortul   [3D live] culori / formă      │
│  Gusturi: ◄  felie + formă oblică + text  ►   │
│  Cum comanzi: 1 → 2 → 3 → 4 (e o ordine reală)│
│  „Te sunăm noi” + footer cu program           │
└───────────────────────────────────────────────┘
```

---

## 4. Pagini

| Rută | Conținut |
|---|---|
| `/` | hero, vitrină, straturi 3D, constructor (teaser interactiv), gusturi, cum comanzi, „te sunăm”, footer |
| `/torturi` | toate torturile, filtre pe ocazie și gust, sortare după preț |
| `/torturi/[slug]` | poză mare, gust, greutate, inscripție, compoziție, alergeni, păstrare, adaugă în coș |
| `/creeaza` | constructorul 3D complet |
| `/comanda` | coșul + formularul de precomandă + confirmarea |
| `/confidentialitate` | ce date cerem și de ce |
| `404` | |
| `POST /api/comanda` | validare, recalculare preț pe server, trimitere în Telegram |
| `POST /api/apel` | cererea „te sunăm noi” → Telegram |

---

## 5. Constructorul de tort

**Preview 3D** (Three.js, geometrie generată, fără modele descărcate): se rotește cu degetul, zoom, taie o felie ca să vezi interiorul gustului ales.

| Pas | Opțiuni |
|---|---|
| Formă și greutate | rotund, inimă, pătrat; 0,5 kg (bento) – 6 kg; 1 / 2 / 3 etaje în funcție de greutate; porții calculate |
| Gust | cele 8 gusturi; interiorul se schimbă în preview |
| Culoare și finisaj | paletă + culoare liberă; neted, spatulat, pieptănat, ombre, semi-naked, oglindă |
| Cremă și glazură | bordură sus / jos (șnur, bezele, rozete), ghirlande vintage, glazură scursă (4 tipuri) |
| Decor | căpșuni, zmeură, afine, cireșe, trandafiri, macarons, biscuiți cu cacao, perle, fluturi, fundițe, foiță aurie, confetti, lumânări; aranjare: coroană / semilună / centru |
| Mesaj | text pe tort, culoarea textului, cifră topper auriu |

**Preț live** = greutate × preț gust × coeficient formă + finisaj + borduri + decor + etaje.
La „Adaugă în coș” se face o fotografie a tortului 3D; aceasta pleacă și în Telegram.

---

## 6. Precomanda

Câmpuri: nume*, prenume*, telefon* (validat pentru Moldova), data dorită* (calendar propriu), interval orar, ridicare / livrare + adresă, mențiuni.

Reguli:
- data minimă = azi + cel mai lung termen din coș (bento 1 zi, torturi 2 zile, create 3 zile, 2–3 etaje 5 zile);
- zilele închise nu pot fi alese;
- prețul trimis de browser este ignorat: serverul recalculează din catalog;
- protecție: câmp-capcană pentru boți, limită de cereri pe IP, text curățat înainte de Telegram.

Mesajul din Telegram: număr comandă, client, telefon, data, livrare, produse cu toate detaliile, total, butoane WhatsApp / Viber, poza tortului creat.

---

## 7. Tehnic

- Next.js (App Router, TypeScript), React, CSS Modules
- GSAP + ScrollTrigger, Lenis (scroll fluid), React Three Fiber
- Zustand pentru coș și constructor (salvate în browser)
- Pozele: ale clientului, decupate local în WebP transparent
- SEO: metadata, sitemap, robots, JSON-LD Bakery / Product, imagine Open Graph
- Accesibilitate: tastatură, focus vizibil, contrast, reduced motion

---

## 8. Ordinea de lucru

1. Poze → decupare → optimizare
2. Date (gusturi, torturi, decor) + calcul preț
3. Bază: fonturi, culori, header, footer, coș, tranziții
4. Hero + secțiunile paginii principale
5. Motorul 3D → straturi → constructor
6. Catalog, produs, precomandă, Telegram
7. Testare: desktop, mobil, flux complet, server Telegram simulat
8. README cu pașii de lansare

---

## 9. Ce trebuie de la client

- numele real, telefonul, adresa, programul, rețelele;
- prețurile finale și termenele;
- pozele proprii (cele de acum sunt temporare);
- tokenul botului de Telegram și ID-ul chatului;
- domeniul.

Recenzii nu am inventat: secțiunea se adaugă când există recenzii reale.
