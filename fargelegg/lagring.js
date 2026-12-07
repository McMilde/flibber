// Husker tegningene på iPaden (IndexedDB). Bildene lagres som ArrayBuffer med typen ved siden av,
// fordi eldre Safari har hatt feil med Blob i IndexedDB.
// Er lagring sperret (privat modus o.l.), får appen et lager som ikke husker noe, men alt annet virker.

const DB_NAVN = 'fargelegg';
const LAGER = 'tegninger';

function ingenLager() {
  return {
    virker: false,
    async lagre() {},
    async hent() { return undefined; },
    async alleMinier() { return new Map(); },
    async slett() {},
  };
}

function apneDb() {
  return new Promise((ok, feil) => {
    const r = indexedDB.open(DB_NAVN, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LAGER, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => feil(r.error);
    r.onblocked = () => feil(new Error('databasen er blokkert'));
  });
}

export async function apneLager() {
  let db;
  try {
    if (typeof indexedDB === 'undefined' || !indexedDB) return ingenLager();
    db = await apneDb();
  } catch {
    return ingenLager();
  }

  const kjor = (modus, handling) => new Promise((ok, feil) => {
    const tx = db.transaction(LAGER, modus);
    const r = handling(tx.objectStore(LAGER));
    let svar;
    if (r) r.onsuccess = () => { svar = r.result; };
    tx.oncomplete = () => ok(svar);
    tx.onerror = () => feil(tx.error);
    tx.onabort = () => feil(tx.error);
  });

  return {
    virker: true,
    async lagre(id, { maling, mini }) {
      const [m, n] = await Promise.all([maling.arrayBuffer(), mini.arrayBuffer()]);
      await kjor('readwrite', (l) => l.put({
        id, maling: m, malingType: maling.type, mini: n, miniType: mini.type, endret: Date.now(),
      }));
    },
    async hent(id) {
      const r = await kjor('readonly', (l) => l.get(id));
      if (!r) return undefined;
      return { maling: new Blob([r.maling], { type: r.malingType }), mini: new Blob([r.mini], { type: r.miniType }) };
    },
    async alleMinier() {
      const alle = (await kjor('readonly', (l) => l.getAll())) ?? [];
      return new Map(alle.map((r) => [r.id, new Blob([r.mini], { type: r.miniType })]));
    },
    async slett(id) {
      await kjor('readwrite', (l) => l.delete(id));
    },
  };
}
