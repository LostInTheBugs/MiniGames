// Copies the shared files into every game (and the hub) that has them. `--check` only verifies (used by the tests).
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let bad = 0;
for (const name of ['kit.js', 'codes.js', 'plus.js', 'net.js', 'replay.js']) {
  const src = fs.readFileSync(path.join(__dirname, name), 'utf8');
  for (const g of fs.readdirSync(root)) {
    const f = path.join(root, g, name); if (g === 'shared' || g === 'tests' || !fs.existsSync(f) || fs.readFileSync(f, 'utf8') === src) continue;
    if (process.argv.includes('--check')) { console.error(`${g}/${name} differs from shared/${name}`); bad = 1; } else { fs.writeFileSync(f, src); console.log(`${g}/${name} updated`); }
  }
}
process.exit(bad);
