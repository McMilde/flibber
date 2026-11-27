// Samler alle rampestrekene til én liste.
import del1 from './data/del-1.js';
import del2 from './data/del-2.js';
import del3 from './data/del-3.js';
import del4 from './data/del-4.js';
import del5 from './data/del-5.js';
import del6 from './data/del-6.js';
import del7 from './data/del-7.js';

export const STREKER = [...del1, ...del2, ...del3, ...del4, ...del5, ...del6, ...del7];

const etterId = new Map(STREKER.map((s) => [s.id, s]));

export function finnStrek(id) {
  return etterId.get(id);
}
