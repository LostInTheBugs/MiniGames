# 🚜 Chasse-neige

Snow plough game: clear the streets before the 8 a.m. rush.

Part of the [MiniGames](../README.md) collection. Current version: **2026.12.004** — [releases](https://github.com/LostInTheBugs/MiniGames/releases?q=neige&expanded=true). Play: https://games.cloudfr.net/neige/

![preview](preview.png)

## How to play

- Clear the required share of the streets **and** the access to every priority place (hospital, school, fire station…) before 8:00. Each priority access gives 300 points and 8 more seconds
- **Salt** keeps the snow away for 45 s; fuel and salt are refilled at the depot. Out of fuel: 5 s of breakdown service
- Parked cars and traffic cost 100 points per crash
- **10 towns**, from a hamlet to a metropolis, with heavier snowfall, a storm and black ice; the day breaks as time goes by
- **Daily challenge**: the same town for everyone

**Controls**: Arrows or ZQSD / WASD to drive, **Space** to salt, mouse button held to steer towards the pointer · touch: drag anywhere, salt button · **P** pause · **N** sound

## Tech and deployment

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js` is a copy of [`shared/kit.js`](../shared/kit.js) (storage, sound, scores, dialogs, hourly update check).

```bash
python3 -m http.server 8080   # from the repository root → http://localhost:8080/neige/
```

The leaderboard uses the Firefighter relay at `/firefighter/ws/scores` on the same host (`?relay=ws://localhost:8008` for local tests). Without it the game works, minus the online part.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## Level editor

The « ✏️ Créer » button opens an editor. A made level is a code (or a link holding it) that contains the whole level and the record to beat; it is stored nowhere else.

## Resume codes

The game gives a code after each town cleared (for example `XX-7K2M-9QRA`). Typed in later, here or on another device, it brings back the stars of all towns. The « 🔑 Code » button also lists the codes already obtained on this device and copies a link holding the code. The code itself contains the progress: no account, nothing sent to a server. `codes.js` is a copy of [`shared/codes.js`](../shared/codes.js).

