[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/krakennew/gearstorm-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/krakennew/gearstorm-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Gearstorm Clash — a two-player fighting game

**BRASS the clockwork knight vs VOLTA the storm monk** in the Brassworks
Yard at dusk. A complete two-player fighting game on one keyboard, built
for the make.fun bounty
`best-two-player-fighting-game-20261129-1200`.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
visit http://localhost:8080). No network, no assets to download — the
game is plain canvas 2D and synthesized WebAudio.

| | P1 — BRASS | P2 — VOLTA |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (or hold away) | ↓ (or hold away) |
| Jab (fast, short) | F | K |
| Sweep (long, slow) | G | L |
| Uppercut (anti-air) | W + F | ↑ + K |
| Gear Bolt (projectile, 25 meter) | S + F | ↓ + K |
| Super — STORM SURGE (full meter) | F + G | K + L |

Leave P2 alone for a few seconds and a demo CPU takes over so the game
can be tried solo; any P2 key hands control straight back to the human.
`R` rematches after a match ends, `M` mutes.

## Rules

- Best of 3 rounds, 60-second timer. A round ends on KO or on time
  (higher health wins). Win 2 rounds to take the match.
- The super meter fills when you land hits and when you take them.
  Projectiles cost 25 meter; a full meter unleashes the super.
- Hits freeze both fighters for a few frames (hit-stop), sparks fly,
  and a KO plays in slow motion under a K.O. banner.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot and loop.
- `game/src/config.js` — constants and the move table.
- `game/src/fighter.js` — fighter state machine, moves and hitboxes.
- `game/src/match.js` — rounds, timer, hit-stop, KO slow-mo, demo CPU.
- `game/src/effects.js` — particles, hit sparks and projectiles.
- `game/src/stage.js` — the parallax clockwork yard.
- `game/src/render.js` — fighters, HUD and banners.
- `game/src/shots.js` — the four deterministic screenshot scenes.
- `game/src/input.js` — two-player keyboard input.
- `game/src/audio.js` — synthesized sound effects (WebAudio).
- `game/src/rng.js` — seeded random numbers.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (run with
  `MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader).
- `serve.ts` — tiny local static server for play-testing.

## Screenshots

1. `1-start.jpg` — face-off, ROUND 1, full health bars.
2. `2-play.jpg` — mid-combo, BRASS jab landing with a hit spark.
3. `3-special.jpg` — STORM SURGE super projectile mid-flight, VOLTA blocking.
4. `4-end.jpg` — K.O., VOLTA down, BRASS takes the round.

## License

MIT — see `LICENSE`.
