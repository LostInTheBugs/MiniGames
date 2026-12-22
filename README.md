# MiniGames

A collection of self-contained web mini-games — pure HTML5/Canvas browser games by [LostInTheBugs](https://github.com/LostInTheBugs). Each game lives in its own folder and is playable standalone, with no build step.

| Game | Folder | Version | Notes |
| ---- | ------ | ------- | ----- |
| 🐱 **CatAdventure** | [`catadventure/`](catadventure/) | 2026.09.001-c3 | 2D platformer — a cat explores a city, collects fish and avoids obstacles. Pure HTML5 Canvas, no dependencies. |
| 🚒 **Firefighter** | [`firefighter/`](firefighter/) | 2026.12.001 | 3D fire and rescue dispatch game — send canadairs, helicopters and fire engines to forest fires, burning buildings and road accidents; online co-op for up to 4 players, each with their own town and station on 192 × 192 maps (WebSocket relay on port 8008). Three.js (bundled). |
| 🌊 **Flood City** | [`floodcity/`](floodcity/) | 2026.12.001 | 3D flood-defense game — build walls, dig trenches and protect your city from the waves. Three.js (bundled). |
| 🐸 **Frogger** | [`frogger/`](frogger/) | 2026.12.001 | Remake of the classic arcade crossing game — five road lanes, five river lanes and six homes. Pure HTML5 Canvas, no dependencies. |

## Versions and releases

Each game is versioned independently with the `YEAR.MONTH.NNN` scheme and released from this repository with a per-game tag:

- `catadventure-2026.09.001-c3`
- `firefighter-2026.12.001`
- `floodcity-2026.12.001`
- `frogger-2026.12.001`

Release notes are extracted from the game's own `CHANGELOG.md`. The root `VERSION` file tracks repository-level changes only — see [CHANGELOG.md](CHANGELOG.md).

## Run a game locally

Start any small static server, then open the game's folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080/catadventure/   (or firefighter/, floodcity/, frogger/)
```

You can also simply open the game's `index.html` in a browser (Firefighter and Flood City then fetch Three.js from unpkg, because browsers refuse local modules opened from disk; served over HTTP they use their own copy in `vendor/three/`).

## Repository layout

```
.
├── catadventure/          # game + update client
├── firefighter/           # game + map previews (relay/ = co-op WebSocket relay, Docker)
├── floodcity/             # game + visual verification harness
├── frogger/               # game + update client
├── tests/                 # automatic tests (all games, relay, two-player game)
├── VERSION                # repository version
├── CHANGELOG.md           # repository-level changes
├── LICENSE                # MIT
└── .github/workflows/     # tests, then one release per game tag
```

## Tests

Run on GitHub at each push, and again before each release: a failing test blocks the release.

```bash
(cd firefighter/relay && npm ci)
cd tests && npm ci && npx playwright install chromium
npm test              # everything
node run.js 4         # only 4-coop.test.js
```

They check that versions agree, that every game and map starts and plays without error with the Internet blocked, the Firefighter relay, the tutorial, the daily challenge, touch controls, and a two-player game whose host leaves or loses the network.

## Deployment

The games are static files, served as subdirectories of a small games hub:

- All four games check this repository's releases (their own `<game>-` tags) from the browser and offer to reload.
- **Flood City** ships a visual verification harness (`floodcity/visual-harness/`) — pixel assertions and a balance simulation used to check each change.

## License

MIT — see [LICENSE](LICENSE).
