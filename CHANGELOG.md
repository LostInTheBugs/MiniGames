# Changelog

Repository-level changes for the MiniGames collection. Each game keeps its own
`CHANGELOG.md`, its own `VERSION` file and its own release tags
(`<game>-YYYY.MM.NNN`).

## [2026.12.012] — 2026-12-31

### Added
- Arkanoid 2026.12.002 (`arkanoid/`): 15 manches, trois boss (LA SENTINELLE, LES JUMEAUX et DOH), briques explosives, capsule Mega Ball, multiplicateur de combo, sauvegarde et codes de reprise, classements en ligne, défi du jour et client de mises à jour; `tests/12-arkanoid.test.js`

## [2026.12.011] — 2026-12-28

### Added
- Arkanoid (`arkanoid/`): arcade breakout — nine walls, a boss every third wall, seven power-up capsules; trophies and home-page listing

## [2026.12.010] — 2026-12-25

### Added
- `shared/replay.js`: time-lapse of a game, used by Firefighter and Flood City; `tests/11-replay.test.js`

## [2026.12.009] — 2026-12-25

### Added
- Mode soirée (`soiree/`): party games with phones as controllers
- `shared/net.js`: online rooms, used by the Frogger race and Flood City for two
- `tests/10-together.test.js`

## [2026.12.008] — 2026-12-25

### Added
- Four new games: Salle serveur (`serveurs/`), Potager (`potager/`), Aiguilleur (`aiguilleur/`), Illuminations (`illuminations/`)

## [2026.12.007] — 2026-12-25

### Added
- `K.editor` in `shared/kit.js` and shareable level codes in `shared/codes.js`, used by the editors of Panne réseau, Tour de contrôle and Chasse-neige
- `tests/8-editors.test.js`

### Changed
- Shared scripts are loaded with the version of the game in their address, so a browser never mixes two versions

## [2026.12.006] — 2026-12-25

### Added
- `hub/`: the home page of games.cloudfr.net is now part of this repository, with its nginx image. New: daily challenges of all games with a common ranking (day and seven days), trophies, offline mode, installable as an app
- `shared/plus.js`: trophies, daily challenges done, gamepad, service worker; `shared/offline.js`
- `tests/7-hub.test.js`

## [2026.12.005] — 2026-12-25

### Added
- `shared/codes.js`: resume codes without account nor server, used by every game that has a progress to keep (all but Course de drones, where every track is open)
- `tests/6-codes.test.js`

## [2026.12.004] — 2026-12-24

### Added
- Four new games: Tour de contrôle (`tour/`), Panne réseau (`panne/`), Chasse-neige (`neige/`), Course de drones (`drones/`)
- `shared/kit.js`: code common to the small games, copied into each of them by `node shared/sync.js`

## [2026.12.003] — 2026-12-22

### Added
- `tests/`: automatic tests of the four games and the Firefighter relay, run on GitHub at each push and required before a release

### Changed
- Firefighter and Flood City ship their own copy of Three.js r160 (`vendor/three/`) instead of loading it from unpkg

## [2026.12.002] — 2026-12-22

### Removed
- CatAdventure: standalone Docker deployment; all games are served from the hub

## [2026.12.001] — 2026-12-22

### Added
- Frogger: update client and `version.json` — all four games now have one
- Firefighter: co-op relay server in `firefighter/relay/` (since 2026.10.006), ten maps

### Fixed
- Firefighter: relay crash, vulnerable dependency and co-op reconnection (2026.11.001-c1)

### Removed
- `catadventure/docker-compose.watchtower.yml`: it could never update a locally built image; use the cron job with `update.sh`

## [2026.10.001] — 2026-10-27

### Added
- `firefighter/` — new game: 3D fire and rescue dispatch (four maps, six vehicle types)
- Release workflow: `firefighter-` tags

## [2026.09.001] — 2026-09-13

### Added
- Repository created by consolidating three games, with their full git histories preserved:
  - `catadventure/` — imported from `LostInTheBugs/CatAdventure`
  - `floodcity/` — imported from `LostInTheBugs/FloodCity`
  - `frogger/` — first publication of the game as source code
- Repository-level `README.md`, `LICENSE`, `VERSION`, `CHANGELOG.md`
- Release workflow creating one GitHub release per `<game>-<version>` tag, with notes extracted from the game's `CHANGELOG.md`

### Changed
- CatAdventure's update client now reads releases from this repository (`catadventure-` tags)
- Histories normalized to the single `LostInTheBugs` author identity
