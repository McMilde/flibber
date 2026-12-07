// Lydene i feiringen lages i appen med Web Audio, uten lydfiler.
// lasOpp() må kalles direkte i trykket på stjerneknappen, ellers slipper ikke iPaden lyden ut.
// Alt her er pynt: mangler lyd i nettleseren, skjer det bare ingenting.

let ctx = null;
let hoved = null;

export function lasOpp() {
  if (!ctx) {
    const Kontekst = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Kontekst) return;
    try { ctx = new Kontekst(); } catch { ctx = null; return; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

// En tone som tones inn og ut. Frekvensen kan gli til tilF.
function tone(c, ut, { f, t, lengde, type = 'sine', volum = 0.5, tilF = null, angrep = 0.01 }) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (tilF) o.frequency.exponentialRampToValueAtTime(tilF, t + lengde);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volum, t + angrep);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
  o.connect(g).connect(ut);
  o.start(t);
  o.stop(t + lengde + 0.05);
}

const LYDFUNKSJONER = {
  // Glad: en stigende durtreklang og litt glitter.
  glad(c, ut, t) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(c, ut, { f, t: t + i * 0.09, lengde: 0.4, type: 'triangle', volum: 0.5 }));
    [1568, 2093, 2637].forEach((f, i) =>
      tone(c, ut, { f, t: t + 0.42 + i * 0.07, lengde: 0.3, volum: 0.14 }));
  },
};

export const LYDER = Object.keys(LYDFUNKSJONER);

export function spill(navn, forsinkelseMs = 0) {
  const lag = LYDFUNKSJONER[navn];
  if (!ctx || !lag) return;
  try {
    if (!hoved) {
      hoved = ctx.createGain();
      hoved.gain.value = 0.35;
      hoved.connect(ctx.destination);
    }
    lag(ctx, hoved, ctx.currentTime + forsinkelseMs / 1000);
  } catch {
    // lyd er pynt
  }
}

// Stopper alle lyder som spilles eller venter (når feiringen avbrytes).
export function stoppAlle() {
  if (!hoved) return;
  try {
    hoved.gain.setValueAtTime(0, ctx.currentTime);
    hoved.disconnect();
  } catch {
    // allerede koblet fra
  }
  hoved = null;
}
