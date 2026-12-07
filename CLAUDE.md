# Pipeslipp – julebrus-spill for Mack

Jobbprosjekt for Macks Ølbryggeri. Et lite nettleserspill der nissen slipper julebrus fra sleden ned i pipene. Det skal deles på sosiale medier og kunne bygges inn på mack.no med iframe.

Skriv forklaringer til eieren på vanlig norsk, uten faguttrykk.

## Hva som er bestemt
- Kun Macks egne julebrus er med: Mack God og Lett Julebrus (0,5 l og boks) og Trio Jule-Brus vanlig og Light (0,5 l og 1,5 l). Bildene ligger i `img/` og er klippet ut fra Macks produktbilder.
- **Ingen premier, ingen konkurranse og ingen innsamling av e-post** (bevisst valgt 2026-11-20 for å slippe GDPR og konkurranseregler). Ikke legg dette til uten at eieren ber om det.
- Topp 10-liste med valgfritt kallenavn. Navn som ikke fylles ut vises som «Anonym nisse». Et filter mot stygge ord ligger i `server/lib/navnefilter.js`.
- Butikkartet (Power BI) er fjernet fra spillet 2026-11-20 fordi eieren har lagt det rett over spillet på mack.no/julespill. Ikke legg det tilbake uten at han ber om det.
- Spillet er bygget inn på https://mack.no/julespill/ med iframe. Det må fungere i lave vinduer (ned til ca. 480 px), så test mobil i 390×540 i tillegg til 390×780.
- Spillet må ikke ligne «Brusregn» på juletid.no, der man fanger brus som faller.

## Drift (fra 2026-11-20)
- Spillet har **erstattet FLIBBER** på https://flibber.no etter eierens ønske. Den gamle FLIBBER-koden ligger i git-historikken (commit eb765e1 og eldre).
- Nettsiden: GitHub Pages fra repoets rot (`index.html`, `game.js`, `style.css`, `img/`) med domene fra `CNAME`.
- Topplisten: Railway-tjenesten «flibber» med Root Directory `server/`. Den publiseres automatisk ved `git push`. Adressen er https://flibber-production.up.railway.app, og volumet er montert på `/data` (`DB_PATH=/data/highscore.db`, men den nye databasen heter `/data/toppliste.db`).
- `API` øverst i `game.js` peker på Railway, unntatt når spillet kjører på localhost.
- Nettsider som får bruke topplisten (CORS-listen) står i `TILLATTE_OPPRINNELSER` i `server/server.js`. Hvis spillet skal flyttes til et Mack-domene, må domenet legges til der.

## Teknisk
- `server/server.js` bruker kun Node 24 og det som følger med (`node:sqlite`), uten npm-pakker. PC-en har AppLocker, så unngå pakker med egne programfiler.
- Start lokalt med `cd server && npm start` (http://localhost:5180). Kjør testene med `cd server && npm test`.
- Miljøvariabler i drift:
  - `PORT`
  - `DATA_DIR` (mappe for `toppliste.db`, må ligge på et varig lagringsvolum)
  - `SPILL_HEMMELIGHET` (valgfri; hvis den mangler, lages den automatisk og lagres i databasen)
- Juksevern: Serveren gir en signert «billett» når en runde starter. Poengsummen må være realistisk ut fra hvor lenge runden varte (maks 2,5 poeng per sekund, og runden kan vare maks 30 minutter), og hver billett kan bare brukes én gang. Det finnes også en grense for antall forsøk per IP-adresse.
- `window.__pipeslipp` gir automatiske tester tilgang til hvordan spillet står. Testroboten bruker den til å spille perfekt.

## Designarbeidsflyt
- Bruk `frontend-design`-skillen ved større endringer i utseendet, hvis den er tilgjengelig. Si fra hvis den mangler.
- Designretningen er en nordnorsk julenatt:
  - Farger: polarnatt-blått, nordlys-grønt, Mack-rødt og gull.
  - Skrift: Alfa Slab One til overskrifter og poeng (som JULEBRUS-skriften på etiketten) og Figtree til vanlig tekst.
  - Spillets «wow»-øyeblikk er at vinduene tennes når huset får brus.
- Ta med alle tilstander: lasting, tom liste, feil (topplisten er nede, men spillet virker likevel) og tilbakemelding når noe er gjort.
- Ved større endringer i utseendet: test i Playwright på både mobil (390×780) og PC (1366×768), se på skjermbildene og rett opp feil før du sier at noe er ferdig.
- Skill tydelig mellom hva som er bygget og hva som faktisk er testet når du rapporterer.

---

# Rampenisse generator (flibber.no/rampenisse)

Et privat familieprosjekt, ikke Mack. Det ligger på samme domene og i samme repo som Pipeslipp, men har ingenting med spillet å gjøre. Det er en gratis side der foreldre trykker på «Generer rampestrek» og får en tilfeldig, enkel rampestrek til rampenissen. Siden kan legges på hjemskjermen som en app.

## Hva som er bestemt (2026-11-27)
- Siden har én knapp og ingen filtre. Valg av tid eller rot og desemberplan er valgt bort.
- Ingen innlogging, server, database eller sporing. Alt skjer på telefonen. Hvilke streker som er vist huskes i `localStorage`, og samme strek kommer ikke igjen før alle er vist.
- Del-knappen deler lenken `flibber.no/rampenisse/#<strek-id>`, som åpner akkurat den streken.
- Strekene må være trygge med en 5-åring i huset. Det betyr ingen ballonger, levende lys, ovn eller apparater, batterier, magneter, småting som kan svelges, kjemikalier, kniv eller saks som blir liggende, eller snorer i halshøyde. Strekene skal heller ikke være slemme, skumle eller ødelegge noe. `rampenisse-utvikling/tests/streker.test.js` har en liste med forbudte ord, men les også selv.
- Tegningene er egne SVG-tegninger i én fast stil: grangrønn kontur, flate farger og én felles nissefigur.

## Filer
- `rampenisse/`: alt som publiseres.
  - `app.js` styrer siden.
  - `trekk.js` trekker streker uten gjentakelse.
  - `streker.js` samler `data/del-1.js` … `del-7.js`.
  - `tegninger/symboler.js` har de felles tegnedelene. `tegninger/scener-*.js` har én tegning per strek-id.
  - `sw.js` gjør at siden virker uten nett. **Øk `VERSJON` i `sw.js` ved hver endring som publiseres**, ellers ser folk gammelt innhold.
- `rampenisse-utvikling/`: tester og verktøy, som ikke brukes av siden.
  - `verktoy/skjermbilde.py` tar skjermbilder.
  - `verktoy/lag_ikoner.py` lager app-ikonene og delingsbildet.
  - `verktoy/sjekk_streker.mjs` lister alle avvik i strekene.
  - `tegneark.html?ider=a,b` viser tegningene.
- Datamodell for én strek: `{ id, tittel, hva, trenger[1–8], steg[2–4], lapp?, rot: 'ingen'|'litt', nissefigur: bool, tegning: bool, startForLeggetid?: true }`. `startForLeggetid` gir merket «Start før leggetid». Er `nissefigur` false, skal figuren være valgfri i stegene («hvis dere har figuren»). `tegning: true` krever en scene med samme id.
- Arbeidsnotater og søkeresultater ligger utenfor repoet, i mappen `Rampenisse-arbeid` ved siden av repoet under PersonligeProsjekter, fordi alt i repoet blir offentlig på GitHub Pages.

## Testing
- `cd rampenisse-utvikling && npm test` kjører kontrollen av strekene, tegningene og fillisten i `sw.js`.
- `cd rampenisse-utvikling && python -m pytest e2e -q` kjører nettlesertestene med Playwright. De starter en egen lokal server.
- `curl` er sperret av AppLocker. Bruk Python (`urllib`) til nedlastinger.

## Designarbeidsflyt
- Bruk `frontend-design`-skillen ved større endringer i utseendet. Si fra hvis den ikke er tilgjengelig.
- Designretningen er norsk strikkejul:
  - rød strikkebakgrunn (`#C6232F`) med selburose-bånd
  - hvitt kort, grangrønn tekst og knapp (`#17392B`)
  - Bagel Fat One til overskrifter, Atkinson Hyperlegible til tekst og Gochi Hand til lappen fra nissen (fontene ligger lokalt i `fonter/`)
- Siden er laget for slitne foreldre om kvelden. Knappen står fast nederst, der tommelen er, og teksten skal være lett å lese.
- Ta med alle tilstander: velkomst, strek med og uten tegning, ukjent delt lenke, at alle strekene er vist, at lagring er blokkert, og kopiert lenke.
- Ved større endringer: test i Playwright på mobil (390×780 og 390×540) og PC (1366×768), se på skjermbildene og rett feil før du sier at noe er ferdig.
- Skill tydelig mellom hva som er bygget og hva som faktisk er testet når du rapporterer.

---

# Fargelegg (flibber.no/fargelegg)

Et privat familieprosjekt, ikke Mack. Det er en fargeleggingsapp for Eivins sønn på 5 år, laget for iPad og lagt på hjemskjermen. Den har 140 egne tegninger i 12 temaer pluss «Tegn selv» (blanke ark), og verktøyene er pensel, tusj, fyllbøtte og viskelær. Tegningene huskes på iPaden og kan lagres som bilde. Den ligger i samme repo som Pipeslipp og Rampenissen, men har ingenting med dem å gjøre.

## Hva som er bestemt (2026-12-07)
- Han fargelegger med pensel og fyllbøtte.
- Tegningene huskes på iPaden (IndexedDB), og knappen «lagre som bilde» åpner delemenyen.
- Det er 12 temaer pluss «Tegn selv»: fotball, kule biler, sport og triks, utrykning og maskiner, fly/tog/båter, dyr, dinosaurer, havet, verdensrommet, roboter og monstre, drager og riddere, og jul. Temaknappene står i to rader (7 + 6).
- (2026-12-07, utgave 2) 100 nye tegninger kom til. De 40 gamle id-ene er uendret, så fargelagte tegninger på iPaden er beholdt.
- «Tegn selv»: først ligger et ark med gult pluss som åpner et nytt, blankt ark (id `blank-<tidspunkt>`, bruker `tegninger/blank.svg`). Ark det er tegnet på blir liggende, nyeste først. Ark som aldri tegnes på, eller som tømmes med søppelbøtta, forsvinner av seg selv. Det opprinnelige `blank` står alltid.
- Det skal ikke være tekst barnet må lese. Alt styres med store ikoner, og knappene er minst 52×52 CSS-px.
- (2026-12-07, feiring) Den store gule stjerneknappen (`#ferdig`) starter en feiring når han er ferdig: arket hopper, stjerner drysser og en glad lyd spilles. 10 favoritter har i tillegg sin egen animasjon (3–4 s til sammen), der deler av hans egen fargelagte tegning beveger seg, med lyd. Malingen endres aldri, og et trykk på arket hopper over feiringen. Med «reduser bevegelse» blir det bare stjerner som tones inn og ut.
- Lyd finnes bare i feiringen (lages i appen med Web Audio, ingen lydfiler). Det skal ikke være innlogging, server, database, sporing eller reklame. Forslag til ekstra funksjoner står i spec-en og bygges ikke uten at Eivin ber om det.
- Det skal ikke være merkenavn eller kjente figurer (Hot Wheels, Marvel, klubbmerker). Alt er egne tegninger, og de er glade og ikke skumle.
- Spec, plan og byggelogg ligger i `PersonligeProsjekter\Fargelegg-arbeid`, utenfor repoet, fordi repoet er offentlig.

## Utseende
- Designidéen er et tegnebord om kvelden: tavleblå bakgrunn (`#1D2B64`), hvitt papir med tape, og ekte fargestifter i et pennal nederst.
- Tittelen bruker skriften Bagel Fat One (`fonter/`). Ellers er det bare ikoner, ingen ord barnet må lese.
- Den valgte fargen vises i penselen, tusjen, bøtta og tykkelsesprikkene, så barnet ser hva som er valgt.
- Liggende iPad: verktøy til venstre, arket i midten, handlinger til høyre og fargestifter under. Stående iPad: alt under arket.

## Filer
- `fargelegg/`: alt som publiseres.
  - `app.js` starter appen og bytter mellom forsiden og tegneskjermen ut fra `#id` i adressen.
  - `forside.js` lager temaknappene og tegningene som løse ark med tape, og pluss-arket i «Tegn selv».
  - `tegneskjerm.js` styrer verktøy, tykkelser, fargestifter, regnbuepanelet og arket.
  - `tegneflate.js` er malingslerretet: pensel, tusj, viskelær, fyllbøtte, tøm og angre.
  - `regioner.js` deler strektegningen i felt for fyllbøtta.
  - `angrestakk.js`, `farger.js`, `lagring.js` (IndexedDB, med reserve når lagring er sperret) og `del.js` («lagre som bilde»).
  - Feiringen: `feiring.js` (laget oppå arket, felles feiring, klipper ut delene), `animasjoner.js` (dataene for de 10 favorittene: deler, lag, effekter og lyder, forklart øverst i fila), `deler.js` (masker, utklipp og fylling av hullet etter en del), `bevegelse.js` (steg til keyframes) og `lyder.js` (alle lydene).
    - En del er felt fra fyllbøttas regionkart pluss streken rundt. `streker: true` tar med alle streker inni området (spisse hjørner). Hullet fylles med fargen rett utenfor, eller med `fyll` (ett punkt eller soner med fra-rad).
    - En del som skal ligge fast oppå en annen (robotkroppen over skulderen, havet over hvalen) er en egen del med et lag som ikke beveger seg. `forelder` lar et lag følge en annen dels bevegelse.
  - `katalog.js` har alle temaene og tegningene, og reglene for nye ark (`erTegning`, `nyttArkId`, `egneArk`). Tegningene ligger i `tegninger/<id>.svg` med `viewBox 0 0 800 600` og bare svart og hvit.
  - `sw.js` gjør at appen virker uten nett. **Øk `VERSJON` i `sw.js` ved hver endring som publiseres**, ellers viser iPaden gammelt innhold. Fillisten `FILER` lages med `python fargelegg-utvikling/verktoy/oppdater_filer.py`.
- `fargelegg-utvikling/`: tester og verktøy, som ikke brukes av appen.
  - `provepunkter.json` har prøvepunkter for hver tegning. Første punkt er i bakgrunnen, og alle punktene skal ligge i hvert sitt felt.
  - `verktoy/animasjonsbilder.py <id> --tider 0,500,…` fargelegger prøvepunktene, trykker på stjerna og lager et rutenett med bilder av animasjonen på de tidene. Se på det etter hver endring i en animasjon. `e2e/test_feiring.py` har `DELPUNKTER` (punkter som skal og ikke skal være med i hver del).
  - `verktoy/kontaktark.html?tema=<tema>` viser tegningene ved siden av en automatisk fargelagt versjon, så du ser om fyllbøtta lekker. Ta bilde med `verktoy/skjermbilde.py`.
- Tegningene lages med Python-skript i `PersonligeProsjekter\Fargelegg-arbeid\tegnekilder` (ett per tema, `<tema>2.py` for tilleggene i utgave 2, pluss `hjelp.py`). Skriptene skriver både svg-filen og prøvepunktene. Rett i skriptet og kjør det på nytt, ikke rett i svg-filen for hånd.
- `Fargelegg-arbeid\sjekk.py <id-er eller prefiks->` sjekker prøvepunktene (på strek, utenfor arket, to punkter i samme felt) og foreslår nye punkter. Kjør den etter hvert tegneskript.
- Regler for nye tegninger: tykkelse på strek minst 5 (bruk ikke `scale()` større enn 1 på en form med strek, da blir streken feil; skaler punktene i stedet), de fleste felt minst ca. 32×32, ingen tynne kiler der to streker nesten møtes, og hvit fylling skjuler streker bak andre former, så rekkefølgen i filen betyr noe.
- `.gitignore` utelater mapper som heter `data/`. Ikke bruk det mappenavnet i `fargelegg/`.

## Testing
- `cd fargelegg-utvikling && npm test` kjører logikktestene.
- `cd fargelegg-utvikling && python -m pytest e2e -q` kjører nettlesertestene i Chromium. Safari finnes ikke på PC-en, så delemenyen og hjemskjermappen må prøves på iPaden.

## Designarbeidsflyt
- Bruk `frontend-design`-skillen ved større endringer i utseendet. Si fra hvis den ikke er tilgjengelig.
- Appen er laget for en femåring på iPad. Den skal være leken og fargesterk, med store, runde knapper.
- Ta med alle tilstander: lasting, tom tegning, aktivt verktøy og valgt farge, at lagring er sperret, og hake når bildet er lagret.
- Ved større endringer: test i Playwright på iPad liggende (1180×820) og stående (820×1180), gammel iPad (1024×768) og PC (1366×768). Se på skjermbildene og rett feil før du sier at noe er ferdig.
- Skill tydelig mellom hva som er bygget og hva som faktisk er testet når du rapporterer.
