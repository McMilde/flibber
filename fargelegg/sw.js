// Gjør at Fargelegg virker uten nett.
// Øk VERSJON når noe endres, så iPaden henter alt på nytt.
const VERSJON = 'v4';
const LAGER = `fargelegg-${VERSJON}`;

const FILER = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'angrestakk.js',
  'animasjoner.js',
  'bevegelse.js',
  'del.js',
  'deler.js',
  'farger.js',
  'feiring.js',
  'fonter/bagel-fat-one-400.woff2',
  'forside.js',
  'ikon/apple-touch-icon.png',
  'ikon/ikon-192.png',
  'ikon/ikon-512.png',
  'ikon/ikon-maskable-512.png',
  'ikon/ikon.svg',
  'katalog.js',
  'lagring.js',
  'lyder.js',
  'manifest.webmanifest',
  'regioner.js',
  'tegneflate.js',
  'tegneskjerm.js',
  'tegninger/bil-buggy.svg',
  'tegninger/bil-dragracer.svg',
  'tegninger/bil-duell.svg',
  'tegninger/bil-gokart.svg',
  'tegninger/bil-haibil.svg',
  'tegninger/bil-haihopp.svg',
  'tegninger/bil-hotrod.svg',
  'tegninger/bil-ildring.svg',
  'tegninger/bil-loop.svg',
  'tegninger/bil-monstertruck.svg',
  'tegninger/bil-racer.svg',
  'tegninger/bil-rakettbil.svg',
  'tegninger/bil-rally.svg',
  'tegninger/bil-sportsbil.svg',
  'tegninger/blank.svg',
  'tegninger/dino-ankylosaurus.svg',
  'tegninger/dino-egg.svg',
  'tegninger/dino-flygeogle.svg',
  'tegninger/dino-is.svg',
  'tegninger/dino-langhals.svg',
  'tegninger/dino-mamma.svg',
  'tegninger/dino-skateboard.svg',
  'tegninger/dino-skjelett.svg',
  'tegninger/dino-stegosaurus.svg',
  'tegninger/dino-trex.svg',
  'tegninger/dino-triceratops.svg',
  'tegninger/dino-vulkan.svg',
  'tegninger/dyr-ape.svg',
  'tegninger/dyr-elefant.svg',
  'tegninger/dyr-elg.svg',
  'tegninger/dyr-giraffe.svg',
  'tegninger/dyr-hund.svg',
  'tegninger/dyr-katt.svg',
  'tegninger/dyr-krokodille.svg',
  'tegninger/dyr-love.svg',
  'tegninger/dyr-pingvin.svg',
  'tegninger/dyr-ugle.svg',
  'tegninger/fly-brannfly.svg',
  'tegninger/fly-damptog.svg',
  'tegninger/fly-helikopter.svg',
  'tegninger/fly-jetfly.svg',
  'tegninger/fly-luftballong.svg',
  'tegninger/fly-lyntog.svg',
  'tegninger/fly-propellfly.svg',
  'tegninger/fly-seilbat.svg',
  'tegninger/fly-speedbat.svg',
  'tegninger/fly-taubane.svg',
  'tegninger/fotball-dino.svg',
  'tegninger/fotball-dommer.svg',
  'tegninger/fotball-drakt.svg',
  'tegninger/fotball-heading.svg',
  'tegninger/fotball-hund.svg',
  'tegninger/fotball-jubel.svg',
  'tegninger/fotball-keeper.svg',
  'tegninger/fotball-kjegler.svg',
  'tegninger/fotball-mal.svg',
  'tegninger/fotball-maskot.svg',
  'tegninger/fotball-pokal.svg',
  'tegninger/fotball-saks.svg',
  'tegninger/fotball-sko.svg',
  'tegninger/fotball-spiss.svg',
  'tegninger/fotball-stadion.svg',
  'tegninger/hav-blekksprut.svg',
  'tegninger/hav-delfin.svg',
  'tegninger/hav-dykker.svg',
  'tegninger/hav-fyrtarn.svg',
  'tegninger/hav-hai.svg',
  'tegninger/hav-hval.svg',
  'tegninger/hav-krabbe.svg',
  'tegninger/hav-maneter.svg',
  'tegninger/hav-sjohest.svg',
  'tegninger/hav-sjorover.svg',
  'tegninger/hav-skattekiste.svg',
  'tegninger/hav-ubat.svg',
  'tegninger/jul-julekuler.svg',
  'tegninger/jul-juletre.svg',
  'tegninger/jul-nisse.svg',
  'tegninger/jul-pepperkakehus.svg',
  'tegninger/jul-pepperkakemenn.svg',
  'tegninger/jul-pipe.svg',
  'tegninger/jul-reinsdyr.svg',
  'tegninger/jul-slede.svg',
  'tegninger/jul-snokule.svg',
  'tegninger/jul-snomann.svg',
  'tegninger/jul-strompe.svg',
  'tegninger/maskin-ambulanse.svg',
  'tegninger/maskin-betongbil.svg',
  'tegninger/maskin-brannbil.svg',
  'tegninger/maskin-brannmann.svg',
  'tegninger/maskin-bulldoser.svg',
  'tegninger/maskin-dumper.svg',
  'tegninger/maskin-gravemaskin.svg',
  'tegninger/maskin-kran.svg',
  'tegninger/maskin-politibil.svg',
  'tegninger/maskin-skurtresker.svg',
  'tegninger/maskin-snoplog.svg',
  'tegninger/maskin-soppelbil.svg',
  'tegninger/maskin-traktor.svg',
  'tegninger/ridder-borg.svg',
  'tegninger/ridder-drage.svg',
  'tegninger/ridder-hest.svg',
  'tegninger/ridder-hjelm.svg',
  'tegninger/ridder-ridder.svg',
  'tegninger/ridder-skatt.svg',
  'tegninger/ridder-superhelt.svg',
  'tegninger/ridder-tarn.svg',
  'tegninger/ridder-trollmann.svg',
  'tegninger/ridder-viking.svg',
  'tegninger/ridder-vikingskip.svg',
  'tegninger/robot-horn.svg',
  'tegninger/robot-hund.svg',
  'tegninger/robot-kjempe.svg',
  'tegninger/robot-kokk.svg',
  'tegninger/robot-monstertruck.svg',
  'tegninger/robot-rakettsko.svg',
  'tegninger/robot-spokelse.svg',
  'tegninger/robot-treoyne.svg',
  'tegninger/robot-troll.svg',
  'tegninger/robot-yeti.svg',
  'tegninger/rom-astronaut.svg',
  'tegninger/rom-komet.svg',
  'tegninger/rom-manebil.svg',
  'tegninger/rom-manen.svg',
  'tegninger/rom-planeter.svg',
  'tegninger/rom-rakett.svg',
  'tegninger/rom-rampe.svg',
  'tegninger/rom-robot.svg',
  'tegninger/rom-romstasjon.svg',
  'tegninger/rom-romvesen.svg',
  'tegninger/rom-satellitt.svg',
  'tegninger/rom-ufo.svg',
  'tegninger/sport-basket.svg',
  'tegninger/sport-bmx.svg',
  'tegninger/sport-hockey.svg',
  'tegninger/sport-karate.svg',
  'tegninger/sport-skateboard.svg',
  'tegninger/sport-skihopp.svg',
  'tegninger/sport-slalam.svg',
  'tegninger/sport-snowboard.svg',
  'tegninger/sport-sparkesykkel.svg',
  'tegninger/sport-surf.svg',
];

self.addEventListener('install', (hendelse) => {
  hendelse.waitUntil(
    caches.open(LAGER)
      .then((lager) => lager.addAll(FILER.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (hendelse) => {
  hendelse.waitUntil(
    caches.keys()
      .then((navn) => Promise.all(navn.filter((n) => n.startsWith('fargelegg-') && n !== LAGER).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Vis lagret versjon med en gang, og hent ny i bakgrunnen til neste gang.
self.addEventListener('fetch', (hendelse) => {
  const { request } = hendelse;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  // Lagre alltid uten spørrestreng og #, og la selve siden ha én fast nøkkel.
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const nokkel = request.mode === 'navigate' ? self.registration.scope : url.href;

  hendelse.respondWith((async () => {
    const lager = await caches.open(LAGER);
    const lagret = await lager.match(nokkel);
    const fraNett = fetch(request)
      .then(async (svar) => {
        if (svar.ok && svar.status === 200) await lager.put(nokkel, svar.clone()).catch(() => {});
        return svar;
      })
      .catch(() => undefined);
    if (lagret) {
      hendelse.waitUntil(fraNett);
      return lagret;
    }
    return (await fraNett) ?? (await lager.match('./')) ?? Response.error();
  })());
});
