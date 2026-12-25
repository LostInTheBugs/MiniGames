# Changelog

All notable changes to Frogger are documented in this file.

## [2026.12.005] — 2026-12-25

### Added
- **Online race** (« Course à plusieurs »), two to four players: same traffic for everyone, the first with four homes wins; choice of setting and traffic, rematch
- Two new trophies

## [2026.12.004] — 2026-12-25

### Added
- **Trophies**: 20 per game, kept in the browser and shown on the home page
- Works **offline** once opened (or downloaded from the home page)
- **Gamepad**: stick or D-pad, A for the main action, Start for pause, menus included

## [2026.12.003] — 2026-12-25

### Added
- **Resume codes**: a code after each level reached; it brings back level, difficulty, score and lives, on this device or another one
- History of the codes on the device, copy button, link that opens the game with its code; no account, nothing sent to a server

### Fixed
- The menu no longer loses its top on small screens

## [2026.12.002] — 2026-12-24

### Added
- **Endless levels**: four crossings lead to the next one, faster and busier; an extra life every three levels
- **Five settings**: countryside, dusk, night (headlights and a halo around the frog), winter (sliding on black ice), and the heron's marsh
- **Boss**: every five levels, a heron follows the frog, aims, then strikes
- Trucks, speeding cars, turtles that dive, crocodiles, a snake on the median
- Bonuses: extra time, shield, life, star; flies on the lily pads (+200); points for the time left
- Record per difficulty and online leaderboard

## [2026.12.001] — 2026-12-22

### Added
- Update client: the version is shown at the bottom right; the game checks this repository's `frogger-` releases every hour (can be turned off), shows the release notes of every newer version, and reloads on request once the new version is installed on the server
- Optional auto-update, off by default: only from the menu, never during a run
- `version.json`, to be deployed together with `index.html`

## [2026.09.001-c2] — 2026-10-25

### Fixed
- No more vertical scroll on any screen size (1280×800, 1366×768, 1920×1080) — canvas and titlebar are now clamped by both viewport width and height
- Hint text: "4 grenouilles pour gagner" → "4 traversées pour gagner" (HTML + JS mobile hint)
- Difficulty menu button width: 210px → 250px so the full sub-label fits on one line

### Changed
- Updated preview image (1280×640, frog + traffic)

## [2026.09.001-c1] — 2026-10-25

### Fixed
- The timer is reset for every frog (after a successful crossing and after a death). It was a single timer for the whole run: once it reached 0, the frog died again on every respawn and all lives were lost in a row
- The sixth home (right edge) can now be reached: horizontal movement covers the full width of the board
- Landing on the top bank outside a free lily pad now costs a life, as in the original (the frog used to stay stuck there)
- Game speed and timer no longer depend on the screen refresh rate (fixed 60 Hz simulation step)
- Typo in the victory message ("fait traverser")

### Changed
- Board rebalanced: 5 river lanes (alternating directions, logs of 2 to 4 cells) instead of 2, bottom bank reduced from 5 to 3 rows
- Logs are evenly spaced on each lane, so there is never an impassable gap
- Traffic is spread over the 5 lanes with one spawner per lane, and the road is already busy when the game starts

## [2026.09.001] — 2026-09-13

### Added
- First release in the MiniGames repository (the game was previously served standalone from the games hub)
- Core game: road (5 lanes) + river crossing, 6 homes, 4 crossings to win, 4 lives, crossing timer
- 3 difficulty levels (FACILE / MEDIUM / DIFFICILE) with menu selection (mouse, keyboard, touch)
- WebAudio music and sound effects, mute toggle persisted in `localStorage`
- Touch D-pad for coarse pointers; dedicated hint line on small screens
