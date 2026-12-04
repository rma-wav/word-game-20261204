// LETTERLINK — one seeded random stream. The whole game (start word, hint
// picks) draws from this stream only, so the same seed replays the same game.
// SplitMix32: small, fast, and its first outputs are pinned by the tests.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      state = (state + 0x9e3779b9) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 16), 0x21f0aaad) >>> 0;
      z = Math.imul(z ^ (z >>> 15), 0x735a2d97) >>> 0;
      return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
    },
    pick(array) {
      return array[Math.floor(this.next() * array.length)];
    },
  };
}
