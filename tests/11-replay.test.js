// Time-lapse at the end of a game: pictures are taken, played back and saved as a video.
'use strict';
const { serve, browser, check } = require('./lib');
exports.before = async () => ({ web: await serve(), b: await browser() });
exports.after = async c => { await c.b.close(); c.web.close(); };
const lapse = async (c, g, start, end, panel) => {
  const x = await c.b.newContext({ viewport: { width: 900, height: 560 }, acceptDownloads: true }), p = await x.newPage(), e = []; p.on('pageerror', q => e.push(q.message)); await p.route(/api\.github\.com/, r => r.abort()); await p.goto(`${c.web.url}/${g}/`); await p.waitForFunction(() => window.Replay && (window.__fc || window.__ff));
  await p.evaluate(() => { const f = window.Replay.frame; window.Replay.frame = (n, gap, ...a) => f(n, .12, ...a); }); await p.evaluate(start); await p.waitForFunction(() => window.Replay.list.length > 12, null, { timeout: 60000 }); await p.evaluate(end); await p.waitForSelector(`${panel} [data-rp-open]`, { timeout: 20000 }); await p.click(`${panel} [data-rp-open]`);
  await p.waitForFunction(() => window.Replay.playing && window.Replay.playing.shown > 6, null, { timeout: 20000 }); const lit = await p.evaluate(() => { const k = document.querySelector('#rp-root canvas'), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4004) s.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); return s.size; }); check(lit > 12, `only ${lit} colours in the picture`); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-${g}.png` });
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 40000 }), p.click('[data-a=save]')]); check(/^(firefighter|flood-city)-.*\.(webm|mp4)$/.test(d.suggestedFilename()), d.suggestedFilename()); check(require('fs').statSync(await d.path()).size > 20000, 'empty video'); await p.click('[data-a=x]'); check(!e.length, [...new Set(e)].join('\n')); await x.close();
};
exports.tests = {
  'firefighter: time-lapse and video': c => lapse(c, 'firefighter', () => window.__ff.startGame('village', 1), () => window.__ff.endGame(true), '#end-panel'),
  'floodcity: time-lapse and video': c => lapse(c, 'floodcity', () => window.__fc.startGame('littoral', 1), () => { for (const b of window.__fc.s.buildings) b.alive = false; }, '#gameover-panel'),
};
