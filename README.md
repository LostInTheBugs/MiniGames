# MiniGames

A collection of self-contained web mini-games — pure HTML5/Canvas browser games by [LostInTheBugs](https://github.com/LostInTheBugs). Each game lives in its own folder and is playable standalone, with no build step.

| Game | Folder | Version | Notes |
| ---- | ------ | ------- | ----- |
| 🐱 **CatAdventure** | [`catadventure/`](catadventure/) | 2026.09.001-c2 | 2D platformer — a cat explores a city, collects fish and avoids obstacles. Pure HTML5 Canvas, no dependencies. |
| 🚒 **Firefighter** | [`firefighter/`](firefighter/) | 2026.11.001-c1 | 3D fire and rescue dispatch game — send canadairs, helicopters and fire engines to forest fires, burning buildings and road accidents; online co-op for up to 4 players, each with their own town and station on 192 × 192 maps (WebSocket relay on port 8008). Three.js (loaded via import map). |
| 🌊 **Flood City** | [`floodcity/`](floodcity/) | 2026.10.013 | 3D flood-defense game — build walls, dig trenches and protect your city from the waves. Three.js (loaded via import map). |
| 🐸 **Frogger** | [`frogger/`](frogger/) | 2026.12.001 | Remake of the classic arcade crossing game — five road lanes, five river lanes and six homes. Pure HTML5 Canvas, no dependencies. |

## Versions and releases

Each game is versioned independently with the `YEAR.MONTH.NNN` scheme and released from this repository with a per-game tag:

- `catadventure-2026.09.001-c2`
- `firefighter-2026.11.001-c1`
- `floodcity-2026.10.013`
- `frogger-2026.12.001`

Release notes are extracted from the game's own `CHANGELOG.md`. The root `VERSION` file tracks repository-level changes only — see [CHANGELOG.md](CHANGELOG.md).

## Run a game locally

Start any small static server, then open the game's folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080/catadventure/   (or firefighter/, floodcity/, frogger/)
```

You can also simply open the game's `index.html` in a browser (Firefighter and Flood City need network access to fetch Three.js from their CDN).

## Repository layout

```
.
├── catadventure/          # game + standalone Docker deployment (Nginx, Traefik-ready) + update client
├── firefighter/           # game + map previews (relay/ = co-op WebSocket relay, Docker)
├── floodcity/             # game + visual verification harness
├── frogger/               # game + update client
├── VERSION                # repository version
├── CHANGELOG.md           # repository-level changes
├── LICENSE                # MIT
└── .github/workflows/     # release workflow (one release per game tag)
```

## Deployment

The games are static files, served as subdirectories of a small games hub:

- **CatAdventure** additionally ships a standalone Docker deployment (`Dockerfile`, `docker-compose.yml`, Nginx + Traefik-ready) and a browser-side update client that checks this repository's releases (`catadventure-` tags) against the deployed version.
- **Firefighter**, **Flood City** and **Frogger** check this repository's releases (`firefighter-` / `floodcity-` / `frogger-` tags) from the browser and offer to reload.
- **Flood City** ships a visual verification harness (`floodcity/visual-harness/`) — pixel assertions and a balance simulation used to check each change.

## License

MIT — see [LICENSE](LICENSE).
