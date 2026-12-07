// Deler av tegningen som kan bevege seg i feiringen (ballen, hodet, hjulene …).
// En del er en mengde felt fra fyllbøttas regionkart, pluss streken rundt dem.
// Koordinater i dataene er tegningsenheter (arket er 800 bredt); maskene er i lerretspiksler.
import { erStrek, finnEtikett } from './regioner.js';

// Pikslene med sentrum inni mangekanten (partallsregelen). punkter: [[x, y], …] i tegningsenheter.
export function polygonMaske(punkter, bredde = 1600, hoyde = 1200, skala = bredde / 800) {
  const m = new Uint8Array(bredde * hoyde);
  const p = punkter.map(([x, y]) => [x * skala, y * skala]);
  let ymin = Infinity;
  let ymax = -Infinity;
  for (const [, y] of p) {
    ymin = Math.min(ymin, y);
    ymax = Math.max(ymax, y);
  }
  const y0 = Math.max(0, Math.floor(ymin));
  const y1 = Math.min(hoyde - 1, Math.ceil(ymax));
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5;
    const kryss = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i];
      const [xj, yj] = p[j];
      if ((yi > py) !== (yj > py)) kryss.push(xi + ((py - yi) / (yj - yi)) * (xj - xi));
    }
    kryss.sort((a, b) => a - b);
    for (let n = 0; n + 1 < kryss.length; n += 2) {
      const xa = Math.max(0, Math.ceil(kryss[n] - 0.5));
      const xb = Math.min(bredde - 1, Math.floor(kryss[n + 1] - 0.5));
      for (let x = xa; x <= xb; x++) m[y * bredde + x] = 1;
    }
  }
  return m;
}

// Feltene en del består av: feltet under hvert punkt, og felt som ligger (nesten) helt innenfor området.
export function velgEtiketter(reg, { punkter = [], innenfor = null } = {}, skala = reg.bredde / 800) {
  const valgte = new Set();
  for (const [x, y] of punkter) {
    const { etikett } = finnEtikett(reg, x * skala, y * skala);
    if (etikett) valgte.add(etikett);
  }
  if (innenfor) {
    const alle = new Uint32Array(reg.antall + 1);
    const inne = new Uint32Array(reg.antall + 1);
    const e = reg.etikett;
    for (let p = 0; p < e.length; p++) {
      const L = e[p];
      if (!L) continue;
      alle[L]++;
      if (innenfor[p]) inne[L]++;
    }
    for (let L = 1; L <= reg.antall; L++) if (alle[L] && inne[L] >= 0.98 * alle[L]) valgte.add(L);
  }
  return valgte;
}

// 1 der strektegningen er mørk.
export function strekMaske(rgba, bredde, hoyde) {
  const m = new Uint8Array(bredde * hoyde);
  for (let p = 0; p < m.length; p++) m[p] = erStrek(rgba, p * 4) ? 1 : 0;
  return m;
}

// Masken til en del: de valgte feltene, så streken rundt (vekst runder, bare i strekpiksler),
// så ett piksel til for de myke kantene. Alt holdes innenfor grensen (hvis den finnes).
export function lagDelmaske(reg, strek, valgte, grense = null, vekst = 18) {
  const { bredde, hoyde, etikett } = reg;
  const m = new Uint8Array(bredde * hoyde);
  if (!valgte.size) return m;
  const valgt = new Uint8Array(reg.antall + 1);
  for (const L of valgte) if (L > 0 && L <= reg.antall) valgt[L] = 1;
  let x0 = bredde;
  let y0 = hoyde;
  let x1 = -1;
  let y1 = -1;
  for (let p = 0; p < etikett.length; p++) {
    if (!valgt[etikett[p]] || (grense && !grense[p])) continue;
    m[p] = 1;
    const x = p % bredde;
    const y = (p - x) / bredde;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 < 0) return m;
  const r = vekst + 1;
  x0 = Math.max(0, x0 - r);
  y0 = Math.max(0, y0 - r);
  x1 = Math.min(bredde - 1, x1 + r);
  y1 = Math.min(hoyde - 1, y1 + r);
  const nye = [];
  const runde = (bareStrek) => {
    nye.length = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const p = y * bredde + x;
        if (m[p] || (bareStrek && !strek[p]) || (grense && !grense[p])) continue;
        if ((x > 0 && m[p - 1]) || (x < bredde - 1 && m[p + 1])
          || (y > 0 && m[p - bredde]) || (y < hoyde - 1 && m[p + bredde])) nye.push(p);
      }
    }
    for (const p of nye) m[p] = 1;
  };
  for (let i = 0; i < vekst; i++) runde(true);
  runde(false);
  return m;
}

// Når to deler vil ha samme piksel, får den siste i lista det (hjulet vinner over bilen).
export function fordel(masker) {
  if (!masker.length) return masker;
  const tatt = new Uint8Array(masker[0].length);
  for (let j = masker.length - 1; j >= 0; j--) {
    const m = masker[j];
    for (let p = 0; p < m.length; p++) {
      if (!m[p]) continue;
      if (tatt[p]) m[p] = 0;
      else tatt[p] = 1;
    }
  }
  return masker;
}

// Maskene til alle delene i en animasjon, fordelt.
// deler: [{ punkter?, omrade?, klipp? }] — omrade velger felt helt inni, klipp skjærer feltene.
export function lagMasker(reg, strek, deler) {
  const { bredde, hoyde } = reg;
  return fordel(deler.map((d) => {
    const omrade = d.omrade ? polygonMaske(d.omrade, bredde, hoyde) : null;
    const klipp = d.klipp ? polygonMaske(d.klipp, bredde, hoyde) : null;
    const valgte = velgEtiketter(reg, { punkter: d.punkter, innenfor: omrade });
    return lagDelmaske(reg, strek, valgte, klipp ?? omrade);
  }));
}

// Klipper ut pikslene under masken i den minste boksen rundt den. Tom maske gir null.
export function klippUt(rgba, maske, bredde, hoyde) {
  let x0 = bredde;
  let y0 = hoyde;
  let x1 = -1;
  let y1 = -1;
  for (let p = 0; p < maske.length; p++) {
    if (!maske[p]) continue;
    const x = p % bredde;
    const y = (p - x) / bredde;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  const b = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const data = new Uint8ClampedArray(b * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const p = (y0 + y) * bredde + x0 + x;
      if (!maske[p]) continue;
      const i = (y * b + x) * 4;
      data[i] = rgba[p * 4];
      data[i + 1] = rgba[p * 4 + 1];
      data[i + 2] = rgba[p * 4 + 2];
      data[i + 3] = rgba[p * 4 + 3];
    }
  }
  return { data, x: x0, y: y0, b, h };
}

// Fyller hullet der en del lå med en farge (f.eks. gresset rundt ballen).
export function fyllHull(rgba, maske, [r, g, b]) {
  for (let p = 0; p < maske.length; p++) {
    if (!maske[p]) continue;
    rgba[p * 4] = r;
    rgba[p * 4 + 1] = g;
    rgba[p * 4 + 2] = b;
    rgba[p * 4 + 3] = 255;
  }
}
