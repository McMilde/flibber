// Gjør at Rampenisse generator virker uten nett.
// Øk VERSJON når noe endres, så telefonene henter alt på nytt.
const VERSJON = 'v1';
const LAGER = `rampenisse-${VERSJON}`;

const FILER = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'trekk.js',
  'streker.js',
  'data/del-1.js',
  'data/del-2.js',
  'data/del-3.js',
  'data/del-4.js',
  'data/del-5.js',
  'data/del-6.js',
  'data/del-7.js',
  'tegninger/index.js',
  'tegninger/symboler.js',
  'tegninger/scener-1.js',
  'tegninger/scener-2.js',
  'tegninger/scener-3.js',
  'tegninger/scener-4.js',
  'manifest.webmanifest',
  'fonter/bagel-fat-one-400.woff2',
  'fonter/atkinson-hyperlegible-400.woff2',
  'fonter/atkinson-hyperlegible-700.woff2',
  'fonter/gochi-hand-400.woff2',
  'ikon/ikon.svg',
  'ikon/ikon-192.png',
  'ikon/ikon-512.png',
  'ikon/ikon-maskable-512.png',
  'ikon/apple-touch-icon.png',
  'ikon/del-bilde.png',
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
      .then((navn) => Promise.all(navn.filter((n) => n.startsWith('rampenisse-') && n !== LAGER).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Vis lagret versjon med en gang, og hent ny i bakgrunnen til neste gang.
self.addEventListener('fetch', (hendelse) => {
  const { request } = hendelse;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  // Lenker fra Facebook o.l. får ?fbclid=… på slutten. Lagre alltid uten spørrestreng,
  // og la selve siden ha én fast nøkkel, så den ikke blir liggende i mange gamle kopier.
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
