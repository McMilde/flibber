// Bevegelser i feiringen: steg i tegningsenheter (800×600) blir til keyframes for Web Animations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tilKeyframes, opphav } from '../../fargelegg/bevegelse.js';

test('steg blir keyframes med prosent av arket', () => {
  const k = tilKeyframes([{ ved: 0 }, { ved: 1, x: 80, y: -60, vri: 90, skala: 2, synlig: 0, myk: 'linear' }]);
  assert.deepEqual(k, [
    { offset: 0, transform: 'translate(0%, 0%) rotate(0deg) scale(1, 1)', opacity: 1, easing: 'ease-in-out' },
    { offset: 1, transform: 'translate(10%, -10%) rotate(90deg) scale(2, 2)', opacity: 0, easing: 'linear' },
  ]);
});

test('sx og sy går foran skala', () => {
  const [k] = tilKeyframes([{ ved: 0, skala: 2, sx: 0.5 }]);
  assert.equal(k.transform, 'translate(0%, 0%) rotate(0deg) scale(0.5, 2)');
  const [m] = tilKeyframes([{ ved: 0, sy: 0.1 }]);
  assert.equal(m.transform, 'translate(0%, 0%) rotate(0deg) scale(1, 0.1)');
});

test('opphav gir punktet i prosent av arket', () => {
  assert.equal(opphav([400, 300]), '50% 50%');
  assert.equal(opphav([80, 540]), '10% 90%');
});
