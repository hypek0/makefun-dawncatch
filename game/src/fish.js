// Rolling a hooked fish: species from spot + bait, weight, value, fight.
import { SPECIES } from './config.js';
import { pickWeighted, range } from './random.js';

export function rollFish(rng, spot, bait, castQuality) {
  const weights = {};
  for (const id in spot.table) {
    let w = spot.table[id];
    if (bait && bait.bias[id]) w *= bait.bias[id];
    // A cast landed in the sweet ring reaches the wary, valuable fish.
    if (castQuality > 0.85 && (id === 'kerapu' || id === 'kakap' || id === 'pari')) w *= 1.6;
    if (castQuality < 0.35 && id === 'sampah') w *= 2.2;
    weights[id] = w;
  }
  const id = pickWeighted(rng, weights);
  const spec = SPECIES[id];
  // Weight skews small; the sweet ring and deep spots grow them.
  const skew = Math.pow(rng(), 1.35 - castQuality * 0.35);
  const kg = spec.kg[0] + skew * (spec.kg[1] - spec.kg[0]);
  const value = Math.round((kg * spec.priceKg) / 500) * 500;
  return {
    id, name: spec.name, latin: spec.latin, shape: spec.shape,
    hue: spec.hue, fin: spec.fin,
    kg: Math.round(kg * 10) / 10, value,
    fight: spec.fight * (0.75 + kg / spec.kg[1] * 0.6),
    stamina: 0.7 + spec.fight * 0.5,
  };
}

export function describeCatch(fish, spot, minuteText) {
  return {
    name: fish.name, latin: fish.latin, kg: fish.kg, value: fish.value,
    spot: spot.name, time: minuteText, hue: fish.hue, shape: fish.shape, fin: fish.fin,
  };
}
