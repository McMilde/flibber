// Feiringen når gutten trykker på stjerneknappen: arket hopper, stjerner drysser og en glad lyd spilles.
// Alt skjer i et eget lag (#feiring) oppå arket. Malingen hans røres aldri.
// Et trykk på arket under feiringen hopper over resten.
import { spill, stoppAlle } from './lyder.js';

export const FELLES_MS = 1300;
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

export function lagFeiring({ ark }) {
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

  async function start() {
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
    try {
      await felles(0, rolig());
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
