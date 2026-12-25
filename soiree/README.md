# Mode soirée

Party mode: a television or a computer shows the game, two to eight phones are the controllers. Scan the QR code or type the four letters.

**Current version: 2026.12.001** — [releases](https://github.com/LostInTheBugs/MiniGames/releases) (tags prefixed `soiree-`)

## Features

- Six party games: Banquise (push the others off the ice), Grand carrefour, Serpents, À vos pompes, Patate chaude, Dessine !
- Tournament in five rounds, or one game at a time; points and final ranking
- A phone that loses the network comes back to its place

## Technical

The television runs the games; the phones only send their commands, through the [Firefighter relay](../firefighter/relay/) (`/firefighter/ws`), which stores nothing. `kit.js` and `plus.js` are copies of the files in [`shared/`](../shared/). `vendor/qrcode.js`: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4 (MIT).

## License

MIT — see the repository [LICENSE](../LICENSE).
