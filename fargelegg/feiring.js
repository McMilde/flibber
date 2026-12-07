// Feiringen når gutten trykker på stjerneknappen: arket hopper, stjerner drysser og en glad lyd spilles.
// Favorittene (animasjoner.js) får først sin egen animasjon: deler av den ferdige tegningen
// (maling + streker) klippes ut og beveger seg, mens hullene de etterlater fylles med fargen rundt.
// Alt skjer i et eget lag (#feiring) oppå arket. Malingen hans røres aldri.
// Et trykk på arket under feiringen hopper over resten.
import { ANIMASJONER } from './animasjoner.js';
import { tilKeyframes, opphav } from './bevegelse.js';
import { settSammen } from './del.js';
import { strekMaske, blekkMaske, lagMasker, klippUt, fyllHull, fyllHullRundt } from './deler.js';
import { spill, stoppAlle } from './lyder.js';

export const FELLES_MS = 1300;
const B = 1600;
const H = 1200;
const UTTONING_MS = 250;
const NS = 'http://www.w3.org/2000/svg';
const STJERNEFARGER = ['#FFD21F', '#FF7AB6', '#5BC8F5', '#8BD346', '#FF9F1C'];

// Faste «tilfeldige» tall, så feiringen ser lik ut hver gang (og testene er stabile).
function tallrekke(frø) {
  let s = frø;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function stjernesti(r) {
  const p = [];
  for (let k = 0; k < 10; k++) {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const rr = k % 2 ? r * 0.45 : r;
    p.push(`${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${p.join(' L')} Z`;
}

const rolig = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function lerretMed(bilde) {
  const c = document.createElement('canvas');
  c.width = bilde.width;
  c.height = bilde.height;
  c.getContext('2d').putImageData(bilde, 0, 0);
  return c;
}

export function lagFeiring({ ark, tegneflate, strek }) {
  let lag = null;          // #feiring
  let animasjoner = [];
  let nr = 0;

  function animer(el, keyframes, valg) {
    const a = el.animate(keyframes, { fill: 'both', ...valg });
    animasjoner.push(a);
    return a;
  }

  function rydd() {
    for (const a of animasjoner) a.cancel();
    animasjoner = [];
    lag?.remove();
    lag = null;
  }

  function stopp() {
    if (!lag) return;
    nr++;
    rydd();
    stoppAlle();
  }

  // 16 stjerner som drysser ned over arket (eller bare tones inn og ut når bevegelse er skrudd av).
  function stjerner(start, stille) {
    const tilf = tallrekke(7);
    for (let i = 0; i < 16; i++) {
      const s = 34 + tilf() * 28;                    // størrelse i tegningsenheter
      const x = 40 + ((i + tilf() * 0.8) / 16) * 720;
      const y = stille ? 80 + tilf() * 440 : -20 + tilf() * 120;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '-25 -25 50 50');
      svg.setAttribute('class', 'stjerne');
      Object.assign(svg.style, {
        left: `${(x - s / 2) / 8}%`, top: `${(y - s / 2) / 6}%`, width: `${s / 8}%`, height: `${s / 6}%`,
      });
      svg.innerHTML = `<path d="${stjernesti(23)}" fill="${STJERNEFARGER[i % STJERNEFARGER.length]}"`
        + ' stroke="#000" stroke-width="3" stroke-linejoin="round"/>';
      lag.append(svg);
      const forsinkelse = start + tilf() * 250;
      const lengde = 1000; // + inntil 250 ms forsinkelse: ferdig før laget tones helt ut
      if (stille) {
        animer(svg, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }],
          { delay: forsinkelse, duration: lengde });
      } else {
        // Flytting i prosent av stjernen selv (den er s enheter stor).
        const fall = ((220 + tilf() * 220) / s) * 100;
        const sideveis = ((tilf() - 0.5) * 80 / s) * 100;
        const snurr = (tilf() - 0.5) * 400;
        animer(svg, [
          { transform: 'translate(0%, 0%) rotate(0deg) scale(0.3)', opacity: 0 },
          { transform: `translate(${sideveis * 0.2}%, ${fall * 0.15}%) rotate(${snurr * 0.15}deg) scale(1.1)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${sideveis * 0.8}%, ${fall * 0.8}%) rotate(${snurr * 0.8}deg) scale(1)`, opacity: 1, offset: 0.8 },
          { transform: `translate(${sideveis}%, ${fall}%) rotate(${snurr}deg) scale(0.9)`, opacity: 0 },
        ], { delay: forsinkelse, duration: lengde, easing: 'ease-in' });
      }
    }
  }

  // Klipper ut delene av den ferdige tegningen. Gir null hvis det ikke går (da blir det bare felles feiring).
  async function byggDeler(anim) {
    const reg = await tegneflate.regionerKlar; // venter også på den lagrede malingen
    if (!reg) return null;
    if (!strek.complete || !strek.naturalWidth) await strek.decode();
    const samlet = settSammen(tegneflate.maling, strek, B, H).getContext('2d').getImageData(0, 0, B, H);
    const linjer = document.createElement('canvas');
    linjer.width = B;
    linjer.height = H;
    const lctx = linjer.getContext('2d');
    lctx.fillStyle = '#fff';
    lctx.fillRect(0, 0, B, H);
    lctx.drawImage(strek, 0, 0, B, H);
    const linjeData = lctx.getImageData(0, 0, B, H).data;
    const masker = lagMasker(reg, strekMaske(linjeData, B, H), anim.deler);
    const bunn = new ImageData(new Uint8ClampedArray(samlet.data), B, H);
    const deler = {};
    const rundt = new Uint8Array(B * H); // hull som fylles med fargen rett utenfor
    anim.deler.forEach((d, i) => {
      const ut = klippUt(samlet.data, masker[i], B, H);
      if (!ut) return;
      deler[d.navn] = ut;
      if (d.fyll) {
        // Én farge, eller flere soner [x, y, fraY]: hver sone fyller fra sin rad og ned (himmel over veien, vei under).
        const soner = Array.isArray(d.fyll[0]) ? d.fyll : [d.fyll];
        for (const [x, y, fraY = 0] of soner) {
          const p = (Math.round(y * 2) * B + Math.round(x * 2)) * 4;
          const farge = [0, 1, 2].map((k) => Math.round(samlet.data[p + k] * (d.mork ?? 1)));
          fyllHull(bunn.data, masker[i], farge, Math.round(fraY * 2) * B);
        }
      } else {
        for (let q = 0; q < rundt.length; q++) if (masker[i][q]) rundt[q] = 1;
      }
    });
    fyllHullRundt(bunn.data, rundt, B, H, blekkMaske(linjeData, B, H));
    return { bunn, deler };
  }

  // Legger bunnen (tegningen med hull), delene og effektene i laget og starter bevegelsene.
  function visDeler(anim, { bunn, deler }) {
    const bunnLag = document.createElement('div');
    bunnLag.className = 'lag';
    bunnLag.dataset.lag = 'bunn';
    const bunnLerret = lerretMed(bunn);
    Object.assign(bunnLerret.style, { left: '0', top: '0', width: '100%', height: '100%' });
    bunnLag.append(bunnLerret);
    lag.append(bunnLag);
    const delLag = {};
    for (const l of anim.lag) {
      if (l.alt) {
        // Hele feiringslaget (bunn og deler) beveger seg, f.eks. rister. Gjennomsikten styres av den felles feiringen.
        lag.style.transformOrigin = opphav(l.senter ?? [400, 300]);
        const start = l.start ?? 0;
        animer(lag, tilKeyframes(l.steg).map(({ opacity, ...k }) => k), {
          delay: start, duration: l.lengde ?? anim.varighet - start, iterations: l.gjenta ?? 1,
        });
        continue;
      }
      const el = document.createElement('div');
      el.className = 'lag';
      if (l.del) {
        const ut = deler[l.del];
        if (!ut) continue;
        el.dataset.del = l.del;
        const c = lerretMed(new ImageData(ut.data, ut.b, ut.h));
        Object.assign(c.style, {
          left: `${(ut.x / B) * 100}%`, top: `${(ut.y / H) * 100}%`,
          width: `${(ut.b / B) * 100}%`, height: `${(ut.h / H) * 100}%`,
        });
        el.append(c);
        delLag[l.del] = el;
      } else {
        el.dataset.effekt = '';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 800 600');
        Object.assign(svg.style, { left: '0', top: '0', width: '100%', height: '100%', overflow: 'visible' });
        svg.innerHTML = l.effekt; // fast innhold fra animasjoner.js
        el.append(svg);
      }
      el.style.transformOrigin = opphav(l.senter ?? [400, 300]);
      ((l.forelder && delLag[l.forelder]) || lag).append(el);
      const start = l.start ?? 0;
      animer(el, tilKeyframes(l.steg), {
        delay: start, duration: l.lengde ?? anim.varighet - start, iterations: l.gjenta ?? 1,
      });
    }
    for (const { navn, ved } of anim.lyder) spill(navn, ved);
  }

  // Den felles feiringen, som starter etter start ms. Gir løftet om at hele feiringen er ferdig.
  function felles(start, stille) {
    if (!stille) {
      animer(ark, [
        { transform: 'none' },
        { transform: 'translateY(-4%) scale(1.03)', offset: 0.25, easing: 'ease-in' },
        { transform: 'translateY(0) scale(1.02, 0.97)', offset: 0.5 },
        { transform: 'translateY(-1.5%) scale(1)', offset: 0.72 },
        { transform: 'none' },
      ], { delay: start, duration: 700, easing: 'ease-out', fill: 'none' });
    }
    stjerner(start, stille);
    spill('glad', start);
    const slutt = start + FELLES_MS;
    return animer(lag, [
      { opacity: 1 },
      { opacity: 1, offset: (slutt - UTTONING_MS) / slutt },
      { opacity: 0 },
    ], { duration: slutt }).finished;
  }

  async function start(id) {
    if (lag) return;
    const mitt = ++nr;
    lag = document.createElement('div');
    lag.id = 'feiring';
    lag.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      stopp();
    });
    ark.append(lag);
    const stille = rolig();
    const anim = stille ? null : ANIMASJONER[id];
    let egen = 0;
    if (anim) {
      let bygget = null;
      try {
        bygget = await byggDeler(anim);
      } catch {
        bygget = null; // da blir det bare den felles feiringen
      }
      if (mitt !== nr) return; // stoppet mens delene ble laget
      if (bygget) {
        visDeler(anim, bygget);
        egen = anim.varighet;
      }
    }
    try {
      await felles(egen, stille);
    } catch {
      return; // avbrutt
    }
    if (mitt === nr) rydd();
  }

  return {
    start,
    stopp,
    get aktiv() { return lag !== null; },
  };
}
