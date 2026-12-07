import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Angrestakk } from '../../fargelegg/angrestakk.js';

const steg = (navn, bytes = 10) => ({ navn, x: 0, y: 0, bilde: { data: { length: bytes } } });

test('ta gir det sist lagte steget', () => {
  const s = new Angrestakk();
  s.legg(steg('a')); s.legg(steg('b')); s.legg(steg('c'));
  assert.equal(s.ta().navn, 'c');
  assert.equal(s.ta().navn, 'b');
  assert.equal(s.antall, 1);
});

test('ta på tom stakk gir undefined', () => {
  assert.equal(new Angrestakk().ta(), undefined);
});

test('maksSteg kaster det eldste', () => {
  const s = new Angrestakk({ maksSteg: 2 });
  s.legg(steg('a')); s.legg(steg('b')); s.legg(steg('c'));
  assert.equal(s.antall, 2);
  assert.equal(s.ta().navn, 'c');
  assert.equal(s.ta().navn, 'b');
});

test('maksBytes kaster det eldste', () => {
  const s = new Angrestakk({ maksBytes: 100 });
  s.legg(steg('a', 40)); s.legg(steg('b', 40)); s.legg(steg('c', 40));
  assert.equal(s.antall, 2);
  assert.equal(s.bytes, 80);
});

test('ett steg større enn maksBytes beholdes alene', () => {
  const s = new Angrestakk({ maksBytes: 100 });
  s.legg(steg('a', 40)); s.legg(steg('stor', 500));
  assert.equal(s.antall, 1);
  assert.equal(s.ta().navn, 'stor');
});

test('tom nullstiller', () => {
  const s = new Angrestakk();
  s.legg(steg('a')); s.tom();
  assert.equal(s.antall, 0);
  assert.equal(s.bytes, 0);
});
