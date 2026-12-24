# 🛸 Course de drones

3D drone racing through rings, alone, against the clock or online with up to 4 pilots.

Part of the [MiniGames](../README.md) collection. Current version: **2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases?q=drones&expanded=true). Play: https://games.cloudfr.net/drones/

![preview](preview.png)

## How to play

- Three laps, about 20 rings per lap. Crossing a ring recharges the boost, more so **in the centre**; missing one slows you down
- Three tracks: **Canyon**, **Néon-Ville**, **Forêt du lac**, against 5 pilots at three difficulty levels
- **Time trial** against the ghost of your best run, online leaderboard
- **Track of the day**: a new circuit every day, the same for everyone
- **Online**: create a room, share the 4-letter code or the link. Uses the Firefighter relay (`/firefighter/ws`); each browser simulates its own drone
- The resolution lowers itself when the screen is slow

**Controls**: Arrows or ZQSD / WASD to fly, **Space** or **Shift** to boost, mouse drag · touch: drag anywhere, boost button · **R** restart · **P** pause · **N** sound

## Tech and deployment

Three.js r160 (MIT, bundled in `vendor/three/`); synthesised sounds; no build step. `kit.js` is a copy of [`shared/kit.js`](../shared/kit.js) (storage, sound, scores, dialogs, hourly update check).

```bash
python3 -m http.server 8080   # from the repository root → http://localhost:8080/drones/
```

The leaderboard uses the Firefighter relay at `/firefighter/ws/scores` on the same host (`?relay=ws://localhost:8008` for local tests). Without it the game works, minus the online part.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).
