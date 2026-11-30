// Bruker rettelser på strekene i rampenisse/data/del-*.js og skriver filene på nytt.
// Bruk: node verktoy/rettelser.mjs
// Rettelsene kommer fra sikkerhets- og språkgjennomgangen 2026-11-30.
//
// Format per id:
//   felt: ny verdi (tittel, hva, lapp, rot, nissefigur, startForLeggetid, trenger, steg)
//   nyId: ny id (for omdøpte streker; ikke publisert ennå, så ingen gamle lenker brytes)
//   stegNr: { indeks: 'ny tekst' }   trengerNr: { indeks: 'ny tekst' }
//   nyttSteg: 'tekst' (legges til sist)   trengerLeggTil: ['…']
//   fjern: true
import { readFileSync, writeFileSync } from 'node:fs';

const FIGUR = ', hvis dere har figuren.';
const R = {
  // ---------- Sikkerhet ----------
  'nissen-pa-taubane': { stegNr: {
    0: 'Spenn hyssingen stramt mellom to høye punkter langs en vegg, for eksempel fra toppen av en bokhylle til gardinstanga, over hodehøyde for en voksen. Ikke spenn den på tvers der noen går.',
    2: 'Plasser ham midt på strekket, så det ser ut som han er i full fart. Ta ned snora selv når barna har sett det.' } },
  'klesgirlanderen': {
    trenger: ['8–15 rene plagg, for eksempel sokker, strømpebukser og t-skjorter'],
    stegNr: { 0: 'Knyt plaggene sammen i ermene og bena.', 1: 'Heng girlanderen stramt langs en vegg eller over et vindu, for eksempel på gardinstanga, så den ikke henger lavere enn hodehøyde for en voksen.' } },
  'aking-ned-trappa': { nyId: 'aking-ned-sofaputa', tittel: 'Aking ned sofaputa',
    hva: 'Nissen har aket ned en bratt «bakke» av en sofapute på et pappstykke, med polkagris som styre, og har krasjlandet nederst.',
    steg: ['Len en sofapute skrått mot sofaryggen eller en stol, som en bakke.', 'Legg pappstykket nederst i bakken og sett nissen oppå med polkagrisen som styre.', 'Legg ham litt på skeive, som etter en krasjlanding.'],
    lapp: 'Rekord! Hele bakken på 2 sekunder!' },
  'syden-ferie-i-desember': { nyId: 'sydenferie-i-desember', tittel: 'Sydenferie i desember',
    hva: 'Nissen ligger på en «strand» av brunt sukker eller et kjøkkenhåndkle under en papirsol, med solbriller av papir og en paraplydrink.',
    trengerLeggTil: ['Gult papir til sol'],
    steg: ['Strø sukkeret på brettet eller legg ut håndkleet som strand.', 'Klipp en sol av gult papir og legg den ved stranda. Ikke la en lampe stå på over nissen.', 'Legg nissen på ryggen med solbrillene, og sett glasset ved siden av.'] },
  'spagettifrokost-med-sirup': {
    hva: 'Når barna åpner kjøleskapet, står nissen ved sin favorittfrokost: en liten porsjon spagetti med sirup, marshmallows og strøssel.',
    steg: ['Legg en liten haug spagetti på tallerkenen og ha over sirup og strøssel.', 'Sett tallerkenen i kjøleskapet, med nissen og gaffelen ved siden av.', 'Hold porsjonen liten, så blir det lite å kaste.'] },
  'ketchupkunstneren': {
    hva: 'Nissen har «malt» et nisseportrett med ketchup og kokos på en skjærefjøl, og står stolt ved siden av ketchupflaska.',
    trenger: ['Skjærefjøl', 'Ketchup', 'Litt kokosmasse eller melis til skjegg'],
    steg: ['Tegn en enkel nisse med litt ketchup som lue, og dryss kokos eller melis som skjegg.', 'Sett ketchupflaska ved siden av.', 'Plasser nissen i midten med en teskje som pensel.'] },
  'nissens-blindtest': {
    trenger: ['2–4 drikker, for eksempel julebrus (kjøpes), eplejuice og melk', 'Små glass', 'Papir og penn'],
    steg: ['Merk små glass med A, B og C, og sett dem frem med lappen og et lite stemmeskjema.', 'La drikkene stå i kjøleskapet til dere skal smake, for eksempel etter middag.', 'Hell opp, noter hvilken som er hvilken, og avslør svarene til slutt. Sjekk allergier først.'] },
  'marshmallow-snomennene': { trengerNr: { 1: 'Matfargetusj (kjøpes)' }, stegNr: { 1: 'Tegn øyne, munn og knapper med matfargetusj. Ikke bruk vanlig tusj på mat.' } },
  'trappa-til-godteskapet': {
    hva: 'Nissen har bygd en trapp av bøker opp til kakeboksen på benken, og står øverst med et tomt godteripapir.',
    trenger: ['3–4 bøker', 'Et tomt godteripapir', 'Kakeboksen eller godteriskåla'],
    steg: ['Sett kakeboksen eller skåla på benken, langt inn mot veggen.', 'Bygg en lav, stødig trapp av 3–4 bøker opp mot den.', 'Sett nissen på øverste trinn med armen i boksen og godteripapiret i hånda.'] },
  'potetgullfabrikken': {
    hva: 'Nissen holder en halv potet over en hjemmelaget «potetgullfabrikk» av en skoeske, og foran ligger en haug potetgull.',
    trenger: ['En potet', 'En skoeske', 'Papir og tusj til skilt', 'En liten pose potetgull (kjøpes)'],
    steg: ['Del poteten i to, og legg redskapet bort igjen.', 'Skriv «NISSENS POTETGULLFABRIKK» på et skilt, fest det på eska og hell en neve potetgull foran.', 'Plasser nissen på eska så han «holder» poteten.'] },
  'snomannsnese-testen': { steg: ['Riv en halv gulrot ned i skåla, og legg rivjernet bort igjen.', 'Legg resten av gulroten ved haugen og sett nissen ved siden av.', 'Bruk den revne gulroten i salat eller middag.'] },
  'barberskum-julenissen': { nyId: 'nissen-ble-julenissen', tittel: 'Nissen ble julenissen',
    hva: 'Nissen har gitt seg selv et stort, hvitt skjegg av bomull, så han ser ut som julenissen.',
    trenger: ['Bomullsdotter', 'Teip'],
    steg: ['Riv bomullsdotter i biter og form et stort skjegg.', 'Fest skjegget på haken og kinnene til nissen med litt teip.', 'Legg et par bomullsdotter på vaskekanten som «skum» og legg lappen ved.'],
    rot: 'ingen' },
  'barberskumsnomann-pa-speilet': { stegNr: { 2: 'Lag snømannen øverst på speilet, over det 5-åringen når, og sett skumboksen tilbake i skapet.' } },
  'juleglitter-i-bilen': { steg: ['Pynt baksetet, hanskerommet eller sykkelstyret.', 'Ikke heng noe foran frontruta, rundt rattet eller rundt barnesetene.', 'På sykkel og sparkesykkel: fest bånd bare på styret, aldri der de kan komme inn i hjul eller bremser.', 'Legg lappen i barnesetet.'] },
  'nissen-lette-etter-grot': { stegNr: { 1: 'Åpne skuffer og skapdører bare et lite stykke, så ingen går på dem i mørket. Ikke kjøleskap og fryser.' } },
  'spider-nissen-i-lampa': { stegNr: { 3: 'Ta ham og tråden ned selv når barna har sett det, så ingen klatrer opp for å hente ham.' } },
  'last-ute-pa-terrassen': { stegNr: { 0: 'Sett nissen ute rett utenfor glassdøra, under tak, så han ser inn.' }, lapp: 'Slipp meg inn! Det er kaldt! Be en voksen om å åpne døra.' },
  'ikke-her-lappene': { stegNr: { 1: 'Legg «Ikke her!»-lapper i skuffene barna sannsynligvis leter i først, men ikke i skap med vaskemidler eller skarpe ting.' } },
  'gulrotter-i-adventsstaken': { hva: 'Lysene i adventsstaken er byttet ut med gulrøtter eller en purre.', trenger: ['4 gulrøtter eller en purre delt i biter'],
    lapp: 'Reinsdyrene ville smake på lysene, så dere fikk gulrøtter. Se i skuffen!' },
  'solvskoene': { stegNr: { 2: 'Ta av folien etterpå og kast den i metallgjenvinningen. Ikke bruk den til mat.' } },
  'gulrot-i-tannkoppen': { stegNr: { 0: 'Sett tannbørstene i et rent glass og gjem det, for eksempel ved nissedøra.' } },
  'bamsen-har-tatt-forersetet': { hva: 'Når familien går ut til bilen, sitter en bamse, eller nissen, fastspent i setet med lue og kart i fanget.',
    trengerNr: { 0: 'En bamse (ikke den barnet sover med) eller nissefiguren' } },
  'ny-beboer-i-pepperkakehuset': { stegNr: { 1: 'Knekk forsiktig en liten bit av takkanten bak på huset og legg smulene ved føttene hans. Gjør det bare på et kjøpt hus, ikke et barna har laget.' } },
  'fargelagt-helt-feil': { trengerNr: { 0: 'En utskrift av en fargeleggingsside (ikke barnas egen bok)' } },
  'diskolys-i-nattlampa': { lapp: 'Nissedisko i natt! Dere sov så godt at jeg ikke ville vekke dere. Kanskje neste gang?' },
  'mamma-og-pappa-fikk-bart': { stegNr: { 2: 'Gi nissen skylden, og si at han bare tuller med de voksne.' } },

  // ---------- Gir ikke mening / mangler noe ----------
  'nissens-hemmelige-assistent': { stegNr: { 0: 'Bruk denne bare hvis 10-åringen allerede vet at det er dere som er nissen. Ta en rolig prat om hvor gøy det er for den minste.' } },
  'pynteeksplosjonen-1-desember': { nyId: 'pynteeksplosjonen', tittel: 'Pynteeksplosjonen',
    hva: 'Når barna åpner døra om morgenen, er døråpningen og gangen full av girlandere og flettede julehjerter. Nissen har pyntet til jul.',
    lapp: 'Her manglet det litt jul, så jeg fikset det! Hilsen Rampenissen',
    trenger: ['Julepynt dere har, for eksempel girlandere, glitterranker og julehjerter', 'Malerteip'] },
  'rampe-lucia-og-luciatoget': { hva: 'Bamsene og dukkene går i luciatog, kledd i hvite servietter. Nissen går først som Lucia i tørkepapirkjole og papirkrone. Passer ekstra godt 13. desember.', nissefigur: true },
  'velkomstbrevet': { hvaForan: 'Passer best 1. desember: ', stegNr: { 1: 'Skriv et kort brev med nissens navn og et par snille regler, for eksempel at han bare gjør rampestreker om natta.' } },
  'frostavskjeden-i-vinduet': { hvaForan: 'Passer best på julaften: ', stegNr: { 2: 'Ta bort silhuetten så omrisset står igjen, og legg et takkebrev og en liten gave i karmen.' } },
  'nissens-trylleaker': { startForLeggetid: true, stegNr: { 0: 'Om kvelden: Sett frem glasset, kakestrøet og lappen.' } },
  'spor-nissen': { startForLeggetid: true },
  'grot-til-nissen': { startForLeggetid: true },
  'klementinvaktene': { startForLeggetid: true },
  'barnas-losepengebrev-til-nissen': { startForLeggetid: true },
  'barna-bestemmer-morgendagens-strek': { startForLeggetid: true },
  'gi-bort-esken': { startForLeggetid: true, trenger: ['En eske', 'Lapp', 'En plan for hvor tingene skal, for eksempel Fretex eller en innsamling'] },

  // «Uten nissefigur» skal stemme: figuren blir valgfri.
  'bananene-har-blitt-nisser': { stegNr: { 2: 'Sett nissen foran bananene som sjef' + FIGUR } },
  'eggefjes-i-kjoleskapet': { stegNr: { 2: 'Ta ut ett egg og sett nissen i rommet' + FIGUR } },
  'gronnsaksjuletre-til-frokost': { stegNr: { 2: 'Sett fatet i kjøleskapet, med nissen ved siden av hvis dere har figuren.' } },
  'dopapir-vitsene': { stegNr: { 2: 'Sett nissen på toppen' + FIGUR } },
  'sokkekaos': { hva: 'Bamsene har fått sokker som luer, og spisestolene har fått sokker på bena.', stegNr: { 2: 'Legg nissen i den åpne sokkeskuffen' + FIGUR } },
  'skotoget': { stegNr: { 2: 'Sett nissen i den første skoen hvis dere har figuren, og lappen foran.' } },
  'skittentoy-monsteret': { nyttSteg: 'Sett nissen bak kurven så bare lua titter fram' + FIGUR },
  'dorulljuletreet': { steg: ['Still rullene i pyramide: 4 nederst, så 3, 2 og 1.', 'Legg kulene mellom rullene.', 'Sett stjerna på toppen, og nissen ved siden av hvis dere har figuren.'] },
  'stolene-er-blitt-mumier': { stegNr: { 2: 'Sett nissen på toppen med en tom rull' + FIGUR }, trengerLeggTil: ['Teip'] },
  'dorullen-har-romt': { stegNr: { 3: 'Sett nissen ved enden av sporet hvis dere har figuren, og bruk papiret etterpå.' } },
  'puteslottet': { stegNr: { 2: 'Legg lommelykten og boka inni, og sett nissen i «tårnet» på toppen hvis dere har figuren.' } },
  'gulvet-er-lava': { stegNr: { 1: 'Sett nissen på den siste puta' + FIGUR } },
  'hoppe-paradis-i-gangen': { stegNr: { 2: 'Sett nissen på én fot i en av rutene' + FIGUR } },
  'tre-pa-rad-pa-gulvet': { stegNr: { 2: 'Sett bamsen på den ene siden, og nissen på den andre hvis dere har figuren.' } },
  'snoballkrig-i-stua': { stegNr: { 2: 'Strø snøballene rundt, og legg nissen i midten hvis dere har figuren.' },
    trenger: ['20–30 bomullsdotter eller noen gamle, hvite ark', 'Bamser', 'Puter'] },
  'det-snor-inne-i-vinduet': { nyttSteg: 'Sett nissen i vinduskarmen så han ser på snøen' + FIGUR },
  'post-it-kunst-pa-tv-skjermen': { stegNr: { 2: 'Sett nissen foran med blokka' + FIGUR }, trenger: ['1–2 blokker med små lapper, gjerne i flere farger'] },
  'nissen-fanget-en-mus': { stegNr: { 2: 'Sett nissen på toppen hvis dere har figuren, og lappen ved siden av.' } },
  'juletre-av-smagodt': { stegNr: { 2: 'Sett papirstjerna på toppen, og nissen ved siden av som kunstner hvis dere har figuren.' } },
  'bamsekino-om-natta': { stegNr: { 2: 'Legg nissen sovende i fanget på en av dem' + FIGUR } },
  'bilrally-pa-gulvet': { stegNr: { 2: 'Sett nissen i den største bilen' + FIGUR } },
  'ikke-mat-dinosaurene': { stegNr: { 2: 'Gjem nissen halvveis bak noe hvis dere har figuren. Hold det morsomt, ikke skummelt.' } },
  'bamsebutikken-alt-utsolgt': { stegNr: { 2: 'Lag skiltet, og sett nissen bak «disken» hvis dere har figuren.' } },
  'bamsene-klatrer-pa-veggen': { stegNr: { 1: 'Sett nissen øverst som klatreleder' + FIGUR } },
  'sekkelop-med-bamsene': { stegNr: { 2: 'Sett nissen i ledelsen eller som dommer ved mål' + FIGUR } },
  'soveposefest-i-sokker': { stegNr: { 2: 'Legg nissen i den største sokken' + FIGUR } },
  'twister-med-bamsene': { stegNr: { 1: 'Vri bamsene inn i hverandre med potene på prikkene.', 2: 'Sett nissen ved siden av som dommer' + FIGUR },
    trenger: ['4–8 A4-ark', 'Tusjer i rødt, blått, gult og grønt', 'Malerteip', 'Bamser'] },
  'barnetog-i-desember': { stegNr: { 2: 'Sett nissen først med det største flagget' + FIGUR } },
  'drive-in-kino-for-lekebiler': { stegNr: { 0: 'Sett nettbrettet på høykant. Når barna kommer, setter dere på en julefilm på pause.', 2: 'Sett nissen på den største bilen med popcornet' + FIGUR } },
  'lusekofte-fest-for-kosedyrene': { stegNr: { 2: 'Sett dem i ring med nissen i midten som dommer hvis dere har figuren, og legg polkagrisen foran vinneren.' } },
  'handlelista-er-tuklet-med': { stegNr: { 2: 'Sett nissen ved lista med pennen' + FIGUR } },
  'postnissen': { stegNr: { 2: 'Sett nissen ved siden av som om han skal poste den' + FIGUR }, lapp: 'Jeg leverer dem på Nordpolen i morgen. Er det noe dere vil legge til?' },
  'nissen-har-bestilt-pizza': { nyttSteg: 'Sett nissen ved nissedøra med menyen' + FIGUR },
  'mobilfengselet': { stegNr: { 1: 'Sett nissen ved siden av som vakt' + FIGUR } },
  'klemmeboden': { stegNr: { 2: 'Sett nissen inni med armene ut hvis dere har figuren, og legg sjokoladene foran.' } },
  'godteripapir-sporet': { stegNr: { 2: 'Legg nissen på ryggen ved enden av sporet' + FIGUR } },
  'kakaomorgen': { nyttSteg: 'Len nissen mot eggeglasset som om han har sovnet' + FIGUR },

  'teselskap-med-bamsene': { stegNr: { 2: 'Sett bamsene rundt, og la én plass stå tom med en halvdrukket kopp – der satt nissen.' } },
  'tallbrevet-fra-nordpolen': { lapp: '7-15-4 10-21-12! (Klarer du å knekke koden?)', trenger: ['Papir', 'Penn', 'En liten overraskelse, for eksempel en klementin'] },
  'sofagrisen': { lapp: 'Jeg har sett hele julekalenderen. Jeg skal ikke si hvordan den slutter!' },
  'q-tips-brua-over-vasken': {
    hva: 'Nissen har bygd en bro av bomullspinner over blått vann i vasken, og balanserer midt på.',
    trenger: ['20–30 bomullspinner', 'Teip', '2 tunge kopper', 'Litt vann i vasken', 'Eventuelt en dråpe blå konditorfarge'],
    steg: ['Teip bomullspinnene sammen to og to, ende mot ende, og teip parene side om side til en bro.', 'Sett to tunge kopper i vasken, litt kortere fra hverandre enn broa er lang.', 'Ha litt vann rundt koppene, legg broa over dem og sett nissen midt på.', 'Tøm vasken etterpå.'] },
  'skoytebane-pa-kjokkenbenken': {
    hva: 'Nissen har frosset sin egen blå skøytebane i fryseren og står på den med polkagris-skøyter.',
    trenger: ['En liten boks eller et brett med kant som får plass i fryseren', 'Vann', 'Blå konditorfarge (kjøpes)', '2 små polkagriser (kjøpes)', 'Hårstrikk'],
    steg: ['Om kvelden: hell 1 cm vann med en dråpe blå farge i boksen og sett den i fryseren.', 'Når isen har frosset: fest polkagrisene under føttene til nissen med hårstrikk.', 'Sett nissen på isen inne i fryseren, og teip lappen på fryserdøra.'],
    lapp: 'Skøytebanen er åpen – i fryseren!', rot: 'ingen' },
  'elsas-hevn': {
    steg: ['Legg figuren i boksen med vann og sett den i fryseren over natta.', 'Teip lappen på fryserdøra og sett brettet og koppen frem på benken.', 'Om morgenen vipper dere isblokka ut på brettet sammen, og barna redder figuren.'],
    lapp: 'Elsa frøs ham! Han er i fryseren. Kan dere redde ham med lunkent vann?' },
  'isbading-i-bollen': { hva: 'Nissen har prøvd isbading i en bolle med isvann, og sitter på kanten med bena nedi og et lite håndkle klart.',
    stegNr: { 1: 'Fyll med kaldt vann og isbiter, og sett nissen på kanten med bena nedi.' } },
  'nissen-fisker-godteri': {
    trenger: ['En stor bolle', 'Et blått kjøkkenhåndkle eller blått papir som «vann»', 'Blyant eller pinne', 'Hyssing', 'Godterifisk (kjøpes)'],
    stegNr: { 1: 'Legg det blå håndkleet i bollen som vann, og legg godterifiskene oppå.' } },
  'speilbrevet': { trengerNr: { 2: 'Mobil med lommelykt' },
    stegNr: { 1: 'Legg arket med skriften ned oppå mobilen med lommelykten på, og skriv over fra baksiden, så blir teksten speilvendt.' } },
  'rimlappen-med-hull': { lapp: 'Neste lapp har funnet ro, den sover nede i en … (sko)!' },
  'bitte-sma-lapper-pa-sengegavlen': { tittel: 'Bittesmå lapper på sengegavlen',
    hva: 'Barna våkner til en bitteliten lapp med bittesmå bokstaver fra nissen på sengegavlen, med et hint om hvor han har gjemt noe.',
    trengerLeggTil: ['En liten godbit'],
    steg: ['Gjem en liten godbit, for eksempel i kjøleskapet.', 'Skriv et hint om gjemmestedet med bitteliten skrift.', 'Teip lappen på sengegavlen etter at barna sovner.'] },
  'verden-star-pa-hodet': { hva: 'Alle bildene i hyllene står opp ned, og bildene på veggen henger skjevt. Hvem merker det først?',
    steg: ['Snu alle bilderammer som står i hyllene og på bordene opp ned.', 'Skyv bildene på veggen litt skjeve, alle samme vei.', 'Legg lappen på et av dem.'] },
  'fast-inne-i-tv-en': { steg: ['Finn en video som heter noe som «elf stuck in TV», og velg en blid en.', 'Sett nissen foran TV-en med fjernkontrollen og legg lappen ved.', 'Når barna kommer, starter dere videoen med lyden av.'] },
  'videomote-med-julenissen': { stegNr: { 0: 'Åpne et julenissebilde i fullskjerm og slå av at skjermen slukker, eller skriv ut bildet og len det mot skjermen.' } },
  'losepengebrevet': { hva: 'Nissen har «kidnappet» fjernkontrollen eller en tøffel og krever risgrøt i løsepenger. Etter grøtmiddagen er tingen tilbake.',
    lapp: 'Jeg har fjernkontrollen! Dere får den tilbake for en skål risgrøt med smørøye.' },
  'jakka-bak-fram-ordren': { nyId: 'lue-pa-tvers-ordren', tittel: 'Lue på tvers-ordren',
    hva: 'Nissen har lagt igjen en offisiell ordre med stempel: i dag skal lua sitte på tvers til barnehagen eller skolen – hvis du tør!',
    lapp: 'ORDRE: I dag går vi med lua på tvers – hvis du tør! Signert: Rampenissen' },
  'dorull-snomannen': {
    hva: 'Det står en snømann av doruller på badet eller kjøkkenbordet, med gulrotnese og papirknapper, og nissen titter fram bak ham.',
    steg: ['Stable tre ruller oppå hverandre som en snømann.', 'Tegn øyne og munn, og teip på en nese av oransje papir og knapper av svart papir.', 'Sett nissen tett bak snømannen så fjeset hans titter fram ved magen.'],
    lapp: 'Titt-tei! Jeg gjemmer meg bak snømannen!', nissefigur: true },
  'godteriportalen': { hva: 'Nissen har åpnet en magisk portal fra Nordpolen, og godteri renner ut av den og ned på bordet.',
    stegNr: { 1: 'Stikk kjernen halvveis gjennom hullet og teip den fast på baksiden. Len arket mot en bok.',
      2: 'Fyll kjernen med godteri og la noe renne ut på bordet. Legg nissen foran portalen, hvis dere har figuren.' } },
  'bryt-gjennom-papirveggen': { steg: ['Tegn et stort, blidt nissefjes på papiret.', 'Når barnet sover, teip papiret over døråpningen på utsiden, med fjeset inn mot rommet.', 'Bruk bare papir som ryker lett, aldri plast.'] },
  'godteri-i-bestikkskuffen': { hva: 'Bestikket er borte. Skuffen er full av polkagriser og seigmenn der skjeene og gaflene skulle vært.' },
  'grotris-i-stovlene': { hva: 'Når barna skal ta på seg vinterstøvlene, ligger det en pakke grøtris i den ene og en lapp i den andre. Nissen ber om grøt.' },
  'nissens-bittelille-dorull': { lapp: 'Oi, jeg glemte dorullen min her i natt! Hilsen Rampenissen' },
  'bilvaskeriet': { stegNr: { 2: 'Gi nissen svampen, og legg lappen foran som prisskilt.' } },
  'hengelasen-pa-skapet': { hva: 'Det henger en julepyntet hengelås på godteskapet eller et annet skap. Nøkkelen er gjemt, og en lapp gir hint.' },
  'ti-polkagriser-pa-rommen': { trengerNr: { 0: '10 polkagriser (kjøpes) eller 10 uknuselige juletrepynt' } },
  'gaveinnpakking-gikk-galt': { trengerLeggTil: ['Saks (bare for deg)'] },
  'nissepatruljen-i-vinduet': { stegNr: { 2: 'Skriv «OVERVÅKET AV NISSEPATRULJEN» på arket og teip det på glasset. Hold vinduet lukket.' } },
  'usynlig-nisse': { hva: 'Bare nisselua henger på veggen, med en lapp om at nissen er usynlig i dag.' },
  'holmenkollen-pa-kjokkenbenken': { lapp: 'Ny bakkerekord i Holmenkollen! Hilsen Rampenissen' },
  'dino-rodeo': { trengerLeggTil: ['En bamse'] },
  'vakttarnet-av-klosser': { stegNr: { 0: 'Bygg et bredt, stødig tårn på 20–30 cm.' } },
  'hengekoye-av-dopapir': { stegNr: { 0: 'Brett dopapiret flere ganger, så det tåler nissen.' } },
  'skolebokene-er-julegaver': { lapp: 'God jul fra Rampenissen! Lykke til på skolen i dag.' },

  // ---------- Språk ----------
  'gronn-melk': { stegNr: { 2: 'Sett nissen inne i kjøleskapet ved siden av, med fargeflaska.' } },
  'fast-i-godteglasset': { lapp: 'HJELP! Lokket satt seg fast! Hilsen Rampenissen' },
  'marshmallowbad': { lapp: 'Boblebad med marshmallows – nissens beste spa! Hilsen Rampenissen' },
  'nissen-pusser-tennene': { stegNr: { 1: 'Smør litt tannkrem rundt munnen til nissen.' } },
  'dopapir-motorveien': { stegNr: { 0: 'Rull ut en halv meter og tegn en stiplet midtstripe, eller skriv vitser til 10-åringen.' } },
  'gulrot-i-ermet': { trenger: ['1–2 gulrøtter per jakke, eller noen små granbar'] },
  'sofaskattene': { trenger: ['4–6 store ting, for eksempel fjernkontroll, blyant, sokk og en leke'],
    stegNr: { 1: 'Legg funnene på rad ved siden av. Bruk bare store ting, ikke mynter eller smått.' } },
  'skatten-i-sofaputene': { trenger: ['4–6 større skatter, for eksempel klementiner og innpakkede pepperkaker', 'Noen lapper med hilsener'],
    stegNr: { 0: 'Gjem skattene mellom og under sofaputene. Ikke bruk mynter eller annet smått.' } },
  'pakketarnet-pa-ett-minutt': { trenger: ['10–15 tomme esker, gjerne innpakket', 'Stoppeklokke på mobilen'] },
  'ring-nissen': { trenger: ['En lapp', 'En medhjelper (besteforelder, onkel eller venn) som spiller julenissen'] },
  'god-jul-skrevet-med-frokost': { trenger: ['Frokostblanding, havregryn, grøtris eller bokstavkjeks (kjøpes)', 'En skje'] },
  'overraskelse-i-frokostblandingen': { trenger: ['Pakke frokostblanding', 'Popcorn, rosiner eller små pepperkaker', 'Lapp'] },
  'fem-lappers-minijakt': { fjernTrenger: 'Gjerne tegninger i stedet for tekst til 5-åringen', stegNr: { 0: 'Skriv 4–5 enkle hint, gjerne som tegninger til 5-åringen.' } },
  'klossfengselet': { lapp: 'Arrestert for altfor mange rampestreker. Kan dere befri meg?' },
  'date-med-barbie': { stegNr: { 2: 'Legg gjerne et servietthjerte ved siden av.' } },
  'saltskriften': { lapp: 'Send en hemmelig nissebeskjed til lillesøsken ditt!' },
  'morgendisco': { nyId: 'morgendisko', tittel: 'Morgendisko', stegNr: { 2: 'Heng en «nissedisko»-lapp på døra.' }, lapp: 'NISSEDISKO! Alle opp og dans!' },
  'middagslur-i-torkepapir-esken': { nyId: 'middagslur-i-lommetorkleesken', tittel: 'Middagslur i lommetørkleesken' },
  'nissen-er-forkjolet': { hva: 'Nissen ligger i en sykeseng i en skoeske eller en eske med papirlommetørkle, med plaster på panna, en blyant som termometer og en sykemelding.',
    trengerNr: { 0: 'En skoeske eller en tom eske fra papirlommetørkle' } },
  'koppe-juletreet': { tittel: 'Juletre av kopper' },
  'tannborstene-star-i-is': { lapp: 'Jeg la tannbørstene på is. Lykke til!' },
  'minigolf-pa-kjokkenbordet': { lapp: 'Hull på første slag! Nesten.' },
  'trylleeggene': { fjern: true },

  // ---------- Dubletter ----------
  'skokaos-i-gangen': { stegNr: { 1: 'Still de feile parene pent opp på vanlig plass, som om ingenting har skjedd.' } },
  'lappespeilet': { fjern: true },
  'rapporten-til-julenissen': { fjern: true },
  'avskjedsbrevet-pa-julaften': { fjern: true },
  'kakeboks-tyven': { lapp: 'Jeg sitter fast! Kan noen dra meg opp? Hilsen Rampenissen' },
  'donald-pa-do': { hva: 'Nissen sitter på dolokket og leser Donald Duck, med dorullen klar ved siden av.',
    stegNr: { 2: 'Uten figur: legg bladet oppslått på lokket med dorullen ved siden av og lappen oppå.' } },
  'kjokkenskapene-er-pakket-inn': { fjern: true },
};

// ---------- Bruk rettelsene ----------
const filer = [1, 2, 3, 4, 5, 6, 7].map((n) => new URL(`../../rampenisse/data/del-${n}.js`, import.meta.url));
const brukt = new Set();
const FELT = ['id', 'tittel', 'hva', 'trenger', 'steg', 'lapp', 'rot', 'nissefigur', 'tegning', 'startForLeggetid'];

for (const fil of filer) {
  const kilde = readFileSync(fil, 'utf8');
  const hode = kilde.split('\n').filter((l) => l.startsWith('//')).join('\n');
  const streker = (await import(fil.href)).default.map((s) => ({ ...s, trenger: [...s.trenger], steg: [...s.steg] }));
  const ut = [];
  for (const s of streker) {
    const r = R[s.id];
    if (!r) { ut.push(s); continue; }
    brukt.add(s.id);
    if (r.fjern) continue;
    for (const felt of ['tittel', 'hva', 'lapp', 'rot', 'nissefigur', 'startForLeggetid', 'trenger', 'steg']) {
      if (r[felt] !== undefined) s[felt] = Array.isArray(r[felt]) ? [...r[felt]] : r[felt];
    }
    if (r.hvaForan) s.hva = r.hvaForan + s.hva;
    for (const [i, tekst] of Object.entries(r.stegNr ?? {})) {
      if (s.steg[i] === undefined) throw new Error(`${s.id}: steg ${i} finnes ikke`);
      s.steg[i] = tekst;
    }
    for (const [i, tekst] of Object.entries(r.trengerNr ?? {})) {
      if (s.trenger[i] === undefined) throw new Error(`${s.id}: trenger ${i} finnes ikke`);
      s.trenger[i] = tekst;
    }
    if (r.fjernTrenger) {
      const i = s.trenger.indexOf(r.fjernTrenger);
      if (i < 0) throw new Error(`${s.id}: fant ikke «${r.fjernTrenger}» i trenger`);
      s.trenger.splice(i, 1);
    }
    if (r.trengerLeggTil) s.trenger.push(...r.trengerLeggTil);
    if (r.nyttSteg) s.steg.push(r.nyttSteg);
    if (r.nyId) s.id = r.nyId;
    ut.push(s);
  }
  const ordnet = ut.map((s) => Object.fromEntries(FELT.filter((f) => s[f] !== undefined).map((f) => [f, s[f]])));
  const tekst = `${hode}\nexport default ${JSON.stringify(ordnet, null, 2)};\n`;
  writeFileSync(fil, tekst, 'utf8');
}

const ukjente = Object.keys(R).filter((id) => !brukt.has(id));
if (ukjente.length) {
  console.error('FANT IKKE disse id-ene:', ukjente.join(', '));
  process.exit(1);
}
console.log(`Brukte ${Object.keys(R).length} rettelser.`);
