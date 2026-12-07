import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { TEMAER, TEGNINGER, tegningsfil } from '../../fargelegg/katalog.js';

const MAPPE = fileURLToPath(new URL('../../fargelegg/', import.meta.url));
const PROVE = JSON.parse(readFileSync(new URL('../provepunkter.json', import.meta.url), 'utf8'));
const LOVLIGE_FARGER = new Set(['none', '#000', '#fff', '#000000', '#ffffff', 'black', 'white']);

test('temaene er de 13 i riktig rekkefølge', () => {
  assert.deepEqual(TEMAER.map((t) => t.id),
    ['fotball', 'biler', 'sport', 'maskiner', 'fly', 'dyr', 'dinoer', 'hav', 'rom', 'roboter', 'ridder', 'jul', 'tegn-selv']);
  for (const t of TEMAER) assert.ok(t.ikon && t.navn, t.id);
});

test('id-ene er unike og temaene finnes', () => {
  const ider = TEGNINGER.map((t) => t.id);
  assert.equal(new Set(ider).size, ider.length);
  const temaer = new Set(TEMAER.map((t) => t.id));
  for (const t of TEGNINGER) assert.ok(temaer.has(t.tema), `${t.id} har ukjent tema ${t.tema}`);
});

test('hver tegning har en svg-fil og hver svg-fil har en oppføring', () => {
  const filer = readdirSync(join(MAPPE, 'tegninger')).filter((f) => f.endsWith('.svg')).sort();
  assert.deepEqual(filer, TEGNINGER.map((t) => tegningsfil(t.id).replace('tegninger/', '')).sort());
});

for (const { id } of TEGNINGER) {
  test(`svg-reglene: ${id}`, () => {
    const svg = readFileSync(join(MAPPE, tegningsfil(id)), 'utf8');
    const rot = svg.match(/<svg\b[^>]*>/)?.[0] ?? '';
    assert.match(rot, /viewBox="0 0 800 600"/);
    assert.match(rot, /width="800"/);
    assert.match(rot, /height="600"/);
    assert.doesNotMatch(svg, /<(text|script|image|foreignObject|style)\b/i, 'forbudt element');
    assert.doesNotMatch(svg, /\sstyle=/i, 'ingen style-attributter (farger skal stå i fill/stroke)');
    assert.doesNotMatch(svg, /\son[a-z]+\s*=/i, 'ingen hendelsesattributter');
    for (const [, verdi] of svg.matchAll(/\s(?:xlink:)?href="([^"]*)"/g)) assert.ok(verdi.startsWith('#'), `ekstern lenke ${verdi}`);
    for (const [, verdi] of svg.matchAll(/\s(?:fill|stroke)="([^"]*)"/g)) assert.ok(LOVLIGE_FARGER.has(verdi.toLowerCase()), `ulovlig farge ${verdi}`);
    for (const [, verdi] of svg.matchAll(/\sstroke-width="([^"]*)"/g)) assert.ok(Number(verdi) >= 5, `for tynn strek ${verdi}`);
  });
}

for (const { id } of TEGNINGER.filter((t) => t.id !== 'blank')) {
  test(`prøvepunkter: ${id}`, () => {
    const punkter = PROVE[id];
    assert.ok(Array.isArray(punkter) && punkter.length >= 3, 'minst 3 prøvepunkter');
    for (const [x, y] of punkter) assert.ok(x >= 0 && x <= 800 && y >= 0 && y <= 600, `${x},${y} utenfor`);
  });
}

test('katalogen er komplett', () => {
  assert.equal(TEGNINGER.length, 141);
  const perTema = {};
  for (const t of TEGNINGER) perTema[t.tema] = (perTema[t.tema] || 0) + 1;
  assert.deepEqual(perTema, {
    fotball: 15, biler: 14, sport: 10, maskiner: 13, fly: 10, dyr: 10, dinoer: 12,
    hav: 12, rom: 12, roboter: 10, ridder: 11, jul: 11, 'tegn-selv': 1,
  });
});

test('de 40 gamle tegningene finnes fortsatt', () => {
  const gamle = [
    'fotball-spiss', 'fotball-keeper', 'fotball-mal', 'fotball-pokal', 'fotball-stadion', 'fotball-drakt',
    'fotball-dino', 'bil-racer', 'bil-monstertruck', 'bil-loop', 'bil-rally', 'bil-haihopp', 'bil-dragracer',
    'maskin-brannbil', 'maskin-politibil', 'maskin-ambulanse', 'maskin-gravemaskin', 'maskin-traktor',
    'dino-trex', 'dino-triceratops', 'dino-langhals', 'dino-egg', 'dino-skateboard', 'rom-rakett',
    'rom-astronaut', 'rom-ufo', 'rom-robot', 'rom-planeter', 'hav-hai', 'hav-blekksprut', 'hav-sjorover',
    'hav-ubat', 'ridder-drage', 'ridder-ridder', 'ridder-borg', 'ridder-superhelt', 'jul-nisse',
    'jul-juletre', 'jul-pepperkakehus', 'jul-snomann',
  ];
  assert.equal(gamle.length, 40);
  const ider = new Set(TEGNINGER.map((t) => t.id));
  for (const id of gamle) assert.ok(ider.has(id), `${id} mangler`);
});
