import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const MAPPE = fileURLToPath(new URL('../../rampenisse/', import.meta.url));

function alleFiler(mappe) {
  return readdirSync(mappe).flatMap((navn) => {
    const sti = join(mappe, navn);
    return statSync(sti).isDirectory() ? alleFiler(sti) : [relative(MAPPE, sti).split(sep).join('/')];
  });
}

function filliste() {
  const sw = readFileSync(join(MAPPE, 'sw.js'), 'utf8');
  const blokk = sw.match(/const FILER = \[([\s\S]*?)\];/);
  assert.ok(blokk, 'fant ikke FILER i sw.js');
  return [...blokk[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

test('alle filer i rampenisse/ står i FILER (slik at siden virker uten nett)', () => {
  const liste = new Set(filliste());
  const mangler = alleFiler(MAPPE).filter((f) => f !== 'sw.js' && !f.endsWith('.txt') && !liste.has(f));
  assert.deepEqual(mangler, [], `mangler i FILER i sw.js: ${mangler.join(', ')}`);
});

test('alle i FILER finnes', () => {
  const filer = new Set(alleFiler(MAPPE));
  const finnesIkke = filliste().filter((f) => f !== './' && !filer.has(f));
  assert.deepEqual(finnesIkke, []);
});

test('FILER starter med selve siden', () => {
  const liste = filliste();
  assert.ok(liste.includes('./') && liste.includes('index.html'));
});

test('ingen filer i rampenisse/ blir holdt utenfor git (ellers mangler de på nettsiden)', () => {
  const filer = alleFiler(MAPPE).map((f) => `rampenisse/${f}`);
  const svar = spawnSync('git', ['check-ignore', '--no-index', ...filer], { cwd: join(MAPPE, '..'), encoding: 'utf8' });
  assert.equal(svar.stdout.trim(), '', `disse filene ignoreres av .gitignore:
${svar.stdout}`);
});
