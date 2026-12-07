// Deler av en tegning som kan bevege seg i feiringen: masker, utklipp og hull.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  polygonMaske, velgEtiketter, strekMaske, lagDelmaske, fordel, klippUt, fyllHull, fyllHullRundt,
} from '../../fargelegg/deler.js';

// 12×8 piksler: felt 1 til venstre (x 0–4), strek i x 5–6, felt 2 til høyre (x 7–11).
function tospalte() {
  const bredde = 12;
  const hoyde = 8;
  const etikett = new Int32Array(bredde * hoyde);
  const strek = new Uint8Array(bredde * hoyde);
  for (let y = 0; y < hoyde; y++) {
    for (let x = 0; x < bredde; x++) {
      const p = y * bredde + x;
      if (x <= 4) etikett[p] = 1;
      else if (x >= 7) etikett[p] = 2;
      else strek[p] = 1;
    }
  }
  return { reg: { bredde, hoyde, etikett, antall: 2 }, strek };
}

const kolonner = (maske, bredde) => [...new Set([...maske.keys()].filter((p) => maske[p]).map((p) => p % bredde))].sort((a, b) => a - b);
const rader = (maske, bredde) => [...new Set([...maske.keys()].filter((p) => maske[p]).map((p) => Math.floor(p / bredde)))].sort((a, b) => a - b);

test('polygonMaske fyller pikslene med sentrum inni', () => {
  const m = polygonMaske([[1, 1], [4, 1], [4, 3], [1, 3]], 6, 5, 1);
  assert.equal(m.reduce((s, v) => s + v, 0), 6);
  assert.equal(m[1 * 6 + 1], 1);
  assert.equal(m[2 * 6 + 3], 1);
  assert.equal(m[3 * 6 + 1], 0);
  assert.equal(m[1 * 6 + 4], 0);
});

test('polygonMaske skalerer tegningsenheter (800 bred) til lerretet', () => {
  const m = polygonMaske([[0, 0], [400, 0], [400, 300], [0, 300]], 16, 12);
  assert.equal(m.reduce((s, v) => s + v, 0), 8 * 6);
});

test('velgEtiketter velger feltet under et punkt', () => {
  const { reg } = tospalte();
  assert.deepEqual([...velgEtiketter(reg, { punkter: [[1, 1]] }, 1)], [1]);
  assert.deepEqual([...velgEtiketter(reg, { punkter: [[9, 6]] }, 1)], [2]);
});

test('velgEtiketter tar med felt som ligger helt innenfor området', () => {
  const { reg } = tospalte();
  const innenfor = polygonMaske([[0, 0], [6, 0], [6, 8], [0, 8]], 12, 8, 1);
  assert.deepEqual([...velgEtiketter(reg, { innenfor }, 1)], [1]);
  const nesten = polygonMaske([[0, 0], [11, 0], [11, 8], [0, 8]], 12, 8, 1);
  assert.deepEqual([...velgEtiketter(reg, { innenfor: nesten }, 1)].sort(), [1]);
});

test('strekMaske finner de mørke pikslene', () => {
  const rgba = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 200, 200, 200, 255]);
  assert.deepEqual([...strekMaske(rgba, 3, 1)], [1, 0, 0]);
});

test('delmasken vokser inn i streken og to piksler til', () => {
  const { reg, strek } = tospalte();
  assert.deepEqual(kolonner(lagDelmaske(reg, strek, new Set([1]), null, 1), 12), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('delmasken stopper ved felt som ikke er strek', () => {
  const { reg, strek } = tospalte();
  assert.deepEqual(kolonner(lagDelmaske(reg, strek, new Set([1]), null, 5), 12), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
});

test('delmasken holder seg innenfor grensen', () => {
  const { reg, strek } = tospalte();
  const grense = polygonMaske([[0, 0], [12, 0], [12, 4], [0, 4]], 12, 8, 1);
  const m = lagDelmaske(reg, strek, new Set([1]), grense, 5);
  assert.deepEqual(rader(m, 12), [0, 1, 2, 3]);
});

test('ingen valgte felt gir tom maske', () => {
  const { reg, strek } = tospalte();
  assert.equal(lagDelmaske(reg, strek, new Set(), null).reduce((s, v) => s + v, 0), 0);
});

test('fordel: den siste delen vinner pikslene de deler', () => {
  const a = new Uint8Array([1, 1, 1, 0]);
  const b = new Uint8Array([0, 1, 1, 1]);
  fordel([a, b]);
  assert.deepEqual([...a], [1, 0, 0, 0]);
  assert.deepEqual([...b], [0, 1, 1, 1]);
});

test('klippUt gir den minste boksen rundt masken, gjennomsiktig utenfor', () => {
  const rgba = new Uint8ClampedArray(4 * 3 * 4);
  for (let i = 0; i < rgba.length; i++) rgba[i] = (i * 7) % 256;
  const maske = new Uint8Array(4 * 3);
  maske[1 * 4 + 1] = 1;
  maske[2 * 4 + 2] = 1;
  const ut = klippUt(rgba, maske, 4, 3);
  assert.deepEqual({ x: ut.x, y: ut.y, b: ut.b, h: ut.h }, { x: 1, y: 1, b: 2, h: 2 });
  assert.deepEqual([...ut.data.slice(0, 4)], [...rgba.slice((1 * 4 + 1) * 4, (1 * 4 + 1) * 4 + 4)]);
  assert.equal(ut.data[1 * 4 + 3], 0);           // (2,1) er utenfor masken
  assert.equal(ut.data[(1 * 2 + 0) * 4 + 3], 0);  // (1,2) er utenfor masken
  assert.deepEqual([...ut.data.slice(12, 16)], [...rgba.slice((2 * 4 + 2) * 4, (2 * 4 + 2) * 4 + 4)]);
});

test('klippUt av tom maske gir null', () => {
  assert.equal(klippUt(new Uint8ClampedArray(16), new Uint8Array(4), 2, 2), null);
});

test('fyllHull maler hullet i fargen', () => {
  const rgba = new Uint8ClampedArray(2 * 4);
  fyllHull(rgba, new Uint8Array([0, 1]), [10, 20, 30]);
  assert.deepEqual([...rgba], [0, 0, 0, 0, 10, 20, 30, 255]);
});

test('fyllHull fra en rad: bare pikslene fra og med den raden (veien under bilen)', () => {
  // 2×3 piksler, alt i masken; fra rad 1 (indeks 2) og ned
  const rgba = new Uint8ClampedArray(2 * 3 * 4);
  fyllHull(rgba, new Uint8Array([1, 1, 1, 1, 1, 1]), [10, 20, 30], 2);
  assert.deepEqual([...rgba.slice(0, 8)], [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual([...rgba.slice(8, 12)], [10, 20, 30, 255]);
  assert.deepEqual([...rgba.slice(20, 24)], [10, 20, 30, 255]);
});

// Piksler på én rad: [r, g, b] per piksel.
const rad = (...farger) => new Uint8ClampedArray(farger.flatMap((f) => [...f, 255]));
const piksel = (rgba, i) => [...rgba.slice(i * 4, i * 4 + 3)];
const RØD = [230, 40, 40];
const BLÅ = [40, 80, 230];
const SVART = [0, 0, 0];
const HVIT = [255, 255, 255];

test('fyllHullRundt fyller hullet med fargen rett utenfor, fra hver side', () => {
  const rgba = rad(RØD, HVIT, HVIT, HVIT, BLÅ);
  fyllHullRundt(rgba, new Uint8Array([0, 1, 1, 1, 0]), 5, 1);
  assert.deepEqual(piksel(rgba, 1), RØD);
  assert.deepEqual(piksel(rgba, 3), BLÅ);
  assert.ok([RØD, BLÅ].some((f) => String(f) === String(piksel(rgba, 2))));
});

test('fyllHullRundt henter ikke farge fra streker', () => {
  const rgba = rad(SVART, HVIT, HVIT, BLÅ);
  fyllHullRundt(rgba, new Uint8Array([0, 1, 1, 0]), 4, 1);
  assert.deepEqual(piksel(rgba, 1), BLÅ);
  assert.deepEqual(piksel(rgba, 2), BLÅ);
});

test('fyllHullRundt bruker hvitt når det bare er streker rundt', () => {
  const rgba = rad(SVART, RØD, SVART);
  fyllHullRundt(rgba, new Uint8Array([0, 1, 0]), 3, 1);
  assert.deepEqual(piksel(rgba, 1), HVIT);
});

test('alleStreker tar med løse streker inni grensen (meien på sleden)', () => {
  const { reg, strek } = tospalte();
  // en løs strek i felt 2 (x 9–10, y 2) som ikke henger sammen med felt 1
  const rgbaStrek = new Uint8Array(strek);
  rgbaStrek[2 * 12 + 9] = 1;
  rgbaStrek[2 * 12 + 10] = 1;
  const grense = polygonMaske([[0, 0], [11, 0], [11, 8], [0, 8]], 12, 8, 1);
  const uten = lagDelmaske(reg, rgbaStrek, new Set([1]), grense, 2);
  assert.equal(uten[2 * 12 + 9], 0);
  const med = lagDelmaske(reg, rgbaStrek, new Set([1]), grense, 2, true);
  assert.equal(med[2 * 12 + 9], 1);
  assert.equal(med[2 * 12 + 10], 1);
  assert.equal(med[2 * 12 + 11], 0, 'utenfor grensen');
});

test('alleStreker uten grense tar fortsatt med feltene', () => {
  const { reg, strek } = tospalte();
  const m = lagDelmaske(reg, strek, new Set([1]), null, 1, true);
  assert.deepEqual(kolonner(m, 12), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('fyllHullRundt med blekk: henter bare farge der strektegningen er helt hvit', () => {
  // piksel 0 er grå kant av en strek (ikke svart, men har blekk), piksel 3 er ren maling
  const GRÅ = [71, 71, 71];
  const rgba = rad(GRÅ, HVIT, HVIT, BLÅ);
  fyllHullRundt(rgba, new Uint8Array([0, 1, 1, 0]), 4, 1, new Uint8Array([1, 0, 0, 0]));
  assert.deepEqual(piksel(rgba, 1), BLÅ);
  assert.deepEqual(piksel(rgba, 2), BLÅ);
});
