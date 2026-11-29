# aether-brawl

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/milad1377/aether-brawl/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/milad1377/aether-brawl/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Aether Brawl is a two-player fighting game on one keyboard: Nyx, a shadow panther, fights Sol, a sun phoenix, on a floating island under a night sky. Best of three rounds, first to two takes the match.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No network, no build step: `game/` is plain static files.

## Play

- **P1 — Nyx (left side)** — A / D move · W jump · S block · F punch · G kick · H special (Shadow Pounce)
- **P2 — Sol (right side)** — ← / → move · ↑ jump · ↓ block · , punch · . kick · / special (Solar Flare)
- **P** pause · **M** mute · **R** rematch · **Enter** confirm menus
- **C** on the title screen plays against a CPU opponent instead of a second human

Punches are quick with short reach, kicks are slower with longer reach and more damage, and specials cost 50 meter (meter builds as you deal and take damage). Blocking holds off all but chip damage. A round ends by KO or when the 60-second clock runs out — the healthier fighter takes it.

## The game

- `game/index.html` — the page and its canvas.
- `game/src/config.js` — every tunable: the stage, the physics and the match rules.
- `game/src/random.js` — the seeded generator behind the stage dressing and the screenshot scenes.
- `game/src/input.js` — keyboard and mouse, for two fighters sharing one keyboard.
- `game/src/fighters.js` — the fighters: Nyx and Sol, their moves, the combat state machine, hitboxes and damage.
- `game/src/match.js` — the match: screens, rounds, the clock, fireballs, particles, hitstop, shake and the CPU opponent.
- `game/src/render.js` — the night sky-island, the fighters as procedural vector sprites, the HUD and the screens.
- `game/src/audio.js` — every sound synthesised with WebAudio, plus a bass-and-hat loop; no sound files.
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=`).
- `game/src/main.js` — the loop and the screen flow.

`screenshots/` holds four real renders of the game in a browser (the cover first): the title, a mid-fight exchange, both specials crossing mid-stage, and a KO. `shots.json` names them and the URL that stages each one.

## Handing it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the kit's `vendor/makefun-game.ts`. Run it with `MAKEFUN_OUTPUT_DIR` set outside the grader:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for make.fun's best-two-player-fighting-game bounty.

---

<sub>Entered on [make.fun](https://make.fun/?ref=milad1377&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
