import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FARGESTIFTER, fargeFraFlate, graFraFlate, fargeIFlate, hexTilRgb } from '../../fargelegg/farger.js';

test('fargeflaten gir rene farger midt på', () => {
  assert.equal(fargeFraFlate(0, 45 / 85), '#ff0000');
  assert.equal(fargeFraFlate(1 / 3, 45 / 85), '#00ff00');
  assert.equal(fargeFraFlate(2 / 3, 45 / 85), '#0000ff');
});

test('fargeflaten blir mørk nederst', () => {
  assert.equal(fargeFraFlate(0, 1), '#330000');
});

test('gråstripen går fra hvit til svart', () => {
  assert.equal(graFraFlate(0), '#ffffff');
  assert.equal(graFraFlate(1), '#000000');
});

test('fargeIFlate bruker gråstripen helt til høyre', () => {
  assert.equal(fargeIFlate(0.9, 0), '#ffffff');
  assert.equal(fargeIFlate(0, 45 / 85), '#ff0000');
});

test('hexTilRgb', () => {
  assert.deepEqual(hexTilRgb('#1F5FD6'), [31, 95, 214]);
});

test('fargestiftene er 15 unike, gyldige farger', () => {
  assert.equal(FARGESTIFTER.length, 15);
  assert.equal(new Set(FARGESTIFTER.map((f) => f.toLowerCase())).size, 15);
  for (const f of FARGESTIFTER) assert.match(f, /^#[0-9A-F]{6}$/);
  assert.equal(FARGESTIFTER[0], '#E53935');
});
