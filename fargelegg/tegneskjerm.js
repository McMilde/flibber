// Tegneskjermen: verktøy, tykkelser, fargestifter, regnbuepanelet og arket.
import { FARGESTIFTER, fargeIFlate, hexTilRgb } from './farger.js';
import { tegningsfil } from './katalog.js';
import { Tegneflate, BREDDE, HOYDE } from './tegneflate.js';
import { settSammen, tilBlob, delBilde } from './del.js';
import { lagFeiring } from './feiring.js';
import { lasOpp } from './lyder.js';

const HOLD_TOM_MS = 800;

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
  const fargeflate = el.querySelector('#fargeflate');
  const angreKnapp = el.querySelector('#angre');
  const tomKnapp = el.querySelector('#tom');
  const tegneflate = new Tegneflate(el.querySelector('#maling'));
  const lagreKnapp = el.querySelector('#lagre-bilde');
  const feiring = lagFeiring({ ark, tegneflate, strek });
  let aktivId = null;

  // ---- stjerneknappen: feiring når tegningen er ferdig ----
  el.querySelector('#ferdig').addEventListener('click', () => {
    if (!aktivId || feiring.aktiv) return;
    lasOpp(); // må skje direkte i trykket, ellers spiller ikke iPaden lyd
    feiring.start(aktivId);
  });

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
    const ctx = fargeflate.getContext('2d');
    const { width: b, height: h } = fargeflate;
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

  // Trykk i fargeflaten: velg nøyaktig fargen på pikselen som vises der.
  fargeflate.addEventListener('click', (e) => {
    const r = fargeflate.getBoundingClientRect();
    const px = Math.min(fargeflate.width - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * fargeflate.width)));
    const py = Math.min(fargeflate.height - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * fargeflate.height)));
    settFarge(fargeIFlate((px + 0.5) / fargeflate.width, (py + 0.5) / fargeflate.height), true);
    panel.hidden = true;
  });

  el.querySelector('#hjem').addEventListener('click', () => onHjem());

  // ---- tegning med fingeren: bare den første fingeren tegner ----
  function tilLerret(e) {
    const r = ark.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * BREDDE, y: ((e.clientY - r.top) / r.height) * HOYDE };
  }

  let aktivPeker = null;
  ark.addEventListener('pointerdown', (e) => {
    if (aktivPeker !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const p = tilLerret(e);
    if (tilstand.verktoy === 'fyll') {
      tegneflate.fyllVed(p.x, p.y);
      return;
    }
    aktivPeker = e.pointerId;
    try { ark.setPointerCapture(e.pointerId); } catch { /* syntetiske hendelser */ }
    tegneflate.strekStart(p.x, p.y);
  });
  ark.addEventListener('pointermove', (e) => {
    if (e.pointerId !== aktivPeker) return;
    const samlet = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const h of samlet.length ? samlet : [e]) {
      const p = tilLerret(h);
      tegneflate.strekFortsett(p.x, p.y);
    }
  });
  const slutt = (e) => {
    if (e.pointerId !== aktivPeker) return;
    aktivPeker = null;
    tegneflate.strekSlutt();
  };
  ark.addEventListener('pointerup', slutt);
  ark.addEventListener('pointercancel', slutt);

  // ---- angre og tøm ----
  function oppdaterAngre() {
    angreKnapp.setAttribute('aria-disabled', String(!tegneflate.kanAngre));
  }
  angreKnapp.addEventListener('click', () => tegneflate.angre());

  let tomTimer = null;
  const avbrytTom = () => {
    clearTimeout(tomTimer);
    tomTimer = null;
    tomKnapp.classList.remove('holder');
  };
  tomKnapp.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    avbrytTom();
    tomKnapp.classList.add('holder');
    tomTimer = setTimeout(() => {
      avbrytTom();
      tegneflate.tom();
    }, HOLD_TOM_MS);
  });
  for (const h of ['pointerup', 'pointerleave', 'pointercancel']) tomKnapp.addEventListener(h, avbrytTom);

  // ---- lagre som bilde ----
  let deler = false;
  lagreKnapp.addEventListener('click', async () => {
    if (deler || !aktivId) return;
    deler = true;
    try {
      const blob = await tilBlob(settSammen(tegneflate.maling, strek, BREDDE, HOYDE));
      const svar = await delBilde(blob, `fargelegg-${aktivId}.png`);
      if (svar !== 'avbrutt') {
        lagreKnapp.classList.add('lagret');
        setTimeout(() => lagreKnapp.classList.remove('lagret'), 1500);
      }
    } catch {
      // kunne ikke lage bildet: ingen hake
    } finally {
      deler = false;
    }
  });

  const endretLyttere = [];
  tegneflate.onendret = (boks) => {
    oppdaterAngre();
    endretLyttere.forEach((f) => f(boks));
  };

  lyttere.verktoy.push((v) => { tegneflate.verktoy = v; });
  lyttere.storrelse.push((s) => { tegneflate.storrelse = s; });
  lyttere.farge.push((f) => { tegneflate.farge = f; });

  settFarge(tilstand.farge);
  settStorrelse(tilstand.storrelse);
  settVerktoy(tilstand.verktoy);

  // Krok for de automatiske testene.
  window.__fargelegg = {
    venteRegioner: () => tegneflate.regionerKlar.then(() => undefined),
    piksel: (x, y) => Array.from(tegneflate.ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data),
    tilSkjerm: (x, y) => {
      const r = ark.getBoundingClientRect();
      return { x: r.left + (x / BREDDE) * r.width, y: r.top + (y / HOYDE) * r.height };
    },
  };

  return {
    tilstand,
    tegneflate,
    strek,
    settFarge,
    // Kalles etter hver endring av malingen (for lagring).
    nårEndret(f) { endretLyttere.push(f); },
    // Andre deler (tegneflaten) kan lytte på endringer i verktøy, tykkelse og farge.
    lytt(hva, f) { lyttere[hva].push(f); },
    apne(id, malingBlob) {
      feiring.stopp();
      aktivId = id;
      lagreKnapp.classList.remove('lagret');
      el.hidden = false;
      panel.hidden = true;
      avbrytTom();
      aktivPeker = null;
      strek.src = tegningsfil(id);
      tilpassArk();
      return tegneflate.apne(tegningsfil(id), malingBlob);
    },
    lukk() {
      feiring.stopp();
      aktivId = null;
      el.hidden = true;
    },
  };
}
