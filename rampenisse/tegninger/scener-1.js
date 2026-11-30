// Tegninger, del 1. Hver verdi er SVG-innhold for viewBox="0 0 320 220".
// Bruk delene fra symboler.js med <use href="#id" x y>. Se stilreglene der.

const K = 'stroke="#17392B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

export default {
  'nissen-fisker-godteri': `
    <rect x="0" y="176" width="320" height="44" fill="#C08A5B" opacity="0.35"/>
    <rect x="12" y="170" width="296" height="12" rx="6" fill="#C08A5B" ${K}/>
    <path d="M92 116 Q96 170 170 170 Q244 170 248 116 Z" fill="#FFFFFF" ${K}/>
    <ellipse cx="170" cy="116" rx="78" ry="13" fill="#BFE0E8" ${K}/>
    <use href="#fisk" x="150" y="117"/>
    <use href="#fisk" x="186" y="114" transform="rotate(8 186 114)"/>
    <use href="#nisse-sitter" x="102" y="112"/>
    <path d="M119 104 L214 38" stroke="#17392B" stroke-width="10" stroke-linecap="round"/>
    <path d="M119 104 L214 38" stroke="#E8B33A" stroke-width="5" stroke-linecap="round"/>
    <path d="M211 40 L216 37" stroke="#17392B" stroke-width="7" stroke-linecap="round"/>
    <circle cx="121.5" cy="103" r="4.5" fill="#F4C7A1" ${K}/>
    <path d="M216 37 L216 88" fill="none" stroke="#17392B" stroke-width="1.6"/>
    <use href="#fisk" x="216" y="100" transform="rotate(-90 216 100)"/>
    <path d="M232 70 l8 -6 M236 80 l10 -2" fill="none" ${K} stroke-width="2"/>
    <use href="#lapp" x="276" y="154"/>
  `,

  'nissen-pa-taubane': `
    <rect x="0" y="200" width="320" height="20" fill="#C08A5B" opacity="0.35"/>
    <rect x="18" y="34" width="74" height="168" rx="4" fill="#C08A5B" ${K}/>
    <path d="M18 88 L92 88 M18 144 L92 144" fill="none" ${K}/>
    <rect x="26" y="58" width="10" height="30" fill="#C6232F" ${K} stroke-width="2"/>
    <rect x="38" y="62" width="10" height="26" fill="#2F6B4F" ${K} stroke-width="2"/>
    <rect x="50" y="56" width="12" height="32" fill="#E8B33A" ${K} stroke-width="2"/>
    <rect x="28" y="114" width="12" height="30" fill="#DCE8E4" ${K} stroke-width="2"/>
    <rect x="42" y="118" width="10" height="26" fill="#C6232F" ${K} stroke-width="2"/>
    <rect x="238" y="74" width="66" height="96" fill="#BFE0E8" ${K}/>
    <path d="M271 74 L271 170 M238 122 L304 122" fill="none" ${K} stroke-width="2.5"/>
    <path d="M232 66 Q244 120 236 176 L226 176 L226 66 Z" fill="#C6232F" ${K}/>
    <path d="M310 66 Q298 120 306 176 L316 176 L316 66 Z" fill="#C6232F" ${K}/>
    <path d="M220 64 L320 64" fill="none" ${K} stroke-width="4"/>
    <path d="M88 38 L300 64" fill="none" stroke="#17392B" stroke-width="2"/>
    <path d="M182 57 L182 52 q0 -8 -6 -8 q-5 0 -5 5" fill="none" stroke="#17392B" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M182 57 L146 71 L218 71 Z" fill="none" stroke="#17392B" stroke-width="5" stroke-linejoin="round"/>
    <path d="M182 57 L146 71 L218 71 Z" fill="none" stroke="#9AA9A4" stroke-width="2" stroke-linejoin="round"/>
    <use href="#nisse-henger" x="182" y="73"/>
    <path d="M132 64 l-24 -6 M128 82 l-28 -4 M134 100 l-22 -2" fill="none" ${K} stroke-width="2" opacity="0.6"/>
  `,

  'snoengel-i-melet': `
    <rect x="40" y="14" width="240" height="192" rx="16" fill="#9AA9A4" ${K}/>
    <rect x="52" y="26" width="216" height="168" rx="10" fill="#FBFBF6" stroke="#9AA9A4" stroke-width="2"/>
    <g fill="#DCE8E4">
      <path d="M149 121 L98 138 A54 54 0 0 1 124 73 Z"/>
      <path d="M171 121 L222 138 A54 54 0 0 0 196 73 Z"/>
      <path d="M146 136 L120 182 Q160 196 200 182 L174 136 Z"/>
      <circle cx="160" cy="98" r="24"/>
    </g>
    <path d="M98 138 A54 54 0 0 1 124 73 M222 138 A54 54 0 0 0 196 73 M120 182 Q160 196 200 182" fill="none" stroke="#C9D8D3" stroke-width="2"/>
    <use href="#nisse-ligger" x="160" y="166"/>
    <circle cx="30" cy="60" r="2" fill="#FBFBF6" stroke="#9AA9A4" stroke-width="1"/>
    <circle cx="292" cy="150" r="2.5" fill="#FBFBF6" stroke="#9AA9A4" stroke-width="1"/>
    <circle cx="300" cy="166" r="1.6" fill="#FBFBF6" stroke="#9AA9A4" stroke-width="1"/>
    <circle cx="24" cy="180" r="2" fill="#FBFBF6" stroke="#9AA9A4" stroke-width="1"/>
  `,
};
