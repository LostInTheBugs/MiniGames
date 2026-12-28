# Changelog

All notable changes to Arkanoid are documented in this file.

## [2026.12.001] — 2026-12-28

### Added
- First release in the MiniGames repository — a faithful HTML5/Canvas remake of the 1986 arcade classic
- **9 rounds** ("manches"): 8 brick-wall layouts (PREMIER CONTACT, DAMIER, PYRAMIDE, LOSANGE, COLONNES, FORTERESSE, ZIGZAG, LA MAÎTRISE) followed by the **DOH boss** fight
- Brick types: 8 colored rows with per-color scoring, **silver** bricks (worth 50 × round points) and indestructible **gold** bricks
- **7 power-up capsules**: LASER, VAUS ÉLARGI (wide paddle), ATTRAPAGE (catch), RALENTI (slow ball), SORTIE (portal), ×3 (multi-ball) and VIE BONUS (extra life)
- Ball physics with paddle-offset steering, speed ramping per round, ball trail and particle effects
- Score, high score (persisted in `localStorage`), lives counter and floating score popups
- **WebAudio music and sound effects** with a mute toggle (🔊, preference persisted in `localStorage`)
- **Touch D-pad** shown automatically on coarse pointers / small screens; mouse and touch drag also move the paddle
- Keyboard: arrow keys (or Q/D on AZERTY) to move; `Espace` / click to launch; `P` to pause; `M` to mute
