import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lagRegioner, finnEtikett, fyll } from '../../fargelegg/regioner.js';

// Hvitt, ugjennomsiktig ark (RGBA).
function ark(b, h) {
  return new Uint8ClampedArray(b * h * 4).fill(255);
}

function svart(d, b, x, y) {
  const i = (y * b + x) * 4;
  d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255;
}

// Svart ramme fra (x0,y0) til (x1,y1), begge med. Med hull blir det en åpning i toppkanten ved x = 19..20.
function firkant(d, b, x0, y0, x1, y1, t, hull = false) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const kant = x < x0 + t || x > x1 - t || y < y0 + t || y > y1 - t;
      if (!kant) continue;
      if (hull && y < y0 + t && (x === 19 || x === 20)) continue;
      svart(d, b, x, y);
    }
  }
}

const e = (reg, x, y) => reg.etikett[y * reg.bredde + x];
const px = (m, b, x, y) => Array.from(m.slice((y * b + x) * 4, (y * b + x) * 4 + 4));

function settPx(m, b, x, y, rgba) {
  m.set(rgba, (y * b + x) * 4);
}

test('kvadrat gir to regioner', () => {
  const d = ark(40, 40);
  firkant(d, 40, 10, 10, 30, 30, 2);
  const reg = lagRegioner(d, 40, 40, 0);
  assert.equal(reg.antall, 2);
  assert.ok(e(reg, 20, 20) > 0 && e(reg, 2, 2) > 0);
  assert.notEqual(e(reg, 20, 20), e(reg, 2, 2));
});

test('hull i streken gir én region', () => {
  const d = ark(40, 40);
  firkant(d, 40, 10, 10, 30, 30, 2, true);
  const reg = lagRegioner(d, 40, 40, 0);
  assert.equal(reg.antall, 1);
});

test('gjennomsiktig teller som hvitt', () => {
  const d = new Uint8ClampedArray(30 * 30 * 4); // alt er 0, også alfa
  const reg = lagRegioner(d, 30, 30, 0);
  assert.equal(reg.antall, 1);
});

test('vekst gir linjepiksler etikett fra nærmeste side', () => {
  const d = ark(50, 50);
  firkant(d, 50, 10, 10, 40, 40, 6);
  const reg = lagRegioner(d, 50, 50, 2);
  assert.equal(e(reg, 10, 25), e(reg, 2, 25), 'ytterste linjepiksel tilhører utsiden');
  assert.equal(e(reg, 15, 25), e(reg, 25, 25), 'innerste linjepiksel tilhører innsiden');
  assert.equal(e(reg, 12, 25), 0);
  assert.equal(e(reg, 13, 25), 0);
});

test('finnEtikett på dyp strek finner nærmeste felt', () => {
  const d = ark(50, 50);
  firkant(d, 50, 10, 10, 40, 40, 6);
  const reg = lagRegioner(d, 50, 50, 0);
  const funn = finnEtikett(reg, 12, 25, 12);
  assert.ok(funn.etikett > 0);
  assert.equal(reg.etikett[funn.y * 50 + funn.x], funn.etikett);

  const helsvart = new Uint8ClampedArray(60 * 60 * 4);
  for (let i = 3; i < helsvart.length; i += 4) helsvart[i] = 255;
  const reg2 = lagRegioner(helsvart, 60, 60, 0);
  assert.equal(finnEtikett(reg2, 30, 30, 12).etikett, 0);
});

function kvadratMedMaling() {
  const d = ark(40, 40);
  firkant(d, 40, 10, 10, 30, 30, 2);
  const reg = lagRegioner(d, 40, 40);
  const maling = new Uint8ClampedArray(40 * 40 * 4);
  return { reg, maling };
}

test('fyll farger hele feltet og bare det', () => {
  const { reg, maling } = kvadratMedMaling();
  const boks = fyll(reg, maling, 20, 20, [255, 0, 0]);
  for (let y = 12; y <= 28; y++) {
    for (let x = 12; x <= 28; x++) assert.deepEqual(px(maling, 40, x, y), [255, 0, 0, 255], `(${x},${y})`);
  }
  assert.equal(px(maling, 40, 2, 2)[3], 0);
  assert.ok(boks.x <= 12 && boks.y <= 12 && boks.x + boks.b - 1 >= 28 && boks.y + boks.h - 1 >= 28);
  assert.ok(boks.x >= 10 && boks.y >= 10 && boks.x + boks.b - 1 <= 30 && boks.y + boks.h - 1 <= 30);
});

test('fyll med samme farge to ganger gir null', () => {
  const { reg, maling } = kvadratMedMaling();
  assert.ok(fyll(reg, maling, 20, 20, [255, 0, 0]));
  assert.equal(fyll(reg, maling, 20, 20, [255, 0, 0]), null);
});

test('fyll beholder en malt flekk med annen farge', () => {
  const { reg, maling } = kvadratMedMaling();
  for (let y = 18; y <= 21; y++) for (let x = 18; x <= 21; x++) settPx(maling, 40, x, y, [0, 0, 255, 255]);
  fyll(reg, maling, 14, 14, [255, 0, 0]);
  assert.deepEqual(px(maling, 40, 19, 19), [0, 0, 255, 255]);
  assert.deepEqual(px(maling, 40, 14, 14), [255, 0, 0, 255]);
});

test('fyll på malt område bytter fargen på det som henger sammen', () => {
  const { reg, maling } = kvadratMedMaling();
  fyll(reg, maling, 20, 20, [255, 0, 0]);
  fyll(reg, maling, 20, 20, [0, 255, 0]);
  for (const [x, y] of [[12, 12], [28, 28], [20, 20]]) assert.deepEqual(px(maling, 40, x, y), [0, 255, 0, 255]);
});

test('halvgjennomsiktig kant blandes med fyllfargen', () => {
  const { reg, maling } = kvadratMedMaling();
  for (let y = 18; y <= 21; y++) for (let x = 18; x <= 21; x++) settPx(maling, 40, x, y, [0, 0, 255, 255]);
  settPx(maling, 40, 17, 19, [0, 0, 255, 128]);
  fyll(reg, maling, 14, 14, [255, 0, 0]);
  const [r, , b, a] = px(maling, 40, 17, 19);
  assert.equal(a, 255);
  assert.ok(r > 100 && b > 100, `blanding var ${r},${b}`);
});
