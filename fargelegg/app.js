// Starter appen og bytter mellom forsiden og tegneskjermen ut fra #id i adressen.
import { TEGNINGER } from './katalog.js';
import { lagForside } from './forside.js';
import { lagTegneskjerm } from './tegneskjerm.js';

// Safari på iPad: hindre at to fingre zoomer siden.
document.addEventListener('gesturestart', (e) => e.preventDefault());

const forside = lagForside(document.getElementById('forside'), {
  onApne: (id) => { location.hash = id; },
});

const tegneskjerm = lagTegneskjerm(document.getElementById('tegneskjerm'), {
  onHjem: () => { location.hash = ''; },
});

function gjeldendeId() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return '';
  }
}

function vis() {
  const id = gjeldendeId();
  if (TEGNINGER.some((t) => t.id === id)) {
    forside.skjul();
    tegneskjerm.apne(id);
  } else {
    tegneskjerm.lukk();
    forside.vis();
  }
}

addEventListener('hashchange', vis);
vis();
