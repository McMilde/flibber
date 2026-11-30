// Tegninger, del 2. Se scener-1.js og symboler.js for format og stil.

const K = 'stroke="#17392B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const f1 = (n) => n.toFixed(1);

// Ring av godterier langs kanten av en tallerken (cx, cy, rx, ry), med fargestriper inn mot midten.
const skittles = (cx, cy, rx, ry) => {
  const farger = ['#C6232F', '#E8B33A', '#2F6B4F', '#C08A5B', '#BFE0E8'];
  const n = 15;
  const d = Math.PI / n;
  const p = (r, v) => `${f1(cx + rx * r * Math.cos(v))} ${f1(cy + ry * r * Math.sin(v))}`;
  let striper = '';
  let godt = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const farge = farger[i % farger.length];
    striper += `<path d="M${p(1, a - d)} L${p(1, a + d)} L${p(0.22, a)} Z" fill="${farge}" opacity="0.55"/>`;
    const [x, y] = p(1, a).split(' ');
    godt += `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${farge}" ${K} stroke-width="2"/>`;
  }
  return striper + godt;
};

// Kosedyr (bamse) med norsk flagg. Anker: midt under bamsen. s = -1 speiler (flagget til venstre).
const bamse = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s} 1)" ${K}>
    <path d="M13 -16 L15 -70" fill="none" stroke-width="2.5"/>
    <rect x="15" y="-70" width="26" height="17" fill="#C6232F" stroke-width="2"/>
    <path d="M15 -61.5 H41 M24 -70 V-53" stroke="#FFFFFF" stroke-width="5" stroke-linecap="butt"/>
    <path d="M15 -61.5 H41 M24 -70 V-53" stroke-width="2.2" stroke-linecap="butt"/>
    <rect x="15" y="-70" width="26" height="17" fill="none" stroke-width="2"/>
    <ellipse cx="0" cy="-13" rx="14" ry="13" fill="#C08A5B"/>
    <circle cx="-9" cy="-45" r="5" fill="#C08A5B"/><circle cx="9" cy="-45" r="5" fill="#C08A5B"/>
    <circle cx="0" cy="-35" r="12" fill="#C08A5B"/>
    <ellipse cx="0" cy="-30" rx="5.5" ry="4.5" fill="#FBFBF6" stroke-width="2"/>
    <circle cx="0" cy="-32" r="1.8" fill="#17392B" stroke="none"/>
    <circle cx="-4.5" cy="-38" r="1.6" fill="#17392B" stroke="none"/><circle cx="4.5" cy="-38" r="1.6" fill="#17392B" stroke="none"/>
    <circle cx="13" cy="-18" r="4.5" fill="#C08A5B"/>
  </g>`;

// Plastkopp opp ned med hvit kant nederst. Anker: midt under kanten.
const koppNed = (x, y) => `
  <path d="M${x - 17} ${y} L${x - 12} ${y - 32} L${x + 12} ${y - 32} L${x + 17} ${y} Z" fill="#2F6B4F" ${K}/>
  <rect x="${x - 19}" y="${y - 6}" width="38" height="6" rx="3" fill="#FFFFFF" ${K} stroke-width="2"/>`;

// En rad sukkerbiter (s x s) som starter i x0 på høyden y (bunnen). hopp = biter som mangler (døra).
const sukkerrad = (x0, y, antall, s, hopp = []) => {
  let ut = '';
  for (let i = 0; i < antall; i++) {
    if (!hopp.includes(i)) ut += `<rect x="${x0 + i * s}" y="${y - s}" width="${s}" height="${s}" rx="2" fill="#FFFFFF" ${K} stroke-width="2.5"/>`;
  }
  return ut;
};

export default {
  'regnbue-skittles': `
    <rect x="0" y="92" width="320" height="128" fill="#C08A5B" opacity="0.35"/>
    <ellipse cx="140" cy="146" rx="112" ry="56" fill="#FFFFFF" ${K}/>
    <ellipse cx="140" cy="146" rx="80" ry="38" fill="none" stroke="#9AA9A4" stroke-width="2"/>
    ${skittles(140, 146, 96, 46)}
    <ellipse cx="140" cy="146" rx="18" ry="8" fill="#BFE0E8" stroke="#9AA9A4" stroke-width="1.5"/>
    <path d="M264 66 L304 66 L300 150 Q284 156 268 150 Z" fill="#FFFFFF" opacity="0.7"/>
    <path d="M265.5 92 L302.8 92 L300 150 Q284 156 268 150 Z" fill="#BFE0E8"/>
    <ellipse cx="284" cy="92" rx="18.5" ry="4" fill="#BFE0E8" ${K} stroke-width="2"/>
    <path d="M264 66 L268 150 Q284 156 300 150 L304 66" fill="none" ${K}/>
    <ellipse cx="284" cy="66" rx="20" ry="5" fill="none" ${K}/>
    <use href="#lapp" x="288" y="188"/>
  `,

  'potetgullfabrikken': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <rect x="30" y="128" width="170" height="42" fill="#9AA9A4" ${K}/>
    <rect x="24" y="114" width="182" height="18" rx="3" fill="#FFFFFF" ${K}/>
    <rect x="46" y="138" width="80" height="26" rx="2" fill="#FFFFFF" ${K} stroke-width="2.5"/>
    <ellipse cx="61" cy="151" rx="8" ry="5" fill="#E8B33A" ${K} stroke-width="2"/>
    <path d="M76 147 H116 M76 155 H106" fill="none" ${K} stroke-width="2"/>
    <use href="#nisse-sitter" x="160" y="114"/>
    <ellipse cx="193" cy="99" rx="16" ry="13" fill="#C08A5B" ${K}/>
    <ellipse cx="193" cy="99" rx="11" ry="8.5" fill="#FBFBF6"/>
    <circle cx="179.5" cy="105" r="4.5" fill="#F4C7A1" ${K}/>
    <g fill="#E8B33A" ${K} stroke-width="2">
      <ellipse cx="208" cy="164" rx="13" ry="6" transform="rotate(-10 208 164)"/>
      <ellipse cx="232" cy="166" rx="13" ry="6" transform="rotate(8 232 166)"/>
      <ellipse cx="256" cy="165" rx="13" ry="6" transform="rotate(-6 256 165)"/>
      <ellipse cx="280" cy="166" rx="12" ry="6" transform="rotate(10 280 166)"/>
      <ellipse cx="220" cy="156" rx="12" ry="6" transform="rotate(14 220 156)"/>
      <ellipse cx="244" cy="155" rx="13" ry="6" transform="rotate(-12 244 155)"/>
      <ellipse cx="267" cy="156" rx="12" ry="6" transform="rotate(6 267 156)"/>
      <ellipse cx="232" cy="146" rx="12" ry="6" transform="rotate(-4 232 146)"/>
      <ellipse cx="255" cy="146" rx="11" ry="6" transform="rotate(12 255 146)"/>
      <ellipse cx="244" cy="137" rx="11" ry="6" transform="rotate(-8 244 137)"/>
    </g>
  `,

  'det-renner-strossel-fra-springen': `
    <rect x="0" y="118" width="320" height="102" fill="#C08A5B" opacity="0.35"/>
    <rect x="84" y="132" width="164" height="62" rx="12" fill="#9AA9A4" ${K}/>
    <rect x="96" y="140" width="140" height="46" rx="8" fill="#DCE8E4" stroke="#17392B" stroke-width="2"/>
    <circle cx="166" cy="176" r="5" fill="#9AA9A4" stroke="#17392B" stroke-width="2"/>
    <path d="M166 134 L166 62 Q166 38 190 38 Q214 38 214 62 L214 74" fill="none" stroke="#17392B" stroke-width="15" stroke-linecap="round"/>
    <path d="M166 134 L166 62 Q166 38 190 38 Q214 38 214 62 L214 74" fill="none" stroke="#9AA9A4" stroke-width="9" stroke-linecap="round"/>
    <path d="M168 96 L188 88" fill="none" stroke="#17392B" stroke-width="10" stroke-linecap="round"/>
    <path d="M168 96 L188 88" fill="none" stroke="#9AA9A4" stroke-width="4" stroke-linecap="round"/>
    <rect x="152" y="124" width="28" height="14" rx="4" fill="#9AA9A4" ${K}/>
    <rect x="203" y="78" width="22" height="96" rx="4" fill="#FFFFFF" opacity="0.5" stroke="#9AA9A4" stroke-width="1.5"/>
    <path d="M206 83l6 2M223 102l-6 2M208 111l5 4M217 131l4 5M211 138l-5 4M221 158l-2 6M229 170l3 6M217 177l6 3M224 173l-6 2M220 96l-5 4M206 103l4 5M221 126l-6 0M206 132l5 4M219 150l-2 6M208 158l5 4M224 174l-6 3M221 178l5 3M229 177l-6 1M216 89l4 5M213 99l-6 1M220 115l-3 6M205 124l6 2M217 147l6 1M205 152l6 2M207 173l0 6M230 175l-1 6M204 174l5 4M223 172l-4 5M220 81l2 6M207 89l5 4M219 109l2 6M211 116l-6 3M217 137l3 5M209 146l4 5M207 171l1 6M229 179l-6 1M223 172l-5 3M214 175l5 5" stroke="#17392B" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M206 83l6 2M223 102l-6 2M208 111l5 4M217 131l4 5M211 138l-5 4M221 158l-2 6M229 170l3 6M217 177l6 3M224 173l-6 2" stroke="#C6232F" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M220 96l-5 4M206 103l4 5M221 126l-6 0M206 132l5 4M219 150l-2 6M208 158l5 4M224 174l-6 3M221 178l5 3M229 177l-6 1" stroke="#E8B33A" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M216 89l4 5M213 99l-6 1M220 115l-3 6M205 124l6 2M217 147l6 1M205 152l6 2M207 173l0 6M230 175l-1 6M204 174l5 4M223 172l-4 5" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M220 81l2 6M207 89l5 4M219 109l2 6M211 116l-6 3M217 137l3 5M209 146l4 5M207 171l1 6M229 179l-6 1M223 172l-5 3M214 175l5 5" stroke="#2F6B4F" stroke-width="3.5" stroke-linecap="round"/>
    <use href="#lapp" x="46" y="164"/>
  `,

  'kvikk-lunsj-jenga': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <g fill="#C6232F" ${K} stroke-width="2.5">
      <rect x="66" y="157" width="80" height="13"/><rect x="66" y="144" width="80" height="13"/>
      <rect x="66" y="131" width="80" height="13"/><rect x="66" y="118" width="80" height="13"/>
      <rect x="66" y="105" width="80" height="13"/><rect x="66" y="92" width="80" height="13"/>
      <rect x="66" y="79" width="80" height="13"/><rect x="66" y="66" width="80" height="13"/>
    </g>
    <path d="M92.7 157 V170 M119.3 157 V170 M92.7 131 V144 M119.3 131 V144 M92.7 105 V118 M119.3 105 V118 M92.7 79 V92 M119.3 79 V92" fill="none" ${K} stroke-width="2.5"/>
    <path d="M72 150.5 H140 M72 98.5 H140 M72 72.5 H140" fill="none" stroke="#FFFFFF" stroke-width="2"/>
    <g transform="translate(216 170) rotate(10)">
      <path d="M11 -45 L4 -40 L-38 -36 L-38 -30 L6 -32 Z" fill="#C6232F" ${K}/>
      <use href="#nisse-kropp"/>
      <path d="M-10 -46 L-38 -53 L-38 -46 L-10 -40 Z" fill="#C6232F" ${K}/>
      <use href="#nisse-hode" y="-44"/>
    </g>
    <rect x="110" y="118" width="80" height="13" fill="#C6232F" ${K} stroke-width="2.5"/>
    <path d="M116 124.5 H184" fill="none" stroke="#FFFFFF" stroke-width="2"/>
    <g fill="#F4C7A1" ${K}>
      <circle cx="185.3" cy="113.8" r="4.5"/><circle cx="182.5" cy="133" r="4.5"/>
    </g>
    <use href="#lapp" x="34" y="152"/>
  `,

  'holmenkollen-pa-kjokkenbenken': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <rect x="20" y="118" width="82" height="52" rx="3" fill="#2F6B4F" ${K}/>
    <rect x="20" y="124" width="76" height="40" fill="#FFFFFF" ${K} stroke-width="2"/>
    <path d="M26 134 H90 M26 144 H90 M26 154 H90" fill="none" stroke="#9AA9A4" stroke-width="2"/>
    <path d="M84 106 L262 163 L262 170 L84 113 Z" fill="#C08A5B" ${K}/>
    <path d="M84 100.5 L262 157.5 L262 163 L84 106 Z" fill="#FFFFFF" ${K} stroke-width="2.5"/>
    <path d="M150 121.7 l-1.7 5.2 M196 136.5 l-1.7 5.2 M242 151.2 l-1.7 5.2" fill="none" stroke="#9AA9A4" stroke-width="1.5"/>
    <g transform="translate(106 107.6) rotate(17.8)">
      <path d="M-32 -3 H40 Q47 -3 50 -10" fill="none" stroke="#17392B" stroke-width="8" stroke-linecap="round"/>
      <path d="M-32 -3 H40 Q47 -3 50 -10" fill="none" stroke="#C08A5B" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <use href="#nisse-star" transform="translate(108 101) rotate(26)"/>
    ${bamse(172, 170)}
    ${bamse(284, 170, -1)}
  `,

  'sukkerbit-igloen': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <rect x="142" y="134" width="36" height="36" fill="#17392B" opacity="0.35"/>
    ${sukkerrad(70, 170, 10, 18, [4, 5])}
    ${sukkerrad(79, 152, 9, 18, [4])}
    ${sukkerrad(88, 134, 8, 18)}
    ${sukkerrad(115, 116, 5, 18)}
    <use href="#nisse-kikker" x="160" y="98"/>
    ${sukkerrad(266, 170, 2, 18)}${sukkerrad(275, 152, 1, 18)}
    <use href="#lapp" x="40" y="154"/>
  `,

  'koppe-juletreet': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    ${koppNed(103, 170)}${koppNed(141, 170)}${koppNed(179, 170)}${koppNed(217, 170)}
    ${koppNed(122, 138)}${koppNed(160, 138)}${koppNed(198, 138)}
    ${koppNed(141, 106)}${koppNed(179, 106)}
    ${koppNed(160, 74)}
    <path d="M160 18 L164 29 L176 29 L166.5 36 L170 47 L160 40 L150 47 L153.5 36 L144 29 L156 29 Z" fill="#E8B33A" ${K} stroke-width="2.5"/>
    <rect x="263" y="118" width="10" height="8" rx="2" fill="#9AA9A4" ${K} stroke-width="2.5"/>
    <circle cx="268" cy="148" r="22" fill="#FFFFFF" ${K}/>
    <path d="M268 132 V136 M284 148 H280 M268 164 V160 M252 148 H256" fill="none" ${K} stroke-width="2"/>
    <path d="M268 148 L268 137 M268 148 L276 153" fill="none" ${K} stroke-width="2.5"/>
    <use href="#lapp" x="42" y="154"/>
  `,

  'smeltet-snomann': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <path d="M70 108 Q74 170 148 170 Q222 170 226 108 Z" fill="#FFFFFF" ${K}/>
    <ellipse cx="148" cy="108" rx="78" ry="14" fill="#FFFFFF" ${K}/>
    <ellipse cx="148" cy="114" rx="68" ry="9" fill="#BFE0E8" stroke="#17392B" stroke-width="2"/>
    <path d="M104 116 L64 78 M78 91 L64 94 M194 116 L234 76 M222 88 L237 89" fill="none" stroke="#17392B" stroke-width="9" stroke-linecap="round"/>
    <path d="M104 116 L64 78 M78 91 L64 94 M194 116 L234 76 M222 88 L237 89" fill="none" stroke="#C08A5B" stroke-width="4" stroke-linecap="round"/>
    <path d="M118 112 L174 104 L174 118 Z" fill="#E8B33A" ${K}/>
    <path d="M174 111 l12 -9 M174 111 l14 -1 M174 111 l12 7" fill="none" stroke="#2F6B4F" stroke-width="4" stroke-linecap="round"/>
    <g fill="#17392B">
      <circle cx="122" cy="119" r="4.5"/><circle cx="140" cy="120" r="4.5"/><circle cx="160" cy="120" r="4"/><circle cx="180" cy="121" r="4"/>
    </g>
    <path d="M210 104 L228 107 L231 156 L213 156 Z" fill="#C6232F" ${K}/>
    <path d="M212.5 120 H229 M213 134 H229.8 M213 148 H230.5" fill="none" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M216 158 v8 M222 158 v8 M228 158 v8" fill="none" ${K} stroke-width="2"/>
    <use href="#lapp" x="40" y="156"/>
  `,
};
