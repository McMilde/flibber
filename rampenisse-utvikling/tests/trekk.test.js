import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lagTrekker } from '../../rampenisse/trekk.js';

const NOKKEL = 'rampenisse.trekk.v1';

function falskLager(start = {}) {
  const data = new Map(Object.entries(start));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    data,
  };
}

const ider = (n) => Array.from({ length: n }, (_, i) => `strek-${i + 1}`);

test('neste gir aldri samme id to ganger på rad', () => {
  const t = lagTrekker(ider(5), falskLager());
  let forrige = null;
  for (let i = 0; i < 500; i++) {
    const { id } = t.neste();
    assert.notEqual(id, forrige, `samme id to ganger på rad ved trekk ${i}`);
    forrige = id;
  }
});

test('alle vises før noen gjentas', () => {
  const t = lagTrekker(ider(50), falskLager());
  const sett = new Set();
  for (let i = 0; i < 50; i++) {
    const r = t.neste();
    assert.equal(r.nyRunde, false);
    sett.add(r.id);
  }
  assert.equal(sett.size, 50);
  assert.equal(t.neste().nyRunde, true);
});

test('husker mellom økter', () => {
  const lager = falskLager();
  const forste = lagTrekker(ider(50), lager);
  const vist = new Set();
  for (let i = 0; i < 10; i++) vist.add(forste.neste().id);

  const andre = lagTrekker(ider(50), lager);
  assert.equal(andre.antallIgjen(), 40);
  for (let i = 0; i < 40; i++) {
    const { id } = andre.neste();
    assert.ok(!vist.has(id), `${id} kom igjen før runden var ferdig`);
  }
});

test('nye ider i ny versjon blir med, fjernede ignoreres', () => {
  const lager = falskLager({
    [NOKKEL]: JSON.stringify({ sett: ['a', 'borte'], sist: 'borte' }),
  });
  const t = lagTrekker(['a', 'b', 'ny'], lager);
  assert.equal(t.antallIgjen(), 2);
  const trukket = [t.neste().id, t.neste().id];
  assert.ok(trukket.includes('ny'));
  assert.ok(!trukket.includes('borte'));
});

test('lager som kaster feil', () => {
  const lager = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('QuotaExceededError'); },
  };
  const t = lagTrekker(ider(3), lager);
  const a = t.neste().id;
  const b = t.neste().id;
  assert.notEqual(a, b);
});

test('ødelagt JSON i lager', () => {
  const t = lagTrekker(ider(3), falskLager({ [NOKKEL]: '{oops' }));
  assert.equal(t.antallIgjen(), 3);
  assert.ok(ider(3).includes(t.neste().id));
});

test('vis(kjent) markerer som sett og returnerer true; vis(ukjent) returnerer false', () => {
  const lager = falskLager();
  const t = lagTrekker(['a', 'b', 'c'], lager);
  assert.equal(t.vis('b'), true);
  assert.equal(t.antallIgjen(), 2);
  assert.notEqual(t.neste().id, 'b');
  assert.equal(t.vis('finnes-ikke'), false);
  assert.equal(JSON.parse(lager.getItem(NOKKEL)).sett.includes('finnes-ikke'), false);
});

test('én id totalt', () => {
  const t = lagTrekker(['eneste'], falskLager());
  for (let i = 0; i < 5; i++) assert.equal(t.neste().id, 'eneste');
});

test('uten lager (null) virker det også', () => {
  const t = lagTrekker(ider(4), null);
  const sett = new Set([t.neste().id, t.neste().id, t.neste().id, t.neste().id]);
  assert.equal(sett.size, 4);
});
