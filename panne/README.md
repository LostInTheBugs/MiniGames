# 🔌 Panne réseau

Network repair puzzle: turn the cables to connect every workstation to the server before the phone rings.

Part of the [MiniGames](../README.md) collection. Current version: **2026.12.004** — [releases](https://github.com/LostInTheBugs/MiniGames/releases?q=panne&expanded=true). Play: https://games.cloudfr.net/panne/

![preview](preview.png)

## How to play

- **Tap** a tile to turn it. Every workstation must be linked to the server
- **40 levels**, from 4 × 3 to 11 × 8 tiles; three stars for (almost) the minimum number of moves
- Later levels add screwed tiles (already right), **burnt switches** to replace, and a colleague who trips over the cables
- **Astreinte** (on call): the network works and falls apart. Keep everybody online: unplugged cables, burnt switches, viruses that spread. Five missed calls and it is over
- **Daily challenge**: the same puzzle for everyone, scored on time and moves

**Controls**: **R** restart · **P** pause · **S** sound

## Tech and deployment

HTML5 Canvas, no dependency; synthesised sounds; no build step. `kit.js` is a copy of [`shared/kit.js`](../shared/kit.js) (storage, sound, scores, dialogs, hourly update check).

```bash
python3 -m http.server 8080   # from the repository root → http://localhost:8080/panne/
```

The leaderboard uses the Firefighter relay at `/firefighter/ws/scores` on the same host (`?relay=ws://localhost:8008` for local tests). Without it the game works, minus the online part.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## Level editor

The « ✏️ Créer » button opens an editor. A made level is a code (or a link holding it) that contains the whole level and the record to beat; it is stored nowhere else.

## Resume codes

The game gives a code after each level solved (for example `XX-7K2M-9QRA`). Typed in later, here or on another device, it brings back the stars of all levels. The « 🔑 Code » button also lists the codes already obtained on this device and copies a link holding the code. The code itself contains the progress: no account, nothing sent to a server. `codes.js` is a copy of [`shared/codes.js`](../shared/codes.js).

