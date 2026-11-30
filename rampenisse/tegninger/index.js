// Samler alle tegningene. SCENER[strekId] = SVG-innhold for viewBox="0 0 320 220".
import { SYMBOLER } from './symboler.js';
import del1 from './scener-1.js';
import del2 from './scener-2.js';
import del3 from './scener-3.js';
import del4 from './scener-4.js';

export { SYMBOLER };
export const SCENER = { ...del1, ...del2, ...del3, ...del4 };
