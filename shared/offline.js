// Writes hub/offline.json: the files each game needs to be played without network. `--check` only verifies (used by the tests).
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), SKIP = /^(relay|visual-harness|node_modules|screenshots)$|\.md$|^VERSION$|^\./, out = {};
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).filter(e => !SKIP.test(e.name)).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
for (const g of fs.readdirSync(root).sort()) if (g !== 'hub' && fs.existsSync(path.join(root, g, 'version.json'))) { const l = walk(g).sort(); out[g] = { size: Math.round(l.reduce((a, f) => a + fs.statSync(path.join(root, f)).size, 0) / 1024), files: ['/' + g + '/', ...l.filter(f => !f.endsWith('/index.html')).map(f => '/' + f)] }; }
const file = path.join(root, 'hub/offline.json');
if (process.argv.includes('--check')) { const old = JSON.parse(fs.readFileSync(file, 'utf8')), names = o => JSON.stringify(Object.entries(o).map(([g, v]) => [g, v.files])); if (names(old) !== names(out)) { console.error('hub/offline.json is out of date: run node shared/offline.js'); process.exit(1); } } else fs.writeFileSync(file, JSON.stringify(out) + '\n');
