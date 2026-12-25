# 🗼 Tour de contrôle

Air traffic control game: draw the route of each aircraft down to its runway, without a collision.

Part of the [MiniGames](../README.md) collection. Current version: **2026.12.004** — [releases](https://github.com/LostInTheBugs/MiniGames/releases?q=tour&expanded=true). Play: https://games.cloudfr.net/tour/

![preview](preview.png)

## How to play

- **Drag** from an aircraft to the start of its runway, in the direction of the arrows: airliners → red runway, propeller planes → yellow runway, helicopters → blue helipad (any direction). The route turns solid once it is hooked to the runway
- One collision ends the game. A red ring and a beep warn of a near miss
- From the 13th landing, some planes run **short of fuel** (orange ring): land them first, for 30 points

| Airport | What is special |
|---|---|
| **Campagne** | one runway, one helipad |
| **Île** | two runways that almost cross, and a helipad |
| **Montagne** | peaks to fly around; the **wind turns** every 55 s and so does the landing direction |
| **Métropole, la nuit** | three landing zones, moving thunderstorms that wipe out routes |

An airport opens after 12 landings on the previous one; stars at 15, 35 and 70 landings. **Daily challenge**: same airport and same traffic for everyone.

**Controls**: **F** speed ×2 · **P** pause · **S** sound

## Tech and deployment

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js` is a copy of [`shared/kit.js`](../shared/kit.js) (storage, sound, scores, dialogs, hourly update check).

```bash
python3 -m http.server 8080   # from the repository root → http://localhost:8080/tour/
```

The leaderboard uses the Firefighter relay at `/firefighter/ws/scores` on the same host (`?relay=ws://localhost:8008` for local tests). Without it the game works, minus the online part.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## Level editor

The « ✏️ Créer » button opens an editor. A made level is a code (or a link holding it) that contains the whole level and the record to beat; it is stored nowhere else.

## Resume codes

The game gives a code after each game (for example `XX-7K2M-9QRA`). Typed in later, here or on another device, it brings back the best landing count of every airport, which opens the next ones. The « 🔑 Code » button also lists the codes already obtained on this device and copies a link holding the code. The code itself contains the progress: no account, nothing sent to a server. `codes.js` is a copy of [`shared/codes.js`](../shared/codes.js).

