// Lister ALLE avvik i strekene på én gang (testene stopper ved første feil).
// Bruk: node verktoy/sjekk_streker.mjs
import { STREKER } from '../../rampenisse/streker.js';
const FORBUDT = ['stearinlys', 'telys', 'tent lys', 'tenn lys', 'tenne lys', 'fyrstikk', 'lighter', 'flamme', 'magnet', 'knappebatteri', 'batteri', 'oppvasktablett', 'vaskemiddel', 'klor', 'maskinoppvask', 'oppvaskmiddel', 'zalo', 'såpe i mat', 'superlim', 'kniv', 'glassbit', 'ballong', 'perler', 'vannperler', 'medisin', 'tabletter', 'vitaminer'];
const feil = [];
const sjekk = (s, felt, tekst, min, maks) => {
  if (typeof tekst !== 'string' || tekst.trim().length < min || tekst.length > maks) feil.push(`${s.id} ${felt} (${tekst?.length}/${maks}): ${tekst}`);
};
for (const s of STREKER) {
  sjekk(s, 'tittel', s.tittel, 3, 60);
  sjekk(s, 'hva', s.hva, 10, 220);
  if (s.trenger.length < 1 || s.trenger.length > 8) feil.push(`${s.id} trenger antall ${s.trenger.length}`);
  s.trenger.forEach((t, i) => sjekk(s, `trenger[${i}]`, t, 2, 80));
  if (s.steg.length < 2 || s.steg.length > 4) feil.push(`${s.id} steg antall ${s.steg.length}`);
  s.steg.forEach((t, i) => sjekk(s, `steg[${i}]`, t, 5, 200));
  if (s.lapp !== undefined) sjekk(s, 'lapp', s.lapp, 5, 220);
  if (!['ingen', 'litt'].includes(s.rot)) feil.push(`${s.id} rot=${s.rot}`);
  const alt = [s.tittel, s.hva, ...s.trenger, ...s.steg, s.lapp ?? ''].join(' ').toLowerCase();
  for (const ord of FORBUDT) if (alt.includes(ord)) feil.push(`${s.id} FARLIG ORD «${ord}»`);
}
console.log(feil.join('\n'));
console.log(`\n${feil.length} avvik, ${STREKER.length} streker, ${STREKER.filter((s) => s.tegning).length} med tegning`);
