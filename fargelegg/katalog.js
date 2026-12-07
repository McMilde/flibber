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
  { id: 'blank', tema: 'tegn-selv' },
];

export function tegningsfil(id) {
  return `tegninger/${id}.svg`;
}
