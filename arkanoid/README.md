# Arkanoid

A self-contained remake of the 1986 Arkanoid arcade classic — pure HTML5 Canvas, no framework, no dependencies, no build step. The whole game lives in a single `index.html` file.

**Current version: 2026.12.002** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `arkanoid-`)

## Gameplay

Smash through **15 rounds** of bricks with the Vaus (the paddle) and its ball: clear each wall before losing all 3 lives, then face the three bosses — **LA SENTINELLE** (round 5), **LES JUMEAUX** (round 10) and the final **DOH** (round 15) — multi-hit enemies that move, fire and drop a capsule every 4 HP lost (L, E, C, S, D or M — never B or P). Brick rows are color-coded (white → blue, 40 to 100 points), **silver** bricks pay 50 × the round number, **gold** bricks cannot be destroyed, and **explosive** bricks (150 points) damage the 8 neighbouring bricks when destroyed. Broken bricks may drop one of **8 power-up capsules**: laser, wide paddle, ball catch, slow ball, portal, triple-ball, extra life and the mega ball, which smashes through bricks for 10 seconds. Destroyed bricks build a **combo** (×2 from the 5th, ×3 from the 10th since the last paddle contact), and the game is **saved at the start of each round from round 2** and can be resumed from the menu.

## Features

- **15 rounds**: 12 hand-built walls (PREMIER CONTACT, DAMIER, PYRAMIDE, LOSANGE, COLONNES, FORTERESSE, ZIGZAG, LA MAÎTRISE, LA MÈCHE, DEUX CHAMBRES, LE CŒUR, ESCALIERS) and 3 bosses: LA SENTINELLE (round 5), LES JUMEAUX (round 10) and DOH (round 15)
- 8 brick colors + silver + gold, per-round ball speed ramp, paddle-offset ball steering
- **8 power-up capsules** with timed effects (laser 12 s, catch 15 s, wide paddle, slow ball, portal, ×3 balls, extra life, mega ball 10 s)
- Explosive bricks with chain reactions, combo multiplier in the HUD, and save/resume via `localStorage`
- Score, high score (`localStorage`), lives and floating `+points` popups
- Procedurally drawn pixel-art world (bricks, Vaus, boss, particles, starfield) — no image assets
- Resume codes (`🔑 CODE` in the menu, also shown on the game-over screen) — a short code holds round, lives and score, with a history.
- Online rankings (`🏆 SCORES` in the menu, publish form at game over and victory) on the `classique` and `defi` boards.
- Daily challenge (`📅 DÉFI DU JOUR`): the same seeded 7×13 symmetric wall for everyone, 3 lives, 180 seconds, +50 points per remaining second if cleared, published on the `defi` board.
- Update checks (`v…` button, bottom-right): hourly, version.json, optional automatic update at the menu.
- **WebAudio music and sound effects** with a mute toggle (🔊, preference persisted in `localStorage`)
- **Touch drag**: drag your finger (or the mouse) to move the paddle
- Keyboard: arrow keys (or Q/D on AZERTY) to move; `Espace` / click to launch; `P` to pause; `M` to mute

## Run it locally

Open `arkanoid/index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080/arkanoid/
```

No installation, no build step, no server-side code.

## Structure

```
arkanoid/
├── index.html    # the whole game (HTML + CSS + JS)
├── preview.png   # tile image used by the games hub
├── CHANGELOG.md
└── VERSION
```

## License

MIT — see the repository [LICENSE](../LICENSE).
