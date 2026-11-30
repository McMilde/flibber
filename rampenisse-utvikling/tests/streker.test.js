import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STREKER, finnStrek } from '../../rampenisse/streker.js';
import { SCENER } from '../../rampenisse/tegninger/index.js';

// Ord som aldri skal stå i en rampestrek (trygt med en 5-åring i huset).
const FORBUDT = [
  'stearinlys', 'telys', 'tent lys', 'tenn lys', 'tenne lys', 'fyrstikk', 'lighter', 'flamme',
  'magnet', 'knappebatteri', 'batteri',
  'oppvasktablett', 'vaskemiddel', 'klor', 'maskinoppvask', 'oppvaskmiddel', 'zalo', 'såpe i mat',
  'superlim', 'kniv', 'glassbit', 'ballong', 'perler', 'vannperler',
  'medisin', 'tabletter', 'vitaminer',
];

const ID_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function lengde(tekst, min, maks, hva) {
  assert.equal(typeof tekst, 'string', `${hva} må være tekst`);
  assert.ok(tekst.trim().length >= min, `${hva} er for kort: «${tekst}»`);
  assert.ok(tekst.length <= maks, `${hva} er for lang (${tekst.length} > ${maks}): «${tekst.slice(0, 60)}…»`);
}

test('alle streker følger datamodellen', () => {
  const lovligeFelt = new Set(['id', 'tittel', 'hva', 'trenger', 'steg', 'lapp', 'rot', 'nissefigur', 'tegning', 'startForLeggetid']);
  for (const s of STREKER) {
    const navn = `strek ${s.id}`;
    for (const felt of Object.keys(s)) assert.ok(lovligeFelt.has(felt), `${navn}: ukjent felt ${felt}`);
    lengde(s.tittel, 3, 60, `${navn} tittel`);
    lengde(s.hva, 10, 220, `${navn} hva`);
    assert.ok(Array.isArray(s.trenger) && s.trenger.length >= 1 && s.trenger.length <= 8, `${navn}: trenger må ha 1–8 ting`);
    s.trenger.forEach((t, i) => lengde(t, 2, 80, `${navn} trenger[${i}]`));
    assert.ok(Array.isArray(s.steg) && s.steg.length >= 2 && s.steg.length <= 4, `${navn}: steg må ha 2–4 punkter`);
    s.steg.forEach((t, i) => lengde(t, 5, 200, `${navn} steg[${i}]`));
    if (s.lapp !== undefined) lengde(s.lapp, 5, 220, `${navn} lapp`);
    assert.ok(s.rot === 'ingen' || s.rot === 'litt', `${navn}: rot må være «ingen» eller «litt»`);
    assert.equal(typeof s.nissefigur, 'boolean', `${navn}: nissefigur må være true/false`);
    assert.equal(typeof s.tegning, 'boolean', `${navn}: tegning må være true/false`);
    if (s.startForLeggetid !== undefined) assert.equal(s.startForLeggetid, true, `${navn}: startForLeggetid brukes bare som true`);
  }
});

test('id-er er unike og på riktig format', () => {
  const sett = new Set();
  for (const s of STREKER) {
    assert.match(s.id, ID_FORMAT, `ugyldig id: ${s.id}`);
    assert.ok(!sett.has(s.id), `dobbel id: ${s.id}`);
    sett.add(s.id);
  }
});

test('tittel er unik', () => {
  const sett = new Set();
  for (const s of STREKER) {
    const t = s.tittel.toLowerCase().trim();
    assert.ok(!sett.has(t), `dobbel tittel: ${s.tittel}`);
    sett.add(t);
  }
});

test('tegning: true har scene, og hver scene hører til en strek', () => {
  for (const s of STREKER) {
    if (s.tegning) assert.ok(typeof SCENER[s.id] === 'string' && SCENER[s.id].length > 0, `mangler tegning for ${s.id}`);
  }
  for (const id of Object.keys(SCENER)) {
    const s = finnStrek(id);
    assert.ok(s, `tegning ${id} hører ikke til noen strek`);
    assert.equal(s.tegning, true, `tegning ${id} finnes, men streken har tegning: false`);
  }
});

test('ingen farlige ord', () => {
  for (const s of STREKER) {
    const tekst = [s.tittel, s.hva, ...s.trenger, ...s.steg, s.lapp ?? ''].join(' ').toLowerCase();
    for (const ord of FORBUDT) {
      assert.ok(!tekst.includes(ord), `${s.id} inneholder «${ord}»`);
    }
  }
});

test('finnStrek finner kjent id og gir undefined for ukjent', () => {
  assert.equal(finnStrek(STREKER[0].id), STREKER[0]);
  assert.equal(finnStrek('finnes-ikke'), undefined);
});

test('strekene som må startes før leggetid er merket', () => {
  for (const id of ['nissens-trylleaker', 'spor-nissen', 'grot-til-nissen', 'klementinvaktene', 'barnas-losepengebrev-til-nissen', 'barna-bestemmer-morgendagens-strek', 'gi-bort-esken']) {
    assert.equal(finnStrek(id)?.startForLeggetid, true, `${id} mangler startForLeggetid`);
  }
});

test('minst 200 streker', () => {
  assert.ok(STREKER.length >= 200, `bare ${STREKER.length} streker`);
});
