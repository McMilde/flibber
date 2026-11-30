// Rampenisse generator – det som skjer på siden.
import { lagTrekker } from './trekk.js';
import { STREKER, finnStrek } from './streker.js';
import { SCENER, SYMBOLER } from './tegninger/index.js';

const $ = (id) => document.getElementById(id);

function hentLager() {
  try {
    const lager = window.localStorage;
    const test = '__rampenisse_test';
    lager.setItem(test, '1');
    lager.removeItem(test);
    return lager;
  } catch {
    return null; // Lagring blokkert – generatoren virker, men husker ikke mellom besøk.
  }
}

const trekker = lagTrekker(STREKER.map((s) => s.id), hentLager());

// ---------- Meldinger ----------

let meldingTidtaker;
function visMelding(tekst, varighet = 4000) {
  clearTimeout(meldingTidtaker);
  $('melding').textContent = tekst;
  if (varighet) meldingTidtaker = setTimeout(() => { $('melding').textContent = ''; }, varighet);
}

function tomMelding() {
  clearTimeout(meldingTidtaker);
  $('melding').textContent = '';
}

// ---------- Vise en strek ----------

function fyllListe(liste, punkter) {
  liste.replaceChildren(...punkter.map((tekst) => {
    const li = document.createElement('li');
    li.textContent = tekst;
    return li;
  }));
}

function lenkeTil(id) {
  return `${location.origin}${location.pathname}#${id}`;
}

function spillAnimasjon() {
  const ramme = $('kort-ramme');
  ramme.classList.remove('ny');
  void ramme.offsetWidth; // start animasjonen på nytt
  ramme.classList.add('ny');
}

function visStrek(strek) {
  const seksjon = $('strek');
  seksjon.dataset.id = strek.id;
  $('strek-tittel').textContent = strek.tittel;
  $('kunngjoring').textContent = `Ny rampestrek: ${strek.tittel}`;
  $('strek-hva').textContent = strek.hva;

  const merker = [];
  if (strek.startForLeggetid) merker.push('Start før leggetid');
  if (!strek.nissefigur) merker.push('Uten nissefigur');
  if (strek.rot === 'litt') merker.push('Litt rot');
  fyllListe($('merker'), merker);
  $('merker').hidden = merker.length === 0;

  fyllListe($('trenger'), strek.trenger);
  fyllListe($('steg'), strek.steg);

  $('lapp-tekst').textContent = strek.lapp ?? '';
  $('lapp-boks').hidden = !strek.lapp;

  const figur = $('tegning');
  const scene = strek.tegning ? SCENER[strek.id] : undefined;
  if (scene) {
    const svg = figur.querySelector('svg');
    svg.innerHTML = scene; // egne tegninger, ikke tekst fra brukere
    svg.setAttribute('aria-label', `Tegning: ${strek.tittel}`);
    figur.hidden = false;
  } else {
    figur.hidden = true;
  }
  $('kort-ramme').classList.toggle('med-tegning', Boolean(scene));

  $('velkomst').hidden = true;
  seksjon.hidden = false;
  history.replaceState(null, '', `#${strek.id}`);
  spillAnimasjon();
}

function generer() {
  const { id, nyRunde } = trekker.neste();
  if (nyRunde) visMelding('Du har sett alle rampestrekene! Nå begynner vi på nytt.', 5000);
  else tomMelding();
  visStrek(finnStrek(id));
  // Vis den nye streken fra toppen av kortet, med nissen som kikker over kanten.
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('kort-ramme').scrollIntoView({ block: 'start', behavior: rolig ? 'auto' : 'smooth' });
}

function visFraLenke() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return false;
  if (trekker.vis(id)) {
    visStrek(finnStrek(id));
    return true;
  }
  generer();
  visMelding('Fant ikke den rampestreken – her er en annen!', 6000);
  return true;
}

// ---------- Deling ----------

async function del() {
  const strek = finnStrek($('strek').dataset.id);
  if (!strek) return;
  const url = lenkeTil(strek.id);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: `Rampestrek: ${strek.tittel}`, text: `Idé til rampenissen: ${strek.tittel}`, url });
      return;
    } catch (feil) {
      if (feil?.name === 'AbortError') return; // brukeren angret
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    visMelding('Lenken er kopiert. Lim den inn der du vil dele den.');
  } catch {
    visMelding(`Kopier lenken: ${url}`, 10000);
  }
}

// ---------- Legg til på hjemskjermen ----------

let installerHendelse = null;

function kjorerSomApp() {
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

function plattform() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'annen';
}

async function installer() {
  if (installerHendelse) {
    installerHendelse.prompt();
    await installerHendelse.userChoice.catch(() => {});
    installerHendelse = null;
    return;
  }
  const p = plattform();
  for (const navn of ['ios', 'android', 'annen']) $(`hjelp-${navn}`).hidden = navn !== p;
  $('installer-hjelp').showModal();
}

window.addEventListener('beforeinstallprompt', (hendelse) => {
  hendelse.preventDefault();
  installerHendelse = hendelse;
});

window.addEventListener('appinstalled', () => { $('installer').hidden = true; });

// ---------- Oppstart ----------

$('tegnedeler').innerHTML = SYMBOLER;
$('antall').textContent = `Nissen har ${STREKER.length} rampestreker i sekken.`;
$('generer').addEventListener('click', generer);
$('del').addEventListener('click', del);
$('installer').addEventListener('click', installer);
$('installer').hidden = kjorerSomApp();
window.addEventListener('hashchange', visFraLenke);
visFraLenke();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    // Uten service worker virker siden fortsatt, bare ikke uten nett.
  });
}
