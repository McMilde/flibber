// Egne animasjoner for favorittene. Alt er i tegningsenheter (arket er 800×600) og millisekunder.
//   varighet: hvor lenge den egne animasjonen varer (den felles feiringen kommer etterpå)
//   deler:    hva som kan bevege seg. omrade = mangekant der alle felt helt inni blir med,
//             punkter = feltene under punktene, klipp = skjærer feltene, fyll = punktet som gir
//             fargen hullet etter delen fylles med (ellers fargen rett utenfor), eller soner
//             [[x, y, fraY], …] der hver sone fyller fra raden fraY og ned. mork = gjør fargen mørkere
//             (0.55 = skygge). streker = ta med alle streker inni området. Siste del vinner delte piksler.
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

// Rektangel med runde hjørner (radius r) som mangekant.
function avrundet(x0, y0, x1, y1, r, n = 6) {
  const hjorner = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  return hjorner.flatMap(([cx, cy, a0]) => Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + (i / n) * 90) * Math.PI) / 180;
    return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10];
  }));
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

// Punkter fra en svg-gruppe med transform="translate(tx ty) rotate(rot)" til tegningsenheter.
function iGruppe(punkter, [tx, ty], rot = 0) {
  return roter(punkter, [0, 0], rot).map(([x, y]) => [Math.round((x + tx) * 10) / 10, Math.round((y + ty) * 10) / 10]);
}

// Små stjerner (glitter) som blinker.
function glitter(punkter, r = 9, farge = '#FFD21F') {
  return punkter.map(([x, y]) => {
    const p = [];
    for (let k = 0; k < 8; k++) {
      const v = (k * Math.PI) / 4 - Math.PI / 2;
      const rr = k % 2 ? r * 0.4 : r;
      p.push(`${(x + rr * Math.cos(v)).toFixed(1)} ${(y + rr * Math.sin(v)).toFixed(1)}`);
    }
    return `<path d="M${p.join(' L')} Z" fill="${farge}" stroke="#000" stroke-width="3" stroke-linejoin="round"/>`;
  }).join('');
}

// Runde røykdotter.
const roykdotter = (punkter) => punkter.map(([x, y, r]) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2F2F2" stroke="#000" stroke-width="5"/>`).join('');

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

  // Flammen blafrer og raketten rister, så skytes den opp og ut av arket og lander igjen.
  'rom-rakett': (() => {
    const gruppe = [[400, 300], 20];
    const omriss = iGruppe([[0, -250], [50, -200], [75, -100], [75, 40], [135, 140], [130, 170], [60, 165], [65, 215],
      [35, 240], [0, 305], [-35, 240], [-65, 215], [-60, 165], [-130, 170], [-135, 140], [-75, 40], [-75, -100], [-50, -200]], ...gruppe);
    const ut = [246, -677]; // langs raketten, 720 enheter
    const rist = Array.from({ length: 10 }, (_, i) => ({ t: 60 + i * 60, x: i % 2 ? -3 : 3, y: i % 2 ? 1 : -1, myk: 'linear' }));
    const flamme = '<g transform="translate(400 300) rotate(20)">'
      + `<path d="M-26 238 Q-44 300 0 405 Q44 300 26 238 Q0 256 -26 238 Z" fill="#FF8A00" ${STREK}/>`
      + `<path d="M-12 252 Q-20 300 0 360 Q20 300 12 252 Q0 262 -12 252 Z" fill="#FFD21F" ${STREK}/></g>`;
    return {
      varighet: 2500,
      deler: [{ navn: 'rakett', omrade: omriss, streker: true }],
      lag: [
        {
          effekt: roykdotter([[250, 560, 26], [300, 585, 32], [360, 575, 28], [205, 585, 22], [410, 595, 22]]),
          senter: [300, 580], start: 500, lengde: 1000,
          steg: steg(1000, { t: 0, skala: 0.3, synlig: 0 }, { t: 250, skala: 1, synlig: 1, myk: 'ease-out' },
            { t: 700, skala: 1.25, synlig: 1 }, { t: 1000, skala: 1.4, synlig: 0 }),
        },
        {
          del: 'rakett', senter: [400, 300],
          steg: steg(2500, { t: 0 }, ...rist, { t: 700, myk: 'ease-in' }, { t: 1450, x: ut[0], y: ut[1] },
            { t: 1600, x: ut[0], y: ut[1], myk: 'ease-out' }, { t: 2400 }, { t: 2500 }),
        },
        {
          effekt: flamme, forelder: 'rakett', senter: [314.5, 534.9], lengde: 125, gjenta: 19,
          steg: steg(125, { t: 0, sx: 0.9, sy: 0.75 }, { t: 60, sx: 1.1, sy: 1.25 }, { t: 125, sx: 0.9, sy: 0.75 }),
        },
      ],
      lyder: [{ navn: 'rakett', ved: 0 }],
    };
  })(),

  // Racerbilen turtes opp og vipper bakover, raser ut til høyre og kommer inn igjen fra venstre.
  // Hjulene er egne deler som følger bilen og snurrer.
  'bil-racer': (() => {
    const bakgrunn = [[400, 200], [400, 515, 482]]; // himmel over veistreken, vei under
    const hjul = (navn, cx, cy, gang) => ({
      del: navn, forelder: 'bil', senter: [cx, cy],
      steg: steg(2500, { t: 0 }, { t: 500, vri: 120 * gang, myk: 'ease-in' }, { t: 1200, vri: 900 * gang, myk: 'linear' },
        { t: 1260, vri: 960 * gang, myk: 'ease-out' }, { t: 2100, vri: 1700 * gang }, { t: 2500, vri: 1700 * gang }),
    });
    return {
      varighet: 2500,
      deler: [
        {
          // stripa mellom hjulene under bilen følger med, så bilen ser lik ut når den kjører
          navn: 'bil', streker: true, punkter: [[400, 462]], fyll: bakgrunn,
          omrade: [[86, 304], [192, 304], [192, 352], [296, 338], [324, 292], [430, 282], [514, 284], [606, 328],
            [684, 348], [714, 372], [712, 448], [560, 448], [560, 477.6], [270, 477.6], [270, 448], [112, 448],
            [112, 364], [124, 340], [86, 340]],
        },
        { navn: 'bakhjul', omrade: sirkel(220, 444, 60.6, 48), fyll: bakgrunn },
        { navn: 'forhjul', omrade: sirkel(604, 448, 52.6, 48), fyll: bakgrunn },
      ],
      lag: [
        {
          // veistreken der hjulene sto (hjulene dekket den i tegningen)
          effekt: '<path d="M150 482 H670" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round"/>',
          steg: [{ ved: 0 }, { ved: 1 }],
        },
        {
          effekt: roykdotter([[70, 420, 24], [36, 396, 18], [96, 452, 18], [30, 440, 14]]),
          senter: [70, 430], start: 420, lengde: 900,
          steg: steg(900, { t: 0, skala: 0.3, synlig: 0 }, { t: 200, skala: 1, synlig: 1, myk: 'ease-out' },
            { t: 600, skala: 1.3, synlig: 1 }, { t: 900, skala: 1.5, synlig: 0 }),
        },
        {
          del: 'bil', senter: [220, 444],
          steg: steg(2500, { t: 0 }, { t: 80, y: -3, myk: 'linear' }, { t: 160, y: 1, myk: 'linear' },
            { t: 240, y: -3, myk: 'linear' }, { t: 320, y: 1, myk: 'linear' }, { t: 400, y: -2 },
            { t: 520, x: -6, vri: -3, myk: 'ease-in' }, { t: 1200, x: 760, myk: 'step-end' },
            { t: 1260, x: -760, myk: 'ease-out' }, { t: 2100 }, { t: 2230, vri: 2, myk: 'ease-out' },
            { t: 2370, vri: -1 }, { t: 2500 }),
        },
        hjul('bakhjul', 220, 444, 1),
        hjul('forhjul', 604, 448, 1.17),
      ],
      lyder: [{ navn: 'motor', ved: 0 }, { navn: 'motor', ved: 1250 }],
    };
  })(),

  // Monstertrucken hopper to ganger og blir klemt flat når den lander. Hjulene henger litt ned i lufta.
  'bil-monstertruck': (() => {
    const hjul = (navn, cx) => ({
      del: navn, forelder: 'truck', senter: [cx, 384],
      steg: steg(2600, { t: 0 }, { t: 150, vri: 20 }, { t: 500, y: 14, vri: 160, myk: 'ease-in' }, { t: 800, vri: 300 },
        { t: 1200, vri: 420 }, { t: 1550, y: 14, vri: 600, myk: 'ease-in' }, { t: 1880, vri: 760, myk: 'ease-out' },
        { t: 2600, vri: 840 }),
    });
    const stov = (start) => ({
      effekt: roykdotter([[230, 470, 20], [270, 480, 16], [585, 470, 20], [545, 480, 16], [410, 486, 14]]),
      senter: [410, 478], start, lengde: 500,
      steg: steg(500, { t: 0, skala: 0.4, synlig: 0 }, { t: 80, skala: 1, synlig: 1, myk: 'ease-out' },
        { t: 500, skala: 1.35, synlig: 0 }),
    });
    return {
      varighet: 2600,
      deler: [
        {
          navn: 'truck', streker: true,
          omrade: [[244, 236], [376, 236], [406, 168], [530, 168], [556, 236], [586, 238], [612, 256], [612, 320],
            [506, 320], [506, 340], [314, 340], [314, 320], [244, 320]],
        },
        { navn: 'bakhjul', omrade: sirkel(300, 384, 74.4, 48) },
        { navn: 'forhjul', omrade: sirkel(520, 384, 74.4, 48) },
      ],
      lag: [
        stov(800),
        stov(1880),
        {
          del: 'truck', senter: [410, 458],
          steg: steg(2600, { t: 0 }, { t: 150, sx: 1.06, sy: 0.9, myk: 'ease-out' },
            { t: 500, y: -130, vri: -6, sx: 0.96, sy: 1.06, myk: 'ease-in' }, { t: 800, myk: 'ease-out' },
            { t: 880, sx: 1.12, sy: 0.82, myk: 'ease-out' }, { t: 1000, y: -40, myk: 'ease-in' }, { t: 1120 },
            { t: 1200, sx: 1.06, sy: 0.9, myk: 'ease-out' }, { t: 1550, y: -150, vri: 6, sx: 0.96, sy: 1.06, myk: 'ease-in' },
            { t: 1880, myk: 'ease-out' }, { t: 1960, sx: 1.14, sy: 0.8, myk: 'ease-out' }, { t: 2100, y: -30, myk: 'ease-in' },
            { t: 2220 }, { t: 2300, sx: 1.04, sy: 0.95 }, { t: 2450 }, { t: 2600 }),
        },
        hjul('bakhjul', 300),
        hjul('forhjul', 520),
      ],
      lyder: [{ navn: 'motor', ved: 0 }, { navn: 'sprett', ved: 800 }, { navn: 'motor', ved: 1150 },
        { navn: 'sprett', ved: 1880 }],
    };
  })(),

  // Stigen løfter seg rundt festet og vannet spruter fra tuppen, mens det blå lyset blinker og sirenen går.
  'maskin-brannbil': (() => {
    const hengsel = [504, 300]; // nederste høyre hjørne av plattformen: stige og plattform vipper opp som en dreieskive
    const tupp = [168, 157]; // enden av stigen i tegningen
    const straale = 'M168 157 Q80 110 40 290';
    const vann = `<path d="${straale}" fill="none" stroke="#000" stroke-width="24" stroke-linecap="round"/>`
      + `<path d="${straale}" fill="none" stroke="#8FD8FF" stroke-width="14" stroke-linecap="round"/>`
      + '<circle cx="34" cy="314" r="8" fill="#8FD8FF" stroke="#000" stroke-width="4"/>'
      + '<circle cx="58" cy="322" r="6" fill="#8FD8FF" stroke="#000" stroke-width="4"/>'
      + '<circle cx="16" cy="300" r="6" fill="#8FD8FF" stroke="#000" stroke-width="4"/>';
    const lys = '<circle cx="586" cy="221" r="46" fill="#5BC8F5" opacity="0.45"/>'
      + straler(586, 221, 42, 64, 10, 6, '#5BC8F5')
      + `<rect x="556" y="204" width="60" height="34" rx="8" fill="#2F7CF6" ${STREK}/>`;
    return {
      varighet: 2600,
      deler: [
        {
          navn: 'stige', streker: true,
          omrade: iGruppe([[-336, -36], [16, -36], [16, 16], [-336, 16]], [470, 290], 22),
        },
        // plattformen vipper med stigen (den skjuler enden av stigen); hullet blir himmel over taket og bil under
        {
          navn: 'plattform', omrade: [[426, 262], [506, 262], [506, 304], [426, 304]], streker: true,
          fyll: [[400, 200], [390, 450, 300]],
        },
      ],
      lag: [
        {
          // takkanten under plattformen (plattformens bunn var takkanten i tegningen)
          effekt: '<path d="M424 300 H508" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round"/>',
          steg: [{ ved: 0 }, { ved: 1 }],
        },
        {
          del: 'stige', senter: hengsel,
          steg: steg(2600, { t: 0 }, { t: 700, vri: 18 }, { t: 2100, vri: 18 }, { t: 2550 }, { t: 2600 }),
        },
        {
          effekt: vann, forelder: 'stige', senter: tupp, start: 650, lengde: 1450,
          steg: steg(1450, { t: 0, skala: 0, synlig: 0 }, { t: 60, skala: 0.1, synlig: 1, myk: 'ease-out' },
            { t: 300, skala: 1 }, { t: 550, sx: 1.03, sy: 0.96 }, { t: 800, sx: 0.97, sy: 1.04 },
            { t: 1050, sx: 1.03, sy: 0.96 }, { t: 1300, synlig: 1 }, { t: 1450, skala: 0.9, synlig: 0 }),
        },
        { del: 'plattform', forelder: 'stige', steg: [{ ved: 0 }, { ved: 1 }] },
        {
          effekt: lys, senter: [586, 221], lengde: 400, gjenta: 6,
          steg: steg(400, { t: 0, synlig: 1, myk: 'step-end' }, { t: 200, synlig: 0, myk: 'step-end' }, { t: 400, synlig: 0 }),
        },
      ],
      lyder: [{ navn: 'sirene', ved: 0 }],
    };
  })(),

  // Roboten vinker med armen den holder opp, blunker to ganger og antennen blinker.
  'robot-kjempe': (() => {
    const oye = (navn, cx) => ({
      navn, omrade: sirkel(cx, 140, 26.5, 36), streker: true, fyll: [400, 140], // hullet får ansiktsfargen
    });
    const blunk = (del, cx) => ({
      del, senter: [cx, 140],
      steg: steg(2400, { t: 0 }, { t: 680 }, { t: 760, sy: 0.1 }, { t: 840 }, { t: 1680 }, { t: 1760, sy: 0.1 },
        { t: 1840 }, { t: 2400 }),
    });
    return {
      varighet: 2400,
      deler: [
        // armen, også biten som stikker fram ved det runde hjørnet på kroppen
        {
          navn: 'arm', punkter: [[260, 195], [214, 140]], streker: true,
          omrade: [[300, 196], [312, 206], [318, 214], [324, 226], [318, 246], [300, 268], [262, 262], [206, 178],
            [180, 156], [182, 124], [210, 104], [232, 108]],
        },
        // kroppen ligger fast oppå skulderen; runde hjørner som i tegningen, og den vinner strekene den deler med armen
        { navn: 'kropp', omrade: avrundet(296, 212, 504, 390, 24), streker: true },
        oye('ojeV', 370),
        oye('ojeH', 430),
      ],
      lag: [
        {
          del: 'arm', senter: [300, 240],
          steg: steg(2400, { t: 0 }, { t: 300, vri: 16 }, { t: 600, vri: -12 }, { t: 900, vri: 16 }, { t: 1200, vri: -12 },
            { t: 1500, vri: 16 }, { t: 1800, vri: -12 }, { t: 2150 }, { t: 2400 }),
        },
        { del: 'kropp', steg: [{ ved: 0 }, { ved: 1 }] },
        blunk('ojeV', 370),
        blunk('ojeH', 430),
        {
          effekt: straler(400, 54, 22, 38, 8) + `<circle cx="400" cy="54" r="14" fill="#FFD21F" ${STREK}/>`,
          senter: [400, 54], lengde: 300, gjenta: 8,
          steg: steg(300, { t: 0, synlig: 1, skala: 1, myk: 'step-end' }, { t: 150, synlig: 0, myk: 'step-end' },
            { t: 300, synlig: 0 }),
        },
      ],
      lyder: [{ navn: 'robot', ved: 0 }],
    };
  })(),

  // Dragen bøyer hodet bakover, kaster det fram og sprur ild mens vingen flakser.
  'ridder-drage': (() => {
    const bue = (cx, cy, rx, ry, fra, til, n) => Array.from({ length: n + 1 }, (_, i) => {
      const a = ((fra + ((til - fra) * i) / n) * Math.PI) / 180;
      return [Math.round((cx + rx * Math.cos(a)) * 10) / 10, Math.round((cy + ry * Math.sin(a)) * 10) / 10];
    });
    // Hodet: tett langs hodets kant der halsen går inn, romslig ellers (horn, snute, øye)
    const hode = [...bue(540, 190, 77.4, 63.4, 64, 165, 10), [455, 176], [458, 68], [508, 104], [524, 112],
      [550, 54], [568, 58], [600, 148], [640, 168], [668, 192], [668, 236], ...bue(610, 215, 55.4, 41.4, 30, 130, 7)]; // de to buene møtes under snuten
    const ild = '<path d="M652 212 Q710 168 792 186 Q768 214 796 244 Q722 266 652 234 Z" fill="#FF6A00" '
      + 'stroke="#000" stroke-width="6" stroke-linejoin="round"/>'
      + '<path d="M656 218 Q706 196 760 204 Q744 220 762 234 Q708 244 656 230 Z" fill="#FFD21F" '
      + 'stroke="#000" stroke-width="4" stroke-linejoin="round"/>';
    const flakk = Array.from({ length: 8 }, (_, i) => ({ t: 260 + i * 110, sx: 1, sy: i % 2 ? 1.12 : 0.86 }));
    return {
      varighet: 2500,
      deler: [
        {
          navn: 'vinge', streker: true,
          omrade: [[296, 320], [172, 104], [236, 112], [254, 160], [284, 140], [304, 186], [340, 176], [352, 226],
            [392, 232], [392, 312]],
        },
        // kroppen ligger fast oppå vingeroten
        { navn: 'kropp', omrade: ellipse(360, 380, 134.5, 104.5, 0, 48), streker: true },
        { navn: 'hode', omrade: hode, streker: true }, // spisse horn: ta med alle streker inni
      ],
      lag: [
        {
          del: 'vinge', senter: [343, 300], lengde: 500, gjenta: 5,
          steg: steg(500, { t: 0 }, { t: 125, vri: 10 }, { t: 375, vri: -10 }, { t: 500 }),
        },
        { del: 'kropp', steg: [{ ved: 0 }, { ved: 1 }] },
        {
          del: 'hode', senter: [560, 245], // dreier rundt der snuten møter halsen, så skjøten der holder seg dekket
          steg: steg(2500, { t: 0 }, { t: 450, vri: -16, myk: 'ease-in' }, { t: 650, vri: 4 }, { t: 1100, vri: 2 },
            { t: 1500, vri: 5 }, { t: 1900, vri: 3 }, { t: 2300 }, { t: 2500 }),
        },
        {
          effekt: ild, forelder: 'hode', senter: [654, 223], start: 600, lengde: 1350,
          steg: steg(1350, { t: 0, sx: 0, sy: 0.5, synlig: 0 }, { t: 60, sx: 0.2, sy: 0.7, synlig: 1, myk: 'ease-out' },
            { t: 200, sx: 1, sy: 1 }, ...flakk, { t: 1200, synlig: 1 }, { t: 1350, sx: 0.4, sy: 0.6, synlig: 0 }),
        },
      ],
      lyder: [{ navn: 'ild', ved: 600 }],
    };
  })(),

  // Hvalen vugger på bølgene, og vannsøylen fra blåsehullet pumper mens dråper faller.
  'hav-hval': (() => {
    // Bølgekanten litt over streken: havet ligger fast oppå hvalen
    const bolger = [];
    for (let k = 0; k < 9; k++) {
      const x = -10 + k * 100;
      bolger.push(...kurve([x, 370], [x + 50, k % 2 ? 390 : 350], [x + 100, 370], 6).slice(k ? 1 : 0));
    }
    const havkant = [...bolger.map(([x, y]) => [x, Math.round((y - 5) * 10) / 10]), [890, 610], [-10, 610]];
    const drape = ([x, y]) => `<path transform="translate(${x} ${y}) scale(0.6)" `
      + 'd="M0 -18 C10 -4 12 4 12 8 C12 15 6 20 0 20 C-6 20 -12 15 -12 8 C-12 4 -10 -4 0 -18 Z" '
      + 'fill="#8FD8FF" stroke="#000" stroke-width="7"/>';
    const fall = (punkter, dx) => ({
      effekt: punkter.map(drape).join(''), forelder: 'hval', senter: [468, 150], start: 150, lengde: 700, gjenta: 3,
      steg: steg(700, { t: 0, synlig: 0 }, { t: 100, x: dx * 0.15, y: -10, synlig: 1, myk: 'ease-in' },
        { t: 700, x: dx, y: 150, synlig: 0 }),
    });
    return {
      varighet: 2400,
      deler: [
        {
          // hullet: himmel øverst, hvalens egen farge nederst (der hvalen synker ned i havet)
          navn: 'hval', streker: true, punkter: [[420, 300], [165, 300], [128, 250], [198, 244]],
          fyll: [[300, 150], [420, 300, 340]],
          omrade: [[76, 226], [110, 212], [160, 222], [200, 212], [240, 226], [300, 202], [420, 200], [520, 202],
            [590, 232], [640, 280], [662, 330], [664, 396], [180, 396], [150, 380]],
        },
        {
          navn: 'fontene', streker: true,
          omrade: [[384, 100], [530, 100], [530, 172], [562, 172], [562, 212], [536, 214], [480, 232], [456, 232],
            [378, 214]],
        },
        { navn: 'hav', omrade: havkant, streker: true },
      ],
      lag: [
        {
          del: 'hval', senter: [420, 380],
          steg: steg(2400, { t: 0 }, { t: 400, y: 6, vri: -3 }, { t: 800, y: 6, vri: 3 }, { t: 1200, y: 6, vri: -3 },
            { t: 1600, y: 6, vri: 3 }, { t: 2000, y: 3, vri: -1 }, { t: 2400 }),
        },
        {
          del: 'fontene', forelder: 'hval', senter: [468, 214],
          steg: steg(2400, { t: 0 }, { t: 300, sx: 1.1, sy: 1.35, myk: 'ease-out' }, { t: 600, sy: 0.9 },
            { t: 900, sx: 1.08, sy: 1.3, myk: 'ease-out' }, { t: 1200, sy: 0.95 }, { t: 1500, sx: 1.05, sy: 1.2 },
            { t: 1900 }, { t: 2400 }),
        },
        fall([[400, 150], [384, 172], [420, 128]], -70),
        fall([[520, 150], [540, 128], [506, 172]], 70),
        { del: 'hav', steg: [{ ved: 0 }, { ved: 1 }] },
      ],
      lyder: [{ navn: 'vannsprut', ved: 100 }],
    };
  })(),

  // Sleden letter, flyr ut til høyre, kommer inn fra venstre over himmelen forbi månen og lander.
  'jul-slede': {
    varighet: 2600,
    deler: [{
      navn: 'slede', streker: true,
      omrade: [[160, 282], [200, 177], [228, 177], [232, 176.6], [268, 176.6], [272, 177], [316, 177], [316, 138],
        [436, 138], [436, 188], [530, 188], [585, 222], [625, 228], [670, 380], [670, 482], [160, 482]],
    }],
    lag: [
      {
        del: 'slede', senter: [400, 400],
        steg: steg(2600, { t: 0 }, { t: 300, y: -30, vri: -6, myk: 'ease-in' },
          { t: 1050, x: 700, y: -330, vri: -10, myk: 'step-end' },
          { t: 1150, x: -700, y: -230, vri: -4, myk: 'ease-out' },
          { t: 1800, x: -160, y: -210, vri: 0, myk: 'ease-in-out' },
          { t: 2400, x: 0, y: -12, vri: 4, myk: 'ease-in-out' },
          { t: 2520 }, { t: 2600 }),
      },
      {
        effekt: glitter([[140, 300], [100, 345], [70, 280], [115, 390], [40, 330], [150, 245]]),
        forelder: 'slede', senter: [110, 320], start: 250, lengde: 200, gjenta: 10,
        steg: steg(200, { t: 0, skala: 0.6, synlig: 0 }, { t: 100, skala: 1.15, synlig: 1 }, { t: 200, skala: 0.6, synlig: 0 }),
      },
    ],
    lyder: [{ navn: 'bjeller', ved: 50 }],
  },
};
