# Lantern Clash — Two-Player Fighting Game

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/keep0626/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/keep0626/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the
[best-two-player-fighting-game-20261129-1200](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
competition on make.fun. Two fighters share one screen on a lantern-lit
bridge at night: **EMBER the Fox Lantern** versus **TIDE the Crane of Rain**.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests — everything is local
files, and all sound is synthesized with WebAudio.

- **Player 1 (Ember):** A/D move, W jump, S block, F jab, G kick, H lantern fireball
- **Player 2 (Tide):** ←/→ move, ↑ jump, ↓ block, `,` jab, `.` kick, `/` lantern fireball
- Click **FIGHT** (or press Enter) to start; click **REMATCH** (or press Enter) after a match. M mutes sound.

## The fight

- **Health bars, round timer (60s), best of 3 rounds** — first to 2 rounds takes the lantern.
- **Three moves with distinct reach and recovery:** jab is fast and short (range 78), kick reaches further but recovers slowly (range 118), and the lantern fireball flies the whole stage for 30 meter.
- **Blocking** eats hits as 1 chip damage; blocking the wrong way still hurts.
- **Meter** builds when you land hits and when you take them; spend 30 on a fireball.
- **Feel:** hitstop freezes the action on every connect, sparks burst, damage numbers float up, the screen shakes on heavy hits, and a K.O. ends the round with a slow banner.

## Files

- `game/index.html` — the page; `game/src/main.js` runs the loop and menus
- `game/src/config.js` — tuning numbers, move data, fighter definitions
- `game/src/fighter.js` — one fighter: physics, move state machine, damage
- `game/src/game.js` — the match: phases, rounds, timer, projectiles, hitstop
- `game/src/render.js` — stage, fighters, health bars, banners, title screen
- `game/src/input.js` — keyboard + mouse input
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=title|fight|clash|ko`)
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game in headless Chromium
