# Arkanoid

A self-contained remake of the 1986 Arkanoid arcade classic — pure HTML5 Canvas, no framework, no dependencies, no build step. The whole game lives in a single `index.html` file.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `arkanoid-`)

## Gameplay

Smash through **9 rounds** of bricks with the Vaus (the paddle) and its ball: clear each wall before losing all 3 lives, then face the **DOH boss** — a multi-hit enemy that moves, fires and drops capsules. Brick rows are color-coded (white → blue, 40 to 100 points), **silver** bricks pay 50 × the round number, and **gold** bricks cannot be destroyed. Broken bricks may drop one of **7 power-up capsules**: laser, wide paddle, ball catch, slow ball, portal, triple-ball and extra life.

## Features

- **9 rounds** with hand-built layouts: PREMIER CONTACT, DAMIER, PYRAMIDE, LOSANGE, COLONNES, FORTERESSE, ZIGZAG, LA MAÎTRISE and the DOH boss
- 8 brick colors + silver + gold, per-round ball speed ramp, paddle-offset ball steering
- **7 power-up capsules** with timed effects (laser 12 s, catch 15 s, wide paddle, slow ball, portal, ×3 balls, extra life)
- Score, high score (`localStorage`), lives and floating `+points` popups
- Procedurally drawn pixel-art world (bricks, Vaus, boss, particles, starfield) — no image assets
- **WebAudio music and sound effects** with a mute toggle (🔊, preference persisted in `localStorage`)
- **Touch D-pad** shown automatically on coarse pointers / small screens; mouse/touch drag also works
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
