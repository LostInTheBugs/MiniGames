# Aiguilleur

Railway game: set the switches in time to send each train to the station of its colour.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `aiguilleur-`)

## Features

- 20 levels, endless mode and daily challenge
- Up to eight stations, express trains that catch up with the others, two lines that merge (tap a train to stop it)
- Each colour also has its own shape
- Trophies, online leaderboard, sound, works offline

## Resume codes

The game gives a code that contains the progress; typed in here or on another device, it brings it back. No account, nothing sent to a server.

## Technical

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js`, `codes.js` and `plus.js` are copies of the files in [`shared/`](../shared/). Serve the repository and open `/aiguilleur/`.

## License

MIT — see the repository [LICENSE](../LICENSE).
