// Forsiden: tittel, temaknapper og tegningene i valgt tema som løse ark med tape.
import { TEMAER, TEGNINGER, tegningsfil } from './katalog.js';

const TEMA_NOKKEL = 'fargelegg-tema';
const VRI = [-2.2, 1.4, -0.8, 2, -1.6, 0.9, 1.8, -1.2];

function lesTema() {
  try {
    const t = localStorage.getItem(TEMA_NOKKEL);
    return TEMAER.some((x) => x.id === t) ? t : TEMAER[0].id;
  } catch {
    return TEMAER[0].id;
  }
}

function lagreTema(t) {
  try { localStorage.setItem(TEMA_NOKKEL, t); } catch { /* lagring sperret – greit */ }
}

export function lagForside(el, { onApne }) {
  let valgt = lesTema();
  let minier = new Map(); // id -> URL til fargelagt miniatyr

  el.innerHTML = `
    <header>
      <h1 class="tittel">Fargelegg</h1>
      <svg class="tittel-strek" viewBox="0 0 300 22" aria-hidden="true">
        <path d="M6 14 C60 4 110 18 160 10 S250 6 294 12" fill="none" stroke="#FFD21F" stroke-width="7" stroke-linecap="round"/>
      </svg>
    </header>
    <nav class="temaer" aria-label="Temaer"></nav>
    <div class="flisene"></div>`;
  const nav = el.querySelector('.temaer');
  const flisene = el.querySelector('.flisene');

  for (const tema of TEMAER) {
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'tema';
    k.dataset.tema = tema.id;
    k.setAttribute('aria-label', tema.navn);
    k.textContent = tema.ikon;
    k.addEventListener('click', () => {
      valgt = tema.id;
      lagreTema(valgt);
      tegn();
      el.scrollTo({ top: 0 });
    });
    nav.append(k);
  }

  function tegn() {
    for (const k of nav.children) k.setAttribute('aria-pressed', String(k.dataset.tema === valgt));
    flisene.replaceChildren();
    const liste = TEGNINGER.filter((t) => t.tema === valgt);
    if (liste.length === 0) {
      const tomt = document.createElement('div');
      tomt.className = 'tomt';
      tomt.textContent = '🖍️';
      flisene.append(tomt);
      return;
    }
    liste.forEach((t, i) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'flis';
      k.dataset.id = t.id;
      k.setAttribute('aria-label', `Tegning ${t.id}`);
      k.style.setProperty('--vri', `${VRI[i % VRI.length]}deg`);
      k.style.setProperty('--tapevri', `${-VRI[(i + 3) % VRI.length] * 1.5}deg`);
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.src = minier.get(t.id) ?? tegningsfil(t.id);
      const tape = document.createElement('span');
      tape.className = 'tape';
      k.append(img, tape);
      k.addEventListener('click', () => onApne(t.id));
      flisene.append(k);
    });
  }

  return {
    vis() {
      el.hidden = false;
      tegn();
    },
    skjul() {
      el.hidden = true;
    },
    settMinier(kart) {
      minier = kart;
      if (!el.hidden) tegn();
    },
  };
}
