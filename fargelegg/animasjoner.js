// Egne animasjoner for favorittene. Alt er i tegningsenheter (arket er 800×600) og millisekunder.
//   varighet: hvor lenge den egne animasjonen varer (den felles feiringen kommer etterpå)
//   deler:    hva som kan bevege seg. omrade = mangekant der alle felt helt inni blir med,
//             punkter = feltene under punktene, klipp = skjærer feltene, fyll = punktet som gir
//             fargen hullet etter delen fylles med (ellers hvitt), mork = gjør den fargen mørkere
//             (0.55 = skygge). Siste del vinner delte piksler.
//   lag:      tegnes nedenfra og opp. Enten en del eller en effekt (svg i tegningsenheter).
//             senter = punktet laget dreier og skalerer rundt. start/lengde i ms, gjenta = antall ganger.
//             forelder = laget følger en annen dels bevegelse (hjul på bil).
//             steg: se bevegelse.js; ved er andel av lagets lengde.
//   lyder:    [{ navn, ved }] der navn er en lyd i lyder.js og ved er ms fra start.

// Mangekant som ligner en sirkel.
export function sirkel(cx, cy, r, n = 24) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10];
  });
}

// Steg skrevet med tid i ms (t) blir til steg med ved (andel av lengden).
function steg(lengde, ...punkter) {
  return punkter.map(({ t, ...resten }) => ({ ved: Math.round((t / lengde) * 10000) / 10000, ...resten }));
}

const STREK = 'stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

// Gule stråler rundt et punkt (jubel).
function straler(cx, cy, r1, r2, antall, b = 7, farge = '#FFD21F') {
  let d = '';
  for (let i = 0; i < antall; i++) {
    const a = (i / antall) * 2 * Math.PI + 0.2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const p = [[r1, -b], [r2, -b * 1.4], [r2, b * 1.4], [r1, b]]
      .map(([r, w]) => `${(cx + r * c - w * s).toFixed(1)} ${(cy + r * s + w * c).toFixed(1)}`);
    d += `M${p.join(' L')} Z `;
  }
  return `<path d="${d.trim()}" fill="${farge}" ${STREK}/>`;
}

export const ANIMASJONER = {
  // Ballen sendes i en bue inn i målet, nettet buler bakover og det jubler.
  'fotball-spiss': {
    varighet: 1800,
    deler: [
      { navn: 'nett', omrade: [[583, 267], [757, 267], [757, 478], [583, 478]], fyll: [648, 329], mork: 0.55 },
      { navn: 'ball', omrade: sirkel(490, 360, 47), fyll: [490, 300] },
    ],
    lag: [
      {
        del: 'nett', senter: [670, 370], start: 830, lengde: 650,
        steg: steg(650, { t: 0 }, { t: 150, skala: 0.92, myk: 'ease-out' }, { t: 330, skala: 0.98 },
          { t: 470, skala: 0.95 }, { t: 650 }),
      },
      {
        effekt: straler(670, 368, 128, 170, 12), senter: [670, 368], start: 830, lengde: 800,
        steg: steg(800, { t: 0, skala: 0.6, synlig: 0 }, { t: 140, skala: 1, synlig: 1, myk: 'ease-out' },
          { t: 560, skala: 1.06, synlig: 1 }, { t: 800, skala: 1.12, synlig: 0 }),
      },
      {
        del: 'ball', senter: [490, 360],
        steg: steg(1800,
          { t: 0 },
          { t: 110, sx: 1.14, sy: 0.86, myk: 'ease-out' },
          { t: 160, x: 4, y: -4, vri: 10, myk: 'linear' },
          { t: 330, x: 45, y: -50, vri: 135, skala: 0.94, myk: 'linear' },
          { t: 500, x: 90, y: -65, vri: 270, skala: 0.875, myk: 'linear' },
          { t: 670, x: 135, y: -45, vri: 405, skala: 0.81, myk: 'linear' },
          { t: 840, x: 180, y: 10, vri: 540, skala: 0.75, myk: 'ease-out' },
          { t: 960, x: 188, y: 0, vri: 560, skala: 0.72, myk: 'ease-in-out' },
          { t: 1100, x: 184, y: 18, vri: 575, skala: 0.75 },
          { t: 1800, x: 184, y: 18, vri: 575, skala: 0.75 }),
      },
    ],
    lyder: [{ navn: 'spark', ved: 100 }, { navn: 'jubel', ved: 840 }],
  },
};
