// Malingslerretet: pensel, tusj, viskelær, fyllbøtte, tøm og angre.
// Alle koordinater er lerretskoordinater (1600×1200).
import { lagRegioner, fyll } from './regioner.js';
import { Angrestakk } from './angrestakk.js';
import { hexTilRgb } from './farger.js';

export const BREDDE = 1600;
export const HOYDE = 1200;
export const STORRELSER = [10, 24, 48, 96];

function lastBilde(url) {
  return new Promise((ok, feil) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => feil(new Error(`kunne ikke laste ${url}`));
    img.src = url;
  });
}

async function lagRegionkart(svgUrl) {
  const img = await lastBilde(svgUrl);
  const c = document.createElement('canvas');
  c.width = BREDDE;
  c.height = HOYDE;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, BREDDE, HOYDE);
  ctx.drawImage(img, 0, 0, BREDDE, HOYDE);
  return lagRegioner(ctx.getImageData(0, 0, BREDDE, HOYDE).data, BREDDE, HOYDE);
}

export class Tegneflate {
  constructor(maling) {
    this.maling = maling;
    this.ctx = maling.getContext('2d');
    this.skygge = document.createElement('canvas');
    this.skygge.width = BREDDE;
    this.skygge.height = HOYDE;
    this.skyggeCtx = this.skygge.getContext('2d');
    this.angrestakk = new Angrestakk();
    this.regionerKlar = Promise.resolve(null);
    this.lastet = Promise.resolve();
    this.laster = false;
    this.aapning = 0;
    this.strek = null;
    this.onendret = null;
    this._verktoy = 'pensel';
    this._farge = '#E53935';
    this._storrelse = 2;
    this._stempel = null;
  }

  set verktoy(v) { this.strekSlutt(); this._verktoy = v; }
  get verktoy() { return this._verktoy; }
  set farge(f) { this._farge = f; this._stempel = null; }
  get farge() { return this._farge; }
  set storrelse(s) { this._storrelse = s; this._stempel = null; }
  get storrelse() { return this._storrelse; }

  get kanAngre() { return this.angrestakk.antall > 0; }

  // Åpner en tegning: tømmer lerretet, lager regionkartet og legger inn lagret maling.
  // malingKilde kan være en Blob, et løfte om en Blob, eller ingenting.
  // Fyllbøtta venter til både regionkartet og den lagrede malingen er på plass.
  apne(svgUrl, malingKilde) {
    const nr = ++this.aapning;
    this.strek = null;
    this.laster = true;
    this.ctx.clearRect(0, 0, BREDDE, HOYDE);
    this.skyggeCtx.clearRect(0, 0, BREDDE, HOYDE);
    this.angrestakk.tom();
    const lastet = (async () => {
      let blob;
      try { blob = await malingKilde; } catch { blob = undefined; }
      if (blob && nr === this.aapning) {
        try {
          const url = URL.createObjectURL(blob);
          const img = await lastBilde(url);
          URL.revokeObjectURL(url);
          if (nr === this.aapning) {
            this.ctx.drawImage(img, 0, 0, BREDDE, HOYDE);
            this.skyggeCtx.drawImage(img, 0, 0, BREDDE, HOYDE);
          }
        } catch {
          // ødelagt lagret bilde: start med tomt ark
        }
      }
      if (nr === this.aapning) {
        this.laster = false;
        this.onendret?.(null);
      }
    })();
    const kart = lagRegionkart(svgUrl).catch(() => null);
    this.regionerKlar = Promise.all([kart, lastet]).then(([reg]) => reg);
    this.lastet = lastet;
    return lastet;
  }

  // ---------- streker ----------

  strekStart(x, y) {
    if (this._verktoy === 'fyll' || this.laster) return;
    const r = STORRELSER[this._storrelse] / 2;
    this.strek = { x, y, minx: x - r, miny: y - r, maxx: x + r, maxy: y + r, rest: 0 };
    this._tegnSegment(x, y, x, y);
  }

  strekFortsett(x, y) {
    const s = this.strek;
    if (!s) return;
    const r = STORRELSER[this._storrelse] / 2;
    this._tegnSegment(s.x, s.y, x, y);
    s.x = x;
    s.y = y;
    s.minx = Math.min(s.minx, x - r);
    s.miny = Math.min(s.miny, y - r);
    s.maxx = Math.max(s.maxx, x + r);
    s.maxy = Math.max(s.maxy, y + r);
  }

  strekSlutt() {
    const s = this.strek;
    if (!s) return;
    this.strek = null;
    this._fullfor({ x: s.minx - 2, y: s.miny - 2, b: s.maxx - s.minx + 4, h: s.maxy - s.miny + 4 });
  }

  _tegnSegment(x0, y0, x1, y1) {
    const ctx = this.ctx;
    const d = STORRELSER[this._storrelse];
    if (this._verktoy === 'pensel') {
      const stempel = this._lagStempel();
      const r = stempel.width / 2;
      const avstand = Math.max(1, (d / 2) * 0.25);
      const lengde = Math.hypot(x1 - x0, y1 - y0);
      if (lengde === 0) {
        ctx.drawImage(stempel, x0 - r, y0 - r);
        return;
      }
      let t = this.strek.rest;
      while (t <= lengde) {
        const f = t / lengde;
        ctx.drawImage(stempel, x0 + (x1 - x0) * f - r, y0 + (y1 - y0) * f - r);
        t += avstand;
      }
      this.strek.rest = t - lengde;
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = this._verktoy === 'visk' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = this._farge;
    ctx.fillStyle = this._farge;
    ctx.lineWidth = d;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (x0 === x1 && y0 === y1) {
      ctx.arc(x0, y0, d / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Et rundt penselstempel: helt dekkende i midten og myk kant ytterst.
  _lagStempel() {
    if (this._stempel) return this._stempel;
    const d = STORRELSER[this._storrelse];
    const r = d / 2;
    const myk = Math.min(4, r * 0.3);
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(d) + 2;
    const ctx = c.getContext('2d');
    const m = c.width / 2;
    const [rr, gg, bb] = hexTilRgb(this._farge);
    const g = ctx.createRadialGradient(m, m, 0, m, m, r);
    g.addColorStop(0, `rgba(${rr},${gg},${bb},1)`);
    g.addColorStop(Math.max(0, (r - myk) / r), `rgba(${rr},${gg},${bb},1)`);
    g.addColorStop(1, `rgba(${rr},${gg},${bb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = this._farge; // helt nøyaktig farge i midten
    ctx.beginPath();
    ctx.arc(m, m, Math.max(0.5, r - myk), 0, Math.PI * 2);
    ctx.fill();
    this._stempel = c;
    return c;
  }

  // ---------- fyll, tøm og angre ----------

  async fyllVed(x, y) {
    const nr = this.aapning;
    const farge = this._farge;
    const reg = await this.regionerKlar;
    if (!reg || nr !== this.aapning) return;
    const bilde = this.ctx.getImageData(0, 0, BREDDE, HOYDE);
    const boks = fyll(reg, bilde.data, x, y, hexTilRgb(farge));
    if (!boks) return;
    this.ctx.putImageData(bilde, 0, 0, boks.x, boks.y, boks.b, boks.h);
    this._fullfor(boks);
  }

  tom() {
    this.strek = null;
    this.ctx.clearRect(0, 0, BREDDE, HOYDE);
    this._fullfor({ x: 0, y: 0, b: BREDDE, h: HOYDE });
  }

  angre() {
    if (this.strek) return false;
    const steg = this.angrestakk.ta();
    if (!steg) return false;
    this.ctx.putImageData(steg.bilde, steg.x, steg.y);
    this.skyggeCtx.putImageData(steg.bilde, steg.x, steg.y);
    this.onendret?.({ x: steg.x, y: steg.y, b: steg.bilde.width, h: steg.bilde.height });
    return true;
  }

  erTom() {
    const d = this.ctx.getImageData(0, 0, BREDDE, HOYDE).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] !== 0) return false;
    return true;
  }

  // Etter hver handling: husk hvordan utsnittet så ut før (fra skyggekopien), og oppdater kopien.
  _fullfor(boks) {
    const x = Math.max(0, Math.floor(boks.x));
    const y = Math.max(0, Math.floor(boks.y));
    const b = Math.min(BREDDE, Math.ceil(boks.x + boks.b)) - x;
    const h = Math.min(HOYDE, Math.ceil(boks.y + boks.h)) - y;
    if (b <= 0 || h <= 0) return;
    this.angrestakk.legg({ x, y, bilde: this.skyggeCtx.getImageData(x, y, b, h) });
    this.skyggeCtx.clearRect(x, y, b, h);
    this.skyggeCtx.drawImage(this.maling, x, y, b, h, x, y, b, h);
    this.onendret?.({ x, y, b, h });
  }
}
