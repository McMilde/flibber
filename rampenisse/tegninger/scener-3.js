// Tegninger, del 3. Se scener-1.js og symboler.js for format og stil.

const K = 'stroke="#17392B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const GULV = '<rect x="0" y="196" width="320" height="24" fill="#C08A5B" opacity="0.35"/>';

// Stående dorull i valgfri størrelse. cx = midten, bunn = underkant, b = bredde, h = høyde.
const rull = (cx, bunn, b, h) => {
  const t = bunn - h, ry = +(b / 7).toFixed(1), l = cx - b / 2, r = cx + b / 2;
  return `<path d="M${l} ${t} L${l} ${bunn} A${b / 2} ${ry} 0 0 0 ${r} ${bunn} L${r} ${t} Z" fill="#FFFFFF" ${K}/>
    <ellipse cx="${cx}" cy="${t}" rx="${b / 2}" ry="${ry}" fill="#FFFFFF" ${K}/>
    <ellipse cx="${cx}" cy="${t}" rx="${+(b / 6).toFixed(1)}" ry="${+(ry / 2.5).toFixed(1)}" fill="#C08A5B" ${K} stroke-width="2"/>`;
};

// Gjentar et stykke sti-tekst for x = x0, x0+dx, ...
const rad = (antall, x0, dx, f) => Array.from({ length: antall }, (_, i) => f(x0 + i * dx)).join(' ');

// Femtakket stjerne som punktliste.
const stjerne = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => {
  const v = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r : R;
  return `${(cx + d * Math.cos(v)).toFixed(1)} ${(cy + d * Math.sin(v)).toFixed(1)}`;
}).join(' L');

// Sokk som henger. Anker: toppen av skaftet. Foten peker mot høyre.
const sokk = (x, y, vri, farge, s = 1) => `<g transform="translate(${x} ${y}) rotate(${vri}) scale(${s})" ${K} stroke-width="2.5">
    <path d="M-7 0 L-7 28 Q-7 40 5 40 L20 40 Q29 40 29 33 Q29 26 20 26 L7 25 L7 0 Z" fill="${farge}"/>
    <path d="M-7 5 L7 5 M-7 10 L7 10" fill="none" stroke-width="2"/></g>`;

// Sko med gevir, øyne og rød nese. Anker: midt under sålen, tåa mot høyre.
const gevir = 'M-24 -34 L-30 -80 M-29 -66 L-44 -74 M-27 -52 L-16 -66 M-14 -34 L-8 -76 M-10 -58 L3 -68';
const ren = (x, farge) => `<g transform="translate(${x} 194)">
    <path d="${gevir}" fill="none" stroke="#17392B" stroke-width="9" stroke-linecap="round"/>
    <path d="${gevir}" fill="none" stroke="#C08A5B" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-40 0 L-40 -36 L-11 -36 L-4 -18 Q29 -22 40 -7 L40 0 Z" fill="${farge}" ${K}/>
    <path d="M-40 -5 L40 -5" fill="none" ${K} stroke-width="2.5"/>
    <circle cx="3" cy="-25" r="7" fill="#FFFFFF" ${K} stroke-width="2"/>
    <circle cx="18" cy="-22" r="7" fill="#FFFFFF" ${K} stroke-width="2"/>
    <circle cx="5" cy="-24" r="3" fill="#17392B"/><circle cx="20" cy="-21" r="3" fill="#17392B"/>
    <circle cx="40" cy="-9" r="7" fill="#C6232F" ${K} stroke-width="2.5"/></g>`;

export default {
  'dopapir-motorveien': `
    ${GULV}
    <path d="M126 104 L126 190 Q160 200 194 190 L194 104 Z" fill="#FFFFFF" ${K}/>
    <path d="M135 114 L135 186 M185 114 L185 186" fill="none" stroke="#9AA9A4" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M160 118 L160 188" fill="none" stroke="#17392B" stroke-width="4" stroke-dasharray="10 9"/>
    <rect x="96" y="62" width="128" height="50" rx="3" fill="#FFFFFF" ${K}/>
    <ellipse cx="96" cy="87" rx="9" ry="25" fill="#FFFFFF" ${K}/>
    <ellipse cx="96" cy="87" rx="3.5" ry="9" fill="#C08A5B" ${K} stroke-width="2"/>
    <rect x="84" y="84" width="12" height="6" fill="#9AA9A4" ${K} stroke-width="2"/>
    <rect x="74" y="70" width="12" height="34" rx="3" fill="#9AA9A4" ${K}/>
    <rect x="130" y="52" width="14" height="13" rx="3" fill="#17392B"/>
    <rect x="176" y="52" width="14" height="13" rx="3" fill="#17392B"/>
    <path d="M136 36 L143 16 L177 16 L184 36 Z" fill="#C6232F" ${K}/>
    <path d="M144 33 L148 21 L172 21 L176 33 Z" fill="#BFE0E8" ${K} stroke-width="2"/>
    <rect x="124" y="34" width="72" height="24" rx="7" fill="#C6232F" ${K}/>
    <circle cx="137" cy="45" r="5.5" fill="#E8B33A" ${K} stroke-width="2"/>
    <circle cx="183" cy="45" r="5.5" fill="#E8B33A" ${K} stroke-width="2"/>
    <rect x="150" y="41" width="20" height="9" rx="2" fill="#9AA9A4" ${K} stroke-width="2"/>
    <use href="#lapp" x="262" y="168"/>
  `,

  'nissens-bittelille-dorull': `
    <path d="M0 40 L320 40 M0 100 L320 100 M0 160 L320 160 M20 0 L20 220 M100 0 L100 220 M180 0 L180 220 M260 0 L260 220" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
    <path d="M88 110 L88 180 L150 180 L150 110 Z" fill="#FFFFFF" ${K}/>
    <path d="M88 150 L150 150" stroke="#9AA9A4" stroke-width="2" stroke-dasharray="4 4"/>
    <rect x="64" y="56" width="110" height="60" rx="4" fill="#FFFFFF" ${K}/>
    <ellipse cx="64" cy="86" rx="11" ry="30" fill="#FFFFFF" ${K}/>
    <ellipse cx="64" cy="86" rx="4" ry="11" fill="#C08A5B" ${K} stroke-width="2"/>
    <rect x="46" y="83" width="18" height="7" fill="#9AA9A4" ${K} stroke-width="2"/>
    <rect x="36" y="66" width="13" height="40" rx="3" fill="#9AA9A4" ${K}/>
    <path d="M227 92 L227 120 L243 120 L243 92 Z" fill="#FFFFFF" ${K} stroke-width="2"/>
    <path d="M227 108 L243 108" stroke="#9AA9A4" stroke-width="1.5" stroke-dasharray="2 2"/>
    <rect x="222" y="79" width="26" height="15" rx="2" fill="#FFFFFF" ${K} stroke-width="2"/>
    <ellipse cx="222" cy="86.5" rx="3.5" ry="7.5" fill="#FFFFFF" ${K} stroke-width="2"/>
    <path d="M222 86.5 L210 86.5 Q204 86.5 204 80 L204 58" fill="none" stroke="#17392B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M222 86.5 L210 86.5 Q204 86.5 204 80 L204 58" fill="none" stroke="#C6232F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <use href="#tape-bit" x="204" y="56"/>
    <path d="M258 70 l8 -6 M262 84 l10 0 M258 98 l8 6" fill="none" ${K} stroke-width="2"/>
    <use href="#lapp" x="250" y="160"/>
  `,

  'q-tips-brua-over-vasken': `
    <rect x="6" y="84" width="308" height="122" rx="12" fill="#FBFBF6" ${K}/>
    <path d="M238 106 L238 82 Q238 70 252 70 L272 70 L272 82 L254 82 Q250 82 250 88 L250 106 Z" fill="#9AA9A4" ${K}/>
    <ellipse cx="160" cy="146" rx="124" ry="42" fill="#9AA9A4" ${K}/>
    <ellipse cx="160" cy="154" rx="108" ry="30" fill="#BFE0E8" ${K} stroke-width="2"/>
    <path d="M62 172 q8 -5 16 0 M240 172 q8 -5 16 0" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    <path d="${rad(17, 32, 16, (x) => `M${x} 126 L${x} 168`)}" stroke="#17392B" stroke-width="5.5" stroke-linecap="round"/>
    <path d="${rad(17, 32, 16, (x) => `M${x} 126 L${x} 168`)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    <path d="${rad(17, 32, 16, (x) => `M${x} 125 l0 0 M${x} 169 l0 0`)}" stroke="#17392B" stroke-width="9.5" stroke-linecap="round"/>
    <path d="${rad(17, 32, 16, (x) => `M${x} 125 l0 0 M${x} 169 l0 0`)}" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <rect x="24" y="142" width="272" height="9" fill="#FFFFFF" opacity="0.85" stroke="#9AA9A4" stroke-width="1.5"/>
    <use href="#nisse-kropp" x="160" y="148"/>
    <use href="#nisse-armer-ut" x="160" y="148"/>
    <use href="#nisse-hode" x="160" y="104"/>
    <path d="M106 96 l-8 4 M108 82 l-8 -3 M214 96 l8 4 M212 82 l8 -3" fill="none" ${K} stroke-width="2" opacity="0.6"/>
  `,

  'dorull-snomannen': `
    ${GULV}
    ${rull(150, 196, 96, 52)}
    ${rull(150, 144, 88, 50)}
    ${rull(150, 94, 80, 46)}
    <circle cx="137" cy="64" r="4" fill="#17392B"/>
    <circle cx="163" cy="64" r="4" fill="#17392B"/>
    <path d="M150 72 L180 77 L150 82 Z" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <path d="M138 86 l0 0 M144 89 l0 0 M150 90 l0 0 M156 89 l0 0 M162 86 l0 0" stroke="#17392B" stroke-width="4" stroke-linecap="round"/>
    <use href="#nisse-kikker" transform="translate(150 148) scale(0.8)"/>
    <circle cx="150" cy="172" r="4" fill="#17392B"/>
    <circle cx="150" cy="186" r="4" fill="#17392B"/>
    <use href="#lapp" x="262" y="170"/>
  `,

  'jakkene-holder-hender': `
    <rect x="40" y="20" width="240" height="16" rx="5" fill="#C08A5B" ${K}/>
    <path d="M100 64 Q100 38 118 38 Q136 38 136 64 Z" fill="#C6232F" ${K}/>
    <path d="M184 64 Q184 38 202 38 Q220 38 220 64 Z" fill="#2F6B4F" ${K}/>
    <circle cx="118" cy="44" r="6" fill="#C08A5B" ${K}/>
    <circle cx="202" cy="44" r="6" fill="#C08A5B" ${K}/>
    <path d="M86 68 L70 158 L84 162 L98 100 Z" fill="#C6232F" ${K}/>
    <path d="M234 68 L250 158 L236 162 L222 100 Z" fill="#2F6B4F" ${K}/>
    <path d="M100 56 L160 56 L160 178 L82 178 L84 72 Z" fill="#C6232F" ${K}/>
    <path d="M220 56 L160 56 L160 178 L238 178 L236 72 Z" fill="#2F6B4F" ${K}/>
    <path d="M160 58 L160 176" stroke="#17392B" stroke-width="7" stroke-linecap="round"/>
    <path d="M160 58 L160 176" stroke="#9AA9A4" stroke-width="3.5" stroke-dasharray="2.5 2.5"/>
    <rect x="155" y="58" width="10" height="14" rx="2" fill="#E8B33A" ${K} stroke-width="2"/>
    <path d="M168 84 Q156 134 104 130" fill="none" stroke="#17392B" stroke-width="20" stroke-linecap="round"/>
    <path d="M168 84 Q156 134 104 130" fill="none" stroke="#2F6B4F" stroke-width="14" stroke-linecap="round"/>
    <path d="M150 70 Q190 42 226 70 L230 98" fill="none" stroke="#17392B" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M150 70 Q190 42 226 70 L230 98" fill="none" stroke="#C6232F" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M160 52 C150 46 148 40 152 37 C156 35 159 38 160 40 C161 38 164 35 168 37 C172 40 170 46 160 52 Z" fill="#C6232F" ${K} stroke-width="2"/>
    <use href="#lapp" x="278" y="120"/>
  `,

  'skoene-har-blitt-reinsdyr': `
    ${GULV}
    ${ren(56, '#9AA9A4')}
    ${ren(160, '#2F6B4F')}
    ${ren(264, '#FFFFFF')}
  `,

  'skittentoy-monsteret': `
    ${GULV}
    <use href="#nisse-hode" x="238" y="128"/>
    <path d="M88 74 L232 74 L222 198 L98 198 Z" fill="#C08A5B" ${K}/>
    <path d="M92 116 L228 116 M95 150 L225 150 M97 180 L223 180" fill="none" stroke="#17392B" stroke-width="2" opacity="0.35"/>
    <rect x="80" y="64" width="160" height="16" rx="8" fill="#C08A5B" ${K}/>
    ${sokk(106, 54, -8, '#2F6B4F', 0.9)}
    <path d="M140 70 L140 154 Q160 172 180 154 L180 70 Z" fill="#C6232F" ${K}/>
    <path d="M160 82 L160 144" fill="none" ${K} stroke-width="2.5" opacity="0.5"/>
    <circle cx="116" cy="124" r="21" fill="#FFFFFF" ${K}/>
    <circle cx="204" cy="124" r="21" fill="#FFFFFF" ${K}/>
    <circle cx="116" cy="124" r="14" fill="none" stroke="#9AA9A4" stroke-width="2"/>
    <circle cx="204" cy="124" r="14" fill="none" stroke="#9AA9A4" stroke-width="2"/>
    <circle cx="120" cy="128" r="8" fill="#17392B"/>
    <circle cx="208" cy="128" r="8" fill="#17392B"/>
    <circle cx="227" cy="140" r="5" fill="#F4C7A1" ${K} stroke-width="2.5"/>
    ${sokk(80, 184, 80, '#FFFFFF', 0.85)}
    ${sokk(42, 192, 100, '#9AA9A4', 0.85)}
    ${sokk(296, 186, 85, '#E8B33A', 0.85)}
  `,

  'dorulljuletreet': `
    ${GULV}
    ${[74, 118, 162, 206].map((x) => rull(x, 196, 44, 36)).join('')}
    ${[96, 140, 184].map((x) => rull(x, 160, 44, 36)).join('')}
    ${[118, 162].map((x) => rull(x, 124, 44, 36)).join('')}
    ${rull(140, 88, 44, 36)}
    <circle cx="96" cy="180" r="8" fill="#C6232F" ${K} stroke-width="2.5"/>
    <circle cx="184" cy="180" r="8" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <circle cx="118" cy="144" r="8" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <circle cx="162" cy="144" r="8" fill="#C6232F" ${K} stroke-width="2.5"/>
    <path d="M${stjerne(140, 32, 18, 8)} Z" fill="#E8B33A" ${K}/>
    <use href="#nisse-star" x="268" y="196"/>
  `,

  'dorullbowling': `
    <path d="M80 66 L240 66 L320 220 L0 220 Z" fill="#C08A5B" opacity="0.35"/>
    <path d="M80 66 L240 66 M80 66 L0 220 M240 66 L320 220" fill="none" stroke="#17392B" stroke-width="2" opacity="0.4"/>
    ${[112, 144, 176, 208].map((x) => `<use href="#dorull" x="${x}" y="96"/>`).join('')}
    ${[128, 160, 192].map((x) => `<use href="#dorull" x="${x}" y="110"/>`).join('')}
    ${[144, 176].map((x) => `<use href="#dorull" x="${x}" y="124"/>`).join('')}
    <use href="#dorull" x="160" y="138"/>
    <rect x="56" y="184" width="208" height="9" fill="#FBFBF6" ${K} stroke-width="2"/>
    <circle cx="142" cy="170" r="11" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <circle cx="170" cy="172" r="11" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <path d="M142 159 q4 -6 9 -3 M170 161 q4 -6 9 -3" fill="#2F6B4F" ${K} stroke-width="2"/>
    <use href="#lapp" x="250" y="164"/>
  `,
};
