// Fargene i appen: fargestiftraden og den store regnbueflaten.

export const FARGESTIFTER = [
  '#E53935', // rød
  '#FF7F27', // oransje
  '#FFD21F', // gul
  '#8BD346', // lysegrønn
  '#2E9E44', // grønn
  '#5BC8F5', // lyseblå
  '#1F5FD6', // blå
  '#7B3FC6', // lilla
  '#FF6FB5', // rosa
  '#8B5A2B', // brun
  '#F6C9A0', // lys hud
  '#C68642', // mørkere hud
  '#9AA0A6', // grå
  '#222222', // svart
  '#FFFFFF', // hvit
];

const hex2 = (v) => Math.round(v * 255).toString(16).padStart(2, '0');

function hslTilHex(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return `#${hex2(f(0))}${hex2(f(8))}${hex2(f(4))}`;
}

// u = 0..1 bortover (fargetone), v = 0..1 nedover (fra lys til mørk).
export function fargeFraFlate(u, v) {
  return hslTilHex((u * 360) % 360, 1, (95 - v * 85) / 100);
}

export function graFraFlate(v) {
  return hslTilHex(0, 0, 1 - v);
}

// Regnbueflaten: fargetoner på de første 85 %, en gråstripe til høyre.
export function fargeIFlate(u, v) {
  return u < 0.85 ? fargeFraFlate(u / 0.85, v) : graFraFlate(v);
}

export function hexTilRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
