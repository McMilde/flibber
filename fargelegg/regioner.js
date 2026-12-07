// Regionkart for fyllbøtta.
// Strektegningen deles i lukkede felt (regioner). Hver piksel får nummeret til feltet sitt,
// og strekene får nummeret til feltet ved siden av noen piksler inn («vekst»), så fyllfargen
// går helt inn under streken og det ikke blir hvite kanter.

const LINJEGRENSE = 128;

export function erStrek(rgba, i) {
  const a = rgba[i + 3] / 255;
  const lum = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
  return a * lum + (1 - a) * 255 < LINJEGRENSE;
}

export function lagRegioner(rgba, bredde, hoyde, vekst = 4) {
  const n = bredde * hoyde;
  const strek = new Uint8Array(n);
  for (let p = 0; p < n; p++) strek[p] = erStrek(rgba, p * 4) ? 1 : 0;

  const etikett = new Int32Array(n);
  const stabel = new Int32Array(n);
  let antall = 0;
  for (let start = 0; start < n; start++) {
    if (strek[start] || etikett[start]) continue;
    antall++;
    let topp = 0;
    stabel[topp++] = start;
    etikett[start] = antall;
    while (topp > 0) {
      const p = stabel[--topp];
      const x = p % bredde;
      if (x > 0 && !strek[p - 1] && !etikett[p - 1]) { etikett[p - 1] = antall; stabel[topp++] = p - 1; }
      if (x < bredde - 1 && !strek[p + 1] && !etikett[p + 1]) { etikett[p + 1] = antall; stabel[topp++] = p + 1; }
      if (p >= bredde && !strek[p - bredde] && !etikett[p - bredde]) { etikett[p - bredde] = antall; stabel[topp++] = p - bredde; }
      if (p < n - bredde && !strek[p + bredde] && !etikett[p + bredde]) { etikett[p + bredde] = antall; stabel[topp++] = p + bredde; }
    }
  }

  // Vekst inn i strekene: i hver runde tar strekpiksler uten etikett etiketten til en nabo
  // som hadde etikett før runden startet.
  for (let runde = 0; runde < vekst; runde++) {
    const nye = [];
    for (let p = 0; p < n; p++) {
      if (!strek[p] || etikett[p]) continue;
      const x = p % bredde;
      const nabo =
        (x > 0 && etikett[p - 1]) ||
        (x < bredde - 1 && etikett[p + 1]) ||
        (p >= bredde && etikett[p - bredde]) ||
        (p < n - bredde && etikett[p + bredde]) || 0;
      if (nabo) nye.push(p, nabo);
    }
    if (nye.length === 0) break;
    for (let i = 0; i < nye.length; i += 2) etikett[nye[i]] = nye[i + 1];
  }

  return { bredde, hoyde, etikett, antall };
}

// Finner feltet i (x, y), eller det nærmeste innenfor radius hvis punktet er midt i en strek.
export function finnEtikett(reg, x, y, radius = 12) {
  const { bredde, hoyde, etikett } = reg;
  const cx = Math.min(bredde - 1, Math.max(0, Math.round(x)));
  const cy = Math.min(hoyde - 1, Math.max(0, Math.round(y)));
  const her = etikett[cy * bredde + cx];
  if (her) return { etikett: her, x: cx, y: cy };
  for (let r = 1; r <= radius; r++) {
    let best = null;
    let bestAvstand = Infinity;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x2 = cx + dx;
        const y2 = cy + dy;
        if (x2 < 0 || y2 < 0 || x2 >= bredde || y2 >= hoyde) continue;
        const e = etikett[y2 * bredde + x2];
        const avstand = dx * dx + dy * dy;
        if (e && avstand < bestAvstand) { best = { etikett: e, x: x2, y: y2 }; bestAvstand = avstand; }
      }
    }
    if (best) return best;
  }
  return { etikett: 0, x: cx, y: cy };
}

// Fyller det som henger sammen med punktet (x, y) innenfor samme felt og har samme farge som der.
// Halvgjennomsiktige kanter (fra penselen) inntil det fylte blandes med fyllfargen under.
// Returnerer boksen som ble endret, eller null hvis ingenting endret seg.
export function fyll(reg, maling, x, y, farge) {
  const { bredde, hoyde, etikett } = reg;
  const funn = finnEtikett(reg, x, y);
  if (!funn.etikett) return null;
  const L = funn.etikett;
  const start = funn.y * bredde + funn.x;
  const s4 = start * 4;
  const [fr, fg, fb] = farge;
  const r0 = maling[s4], g0 = maling[s4 + 1], b0 = maling[s4 + 2], a0 = maling[s4 + 3];
  if (a0 >= 200 && r0 === fr && g0 === fg && b0 === fb) return null;

  const tom = a0 < 40;
  const lik = (i) => (tom
    ? maling[i + 3] < 40
    : maling[i + 3] >= 200 && Math.abs(maling[i] - r0) + Math.abs(maling[i + 1] - g0) + Math.abs(maling[i + 2] - b0) <= 60);

  const n = bredde * hoyde;
  const merket = new Uint8Array(n);
  const stabel = new Int32Array(n);
  let topp = 0;
  stabel[topp++] = start;
  merket[start] = 1;
  let minx = funn.x, maxx = funn.x, miny = funn.y, maxy = funn.y;
  const prov = (p) => {
    if (merket[p] || etikett[p] !== L || !lik(p * 4)) return;
    merket[p] = 1;
    stabel[topp++] = p;
  };
  while (topp > 0) {
    const p = stabel[--topp];
    const px = p % bredde;
    const py = (p - px) / bredde;
    if (px < minx) minx = px; else if (px > maxx) maxx = px;
    if (py < miny) miny = py; else if (py > maxy) maxy = py;
    const i = p * 4;
    maling[i] = fr; maling[i + 1] = fg; maling[i + 2] = fb; maling[i + 3] = 255;
    if (px > 0) prov(p - 1);
    if (px < bredde - 1) prov(p + 1);
    if (py > 0) prov(p - bredde);
    if (py < hoyde - 1) prov(p + bredde);
  }

  // Bland halvgjennomsiktige piksler inntil det fylte (maks 3 px unna) inn under fyllfargen.
  const R = 3;
  const x0 = Math.max(0, minx - R), x1 = Math.min(bredde - 1, maxx + R);
  const y0 = Math.max(0, miny - R), y1 = Math.min(hoyde - 1, maxy + R);
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const p = py * bredde + px;
      if (merket[p] || etikett[p] !== L) continue;
      const i = p * 4;
      const a = maling[i + 3];
      if (a === 0 || a === 255) continue;
      let naer = false;
      for (let dy = -R; dy <= R && !naer; dy++) {
        const yy = py + dy;
        if (yy < 0 || yy >= hoyde) continue;
        for (let dx = -R; dx <= R; dx++) {
          const xx = px + dx;
          if (xx >= 0 && xx < bredde && merket[yy * bredde + xx]) { naer = true; break; }
        }
      }
      if (!naer) continue;
      const pa = a / 255;
      maling[i] = Math.round(maling[i] * pa + fr * (1 - pa));
      maling[i + 1] = Math.round(maling[i + 1] * pa + fg * (1 - pa));
      maling[i + 2] = Math.round(maling[i + 2] * pa + fb * (1 - pa));
      maling[i + 3] = 255;
      if (px < minx) minx = px; else if (px > maxx) maxx = px;
      if (py < miny) miny = py; else if (py > maxy) maxy = py;
    }
  }

  return { x: minx, y: miny, b: maxx - minx + 1, h: maxy - miny + 1 };
}
