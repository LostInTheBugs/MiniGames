# Frogger

A self-contained remake of the classic Frogger arcade game — pure HTML5 Canvas, no framework, no dependencies, no build step. The whole game lives in a single `index.html` file.

**Current version: 2026.12.004** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `frogger-`)

## Gameplay

Guide the frog from the bottom bank to the homes at the top: dodge the traffic on five road lanes, ride the logs across the river, and fill **4 of the 6 homes** to reach the next level. You start with 4 lives — being hit, drowning, landing outside a free lily pad or letting the timer run out costs one. The timer restarts for every frog. Filling a home is worth 100 points plus one per second left.

Levels are endless, faster and busier each time, over five settings: countryside, dusk, night, winter (you slide two cells sideways on the icy road) and the heron's marsh (levels 5, 10…): the heron follows the frog, aims for half a second, then strikes. From level 2 on: trucks, turtles that dive, a snake on the median, speeding cars, crocodiles (keep away from an open mouth). Bonuses show up on the road and the median: ⏱️ time, 🛡️ shield, ⭐ points, ❤️ life; a fly on a lily pad is worth 200.

## Features

- **3 difficulty levels** — FACILE (calm traffic, 90 s), MEDIUM (classic), DIFFICILE (dense traffic, 45 s)
- Record per difficulty and **online leaderboard** (Firefighter relay, `/firefighter/ws/scores?game=frogger`)
- Score, remaining lives, crossings counter and floating `+100` popups
- Procedurally drawn pixel-art world (cars, logs, water, houses) with death and win animations
- **WebAudio music and sound effects** with a mute toggle (🔊, preference persisted in `localStorage`)
- **Touch D-pad** shown automatically on coarse pointers / small screens
- Keyboard: arrow keys to move; in the menu `1` / `2` / `3` (or ←/→ + Enter) to pick a difficulty

## Resume codes

The game gives a code after each level reached (for example `XX-7K2M-9QRA`). Typed in later, here or on another device, it brings back level, difficulty, score and lives. The « 🔑 Code » button also lists the codes already obtained on this device and copies a link holding the code. The code itself contains the progress: no account, nothing sent to a server. `codes.js` is a copy of [`shared/codes.js`](../shared/codes.js).

## Updates

The version button (bottom right) opens the update panel: hourly check of the `frogger-` releases (can be turned off), notes of every newer version, manual update, and optional auto-update from the menu. `version.json` says what the server actually has: deploy it **with** `index.html`, with the same version as `GAME_VERSION`.

## Run it locally

Open `frogger/index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080/frogger/
```

No installation, no build step, no server-side code.

## Structure

```
frogger/
├── index.html    # the whole game (HTML + CSS + JS)
├── codes.js     # resume codes (copy of shared/codes.js)
├── preview.png   # tile image used by the games hub
├── version.json  # deployed version, read by the update client
├── CHANGELOG.md
└── VERSION
```

## License

MIT — see the repository [LICENSE](../LICENSE).
