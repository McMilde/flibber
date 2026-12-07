// Alle temaene og tegningene. Tegningen med id «x» ligger i tegninger/x.svg.

export const TEMAER = [
  { id: 'fotball', ikon: '⚽', navn: 'Fotball' },
  { id: 'biler', ikon: '🏎️', navn: 'Kule biler' },
  { id: 'maskiner', ikon: '🚒', navn: 'Utrykning og maskiner' },
  { id: 'dinoer', ikon: '🦖', navn: 'Dinosaurer' },
  { id: 'rom', ikon: '🚀', navn: 'Verdensrommet' },
  { id: 'hav', ikon: '🦈', navn: 'Havet' },
  { id: 'ridder', ikon: '🐉', navn: 'Drager og riddere' },
  { id: 'jul', ikon: '🎄', navn: 'Jul' },
  { id: 'tegn-selv', ikon: '✏️', navn: 'Tegn selv' },
];

export const TEGNINGER = [
  { id: 'fotball-spiss', tema: 'fotball' },
  { id: 'fotball-keeper', tema: 'fotball' },
  { id: 'fotball-mal', tema: 'fotball' },
  { id: 'fotball-pokal', tema: 'fotball' },
  { id: 'fotball-stadion', tema: 'fotball' },
  { id: 'fotball-drakt', tema: 'fotball' },
  { id: 'fotball-dino', tema: 'fotball' },
  { id: 'bil-racer', tema: 'biler' },
  { id: 'bil-monstertruck', tema: 'biler' },
  { id: 'bil-loop', tema: 'biler' },
  { id: 'bil-rally', tema: 'biler' },
  { id: 'bil-haihopp', tema: 'biler' },
  { id: 'bil-dragracer', tema: 'biler' },
  { id: 'maskin-brannbil', tema: 'maskiner' },
  { id: 'maskin-politibil', tema: 'maskiner' },
  { id: 'maskin-ambulanse', tema: 'maskiner' },
  { id: 'maskin-gravemaskin', tema: 'maskiner' },
  { id: 'maskin-traktor', tema: 'maskiner' },
  { id: 'dino-trex', tema: 'dinoer' },
  { id: 'dino-triceratops', tema: 'dinoer' },
  { id: 'dino-langhals', tema: 'dinoer' },
  { id: 'dino-egg', tema: 'dinoer' },
  { id: 'dino-skateboard', tema: 'dinoer' },
  { id: 'rom-rakett', tema: 'rom' },
  { id: 'rom-astronaut', tema: 'rom' },
  { id: 'rom-ufo', tema: 'rom' },
  { id: 'rom-robot', tema: 'rom' },
  { id: 'rom-planeter', tema: 'rom' },
  { id: 'blank', tema: 'tegn-selv' },
];

export function tegningsfil(id) {
  return `tegninger/${id}.svg`;
}
