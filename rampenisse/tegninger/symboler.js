// Gjenbrukbare tegnedeler for alle scener (SVG <g> i <defs>, brukes med <use href="#id" x y>).
// Stil: flate farger, grangrønn kontur (stroke 3, runde ender). Ingen tekst i tegningene.
// Ankerpunkt (0,0) for hver del står i kommentaren. Delene skaleres ikke i <use>, de tegnes i scenestørrelse.
//
// Farger:
//   kontur #17392B  rød #C6232F  hvit #FFFFFF  frost #DCE8E4  gull #E8B33A
//   hud #F4C7A1  tre #C08A5B  grå #9AA9A4  grønn #2F6B4F  vann #BFE0E8  mel #FBFBF6

const K = 'stroke="#17392B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

export const SYMBOLER = `
<defs>
  <!-- Nissens hode. Anker: midt under haka. Høyde ca. 58. -->
  <g id="nisse-hode" ${K}>
    <path d="M-15 -29 Q-13 -53 8 -57 Q25 -59 31 -41 Q23 -47 14 -45 Q19 -38 16 -29 Z" fill="#C6232F"/>
    <circle cx="31" cy="-40" r="5.5" fill="#FFFFFF"/>
    <circle cx="0" cy="-15" r="15" fill="#F4C7A1"/>
    <rect x="-18" y="-33" width="36" height="9" rx="4.5" fill="#FFFFFF"/>
    <circle cx="-9" cy="-10" r="3" fill="#C6232F" opacity="0.28" stroke="none"/>
    <circle cx="9" cy="-10" r="3" fill="#C6232F" opacity="0.28" stroke="none"/>
    <circle cx="-5" cy="-17" r="1.9" fill="#17392B" stroke="none"/>
    <circle cx="5" cy="-17" r="1.9" fill="#17392B" stroke="none"/>
    <path d="M-9 -22.5 L-3 -21" stroke-width="2" fill="none"/>
    <path d="M3 -21 L9 -23.5" stroke-width="2" fill="none"/>
    <circle cx="0" cy="-12" r="3.2" fill="#E9A07A" stroke-width="2"/>
    <path d="M-7 -6.5 Q1 -1 8 -8.5" stroke-width="2.5" fill="none"/>
  </g>

  <!-- Kropp med kjole, belte og bein. Anker: mellom føttene, på gulvet. -->
  <g id="nisse-kropp" ${K}>
    <rect x="-11" y="-16" width="8" height="12" fill="#2F6B4F"/>
    <rect x="3" y="-16" width="8" height="12" fill="#2F6B4F"/>
    <ellipse cx="-8" cy="-3.5" rx="7.5" ry="4.5" fill="#C08A5B"/>
    <ellipse cx="8" cy="-3.5" rx="7.5" ry="4.5" fill="#C08A5B"/>
    <path d="M-12 -47 L12 -47 L18 -15 L-18 -15 Z" fill="#C6232F"/>
    <path d="M-15.6 -26 L15.6 -26" stroke-width="5" stroke="#17392B"/>
    <rect x="-3.5" y="-29" width="7" height="6" rx="1" fill="#E8B33A" stroke-width="2"/>
  </g>

  <g id="nisse-armer-ned" ${K}>
    <path d="M-11 -45 L-22 -27 L-16 -24 L-8 -37 Z" fill="#C6232F"/>
    <path d="M11 -45 L22 -27 L16 -24 L8 -37 Z" fill="#C6232F"/>
    <circle cx="-19.5" cy="-24" r="4.5" fill="#F4C7A1"/>
    <circle cx="19.5" cy="-24" r="4.5" fill="#F4C7A1"/>
  </g>

  <g id="nisse-armer-opp" ${K}>
    <path d="M-12 -46 L-34 -102 L-27 -105 L-5 -48 Z" fill="#C6232F"/>
    <path d="M12 -46 L34 -102 L27 -105 L5 -48 Z" fill="#C6232F"/>
    <circle cx="-31" cy="-107" r="4.5" fill="#F4C7A1"/>
    <circle cx="31" cy="-107" r="4.5" fill="#F4C7A1"/>
  </g>

  <g id="nisse-armer-ut" ${K}>
    <path d="M-11 -45 L-38 -56 L-36 -62 L-9 -51 Z" fill="#C6232F"/>
    <path d="M11 -45 L38 -56 L36 -62 L9 -51 Z" fill="#C6232F"/>
    <circle cx="-40" cy="-60" r="4.5" fill="#F4C7A1"/>
    <circle cx="40" cy="-60" r="4.5" fill="#F4C7A1"/>
  </g>

  <!-- Nissen står. Anker: mellom føttene. Ca. 60 bred, 105 høy. -->
  <g id="nisse-star">
    <use href="#nisse-kropp"/>
    <use href="#nisse-armer-ned"/>
    <use href="#nisse-hode" y="-44"/>
  </g>

  <!-- Nissen henger etter armene. Anker: mellom hendene (der han holder seg fast). -->
  <g id="nisse-henger">
    <g transform="translate(0 107)">
      <use href="#nisse-kropp"/>
      <use href="#nisse-hode" y="-44"/>
      <use href="#nisse-armer-opp"/>
    </g>
  </g>

  <!-- Nissen ligger på ryggen sett ovenfra, med armene ut (snøengel). Anker: mellom føttene. -->
  <g id="nisse-ligger">
    <use href="#nisse-kropp"/>
    <use href="#nisse-armer-ut"/>
    <use href="#nisse-hode" y="-44"/>
  </g>

  <!-- Nissen sitter på en kant med beina dinglende. Anker: midt på setet, på kanten. -->
  <g id="nisse-sitter" ${K}>
    <rect x="-11" y="-2" width="8" height="14" fill="#2F6B4F"/>
    <rect x="3" y="-2" width="8" height="14" fill="#2F6B4F"/>
    <ellipse cx="-8" cy="13" rx="7.5" ry="4.5" fill="#C08A5B"/>
    <ellipse cx="8" cy="13" rx="7.5" ry="4.5" fill="#C08A5B"/>
    <path d="M-12 -32 L12 -32 L17 0 L-17 0 Z" fill="#C6232F"/>
    <path d="M-14.6 -11 L14.6 -11" stroke-width="5"/>
    <rect x="-3.5" y="-14" width="7" height="6" rx="1" fill="#E8B33A" stroke-width="2"/>
    <use href="#nisse-armer-ned" y="15"/>
    <use href="#nisse-hode" y="-29"/>
  </g>

  <!-- Nissen kikker opp over en kant. Anker: midt på kanten. Hendene holder i kanten. -->
  <g id="nisse-kikker" ${K}>
    <use href="#nisse-hode" y="2"/>
    <circle cx="-21" cy="0" r="5.5" fill="#F4C7A1"/>
    <circle cx="21" cy="0" r="5.5" fill="#F4C7A1"/>
  </g>

  <!-- Lapp fra nissen. Anker: midt på lappen. 34 x 26. -->
  <g id="lapp" ${K}>
    <path d="M-17 -13 L17 -13 L17 13 L-17 13 Z" fill="#FFFFFF" transform="rotate(-6)"/>
    <path d="M-11 -5 L10 -7 M-10 1 L11 -1 M-10 7 L4 6" stroke-width="2" fill="none"/>
  </g>

  <!-- Dorull stående. Anker: midt på bunnen. -->
  <g id="dorull" ${K}>
    <path d="M-14 0 L-14 -30 L14 -30 L14 0 Z" fill="#FFFFFF"/>
    <ellipse cx="0" cy="-30" rx="14" ry="5" fill="#FFFFFF"/>
    <ellipse cx="0" cy="-30" rx="5" ry="2" fill="#C08A5B" stroke-width="2"/>
  </g>

  <!-- Kopp. Anker: midt på bunnen. -->
  <g id="kopp" ${K}>
    <path d="M14 -22 Q26 -22 24 -12 Q22 -5 13 -7" fill="none" stroke-width="4"/>
    <path d="M-15 -28 L15 -28 L12 0 L-12 0 Z" fill="#C6232F"/>
  </g>

  <!-- Sko sett fra siden, tå mot høyre. Anker: midt under sålen. -->
  <g id="sko" ${K}>
    <path d="M-22 0 L-22 -20 L-6 -20 L-2 -10 Q16 -12 22 -4 L22 0 Z" fill="#C08A5B"/>
    <path d="M-22 -3 L22 -3" stroke-width="2"/>
  </g>

  <!-- Bok liggende. Anker: midt under boka. -->
  <g id="bok" ${K}>
    <rect x="-24" y="-10" width="48" height="10" rx="2" fill="#2F6B4F"/>
    <path d="M-20 -5 L20 -5" stroke="#FFFFFF" stroke-width="2"/>
  </g>

  <!-- Tapebit. Anker: midten. -->
  <g id="tape-bit">
    <rect x="-9" y="-4" width="18" height="8" fill="#FFFFFF" opacity="0.85" stroke="#9AA9A4" stroke-width="1.5" transform="rotate(-12)"/>
  </g>

  <!-- Godterifisk. Anker: midten, hode mot venstre. -->
  <g id="fisk" ${K} stroke-width="2.5">
    <path d="M-12 0 Q-4 -9 8 -2 L15 -8 L14 0 L15 8 L8 2 Q-4 9 -12 0 Z" fill="#C6232F"/>
    <circle cx="-6" cy="-1" r="1.3" fill="#17392B" stroke="none"/>
  </g>
</defs>`;
