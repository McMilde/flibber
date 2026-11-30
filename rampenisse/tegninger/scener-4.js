// Tegninger, del 4. Se scener-1.js og symboler.js for format og stil.

const K = 'stroke="#17392B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

// Malerteip: mørk kant med lys teip oppå.
const teip = (d) => `<path d="${d}" fill="none" stroke="#17392B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="#FBFBF6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;

// Gavesløyfe (brikke). Anker: midten.
const sloyfe = (x, y, f) => `<g transform="translate(${x} ${y})" fill="${f}" ${K} stroke-width="2.5"><path d="M0 0 L-13 -8 L-13 8 Z M0 0 L13 -8 L13 8 Z"/><circle r="4"/></g>`;

// Liten lekebil sett fra siden. Anker: midt under hjulene.
const bil = (x, f) => `<g transform="translate(${x} 191)" ${K} stroke-width="2.5"><path d="M-10 -14 L-6 -24 L5 -24 L10 -14 Z" fill="#BFE0E8"/><rect x="-15" y="-17" width="30" height="11" rx="3" fill="${f}"/><circle cx="-8" cy="-5" r="5" fill="#17392B"/><circle cx="8" cy="-5" r="5" fill="#17392B"/></g>`;

// Innpakket godteri. Anker: midten.
const godt = (x, y, f, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="${f}" ${K} stroke-width="2"><path d="M-5 0 L-12 -6 L-12 6 Z M5 0 L12 -6 L12 6 Z"/><circle r="6.5"/></g>`;

// Liten gnist/frostkrystall. Anker: midten.
const gnist = (x, y, f, s = 7) => `<path d="M${x} ${y - s} L${x + s / 3.5} ${y - s / 3.5} L${x + s} ${y} L${x + s / 3.5} ${y + s / 3.5} L${x} ${y + s} L${x - s / 3.5} ${y + s / 3.5} L${x - s} ${y} L${x - s / 3.5} ${y - s / 3.5} Z" fill="${f}" stroke="#17392B" stroke-width="1.5" stroke-linejoin="round"/>`;

// Nissens omriss med armene ut (uten farger, arver fyll/strek fra gruppen). Anker: mellom føttene.
const OMRISS = `<path d="M-15 -73 Q-13 -97 8 -101 Q25 -103 31 -85 Q23 -91 14 -89 Q19 -82 16 -73 Z"/>
      <circle cx="31" cy="-84" r="5.5"/><rect x="-18" y="-77" width="36" height="9" rx="4.5"/><circle cx="0" cy="-59" r="15"/>
      <path d="M-12 -47 L12 -47 L18 -15 L-18 -15 Z M-11 -45 L-38 -56 L-36 -62 L-9 -51 Z M11 -45 L38 -56 L36 -62 L9 -51 Z"/>
      <circle cx="-40" cy="-60" r="4.5"/><circle cx="40" cy="-60" r="4.5"/>
      <rect x="-11" y="-16" width="8" height="14"/><rect x="3" y="-16" width="8" height="14"/>
      <ellipse cx="-8" cy="-3.5" rx="7.5" ry="4.5"/><ellipse cx="8" cy="-3.5" rx="7.5" ry="4.5"/>`;

export default {
  'hoppe-paradis-i-gangen': `
    <rect x="0" y="118" width="320" height="102" fill="#C08A5B" opacity="0.35"/>
    <rect x="-5" y="110" width="330" height="10" fill="#C08A5B" ${K}/>
    ${teip('M14 149 H128 M14 181 H128 M14 149 V181 M52 149 V181 M90 149 V181 M128 133 V197 H166 V133 Z M128 165 H166 M166 149 H204 M166 181 H204 M204 133 V197 H242 V133 Z M204 165 H242 M242 133 A34 32 0 0 1 242 197')}
    <g fill="#C6232F">
      <circle cx="33" cy="165" r="3.5"/>
      <circle cx="65" cy="165" r="3.5"/><circle cx="77" cy="165" r="3.5"/>
      <circle cx="100" cy="158" r="3.5"/><circle cx="109" cy="165" r="3.5"/><circle cx="118" cy="172" r="3.5"/>
    </g>
    <g transform="translate(185 172)" ${K}>
      <g transform="rotate(72 -7 -18)">
        <rect x="-11" y="-18" width="8" height="20" fill="#2F6B4F"/>
        <ellipse cx="-8" cy="2" rx="7.5" ry="4.5" fill="#C08A5B"/>
      </g>
      <rect x="1" y="-16" width="8" height="12" fill="#2F6B4F"/>
      <ellipse cx="5" cy="-3.5" rx="7.5" ry="4.5" fill="#C08A5B"/>
      <path d="M-12 -47 L12 -47 L18 -15 L-18 -15 Z" fill="#C6232F"/>
      <path d="M-15.6 -26 L15.6 -26" stroke-width="5"/>
      <rect x="-3.5" y="-29" width="7" height="6" rx="1" fill="#E8B33A" stroke-width="2"/>
      <use href="#nisse-armer-ut"/>
      <use href="#nisse-hode" y="-44"/>
    </g>
  `,

  'tre-pa-rad-pa-gulvet': `
    <rect x="0" y="120" width="320" height="100" fill="#C08A5B" opacity="0.35"/>
    ${teip('M138 137 V203 M182 137 V203 M94 159 H226 M94 181 H226')}
    ${sloyfe(116, 148, '#C6232F')}
    ${sloyfe(160, 170, '#C6232F')}
    ${sloyfe(204, 148, '#E8B33A')}
    ${sloyfe(116, 192, '#E8B33A')}
    <use href="#nisse-kropp" x="46" y="192"/>
    <use href="#nisse-armer-opp" x="46" y="192"/>
    <use href="#nisse-hode" x="46" y="148"/>
    <g fill="#C08A5B" ${K}>
      <circle cx="259" cy="110" r="9"/><circle cx="293" cy="110" r="9"/>
      <ellipse cx="276" cy="164" rx="24" ry="27"/>
      <ellipse cx="252" cy="160" rx="7" ry="13" transform="rotate(25 252 160)"/>
      <ellipse cx="300" cy="160" rx="7" ry="13" transform="rotate(-25 300 160)"/>
      <ellipse cx="258" cy="189" rx="11" ry="8"/><ellipse cx="294" cy="189" rx="11" ry="8"/>
      <circle cx="276" cy="126" r="20"/>
    </g>
    <ellipse cx="276" cy="168" rx="12" ry="14" fill="#FBFBF6" ${K} stroke-width="2"/>
    <ellipse cx="276" cy="134" rx="9" ry="7" fill="#FBFBF6" ${K} stroke-width="2"/>
    <circle cx="276" cy="131" r="2.8" fill="#17392B"/>
    <circle cx="269" cy="122" r="2" fill="#17392B"/><circle cx="283" cy="122" r="2" fill="#17392B"/>
  `,

  'hengekoye-av-dopapir': `
    <rect x="0" y="196" width="320" height="24" fill="#C08A5B" opacity="0.35"/>
    <g fill="#C08A5B" ${K}>
      <rect x="12" y="128" width="58" height="10" rx="3"/><rect x="16" y="136" width="9" height="62" rx="3"/>
      <rect x="60" y="56" width="12" height="142" rx="3"/>
      <rect x="250" y="128" width="58" height="10" rx="3"/><rect x="295" y="136" width="9" height="62" rx="3"/>
      <rect x="248" y="56" width="12" height="142" rx="3"/>
    </g>
    <g transform="translate(140 90) rotate(-70)">
      <use href="#nisse-hode"/>
      <circle cx="-5" cy="-17" r="3" fill="#F4C7A1"/><circle cx="5" cy="-17" r="3" fill="#F4C7A1"/>
      <path d="M-8 -17 Q-5 -14 -2 -17 M2 -17 Q5 -14 8 -17" fill="none" stroke="#17392B" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M136 82 Q178 90 220 74 L224 102 L134 106 Z" fill="#BFE0E8" ${K}/>
    <path d="M160 86 L160 104 M190 84 L192 104" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <ellipse cx="226" cy="70" rx="4.5" ry="7.5" fill="#C08A5B" ${K}/>
    <ellipse cx="234" cy="66" rx="4.5" ry="7.5" fill="#C08A5B" ${K}/>
    <path d="M66 66 Q160 142 254 66 L254 74 Q160 172 66 74 Z" fill="#FFFFFF" ${K}/>
    <path d="M113 93 L113 109 M160 104 L160 123 M207 93 L207 109" fill="none" stroke="#9AA9A4" stroke-width="1.5" stroke-dasharray="2 3"/>
    <use href="#tape-bit" x="66" y="70"/>
    <use href="#tape-bit" x="254" y="70"/>
  `,

  'kikk-ut-figuren': `
    <rect x="0" y="196" width="320" height="24" fill="#C08A5B" opacity="0.35"/>
    <use href="#nisse-hode" x="160" y="90"/>
    <path d="M86 18 H234 V198 H86 Z M141 75 a19 19 0 1 0 38 0 a19 19 0 1 0 -38 0 Z" fill="#FBFBF6" fill-rule="evenodd" ${K}/>
    <path d="M146 58 L128 28 M137 43 L118 40 M128 28 L118 22 M174 58 L192 28 M183 43 L202 40 M192 28 L202 22" fill="none" stroke="#17392B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M146 58 L128 28 M137 43 L118 40 M128 28 L118 22 M174 58 L192 28 M183 43 L202 40 M192 28 L202 22" fill="none" stroke="#C08A5B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="133" cy="70" rx="11" ry="6" transform="rotate(-20 133 70)" fill="#C08A5B" ${K}/>
    <ellipse cx="187" cy="70" rx="11" ry="6" transform="rotate(20 187 70)" fill="#C08A5B" ${K}/>
    <path d="M144 96 Q120 104 120 140 L122 176 L198 176 L200 140 Q200 104 176 96 Z" fill="#C08A5B" ${K}/>
    <ellipse cx="160" cy="132" rx="18" ry="24" fill="#FFFFFF" ${K} stroke-width="2"/>
    <path d="M138 96 Q160 106 182 96" fill="none" stroke="#C6232F" stroke-width="8" stroke-linecap="round"/>
    <rect x="130" y="174" width="16" height="14" fill="#C08A5B" ${K}/><rect x="174" y="174" width="16" height="14" fill="#C08A5B" ${K}/>
    <rect x="128" y="186" width="20" height="7" rx="2" fill="#9AA9A4" ${K} stroke-width="2"/><rect x="172" y="186" width="20" height="7" rx="2" fill="#9AA9A4" ${K} stroke-width="2"/>
  `,

  'monstertruck-hoppet': `
    <rect x="0" y="190" width="320" height="30" fill="#C08A5B" opacity="0.35"/>
    <path d="M196 130 Q252 36 314 128" fill="none" stroke="#17392B" stroke-width="2" stroke-dasharray="5 7" opacity="0.5"/>
    <rect x="112" y="150" width="72" height="40" rx="3" fill="#2F6B4F" ${K}/>
    <rect x="120" y="157" width="64" height="26" fill="#FBFBF6" ${K} stroke-width="2"/>
    <path d="M124 166 H180 M124 174 H180" stroke="#9AA9A4" stroke-width="1.5"/>
    <path d="M12 181 L186 138 L188 147 L14 190 Z" fill="#C08A5B" ${K}/>
    <g transform="translate(140 150) rotate(-14)">
      <use href="#nisse-sitter" y="-30"/>
      <rect x="-34" y="-38" width="68" height="20" rx="5" fill="#E8B33A" ${K}/>
      <circle cx="-20" cy="-13" r="13" fill="#17392B" ${K}/><circle cx="-20" cy="-13" r="5" fill="#9AA9A4"/>
      <circle cx="20" cy="-13" r="13" fill="#17392B" ${K}/><circle cx="20" cy="-13" r="5" fill="#9AA9A4"/>
    </g>
    ${bil(206, '#C6232F')}
    ${bil(237, '#2F6B4F')}
    ${bil(268, '#9AA9A4')}
    ${bil(299, '#FFFFFF')}
  `,

  'fallskjerm-krasjlanding': `
    <rect x="0" y="188" width="320" height="32" fill="#C08A5B" opacity="0.35"/>
    <ellipse cx="160" cy="126" rx="92" ry="15" fill="#C08A5B" ${K}/>
    <g transform="translate(160 50) rotate(170) scale(1.2)" ${K}>
      <use href="#nisse-armer-ut"/>
      <g transform="rotate(22 -7 -16)"><rect x="-11" y="-16" width="8" height="14" fill="#2F6B4F"/><ellipse cx="-8" cy="-2" rx="7.5" ry="4.5" fill="#C08A5B"/></g>
      <g transform="rotate(-22 7 -16)"><rect x="3" y="-16" width="8" height="14" fill="#2F6B4F"/><ellipse cx="8" cy="-2" rx="7.5" ry="4.5" fill="#C08A5B"/></g>
      <path d="M-12 -47 L12 -47 L18 -15 L-18 -15 Z" fill="#C6232F"/>
      <path d="M-15.6 -26 L15.6 -26" stroke-width="5"/>
      <rect x="-3.5" y="-29" width="7" height="6" rx="1" fill="#E8B33A" stroke-width="2"/>
    </g>
    <circle cx="102" cy="114" r="17" fill="#C6232F" ${K}/>
    <path d="M102 97 L104 89" fill="none" ${K}/>
    <circle cx="220" cy="112" r="17" fill="#2F6B4F" ${K}/>
    <g transform="rotate(20 240 38)">
      <path d="M202 48 Q204 12 240 10 Q276 12 278 48 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 q-5.4 6 -10.9 0 Z" fill="#FFFFFF" ${K}/>
      <path d="M240 11 L217 48 M240 11 L240 50 M240 11 L263 48" fill="none" stroke="#9AA9A4" stroke-width="2"/>
    </g>
    <path d="M201 34 L164 81 M236 49 L164 81 M272 60 L164 81" fill="none" stroke="#17392B" stroke-width="1.6"/>
    <circle cx="138" cy="122" r="15" fill="#E8B33A" ${K}/>
    <circle cx="184" cy="122" r="16" fill="#C6232F" ${K}/>
    <path d="M184 106 L186 98" fill="none" ${K}/>
    <path d="M68 126 A92 15 0 0 0 252 126 Q248 190 160 190 Q72 190 68 126 Z" fill="#C08A5B" ${K}/>
    <path d="M128 86 l-9 -8 M122 99 l-12 -2 M196 92 l11 -4" fill="none" ${K} stroke-width="2.5"/>
  `,

  'frostavskjeden-i-vinduet': `
    <rect x="66" y="8" width="188" height="188" rx="4" fill="#C08A5B" ${K}/>
    <rect x="78" y="20" width="164" height="164" fill="#BFE0E8" ${K}/>
    <g transform="translate(160 170) rotate(-6) scale(1.25)">
      <g fill="#9AA9A4" stroke="#9AA9A4" stroke-width="24" stroke-linejoin="round" stroke-linecap="round">${OMRISS}</g>
      <g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="20" stroke-linejoin="round" stroke-linecap="round">${OMRISS}</g>
      <g fill="#BFE0E8" stroke="#BFE0E8" stroke-width="2" stroke-linejoin="round">${OMRISS}</g>
    </g>
    ${gnist(98, 40, '#FFFFFF')}
    ${gnist(222, 46, '#FFFFFF', 6)}
    ${gnist(100, 150, '#FFFFFF', 5)}
    ${gnist(226, 128, '#FFFFFF')}
    <rect x="52" y="192" width="216" height="12" rx="3" fill="#C08A5B" ${K}/>
    <use href="#lapp" x="228" y="180"/>
  `,

  'godteriportalen': `
    <rect x="0" y="186" width="320" height="34" fill="#C08A5B" opacity="0.35"/>
    <rect x="96" y="10" width="128" height="177" rx="3" fill="#FFFFFF" ${K}/>
    <path d="M160 76 a7 7 0 0 1 14 0 a14 14 0 0 1 -28 0 a21 21 0 0 1 42 0 a28 28 0 0 1 -56 0 a35 35 0 0 1 70 0 a42 42 0 0 1 -84 0" fill="none" stroke="#17392B" stroke-width="11" stroke-linecap="round"/>
    <path d="M160 76 a7 7 0 0 1 14 0 a14 14 0 0 1 -28 0 a21 21 0 0 1 42 0 a28 28 0 0 1 -56 0 a35 35 0 0 1 70 0 a42 42 0 0 1 -84 0" fill="none" stroke="#C6232F" stroke-width="6" stroke-linecap="round"/>
    ${gnist(112, 26, '#E8B33A')}
    ${gnist(210, 24, '#E8B33A', 6)}
    <path d="M158 60 L192 68 L190 104 L158 92 A16 16 0 0 1 158 60 Z" fill="#C08A5B" ${K}/>
    <ellipse cx="191" cy="86" rx="10" ry="18" fill="#17392B" ${K}/>
    ${godt(192, 94, '#2F6B4F', 60)}
    ${godt(200, 116, '#E8B33A', 20)}
    ${godt(208, 138, '#C6232F', -30)}
    ${godt(214, 160, '#FFFFFF', 10)}
    ${godt(206, 179, '#C6232F', 10)}
    ${godt(230, 180, '#E8B33A', -15)}
    ${godt(254, 179, '#2F6B4F', 30)}
    ${godt(240, 165, '#C6232F', -40)}
    <g transform="translate(180 164) rotate(-90)">
      <use href="#nisse-kropp"/><use href="#nisse-armer-ned"/><use href="#nisse-hode" y="-44"/>
    </g>
  `,
};
