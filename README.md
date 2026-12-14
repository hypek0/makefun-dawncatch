# Dawncatch — quota before the market bell

[![Competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/hypek0/makefun-dawncatch/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/hypek0/makefun-dawncatch/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=bounty)

First light over an Indonesian harbour, perahu rocking at their moorings,
and a debt to settle: Rp 2.400.000 worth of fish, landed before the market
bell at 11:00. You get a single morning, three stretches of water, and
whatever nerve you can keep on the reel handle.

## The loop

1. **Choose where to stand.** The Dermaga pier is shallow and forgiving.
   The mangrove edge holds kakap. The outer reef is deep water with the
   heavy, bad-tempered fish. Switch spots with `1`, `2` and `3`.
2. **Time the cast.** A needle sweeps a meter; stop it inside the gold
   ring and the bait lands where the wary, expensive fish wait. Miss,
   and you mostly dredge up rubbish. `SPACE` or a click throws.
3. **Strike on the dip.** The bobber tells you when something has taken
   the bait, but the moment is brief — hesitate and the bait is stolen.
4. **Mind the tension bar.** Hold to wind in. Fish surge without warning
   and drive the bar toward the red; keep it pinned there and the line
   parts. Let go and the fish steals line back. Bandeng are patient
   opponents; kerapu and pari are not.
5. **Count, sell, improve.** Every landed fish goes into the catch log
   with its species, weight and rupiah price. Press `S` between casts to
   open the log and the warung shop, where the morning's earnings buy
   better bait and gear.
6. **Race the clock.** Each cast burns daylight. Reach the quota before
   11:00 and the day is won; fall short and the harbour wins.

## Decisions that bite back

- **Bait shapes the catch.** Earthworms are cheap and honest. Live shrimp
  tempt kakap and kerapu. Cut squid pulls in tongkol and pari. What you
  tie on decides what can find you.
- **Gear changes the fight.** A stronger line pushes the snap point
  further out, a quicker reel shortens every battle, and a softer rod
  absorbs part of each surge.
- **Greed has a price.** The reef pays best and breaks lines fastest.
  Spending early on upgrades leaves less margin if the fish refuse to
  cooperate later.

## Controls

| Input | Action |
|---|---|
| `1` / `2` / `3` | pier / mangrove / reef |
| `SPACE` or click | cast, strike, hold to reel |
| `S` | catch log & warung shop |
| `M` | mute |

## Running the game

No build step, no downloads, no network calls — everything is drawn on a
canvas and every sound is synthesised with WebAudio. Open
`game/index.html` in a desktop browser, or serve it locally with
`node serve.ts`. Keyboard and mouse are both fully supported.

For the competition hand-in, `node main.ts` copies `game/` and
`screenshots/` into `MAKEFUN_OUTPUT_DIR` (falling back to `/output`) and
writes `dossier.json` using the vendored make.fun library.

## Source layout

- `game/src/config.js` — the tables: spots, species, bait, gear, quota
- `game/src/cast-reel.js` — cast, bite and fight maths, kept pure
- `game/src/fish.js` — turning spot, bait and cast quality into a fish
- `game/src/state.js` — clock, money, catch log and shop purchases
- `game/src/render.js` — harbour, fish and HUD, all canvas-drawn
- `game/src/main.js` — the phase machine that runs the morning
- `game/src/shots.js` — fixed poses for the screenshots
- `game/src/input.js`, `audio.js`, `random.js` — input, sound, seeded RNG

Released under the MIT licence. Game, art, names and sounds are original.
