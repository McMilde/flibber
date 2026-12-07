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

// Støy (fast frø, så lyden er lik hver gang) til sus, jubel, vann og ild.
let stoy = null;
function stoybuffer(c) {
  if (stoy && stoy.sampleRate === c.sampleRate) return stoy;
  const n = Math.floor(c.sampleRate * 2);
  stoy = c.createBuffer(1, n, c.sampleRate);
  const d = stoy.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    d[i] = (s / 2147483647) * 2 - 1;
  }
  return stoy;
}

// Støy gjennom et filter. kurve: [[sekunder, volum], …]; tones ut til slutt.
function sus(c, ut, { t, lengde, type = 'bandpass', f = 1000, tilF = null, q = 1, kurve }) {
  const kilde = c.createBufferSource();
  kilde.buffer = stoybuffer(c);
  kilde.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(f, t);
  filter.Q.value = q;
  if (tilF) filter.frequency.exponentialRampToValueAtTime(tilF, t + lengde);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  for (const [s, v] of kurve) g.gain.linearRampToValueAtTime(v, t + s);
  g.gain.linearRampToValueAtTime(0, t + lengde);
  kilde.connect(filter).connect(g).connect(ut);
  kilde.start(t);
  kilde.stop(t + lengde + 0.05);
}

const LYDFUNKSJONER = {
  // Spark: et dumpt dunk.
  spark(c, ut, t) {
    tone(c, ut, { f: 170, tilF: 45, t, lengde: 0.2, volum: 0.9, angrep: 0.004 });
    sus(c, ut, { t, lengde: 0.06, type: 'highpass', f: 1800, kurve: [[0.004, 0.35]] });
  },
  // Jubel: publikum, to fløytestøt og en «ta-da».
  jubel(c, ut, t) {
    sus(c, ut, { t, lengde: 1.4, f: 700, q: 0.8, kurve: [[0.12, 0.55], [0.7, 0.6], [1.1, 0.3]] });
    sus(c, ut, { t: t + 0.05, lengde: 1.3, f: 1500, q: 1.2, kurve: [[0.15, 0.3], [0.8, 0.3]] });
    tone(c, ut, { f: 2600, t: t + 0.05, lengde: 0.16, volum: 0.22 });
    tone(c, ut, { f: 2600, t: t + 0.28, lengde: 0.3, volum: 0.22 });
    tone(c, ut, { f: 783.99, t: t + 0.15, lengde: 0.14, type: 'triangle', volum: 0.4 });
    tone(c, ut, { f: 1046.5, t: t + 0.3, lengde: 0.45, type: 'triangle', volum: 0.45 });
  },
  // Brøl: morsomt, ikke skummelt. En litt lys, vaklende «RAAAH» som stiger og faller.
  brol(c, ut, t) {
    const lengde = 1.25;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.linearRampToValueAtTime(1600, t + 0.3);
    filter.frequency.linearRampToValueAtTime(700, t + lengde);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.7, t + 0.08);
    g.gain.setValueAtTime(0.7, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
    filter.connect(g).connect(ut);
    const vibrato = c.createOscillator();
    const dybde = c.createGain();
    vibrato.frequency.value = 17;
    dybde.gain.value = 22;
    vibrato.connect(dybde);
    for (const [type, avvik] of [['sawtooth', 0], ['square', 7]]) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(210 + avvik, t);
      o.frequency.linearRampToValueAtTime(320 + avvik, t + 0.28);
      o.frequency.exponentialRampToValueAtTime(160 + avvik, t + lengde);
      dybde.connect(o.frequency);
      const v = c.createGain();
      v.gain.value = type === 'square' ? 0.25 : 0.5;
      o.connect(v).connect(filter);
      o.start(t);
      o.stop(t + lengde + 0.05);
    }
    vibrato.start(t);
    vibrato.stop(t + lengde + 0.05);
    sus(c, ut, { t, lengde, f: 500, q: 0.9, kurve: [[0.1, 0.35], [0.9, 0.3]] });
  },
  // Rakett: dyp rumling mens den rister, et sus som stiger når den skytes opp, og et mykere sus ned igjen.
  rakett(c, ut, t) {
    sus(c, ut, { t, lengde: 0.8, type: 'lowpass', f: 180, q: 0.7, kurve: [[0.1, 0.9], [0.7, 0.9]] });
    tone(c, ut, { f: 55, tilF: 70, t, lengde: 0.75, type: 'sawtooth', volum: 0.25 });
    sus(c, ut, { t: t + 0.65, lengde: 0.95, f: 400, tilF: 3200, q: 1.2, kurve: [[0.15, 0.9], [0.6, 0.5]] });
    sus(c, ut, { t: t + 1.6, lengde: 0.85, f: 2200, tilF: 500, q: 1, kurve: [[0.3, 0.35], [0.7, 0.25]] });
    tone(c, ut, { f: 120, tilF: 50, t: t + 2.38, lengde: 0.18, volum: 0.6, angrep: 0.005 });
  },
  // Motor: en brummende motor som turtes opp og forsvinner (vroom!).
  motor(c, ut, t) {
    const lengde = 1.2;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, t);
    filter.frequency.linearRampToValueAtTime(1500, t + 0.6);
    filter.frequency.linearRampToValueAtTime(600, t + lengde);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
    g.gain.linearRampToValueAtTime(0.75, t + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
    filter.connect(g).connect(ut);
    const brum = c.createOscillator();
    const dybde = c.createGain();
    brum.frequency.setValueAtTime(18, t);
    brum.frequency.linearRampToValueAtTime(40, t + 0.6);
    dybde.gain.value = 12;
    brum.connect(dybde);
    for (const [type, gang, volum] of [['sawtooth', 1, 0.5], ['square', 2.01, 0.18]]) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(62 * gang, t);
      o.frequency.linearRampToValueAtTime(80 * gang, t + 0.25);
      o.frequency.exponentialRampToValueAtTime(190 * gang, t + 0.75);
      o.frequency.exponentialRampToValueAtTime(150 * gang, t + lengde);
      dybde.connect(o.frequency);
      const v = c.createGain();
      v.gain.value = volum;
      o.connect(v).connect(filter);
      o.start(t);
      o.stop(t + lengde + 0.05);
    }
    brum.start(t);
    brum.stop(t + lengde + 0.05);
  },
  // Sprett: et tungt dunk i bakken og en liten «boing».
  sprett(c, ut, t) {
    tone(c, ut, { f: 110, tilF: 38, t, lengde: 0.3, volum: 0.9, angrep: 0.004 });
    sus(c, ut, { t, lengde: 0.25, type: 'lowpass', f: 400, q: 0.7, kurve: [[0.01, 0.8], [0.08, 0.3]] });
    tone(c, ut, { f: 260, tilF: 520, t: t + 0.04, lengde: 0.28, volum: 0.25 });
  },
  // Sirene: «ba-bu, ba-bu» med to toner.
  sirene(c, ut, t) {
    for (let i = 0; i < 6; i++) {
      const f = i % 2 ? 587 : 440;
      for (const [type, volum] of [['triangle', 0.45], ['square', 0.07]]) {
        tone(c, ut, { f, t: t + i * 0.36, lengde: 0.34, type, volum, angrep: 0.02 });
      }
    }
  },
  // Robot: bip-bop-pip og en liten servosurr når armen vinker.
  robot(c, ut, t) {
    [880, 660, 1175, 784, 1319, 988, 1568, 740].forEach((f, i) =>
      tone(c, ut, { f, t: t + i * 0.13, lengde: 0.1, type: 'square', volum: 0.16, angrep: 0.005 }));
    tone(c, ut, { f: 300, tilF: 900, t: t + 1.15, lengde: 0.35, type: 'sawtooth', volum: 0.12 });
    tone(c, ut, { f: 900, tilF: 300, t: t + 1.55, lengde: 0.35, type: 'sawtooth', volum: 0.12 });
  },
  // Ild: et stort «fwoosh» med knitring.
  ild(c, ut, t) {
    sus(c, ut, { t, lengde: 1.3, f: 300, tilF: 1400, q: 0.8, kurve: [[0.12, 0.9], [0.9, 0.7]] });
    sus(c, ut, { t, lengde: 1.3, type: 'lowpass', f: 160, q: 0.7, kurve: [[0.1, 0.6], [1, 0.4]] });
    let s = 9;
    const tilf = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 12; i++) {
      sus(c, ut, { t: t + 0.1 + tilf() * 1.1, lengde: 0.03, type: 'highpass', f: 3000, kurve: [[0.003, 0.5]] });
    }
  },
  // Vannsprut: sprut fra blåsehullet i støt, og små bobleplopp.
  vannsprut(c, ut, t) {
    for (const s of [0, 0.3, 0.6]) {
      sus(c, ut, { t: t + s, lengde: 0.35, type: 'highpass', f: 1800, tilF: 900, kurve: [[0.02, 0.7], [0.15, 0.4]] });
    }
    [0.2, 0.45, 0.7, 0.95, 1.2].forEach((s, i) =>
      tone(c, ut, { f: 500 + i * 90, tilF: 1100 + i * 120, t: t + s, lengde: 0.08, volum: 0.3, angrep: 0.005 }));
  },
  // Bjeller: dingle-dingle gjennom hele turen.
  bjeller(c, ut, t) {
    let s = 3;
    const tilf = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 20; i++) {
      const start = t + i * 0.12 + tilf() * 0.03;
      const grunn = 2300 + tilf() * 500;
      for (const [gang, volum] of [[1, 0.18], [1.47, 0.1], [2.09, 0.06]]) {
        tone(c, ut, { f: grunn * gang, t: start, lengde: 0.22, volum, angrep: 0.003 });
      }
    }
  },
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
