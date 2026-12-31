# Changelog

All notable changes to Arkanoid are documented in this file.

## [Unreleased]

### Added

- 15 rounds: four new walls (LA MÈCHE, DEUX CHAMBRES, LE CŒUR, ESCALIERS) and two new bosses — LA SENTINELLE (round 5, 8 HP) and LES JUMEAUX (round 10, two 7 HP bodies orbiting each other). DOH is now round 15. Ball speed ramp recalibrated so round 15 keeps the old round-9 speed.
- Bosses drop a capsule every 4 HP lost (L, E, C, S, D or M — never B or P).
- Resume codes (prefix `AK`, history, shown on the game-over screen).
- Online rankings on the `classique` and `defi` boards, with a publish form at game over and victory.
- Daily challenge: seeded 7×13 symmetric wall, 3 lives, 180 seconds, time bonus, `defi` board, `Plus.daily`.
- Update client (version button, hourly check, `version.json`, automatic option).

### Fixed

- LES JUMEAUX now show a single combined HP bar (both bodies, maxHp 14) until both are dead, and the boss-death explosion happens on the last-hit twin.
- LA SENTINELLE starts at y=84, below the HP bar, and DOH's hitbox width is back to 134.
- A laser bolt hitting a flashing boss is absorbed without damage instead of passing through.
- Daily HUD: the right-hand value is the chrono (e.g. `180 s`), the record shows the stored high score alone, and the daily challenge no longer touches the high score. The publish form fields share the menu-button style on one line, and the overlay uses `justify-content: safe center` so tall menus stay scrollable on phones.

## [2026.12.002] — 2026-12-31

### Added

- Explosive bricks (`X`, 150 points) that damage the 8 neighbouring bricks when destroyed, with chain reactions.
- Mega Ball capsule (`M`, 10 seconds): balls pass through bricks and destroy them in one hit.
- Combo multiplier (×2 from the 5th brick, ×3 from the 10th) shown in the HUD.
- Save and resume: the game is saved at the start of each round from round 2 and can be resumed from the menu.

### Fixed

- Explosive chain reactions now damage every neighbour for each explosive that goes off: a silver brick next to two explosives loses two hit points instead of one.
- Fixed a 120 Hz / 144 Hz display making the game run twice as fast: the simulation now runs at a fixed 60 Hz step (accumulator, capped at 250 ms of elapsed time).
- A ball trapped bouncing between bricks and walls is now deviated by a small random angle after 12 seconds without touching the Vaus or destroying a brick, keeping its speed and at least 25% vertical velocity.
- Losing a life now clears the mega-ball effect, which previously leaked onto the next ball.
- The game now grows up to 720 px wide (limited by the available height) instead of being capped at 480 px; on a 390 px phone the layout no longer overflows horizontally.
- The `M` key now toggles the music, like the 🔊 button, and the README no longer mentions a non-existent touch D-pad (touch works by dragging).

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
