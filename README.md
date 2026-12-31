# MiniGames

A collection of self-contained web mini-games — pure HTML5/Canvas browser games by [LostInTheBugs](https://github.com/LostInTheBugs). Each game lives in its own folder and is playable standalone, with no build step.

| Game | Folder | Version | Notes |
| ---- | ------ | ------- | ----- |
| 🐱 **CatAdventure** | [`catadventure/`](catadventure/) | 2026.12.003 | 2D platformer — a cat explores a city, collects fish and avoids obstacles. Pure HTML5 Canvas, no dependencies. |
| 🚒 **Firefighter** | [`firefighter/`](firefighter/) | 2026.12.007 | 3D fire and rescue dispatch game — send canadairs, helicopters and fire engines to forest fires, burning buildings and road accidents; online co-op for up to 4 players, each with their own town and station on 192 × 192 maps (WebSocket relay on port 8008). Three.js (bundled). |
| 🗼 **Tour de contrôle** | [`tour/`](tour/) | 2026.12.004 | Air traffic control game: draw the route of each aircraft down to its runway, without a collision. |
| 🔌 **Panne réseau** | [`panne/`](panne/) | 2026.12.004 | Network repair puzzle: turn the cables to connect every workstation to the server before the phone rings. |
| 🚜 **Chasse-neige** | [`neige/`](neige/) | 2026.12.004 | Snow plough game: clear the streets before the 8 a.m. rush. |
| 🛸 **Course de drones** | [`drones/`](drones/) | 2026.12.002 | 3D drone racing through rings, alone, against the clock or online with up to 4 pilots. |
| 🗄️ **Salle serveur** | [`serveurs/`](serveurs/) | 2026.12.001 | Server room game: run between the racks to replace cables and disks, fix the air conditioning and put out fires. |
| 🥕 **Potager** | [`potager/`](potager/) | 2026.12.001 | Vegetable garden game: sow, water, protect from frost and slugs, over four seasons. |
| 🚂 **Aiguilleur** | [`aiguilleur/`](aiguilleur/) | 2026.12.001 | Railway game: set the switches in time to send each train to the station of its colour. |
| ✨ **Illuminations** | [`illuminations/`](illuminations/) | 2026.12.001 | Christmas lights rhythm game, with an editor to program your own show and send it as a link. |
| 🎉 **Mode soirée** | [`soiree/`](soiree/) | 2026.12.001 | Party games: one screen shows the game, two to eight phones are the controllers. |
| 🌊 **Flood City** | [`floodcity/`](floodcity/) | 2026.12.006 | 3D flood-defense game — build walls, dig trenches and protect your city from the waves. Three.js (bundled). |
| 🐸 **Frogger** | [`frogger/`](frogger/) | 2026.12.005 | Remake of the classic arcade crossing game — five road lanes, five river lanes and six homes. Pure HTML5 Canvas, no dependencies. |
| 🧱 **Arkanoid** | [`arkanoid/`](arkanoid/) | 2026.12.002 | Arcade breakout — twelve walls, three bosses, explosive bricks, eight power-up capsules (laser, wide, catch, slow, secret exit, ×3, extra life, mega ball), combos, save/resume, resume codes, online rankings, daily challenge and update checks. Pure HTML5 Canvas, no dependencies. |

## Versions and releases

Each game is versioned independently with the `YEAR.MONTH.NNN` scheme and released from this repository with a per-game tag:

- `catadventure-2026.12.003`
- `firefighter-2026.12.007`
- `tour-2026.12.004`
- `panne-2026.12.004`
- `neige-2026.12.004`
- `drones-2026.12.002`
- `serveurs-2026.12.001`
- `potager-2026.12.001`
- `aiguilleur-2026.12.001`
- `illuminations-2026.12.001`
- `soiree-2026.12.001`
- `floodcity-2026.12.006`
- `frogger-2026.12.005`
- `arkanoid-2026.12.002`

Release notes are extracted from the game's own `CHANGELOG.md`. The root `VERSION` file tracks repository-level changes only — see [CHANGELOG.md](CHANGELOG.md).

## Run a game locally

Start any small static server, then open the game's folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080/catadventure/   (or any other game folder)
```

You can also simply open the game's `index.html` in a browser (Firefighter and Flood City then fetch Three.js from unpkg, because browsers refuse local modules opened from disk; served over HTTP they use their own copy in `vendor/three/`).

## Repository layout

```
.
├── catadventure/          # game + update client
├── firefighter/           # game + map previews (relay/ = co-op WebSocket relay, Docker)
├── floodcity/             # game + visual verification harness
├── frogger/               # game + update client
├── arkanoid/              # game
├── tests/                 # automatic tests (all games, relay, two-player game)
├── tour/ panne/ neige/ drones/ serveurs/ potager/ aiguilleur/ illuminations/ soiree/   # small games built on shared/kit.js
├── hub/                   # home page: daily challenges, trophies, offline mode (service worker), nginx image
├── shared/                # kit.js (common code), codes.js (resume codes), plus.js (trophies, gamepad), net.js (online rooms), replay.js (time-lapse); sync.js copies them, offline.js lists the files kept offline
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

The games are static files, served as subdirectories of the games hub. The content of `hub/` goes to the root of the web folder, next to the game folders; its `Dockerfile` builds the nginx image. After adding or removing a file in a game, run `node shared/offline.js`.

- Every game checks this repository's releases (their own `<game>-` tags) from the browser and offers to reload.
- **Flood City** ships a visual verification harness (`floodcity/visual-harness/`) — pixel assertions and a balance simulation used to check each change.

## License

MIT — see [LICENSE](LICENSE).
