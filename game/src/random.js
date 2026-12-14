// Small seeded RNG (mulberry32) so screenshot setups and simulations
// reproduce exactly, while a normal day still feels unscripted.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) { return lo + rng() * (hi - lo); }

export function pickWeighted(rng, weights) {
  let total = 0;
  for (const k in weights) total += Math.max(0, weights[k]);
  let roll = rng() * total;
  for (const k in weights) {
    roll -= Math.max(0, weights[k]);
    if (roll <= 0) return k;
  }
  return Object.keys(weights)[0];
}

export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const n = Number(q.get('seed'));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : (Date.now() % 2147483647);
}
