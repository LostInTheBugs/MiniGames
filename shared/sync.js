// Copies shared/kit.js into every game that has a kit.js. `--check` only verifies (used by the tests).
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(__dirname, 'kit.js'), 'utf8');
let bad = 0;
for (const g of fs.readdirSync(root)) {
  const f = path.join(root, g, 'kit.js'); if (g === 'shared' || !fs.existsSync(f) || fs.readFileSync(f, 'utf8') === src) continue;
  if (process.argv.includes('--check')) { console.error(`${g}/kit.js differs from shared/kit.js`); bad = 1; } else { fs.writeFileSync(f, src); console.log(`${g}/kit.js updated`); }
}
process.exit(bad);
