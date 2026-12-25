# CatAdventure 🐱

2D platformer game where a cat explores a city, collects fish, avoids obstacles and progresses through different districts. Pure HTML5 Canvas — no framework, no build step.

## Version

Current version: **2026.12.003**

This game lives in the [MiniGames](../README.md) repository, in the `catadventure/` folder.

[See all releases on GitHub](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `catadventure-`)

## Resume codes

The game gives a code after each district reached (for example `XX-7K2M-9QRA`). Typed in later, here or on another device, it brings back district, score, cat level and golden fish. The « 🔑 Code » button also lists the codes already obtained on this device and copies a link holding the code. The code itself contains the progress: no account, nothing sent to a server. `codes.js` is a copy of [`shared/codes.js`](../shared/codes.js).

## Run and deploy

Static files, no build step and no dependency. Play it at <https://games.cloudfr.net/catadventure/>, or serve the folder:

```bash
python3 -m http.server 8080   # → http://localhost:8080/catadventure/ from the repository root
```

To deploy, copy `index.html`, `version.json` and `preview.png` to any web server. The last version with a standalone Docker setup is the tag `catadventure-2026.09.001-c2`.

## Usage

Controls:

- **Left/right arrows** or **A/D**: move
- **Up arrow**, **W** or **Space**: jump
- **P** or **Esc**: pause / resume
- **M** (while paused or after a game over): back to the title screen
- **R**: restart
- On mobile, touch buttons are shown automatically

Goal: collect fish, level up, explore the city and its sewers, and beat the guardian of each district.

- **Eight districts**, each with its own setting and weather; the ninth starts over, harder
- **Guardians**: a bulldog that charges, the dogcatcher van that throws nets, the rat king that jumps. Jump on their head 3 to 6 times
- **Power-ups**: 🌿 catnip (invincible, faster), 🧲 magnet, 🪶 feather (hold jump to glide); springs, moving platforms, golden fish (+500)
- Jumping on a dogcatcher or a rat stuns or scares it off
- « Sauver » records the score in the browser and publishes it to the online leaderboard (Firefighter relay)

## Update

The game embeds a browser-side update client. On load and every hour, it compares its own version with this repository's releases (`catadventure-` tags) and shows a toast and the changelog of every newer version. « Mettre à jour maintenant » reloads the page once the server has the new version (`version.json`). The optional auto-update does the same from the title screen, never during a game.

`version.json`, `VERSION` and `APP_VERSION` in `index.html` must carry the same version and be deployed together. GitHub results are cached for one hour in the browser.

## Development cost (LLM)

This project was built entirely through AI-assisted sessions (Hermes Agent, deepseek-v4-pro / deepseek-v4-flash). Usage so far (cumulative as of 2026-08-02):

| Metric | Value |
|---|---|
| Input tokens | 1 112 571 |
| Output tokens | 480 273 |
| **Total (input + output)** | **1 592 844** |
| Cache read (reused at reduced price) | 141 952 256 |
| API calls | 804 |
| **Estimated cost** | **≈ 1.35 USD** |

Full breakdown: [TOKENS.md](TOKENS.md).

## License

MIT — see the repository [LICENSE](../LICENSE).
