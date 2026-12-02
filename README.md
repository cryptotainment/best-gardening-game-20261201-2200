[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/cryptotainment/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/cryptotainment/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# 🌻 Sunny Patch — a season garden

A complete, original gardening game that plays offline in a desktop browser from
static files. No build step, no network, no library — just canvas, keyboard and mouse.

## How to play

- **Buy seeds** in the Seed Shop (left): click a packet to buy one and select it.
- **Plant** by clicking an empty bed with a seed selected (keys 1–6 pick a seed).
- **Water** with the watering can (key 7): crops only grow on damp soil. Rain does it free.
- **Harvest** ripe crops with the hand (key 8) when the READY! sign shows — they sell
  for coins automatically.
- **Shovel** (key 9) clears a bed; click aphids to squash them and weeds to pull them.
- **End Day** (Space) to let the garden grow overnight. Each season lasts 7 days:
  Spring → Summer → Autumn → Winter, and every crop has seasons where it thrives.
- **Goal:** earn 200 coins before the end of Autumn to trigger the Harvest Festival.

## The depth

- Six crops on different schedules: fast cheap Radish (2 days) vs slow valuable
  Pumpkin (7 days, worth 45 coins in Autumn).
- Water and soil carry between days; sunny days dry the beds, rain soaks them.
- Out-of-season crops grow at half speed; only hardy Carrots grow in Winter.
- Weeds slow growth, aphids eat it back a stage — both need a click to deal with.
- The season calendar, seed shop, harvest shelf and goal tracker are always on screen.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots in `screenshots/` are real renders of this code, staged deterministically
with `?shot=start|play|harvest|festival&seed=1` (see `shots.json`).

## Layout

- `game/index.html` — the page; `game/src/main.js` — bootstrap and game loop
- `game/src/world.js` — state, planting, growth, days, seasons, shop, pests
- `game/src/render.js` — all canvas drawing (beds, crops, calendar, panels)
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — deterministic screenshot scenes via a rules autopilot
- `game/src/config.js` — crops, seasons, economy; `game/src/random.js` — seeded RNG
- `game/src/sound.js` — WebAudio bleeps, no audio files
- `main.ts` — hands game/ + screenshots/ to /output with the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

License: MIT.
