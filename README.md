# makefun-card-game-01

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ysqzcy/makefun-card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ysqzcy/makefun-card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberline** — a lantern duel of suits & combos. The Keeper plays
open-handed: you see every card it holds, the glowing ones it means to
play, and exactly how hard it intends to hit you. Your job is to counter
the plan before it lands — guard the strike, mend through it, or tear a
glowing card straight out of its hand and watch the intent shrink.

Bounty: https://make.fun/bounty/best-card-game-20261218-0000

## How to play

- **Four suits, told apart by colour and shape:** ▲ Ember (orange
  triangle), ● Tide (blue circle), ◆ Gale (teal diamond), ■ Stone
  (amber square). Fourteen original cards — strikes, guards, mends,
  leeches, thorn wards, ember kindling and hand-tearing Crosswinds —
  in a 26-card deck both duelists draw from.
- **Spend ember** (refills each round, growing 3 → 6 as the duel heats
  up) to play cards. Block absorbs damage and fades at round's end;
  thorns bite attackers back; Quake Fist pierces block entirely.
- **Chain your suits two ways.** Same suit twice in a turn is
  **Resonance +3** on the second card. Three different suits in one
  turn is a **Weave**: draw a card and gain an ember. Every hand asks
  which combo you are building — and whether the Keeper's telegraphed
  intent lets you afford it.
- **Snuff the plan.** Gale Crosswinds tear a random card from the
  Keeper's open hand. Tear a glowing planned card and its intent
  panel updates on the spot.
- First lantern to go dark loses. Three difficulties: Calm, Duel and
  Storm (a tougher Keeper with extra ember).
- **Controls:** click a card or press `1`–`8`, arrow keys move the
  focus ring and `Enter` plays it, `Space` ends your turn, `M` mutes,
  `R` restarts. Sound is a tiny WebAudio synth — whooshes, hits,
  combo chimes, a win flourish — with no audio files.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts            # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

Hand-in (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` — the table, title and end screens
- `game/styles/` — `table.css` (felt, panels, intent, log),
  `cards.css` (card faces and hands), `screens.css` (title/end)
- `game/src/cards.js` — suits and the fourteen-card pool
- `game/src/state.js` — match state, decks, round upkeep
- `game/src/rules.js` — playing cards, Resonance, Weaves, thorns, snuffs
- `game/src/keeper-ai.js` — the Keeper searches every affordable line
  and telegraphs the best one as its intent
- `game/src/render.js` — hands, health, ember, intent, combo chain, log
- `game/src/animation.js` — card flight, floating numbers, banners, embers
- `game/src/artwork.js` — all art drawn in code (icons, portraits, emblem)
- `game/src/sound.js` — WebAudio synth
- `game/src/input.js`, `game/src/random.js`, `game/src/shots.js`,
  `game/src/main.js` — keyboard, seeded RNG, screenshot staging, turn flow
