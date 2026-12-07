// Animasjonene til favorittene: dataene må henge sammen og holde tidsrammen (hele feiringen ≤ 4 s).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIMASJONER } from '../../fargelegg/animasjoner.js';
import { TEGNINGER } from '../../fargelegg/katalog.js';
import { LYDER } from '../../fargelegg/lyder.js';
import { FELLES_MS } from '../../fargelegg/feiring.js';

const FAVORITTER = [
  'fotball-spiss', 'dino-trex', 'rom-rakett', 'bil-racer', 'bil-monstertruck',
  'maskin-brannbil', 'ridder-drage', 'hav-hval', 'robot-kjempe', 'jul-slede',
];

test('alle animasjoner hører til en tegning som finnes', () => {
  const ider = new Set(TEGNINGER.map((t) => t.id));
  for (const id of Object.keys(ANIMASJONER)) assert.ok(ider.has(id), id);
});

test('alle 10 favorittene har animasjon', { todo: 'kommer i oppgave 7' }, () => {
  assert.deepEqual(Object.keys(ANIMASJONER).sort(), [...FAVORITTER].sort());
});

for (const [id, a] of Object.entries(ANIMASJONER)) {
  test(`${id}: hele feiringen varer høyst 4 sekunder`, () => {
    assert.ok(a.varighet <= 2700, `varighet ${a.varighet}`);
    assert.ok(a.varighet + FELLES_MS <= 4000);
    for (const l of a.lag) {
      const slutt = (l.start ?? 0) + (l.lengde ?? a.varighet - (l.start ?? 0)) * (l.gjenta ?? 1);
      assert.ok(slutt <= a.varighet + 0.5, `lag ${l.del ?? 'effekt'} slutter ${slutt}`);
    }
    for (const l of a.lyder) assert.ok(l.ved >= 0 && l.ved < a.varighet, `lyd ${l.navn} ved ${l.ved}`);
  });

  test(`${id}: lagene viser til deler som finnes`, () => {
    const navn = a.deler.map((d) => d.navn);
    assert.equal(new Set(navn).size, navn.length, 'to deler med samme navn');
    for (const d of a.deler) assert.ok(d.punkter?.length || d.omrade?.length, `delen ${d.navn} velger ingen felt`);
    const sett = new Set();
    for (const l of a.lag) {
      assert.equal([l.del, l.effekt, l.alt].filter(Boolean).length, 1, 'et lag er en del, en effekt eller alt');
      if (l.del) assert.ok(navn.includes(l.del), `ukjent del ${l.del}`);
      if (l.forelder) assert.ok(sett.has(l.forelder), `forelderen ${l.forelder} må komme før`);
      if (l.del) sett.add(l.del);
    }
  });

  test(`${id}: stegene går fra 0 til 1`, () => {
    for (const l of a.lag) {
      const ved = l.steg.map((s) => s.ved);
      assert.equal(ved[0], 0);
      assert.equal(ved.at(-1), 1);
      for (let i = 1; i < ved.length; i++) assert.ok(ved[i] > ved[i - 1], `${l.del ?? 'effekt'}: ${ved}`);
    }
  });

  test(`${id}: lydene finnes`, () => {
    for (const l of a.lyder) assert.ok(LYDER.includes(l.navn), l.navn);
  });
}
