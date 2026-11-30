// Trekker rampestreker tilfeldig uten gjentakelse.
// Husker hvilke som er vist på denne telefonen (localStorage), slik at
// ingen strek kommer igjen før alle er vist. Tåler at lagring er blokkert.

const NOKKEL = 'rampenisse.trekk.v1';

function les(lager) {
  try {
    const tekst = lager?.getItem(NOKKEL);
    if (!tekst) return null;
    const verdi = JSON.parse(tekst);
    if (!Array.isArray(verdi?.sett)) return null;
    return { sett: verdi.sett.filter((x) => typeof x === 'string'), sist: typeof verdi.sist === 'string' ? verdi.sist : null };
  } catch {
    return null;
  }
}

function skriv(lager, tilstand) {
  try {
    lager?.setItem(NOKKEL, JSON.stringify(tilstand));
  } catch {
    // Lagring blokkert (f.eks. privat modus) – generatoren virker likevel.
  }
}

export function lagTrekker(ider, lager = null, tilfeldig = Math.random) {
  const alle = new Set(ider);
  const lagret = les(lager) ?? { sett: [], sist: null };
  const sett = new Set(lagret.sett.filter((id) => alle.has(id)));
  let sist = alle.has(lagret.sist) ? lagret.sist : null;
  if (sist) sett.add(sist); // forrige strek regnes alltid som vist

  const lagre = () => skriv(lager, { sett: [...sett], sist });

  function neste() {
    let nyRunde = false;
    let kandidater = ider.filter((id) => !sett.has(id));
    if (kandidater.length === 0) {
      nyRunde = true;
      sett.clear();
      kandidater = ider.filter((id) => id !== sist);
      if (kandidater.length === 0) kandidater = [...ider];
    }
    const indeks = Math.min(kandidater.length - 1, Math.floor(tilfeldig() * kandidater.length));
    const id = kandidater[indeks];
    sett.add(id);
    sist = id;
    lagre();
    return { id, nyRunde };
  }

  function vis(id) {
    if (!alle.has(id)) return false;
    sett.add(id);
    sist = id;
    lagre();
    return true;
  }

  const antallIgjen = () => ider.filter((id) => !sett.has(id)).length;

  return { neste, vis, antallIgjen };
}
