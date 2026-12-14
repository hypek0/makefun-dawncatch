// Pure cast / bite / fight mathematics. No DOM here: the browser game and
// the headless balance simulation drive exactly the same rules.

// Cast meter sweeps 0..1..0; quality peaks when stopped inside the ring.
export function castQualityAt(meter, ringCentre) {
  const d = Math.abs(meter - ringCentre);
  return Math.max(0.05, 1 - d * 2.4);
}

export function newFight(fish, spot, gear) {
  return {
    fish, distance: 1,          // 1 = far out, 0 = at the pier
    tension: 0.25, redTime: 0,  // seconds spent pinned in the red
    surge: 0, surgeClock: 0.8,  // fish runs in bursts the player must read
    tired: 0, outcome: null,    // 'landed' | 'snapped' | 'escaped'
    line: gear.line, reel: gear.reel, rod: gear.rod,
    surgePower: spot.surge, elapsed: 0,
  };
}

// One tick of the fight. `holding` = player is winding. Returns outcome.
export function tickFight(rng, f, holding, dt) {
  if (f.outcome) return f.outcome;
  f.elapsed += dt;
  f.surgeClock -= dt;
  if (f.surgeClock <= 0) {
    // A surge is telegraphed by the fish turning; strength fades as it tires.
    f.surge = (0.5 + rng() * 0.9) * f.fish.fight * f.surgePower * (1 - f.tired * 0.55);
    f.surgeClock = 0.7 + rng() * 1.5;
  }
  f.surge = Math.max(0, f.surge - dt * 1.15);
  f.tired = Math.min(1, f.tired + dt / (14 * f.fish.stamina));

  const redAt = 0.78 + f.line * 0.07;              // stronger line, later red
  if (holding) {
    const gain = (0.165 + f.reel * 0.045) * (1 - f.surge * 0.55);
    f.distance -= Math.max(0.016, gain) * dt;
    f.tension += (0.46 + f.surge * (1.12 - f.rod * 0.18)) * dt;
  } else {
    f.distance += f.surge * 0.045 * dt;            // line given back on a run
    f.tension -= 0.55 * dt;
  }
  f.tension = Math.max(0.04, Math.min(1.15, f.tension));

  if (f.tension >= redAt) f.redTime += dt; else f.redTime = Math.max(0, f.redTime - dt * 1.6);
  if (f.redTime > 0.55 + f.line * 0.3) f.outcome = 'snapped';
  else if (f.distance <= 0) f.outcome = 'landed';
  else if (f.distance > 1.35) f.outcome = 'escaped';
  else if (f.elapsed > 45) f.outcome = 'escaped';
  return f.outcome;
}

// A sensible angler for balance checks: wind, but ease off near the red.
export function autoAngler(f) {
  const redAt = 0.78 + f.line * 0.07;
  return f.tension < redAt - 0.16 || (f.surge < 0.25 && f.tension < redAt - 0.04);
}
