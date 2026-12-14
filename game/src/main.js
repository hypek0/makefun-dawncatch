// Dawncatch — phase machine tying spots, cast, bite, fight, log and shop
// into one dawn. Rendering lives in render.js; rules in cast-reel.js.
import { BAITS, DAY, SPOTS, VIEW, clockText, rupiah } from './config.js';
import { castQualityAt, newFight, tickFight } from './cast-reel.js';
import { describeCatch, rollFish } from './fish.js';
import { attachInput } from './input.js';
import { makeRng, range, seedFromQuery } from './random.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { baitOf, buyBait, buyGear, dayOver, daySummary, newDay, recordCatch, spendCast, spotOf } from './state.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const rng = makeRng(seedFromQuery());

const game = {
  day: newDay(), t: 0, phase: 'choose', frozen: false,
  meter: null, ring: 0.7, meterDir: 1, bobber: null,
  fight: null, leapFish: null, catchEntry: null,
  shopOpen: false, summary: null, title: true,
  message: '', hint: 'SPACE cast', timer: 0, quality: 0.5, holding: false,
};

function say(msg) { game.message = msg; status.textContent = msg; }

function reset() {
  game.day = newDay(); game.phase = 'choose'; game.title = true;
  game.fight = null; game.leapFish = null; game.catchEntry = null;
  game.bobber = null; game.meter = null; game.summary = null; game.shopOpen = false;
  say('Pick a spot, then cast into the dawn.');
  game.hint = 'SPACE cast · S shop';
}

function startAim() {
  if (dayOver(game.day)) return endDay();
  game.title = false; game.phase = 'aim';
  game.ring = range(rng, 0.45, 0.9); game.meter = 0; game.meterDir = 1;
  game.catchEntry = null; game.leapFish = null;
  say('Stop the needle in the gold ring!');
  game.hint = 'SPACE / CLICK cast';
}

function launchCast() {
  game.quality = castQualityAt(game.meter, game.ring);
  spendCast(game.day);
  game.phase = 'flight'; game.timer = 0;
  game.from = { x: 372, y: 286 };
  game.to = { x: 620 + game.quality * 360, y: 545 + rng() * 55 };
  game.meter = null; sfx.cast();
  say(game.quality > 0.85 ? 'Perfect cast — right over the deep hole!'
    : game.quality > 0.55 ? 'Good cast.' : 'Splashy cast… the wary fish scatter.');
}

function beginWait() {
  game.phase = 'wait';
  const spot = spotOf(game.day);
  game.timer = range(rng, spot.bite[0], spot.bite[1]) * (1.25 - game.quality * 0.5);
  game.bobber = { x: game.to.x, y: game.to.y };
  sfx.splash();
  game.hint = 'wait… then SPACE strike!';
}

function biteNow() {
  game.phase = 'bite'; game.timer = 0.85;
  say('BITE! Strike now!'); sfx.bite();
}

function strike() {
  const fish = rollFish(rng, spotOf(game.day), baitOf(game.day), game.quality);
  game.fight = newFight(fish, spotOf(game.day), game.day.gear);
  game.phase = 'reel'; game.bobber = null;
  say(fish.name + ' on the line! Hold to reel, ease off when it runs.');
  game.hint = 'HOLD reel · release on runs';
}

function finishFight(outcome) {
  const fish = game.fight.fish;
  game.fight = null; game.leapFish = null;
  if (outcome === 'landed') {
    const entry = describeCatch(fish, spotOf(game.day), clockText(game.day.minute));
    recordCatch(game.day, entry);
    game.catchEntry = entry; game.phase = 'caught';
    say('Landed! ' + fish.name + ' ' + fish.kg.toFixed(1) + ' kg — ' + rupiah(fish.value));
    game.hint = 'SPACE keep fishing · S shop';
    sfx.landed(); setTimeout(() => sfx.coin(), 380);
  } else {
    if (outcome === 'snapped') { game.day.snapped += 1; sfx.snap(); say('SNAP! The line gave way — ease off in the red.'); }
    else { game.day.escaped += 1; say('It shook the hook and vanished into the dawn.'); }
    game.phase = 'choose'; game.hint = 'SPACE cast · S shop';
    if (dayOver(game.day)) endDay();
  }
}

function endDay() {
  game.phase = 'end'; game.summary = daySummary(game.day);
  game.meter = null; game.bobber = null; game.catchEntry = null;
  say(game.summary.quotaMet ? 'Quota filled!' : 'The market bell rings.');
  game.hint = 'R another dawn';
}

function update(dt) {
  game.t += dt;
  const day = game.day;
  if (game.phase === 'aim') {
    game.meter += game.meterDir * dt * 1.15;
    if (game.meter > 1) { game.meter = 1; game.meterDir = -1; }
    if (game.meter < 0) { game.meter = 0; game.meterDir = 1; }
  } else if (game.phase === 'flight') {
    game.timer += dt * 1.6;
    const k = Math.min(1, game.timer);
    game.bobber = {
      x: game.from.x + (game.to.x - game.from.x) * k,
      y: game.from.y + (game.to.y - game.from.y) * k - Math.sin(k * Math.PI) * 150,
    };
    if (k >= 1) beginWait();
  } else if (game.phase === 'wait') {
    game.timer -= dt;
    game.bobber.y = game.to.y + Math.sin(game.t * 2.4) * 3;
    if (game.timer <= 0) biteNow();
  } else if (game.phase === 'bite') {
    game.timer -= dt;
    game.bobber.y = game.to.y + 9 + Math.sin(game.t * 26) * 3;
    if (game.timer <= 0) {
      game.phase = 'choose'; game.bobber = null; day.escaped += 1;
      say('Too slow — it took the bait and left.');
      game.hint = 'SPACE cast · S shop';
      if (dayOver(day)) endDay();
    }
  } else if (game.phase === 'reel' && game.fight) {
    const outcome = tickFight(rng, game.fight, game.holding, dt);
    const f = game.fight;
    const fx = 470 + f.distance * 520;
    const leap = f.surge > 0.55 ? Math.sin(Math.min(1, f.surge) * Math.PI) * 95 : 0;
    game.leapFish = {
      x: fx, y: 578 - leap, len: 190 + f.fish.kg * 34,
      fish: f.fish, angle: leap > 8 ? -0.42 : Math.sin(game.t * 6) * 0.08,
    };
    if (game.holding && Math.random() < dt * 9) sfx.reelTick();
    if (outcome) finishFight(outcome);
  }
}

const verbs = {
  press() {
    if (game.frozen) return;
    game.holding = true;
    if (game.shopOpen) return;
    if (game.phase === 'choose') startAim();
    else if (game.phase === 'aim') launchCast();
    else if (game.phase === 'bite') strike();
    else if (game.phase === 'caught') {
      game.catchEntry = null;
      if (dayOver(game.day)) endDay();
      else { game.phase = 'choose'; say('The sun climbs. ' + rupiah(Math.max(0, DAY.quotaRupiah - game.day.earned)) + ' to quota.'); game.hint = 'SPACE cast · S shop'; }
    } else if (game.phase === 'end') reset();
  },
  release() { game.holding = false; },
  spot(i) {
    if (game.phase === 'choose' || game.phase === 'caught') {
      game.day.spotIndex = i;
      say(SPOTS[i].name + ' — ' + SPOTS[i].note + '.');
    }
  },
  spotDelta(d) { verbs.spot((game.day.spotIndex + d + SPOTS.length) % SPOTS.length); },
  bait() {
    const day = game.day;
    for (let step = 1; step <= BAITS.length; step++) {
      const i = (day.baitIndex + step) % BAITS.length;
      if (BAITS[i].id === 'cacing' || day.baitStock[BAITS[i].id] > 0) { day.baitIndex = i; break; }
    }
    say('Bait: ' + baitOf(day).name + ' — ' + baitOf(day).note + '.');
  },
  shop() {
    if (game.phase === 'reel' || game.phase === 'aim') return;
    game.shopOpen = !game.shopOpen;
    game.hint = game.shopOpen ? 'S close shop' : 'SPACE cast · S shop';
  },
  close() { game.shopOpen = false; },
  restart() { if (!game.frozen) reset(); },
};
attachInput(canvas, verbs);

// Shop purchases on number keys 4–8 while the log/shop is open.
window.addEventListener('keydown', (e) => {
  if (!game.shopOpen) return;
  const day = game.day;
  if (e.key === '4' && buyBait(day, BAITS[1])) { say('Udang hidup bought.'); sfx.coin(); }
  if (e.key === '5' && buyBait(day, BAITS[2])) { say('Cumi potong bought.'); sfx.coin(); }
  const gearKeys = { 6: 'line', 7: 'reel', 8: 'rod' };
  if (gearKeys[e.key] && buyGear(day, gearKeys[e.key])) { say('Gear upgraded!'); sfx.coin(); }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(location.search);
if (params.get('shot')) applyShot(game, params.get('shot'), seedFromQuery());
else say(game.day.message);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) update(dt);
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1b1026'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
