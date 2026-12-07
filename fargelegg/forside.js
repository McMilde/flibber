// Forsiden: tittel, temaknapper og tegningene i valgt tema som løse ark med tape.
// I Tegn selv kommer først et ark med pluss (nytt ark), så arkene barnet har tegnet på, nyeste først.
import { TEMAER, TEGNINGER, tegningsfil, nyttArkId, egneArk } from './katalog.js';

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
    let liste = TEGNINGER.filter((t) => t.tema === valgt).map((t) => t.id);
    if (valgt === 'tegn-selv') {
      liste = [...egneArk(minier.keys()), ...liste];
      flisene.append(nyttArkKnapp());
    }
    if (liste.length === 0) {
      const tomt = document.createElement('div');
      tomt.className = 'tomt';
      tomt.textContent = '🖍️';
      flisene.append(tomt);
      return;
    }
    liste.forEach((id, i) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'flis';
      k.dataset.id = id;
      k.setAttribute('aria-label', `Tegning ${id}`);
      k.style.setProperty('--vri', `${VRI[i % VRI.length]}deg`);
      k.style.setProperty('--tapevri', `${-VRI[(i + 3) % VRI.length] * 1.5}deg`);
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.src = minier.get(id) ?? tegningsfil(id);
      const tape = document.createElement('span');
      tape.className = 'tape';
      k.append(img, tape);
      k.addEventListener('click', () => onApne(id));
      flisene.append(k);
    });
  }

  function nyttArkKnapp() {
    const k = document.createElement('button');
    k.type = 'button';
    k.id = 'nytt-ark';
    k.className = 'flis nytt-ark';
    k.setAttribute('aria-label', 'Nytt ark');
    k.style.setProperty('--vri', '-1.4deg');
    k.style.setProperty('--tapevri', '2.5deg');
    k.innerHTML = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="34" fill="#FFD21F"/>
        <path d="M50 32 V68 M32 50 H68" fill="none" stroke="#1D2B64" stroke-width="10" stroke-linecap="round"/>
      </svg>
      <span class="tape"></span>`;
    k.addEventListener('click', () => onApne(nyttArkId()));
    return k;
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
