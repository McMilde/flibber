import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SYMBOLER, SCENER } from '../../rampenisse/tegninger/index.js';

const html = readFileSync(new URL('../../rampenisse/index.html', import.meta.url), 'utf8');
const ider = (tekst) => [...tekst.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);

test('tegnedelene har ikke samme id som noe på siden', () => {
  const sidensIder = new Set(ider(html));
  for (const id of ider(SYMBOLER)) {
    assert.ok(!sidensIder.has(id), `tegnedelen #${id} har samme id som et element i index.html`);
  }
});

test('alle tegninger bruker bare tegnedeler som finnes', () => {
  const finnes = new Set(ider(SYMBOLER));
  for (const [strek, svg] of Object.entries(SCENER)) {
    for (const m of svg.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(finnes.has(m[1]), `tegningen ${strek} bruker #${m[1]}, som ikke finnes`);
    }
  }
});

test('tegningene har ikke egne id-er (de vises flere ganger og må ikke kollidere)', () => {
  for (const [strek, svg] of Object.entries(SCENER)) {
    assert.deepEqual(ider(svg), [], `tegningen ${strek} har id-er`);
  }
});
