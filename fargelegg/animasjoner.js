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

// Mangekant som ligner en ellipse dreid rot grader (som rotate() i svg).
export function ellipse(cx, cy, rx, ry, rot = 0, n = 28) {
  const v = (rot * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    const [x, y] = [rx * Math.cos(a), ry * Math.sin(a)];
    return [Math.round((cx + x * Math.cos(v) - y * Math.sin(v)) * 10) / 10,
      Math.round((cy + x * Math.sin(v) + y * Math.cos(v)) * 10) / 10];
  });
}

// Punkter langs en kvadratisk bezierkurve (som Q i svg).
function kurve([x0, y0], [cx, cy], [x2, y2], n = 8) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    const [a, b, c] = [(1 - s) ** 2, 2 * (1 - s) * s, s ** 2];
    return [Math.round((a * x0 + b * cx + c * x2) * 10) / 10, Math.round((a * y0 + b * cy + c * y2) * 10) / 10];
  });
}

// Dreier punkter rundt et senter (grader, med klokka som i svg).
function roter(punkter, [cx, cy], grader) {
  const v = (grader * Math.PI) / 180;
  return punkter.map(([x, y]) => [
    Math.round((cx + (x - cx) * Math.cos(v) - (y - cy) * Math.sin(v)) * 10) / 10,
    Math.round((cy + (x - cx) * Math.sin(v) + (y - cy) * Math.cos(v)) * 10) / 10,
  ]);
}

const sti = (punkter) => `M${punkter.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;

// Små, raske rystelser (brøl, motor).
function skjelv(lengde, antall, styrke) {
  return steg(lengde, { t: 0 }, ...Array.from({ length: antall }, (_, i) => ({
    t: Math.round(((i + 1) / (antall + 1)) * lengde),
    x: (i % 2 ? -1 : 1) * styrke, y: (i % 3 === 0 ? -1 : 1) * styrke * 0.5, myk: 'linear',
  })), { t: lengde });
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

  // Hodet løfter seg mot himmelen, munnen åpner seg og den brøler mens arket rister.
  'dino-trex': (() => {
    const munn = kurve([466, 254], [526, 284], [590, 244]);
    const hengsel = [468, 256];
    const hodet = ellipse(520, 226, 100, 68, -8);
    return {
      varighet: 2300,
      deler: [
        { navn: 'hode', omrade: hodet, klipp: [[400, 110], [640, 110], [640, 244], ...[...munn].reverse(), [466, 330], [400, 330]] },
        { navn: 'kjeve', omrade: hodet, klipp: [...munn, [640, 244], [640, 330], [466, 330]] },
      ],
      lag: [
        {
          del: 'hode', senter: [448, 252],
          steg: steg(2300, { t: 0 }, { t: 120, vri: 3, myk: 'ease-out' }, { t: 450, vri: -24, myk: 'ease-out' },
            { t: 700, vri: -22 }, { t: 900, vri: -25 }, { t: 1100, vri: -22 }, { t: 1300, vri: -25 },
            { t: 1500, vri: -23 }, { t: 1750, vri: -24 }, { t: 2200, vri: 0 }, { t: 2300 }),
        },
        {
          effekt: `<path d="${sti([...munn, ...roter(munn, hengsel, 18).reverse()])}" fill="#7A1F3D" ${STREK}/>`,
          forelder: 'hode', senter: hengsel,
          steg: steg(2300, { t: 0, synlig: 0 }, { t: 440, synlig: 0 }, { t: 470, synlig: 1 },
            { t: 1720, synlig: 1 }, { t: 1760, synlig: 0 }, { t: 2300, synlig: 0 }),
        },
        {
          del: 'kjeve', forelder: 'hode', senter: hengsel,
          steg: steg(2300, { t: 0 }, { t: 450 }, { t: 600, vri: 18, myk: 'ease-out' }, { t: 1600, vri: 18 },
            { t: 1750 }, { t: 2300 }),
        },
        {
          effekt: '<path fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" '
            + 'd="M632 226 Q650 250 632 274 M654 210 Q680 250 654 290 M678 194 Q712 250 678 306"/>',
          forelder: 'hode', senter: [620, 250], start: 520, lengde: 330, gjenta: 3,
          steg: steg(330, { t: 0, skala: 0.7, synlig: 0 }, { t: 110, skala: 1, synlig: 1 }, { t: 330, skala: 1.2, synlig: 0 }),
        },
        { alt: true, senter: [400, 300], start: 480, lengde: 1100, steg: skjelv(1100, 20, 3) },
      ],
      lyder: [{ navn: 'brol', ved: 450 }],
    };
  })(),
};
