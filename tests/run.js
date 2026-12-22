// Runs every *.test.js file (or the ones named on the command line). Exit code 1 if one fails.
'use strict';
const fs = require('fs'), path = require('path');
(async () => {
  const want = process.argv.slice(2);
  const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js') && (!want.length || want.some(w => f.startsWith(w)))).sort();
  let bad = 0, n = 0;
  for (const f of files) {
    console.log(`\n${f}`);
    const mod = require(path.join(__dirname, f));
    let ctx;
    try { ctx = mod.before ? await mod.before() : {}; } catch (e) { bad++; console.log(`  FAIL setup: ${e.stack}`); continue; }
    for (const [name, fn] of Object.entries(mod.tests)) {
      const t = Date.now(); n++;
      try { await fn(ctx); console.log(`  ok   ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)`); }
      catch (e) { bad++; console.log(`  FAIL ${name}\n       ${String(e.stack || e).split('\n').slice(0, 6).join('\n       ')}`); }
    }
    if (mod.after) await mod.after(ctx);
  }
  console.log(`\n${n - bad} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
})();
