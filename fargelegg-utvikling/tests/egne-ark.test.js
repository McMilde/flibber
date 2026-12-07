// «Nytt ark» i Tegn selv: hvert nytt ark får id blank-<tidspunkt> og bruker det blanke arket.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEGNINGER, tegningsfil, erTegning, nyttArkId, egneArk } from '../../fargelegg/katalog.js';

test('nytt ark får id blank-<tid>', () => {
  assert.equal(nyttArkId(1733600000000), 'blank-1733600000000');
});

test('nye ark bruker det blanke arket', () => {
  assert.equal(tegningsfil('blank-1733600000000'), 'tegninger/blank.svg');
  assert.equal(tegningsfil('fotball-spiss'), 'tegninger/fotball-spiss.svg');
  assert.equal(tegningsfil('blank'), 'tegninger/blank.svg');
});

test('erTegning godtar katalogen og nye ark, men ikke annet', () => {
  for (const { id } of TEGNINGER) assert.ok(erTegning(id), id);
  assert.ok(erTegning('blank-1733600000000'));
  for (const id of ['', 'finnes-ikke', 'blank-', 'blank-abc', 'blank-12x', 'xblank-123', 'blank-1-2', 'blank-0123']) {
    assert.ok(!erTegning(id), id);
  }
});

test('egneArk gir de nye arkene, nyeste først', () => {
  assert.deepEqual(egneArk(['fotball-spiss', 'blank-200', 'blank', 'blank-1000', 'blank-30', 'blank-x']),
    ['blank-1000', 'blank-200', 'blank-30']);
  assert.deepEqual(egneArk([]), []);
  assert.deepEqual(egneArk(new Map([['blank-5', 1], ['blank-7', 2]]).keys()), ['blank-7', 'blank-5']);
});
