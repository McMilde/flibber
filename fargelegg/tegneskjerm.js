// Tegneskjermen: verktøy, tykkelser, fargestifter, regnbuepanelet og arket.
import { FARGESTIFTER, fargeIFlate, hexTilRgb } from './farger.js';
import { tegningsfil } from './katalog.js';

function stiftSvg(farge) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 40 100');
  svg.setAttribute('aria-hidden', 'true');
  const lys = farge.toUpperCase() === '#FFFFFF';
  svg.innerHTML = `
    <path d="M8 30 L20 2 L32 30 Z" fill="${farge}" stroke="rgba(0,0,0,.32)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M16.5 11 L20 2 L23.5 11 Z" fill="rgba(0,0,0,.22)"/>
    <rect x="4" y="28" width="32" height="72" rx="6" fill="${farge}" stroke="rgba(0,0,0,.32)" stroke-width="2"/>
    <rect x="5" y="44" width="30" height="38" fill="rgba(0,0,0,${lys ? '.06' : '.14'})"/>
    <path d="M5 48 H35 M5 78 H35" stroke="rgba(255,255,255,.65)" stroke-width="3"/>
    <rect x="9" y="33" width="5" height="62" rx="2.5" fill="rgba(255,255,255,.25)"/>`;
  return svg;
}

export function lagTegneskjerm(el, { onHjem }) {
  const ark = el.querySelector('#ark');
  const arkplass = el.querySelector('.arkplass');
  const strek = el.querySelector('#strek');
  const valgtFarge = el.querySelector('#valgt-farge');
  const stifter = el.querySelector('#stifter');
  const regnbue = el.querySelector('#regnbue');
  const panel = el.querySelector('#regnbuepanel');
  const flate = el.querySelector('#fargeflate');

  const tilstand = { verktoy: 'pensel', storrelse: 2, farge: FARGESTIFTER[0] };
  const lyttere = { verktoy: [], storrelse: [], farge: [] };

  // ---- arket fyller plassen sin med forholdet 4:3 ----
  function tilpassArk() {
    const r = arkplass.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const b = Math.floor(Math.min(r.width, (r.height * 4) / 3));
    ark.style.width = `${b}px`;
    ark.style.height = `${b * 0.75}px`;
  }
  new ResizeObserver(tilpassArk).observe(arkplass);

  // ---- verktøy og tykkelse ----
  for (const k of el.querySelectorAll('[data-verktoy]')) {
    k.addEventListener('click', () => settVerktoy(k.dataset.verktoy));
  }
  for (const k of el.querySelectorAll('[data-storrelse]')) {
    k.addEventListener('click', () => settStorrelse(Number(k.dataset.storrelse)));
  }

  function settVerktoy(v) {
    tilstand.verktoy = v;
    for (const k of el.querySelectorAll('[data-verktoy]')) k.setAttribute('aria-pressed', String(k.dataset.verktoy === v));
    lyttere.verktoy.forEach((f) => f(v));
  }

  function settStorrelse(s) {
    tilstand.storrelse = s;
    for (const k of el.querySelectorAll('[data-storrelse]')) k.setAttribute('aria-pressed', String(Number(k.dataset.storrelse) === s));
    lyttere.storrelse.forEach((f) => f(s));
  }

  // ---- farger ----
  for (const f of FARGESTIFTER) {
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'knapp fargestift';
    k.dataset.farge = f;
    k.setAttribute('aria-label', `Farge ${f}`);
    k.append(stiftSvg(f));
    k.addEventListener('click', () => settFarge(f));
    stifter.append(k);
  }

  function settFarge(f, fraRegnbue = false) {
    tilstand.farge = f;
    el.style.setProperty('--farge', f);
    valgtFarge.dataset.farge = f;
    for (const k of stifter.children) k.setAttribute('aria-pressed', String(k.dataset.farge === f));
    regnbue.setAttribute('aria-pressed', String(fraRegnbue));
    lyttere.farge.forEach((x) => x(f));
  }

  // ---- regnbuepanelet ----
  let flateTegnet = false;
  function tegnFlate() {
    const ctx = flate.getContext('2d');
    const { width: b, height: h } = flate;
    const bilde = ctx.createImageData(b, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < b; x++) {
        const [r, g, bl] = hexTilRgb(fargeIFlate((x + 0.5) / b, (y + 0.5) / h));
        const i = (y * b + x) * 4;
        bilde.data[i] = r; bilde.data[i + 1] = g; bilde.data[i + 2] = bl; bilde.data[i + 3] = 255;
      }
    }
    ctx.putImageData(bilde, 0, 0);
    flateTegnet = true;
  }

  regnbue.addEventListener('click', () => {
    if (!flateTegnet) tegnFlate();
    panel.hidden = false;
  });
  el.querySelector('#lukk-regnbue').addEventListener('click', () => { panel.hidden = true; });
  panel.addEventListener('click', (e) => { if (e.target === panel) panel.hidden = true; });

  el.querySelector('#hjem').addEventListener('click', () => onHjem());

  settFarge(tilstand.farge);
  settStorrelse(tilstand.storrelse);
  settVerktoy(tilstand.verktoy);

  return {
    tilstand,
    el,
    ark,
    strek,
    flate,
    panel,
    settFarge,
    // Andre deler (tegneflaten) kan lytte på endringer i verktøy, tykkelse og farge.
    lytt(hva, f) { lyttere[hva].push(f); },
    apne(id) {
      el.hidden = false;
      panel.hidden = true;
      strek.src = tegningsfil(id);
      tilpassArk();
    },
    lukk() {
      el.hidden = true;
    },
  };
}
