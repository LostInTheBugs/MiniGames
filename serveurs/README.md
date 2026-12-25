# Salle serveur

Server room game: run between the racks to replace cables and disks, fix the air conditioning and put out fires.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `serveurs-`)

## Features

- 15 levels, « Garde de nuit » (endless) and daily challenge
- Faults: loose cables, dead disks, crashes, air conditioning, traffic peaks, fires that spread
- Tap or click a rack, up to four orders in a row; keys 1 to 4 take a part
- Trophies, online leaderboard, sound, works offline

## Resume codes

The game gives a code that contains the progress; typed in here or on another device, it brings it back. No account, nothing sent to a server.

## Technical

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js`, `codes.js` and `plus.js` are copies of the files in [`shared/`](../shared/). Serve the repository and open `/serveurs/`.

## License

MIT — see the repository [LICENSE](../LICENSE).
