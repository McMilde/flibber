// Bevegelser i feiringen. Steg skrives i tegningsenheter (arket er 800×600) og blir til keyframes
// for Web Animations. Hvert lag fyller hele arket, så flytting blir prosent av arket.

const tall = (n) => String(Math.round(n * 1000) / 1000);

// steg: [{ ved: 0..1, x?, y?, vri? (grader), skala?, sx?, sy?, synlig? (0..1), myk? (easing) }]
export function tilKeyframes(steg) {
  return steg.map((s) => {
    const sx = s.sx ?? s.skala ?? 1;
    const sy = s.sy ?? s.skala ?? 1;
    return {
      offset: s.ved,
      transform: `translate(${tall((s.x ?? 0) / 8)}%, ${tall((s.y ?? 0) / 6)}%) rotate(${tall(s.vri ?? 0)}deg) scale(${tall(sx)}, ${tall(sy)})`,
      opacity: s.synlig ?? 1,
      easing: s.myk ?? 'ease-in-out',
    };
  });
}

// Punktet et lag dreier og skalerer rundt, som transform-origin i prosent av arket.
export function opphav([x, y]) {
  return `${tall(x / 8)}% ${tall(y / 6)}%`;
}
