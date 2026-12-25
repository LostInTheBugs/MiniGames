# Illuminations

Christmas lights rhythm game, with an editor to program your own show and send it as a link.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `illuminations-`)

## Features

- Eight traditional tunes (public domain), three difficulties, daily challenge
- « Mon spectacle »: eight decorations, 32 steps, colours, eight tunes; the link holds the whole show
- Keys D F J K or the arrows, touch, gamepad
- Trophies, online leaderboard, sound, works offline

## Resume codes

The game gives a code that contains the progress; typed in here or on another device, it brings it back. No account, nothing sent to a server.

## Technical

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js`, `codes.js` and `plus.js` are copies of the files in [`shared/`](../shared/). Serve the repository and open `/illuminations/`.

## License

MIT — see the repository [LICENSE](../LICENSE).
