# Potager

Vegetable garden game: sow, water, protect from frost and slugs, over four seasons.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `potager-`)

## Features

- 12 years and a daily challenge (same weather for everyone)
- Nine crops with their seasons, slugs, crows, frost, drought, rain and orders
- One tap does the most useful thing on a plot; drag to repeat it. Keys 1 to 9 pick a seed, Space refills the can
- Trophies, online leaderboard, sound, works offline

## Resume codes

The game gives a code that contains the progress; typed in here or on another device, it brings it back. No account, nothing sent to a server.

## Technical

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js`, `codes.js` and `plus.js` are copies of the files in [`shared/`](../shared/). Serve the repository and open `/potager/`.

## License

MIT — see the repository [LICENSE](../LICENSE).
