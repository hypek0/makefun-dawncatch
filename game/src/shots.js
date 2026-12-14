// Deterministic screenshot setups (?shot=cast|reel|catch|log&seed=7).
// Each pose is a real game state the player can reach, frozen for the camera.
import { SPOTS } from './config.js';
import { describeCatch, rollFish } from './fish.js';
import { makeRng } from './random.js';
import { recordCatch } from './state.js';

function seedLog(game, rng) {
  const plan = [
    [0, '05:38'], [1, '06:12'], [1, '06:47'], [2, '07:31'], [0, '08:05'], [2, '08:44'],
  ];
  for (const [spotIndex, time] of plan) {
    const fish = rollFish(rng, SPOTS[spotIndex], null, 0.9);
    if (fish.value === 0) {
      fish.name = 'Baronang'; fish.latin = 'rabbitfish'; fish.shape = 'deep';
      fish.hue = '#e8c96a'; fish.fin = '#8a6d2f'; fish.value = 34000; fish.kg = 0.7;
    }
    recordCatch(game.day, describeCatch(fish, SPOTS[spotIndex], time));
  }
}

export function applyShot(game, name, seed) {
  const rng = makeRng(seed);
  game.frozen = true;
  game.title = false;
  game.t = 2.4;
  if (name === 'cast') {
    game.day.spotIndex = 1; game.day.minute = 6 * 60 + 4;
    seedLog(game, rng);
    game.phase = 'wait';
    game.bobber = { x: 905, y: 566 };
    game.meter = 0.68; game.ring = 0.7;
    game.message = 'Cast landed in the gold ring — now wait for the bite…';
    game.hint = 'SPACE strike!';
  } else if (name === 'reel') {
    game.day.spotIndex = 2; game.day.minute = 7 * 60 + 18;
    seedLog(game, rng);
    const fish = rollFish(makeRng(seed + 41), SPOTS[2], null, 0.95);
    fish.name = 'Kakap'; fish.latin = 'snapper'; fish.shape = 'deep';
    fish.hue = '#e07856'; fish.fin = '#9c3d26'; fish.kg = 3.4; fish.value = 323000;
    game.phase = 'reel';
    game.fight = { fish, distance: 0.52, tension: 0.66, surge: 0.9, line: 1, redTime: 0 };
    game.leapFish = { x: 845, y: 468, len: 360, fish, angle: -0.42 };
    game.message = 'Kakap on the line — it surges!';
    game.hint = 'HOLD to reel!';
  } else if (name === 'catch') {
    game.day.spotIndex = 1; game.day.minute = 8 * 60 + 2;
    seedLog(game, rng);
    const fish = rollFish(makeRng(seed + 97), SPOTS[1], null, 0.9);
    fish.name = 'Kerapu'; fish.latin = 'grouper'; fish.shape = 'heavy';
    fish.hue = '#8a6b4a'; fish.fin = '#54402a'; fish.kg = 4.6; fish.value = 644000;
    const entry = describeCatch(fish, SPOTS[1], '08:02');
    recordCatch(game.day, entry);
    game.phase = 'caught';
    game.catchEntry = entry;
    game.hint = 'SPACE keep fishing';
  } else if (name === 'log') {
    game.day.spotIndex = 0; game.day.minute = 9 * 60 + 26;
    seedLog(game, rng);
    game.day.gear.line = 1; game.day.baitStock.udang = 5;
    game.phase = 'choose';
    game.shopOpen = true;
    game.hint = 'S close shop';
  }
  return game;
}
