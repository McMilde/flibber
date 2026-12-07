// Starter appen, bytter mellom forsiden og tegneskjermen ut fra #id i adressen,
// og husker tegningene på iPaden.
import { TEGNINGER } from './katalog.js';
import { lagForside } from './forside.js';
import { lagTegneskjerm } from './tegneskjerm.js';
import { apneLager } from './lagring.js';
import { settSammen, tilBlob } from './del.js';

const LAGRE_ETTER_MS = 1000;

// Safari på iPad: hindre at to fingre zoomer siden.
document.addEventListener('gesturestart', (e) => e.preventDefault());

const lagerKlar = apneLager();

const forside = lagForside(document.getElementById('forside'), {
  onApne: (id) => { location.hash = id; },
});

const tegneskjerm = lagTegneskjerm(document.getElementById('tegneskjerm'), {
  onHjem: () => {
    lagreNa();
    location.hash = '';
  },
});
const { tegneflate, strek } = tegneskjerm;

// ---- miniatyrbilder på forsiden ----
const minier = new Map(); // id -> objekt-URL
function settMini(id, blob) {
  if (minier.has(id)) URL.revokeObjectURL(minier.get(id));
  if (blob) minier.set(id, URL.createObjectURL(blob));
  else minier.delete(id);
  forside.settMinier(new Map(minier));
}
lagerKlar
  .then((lager) => lager.alleMinier())
  .then((alle) => {
    for (const [id, blob] of alle) settMini(id, blob);
  })
  .catch(() => {});

// ---- lagring ----
let aktivId = null;
let ulagret = false;
let lagreTimer = null;
let kjede = Promise.resolve();
let baddOmVarig = false;

tegneskjerm.nårEndret((boks) => {
  if (!boks || !aktivId) return; // null = tegningen ble åpnet, ikke endret
  ulagret = true;
  clearTimeout(lagreTimer);
  lagreTimer = setTimeout(lagreNa, LAGRE_ETTER_MS);
});

// Tar et øyeblikksbilde av malingen nå, og lagrer det i bakgrunnen (én lagring om gangen).
function lagreNa() {
  clearTimeout(lagreTimer);
  lagreTimer = null;
  if (!aktivId || !ulagret) return kjede;
  ulagret = false;
  const id = aktivId;
  let jobb;
  if (tegneflate.erTom()) {
    jobb = async () => {
      await (await lagerKlar).slett(id);
      settMini(id, null);
    };
  } else {
    const malingBlob = tilBlob(tegneflate.maling);
    const miniBlob = tilBlob(settSammen(tegneflate.maling, strek, 400, 300), 'image/jpeg', 0.85);
    jobb = async () => {
      const lager = await lagerKlar;
      const [maling, mini] = await Promise.all([malingBlob, miniBlob]);
      await lager.lagre(id, { maling, mini });
      settMini(id, mini);
      if (!baddOmVarig && lager.virker) {
        baddOmVarig = true;
        navigator.storage?.persist?.().catch(() => {});
      }
    };
  }
  kjede = kjede.then(jobb).catch(() => {});
  return kjede;
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') lagreNa();
});
addEventListener('pagehide', () => lagreNa());

// ---- visning ----
function gjeldendeId() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return '';
  }
}

let apnet = Promise.resolve();

function vis() {
  const id = gjeldendeId();
  if (id === aktivId) return;
  lagreNa();
  if (TEGNINGER.some((t) => t.id === id)) {
    aktivId = id;
    ulagret = false;
    forside.skjul();
    const lagret = lagerKlar.then((lager) => lager.hent(id)).then((post) => post?.maling).catch(() => undefined);
    apnet = tegneskjerm.apne(id, lagret);
  } else {
    aktivId = null;
    tegneskjerm.lukk();
    forside.vis();
  }
}

addEventListener('hashchange', vis);
vis();

Object.assign(window.__fargelegg, {
  lagreNa: () => lagreNa(),
  venteLagret: () => kjede,
  venteApnet: () => apnet,
});

// Uten nett: service worker. iPad-appen på hjemskjermen sjekker sjelden etter nye versjoner,
// så be om en sjekk hver gang appen kommer fram igjen.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
}
