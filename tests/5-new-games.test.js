// Tour de contrôle, Panne réseau, Chasse-neige, Course de drones: playable, winnable, and online race.
'use strict';
const { serve, relay, browser, page, check } = require('./lib');
exports.before = async () => ({ web: await serve(), r: await relay(), b: await browser() });
exports.after = async c => { await c.b.close(); c.web.close(); c.r.close(); };
const open = async ({ web, b, r }, g, e, opt) => { const p = await page(b, e, g, { viewport: { width: 900, height: 560 }, ...opt }); await p.goto(`${web.url}/${g}/?relay=${r.ws}`); await p.waitForFunction(n => window['__' + n], g); return p; };
const none = e => check(!e.length, [...new Set(e)].join(' | '));
exports.tests = {
  async 'tour: planes land on every airport, a route can be drawn'(c) {
    const e = [], p = await open(c, 'tour', e);
    const lands = await p.evaluate(() => Object.keys(window.__tour.MAPS).map(m => { let best = 0; for (let k = 0; k < 15 && best < 2; k++) { const T = window.__tour; T.start(m); for (let t = 0; t < 60 && T.mode === 'play'; t += 1 / 30) { T.step(1 / 30); for (const q of T.planes) if (!q.lock && !q.land && q.wait <= 0) { const w = T.way(q.kind); q.path = []; if (w.a !== undefined) T.route(q, { x: w.x - Math.cos(w.a) * 170, y: w.y - Math.sin(w.a) * 170 }); T.route(q, w); } } best = Math.max(best, T.lands); } return best; }));
    check(lands.every(n => n > 1), `landings: ${lands}`); none(e); await p.context().close();
  },
  async 'panne: all levels and the daily puzzle can be solved'(c) {
    const e = [], p = await open(c, 'panne', e);
    const bad = await p.evaluate(() => { const P = window.__panne, out = [], solve = () => { for (let i = 0; i < 40 && P.mode === 'play'; i++) { for (const q of P.cells) { if (q.burnt && q.repair <= 0) P.tap(q); let n = 0; while (!q.burnt && q.m !== q.sol && n++ < 4) P.tap(q); } P.step(.1); } return P.mode === 'won'; }; for (let i = 0; i < P.LEVELS; i++) { P.startLevel(i); if (P.mode !== 'play' || !solve()) out.push(i + 1); } P.startLevel(0, '2026-12-24'); if (!solve()) out.push('daily'); return out; });
    check(!bad.length, `not solved: ${bad}`); none(e); await p.context().close();
  },
  async 'neige: the first town can be cleared, every town loads'(c) {
    const e = [], p = await open(c, 'neige', e);
    const r = await p.evaluate(() => { const N = window.__neige; for (let i = 0; i < N.LEVELS.length; i++) { N.start(i); for (let k = 0; k < 40; k++) N.step(1 / 30); if (N.mode !== 'play' || !isFinite(N.truck.x)) return 'level ' + (i + 1); } N.start(0); const G = N.G; for (const q of G.edges) for (const k of q.cells) G.snow[k] = 0; for (let k = 0; k < 20; k++) N.step(1 / 30); return N.mode; });
    check(r === 'over', `state: ${r}`); await p.waitForSelector('text=La ville peut se réveiller'); none(e); await p.context().close();
  },
  async 'drones: a race can be finished on every track'(c) {
    const e = [], p = await open(c, 'drones', e);
    const t = await p.evaluate(() => { const D = window.__drones, run = (kind, id, opt) => { D.start(kind, id, opt); let n = 0; while (D.mode !== 'done' && n++ < 13000) { const m = D.me, g = D.T.gates[m.gate], x = g.p.x - m.p.x, y = g.p.y - m.p.y, z = g.p.z - m.p.z, a = Math.atan2(x, z) - m.yaw; D.stick = { x: -Math.atan2(Math.sin(a), Math.cos(a)) * 150, y: -Math.atan2(y, Math.hypot(x, z)) * 110 }; D.step(1 / 60); } return D.me.done; }; return [...Object.keys(D.TRACKS).map(k => run('solo', k, { lvl: 1 })), run('chrono', 'jour', { day: '2026-12-24' })]; });
    check(t.every(v => v > 30), `times: ${t}`); none(e); await p.context().close();
  },
  async 'drones: two players race online'(c) {
    const e = [], A = await open(c, 'drones', e, { viewport: { width: 420, height: 300 } }), B = await open(c, 'drones', e, { viewport: { width: 420, height: 300 } });
    await A.click('[data-a=multi]'); await A.fill('#nm', 'Fred'); await A.click('[data-a=new]'); await A.waitForFunction(() => window.__drones.MP.code); const code = await A.evaluate(() => window.__drones.MP.code);
    await B.click('[data-a=multi]'); await B.fill('#nm', 'Zoé'); await B.fill('#cd', code); await B.click('[data-a=join]'); await A.waitForFunction(() => window.__drones.MP.players.length === 2); await A.click('[data-a=go]');
    await B.waitForFunction(() => window.__drones.mode === 'race'); await B.evaluate(() => { for (let i = 0; i < 120; i++) window.__drones.step(1 / 60); });
    const z = await B.evaluate(() => [window.__drones.me.p.x, window.__drones.me.p.z]); await A.waitForFunction(([x, y]) => { const o = window.__drones.racers.find(q => q.net !== undefined); return o && o.n && Math.hypot(o.p.x - x, o.p.z - y) < 70 && o.prog > 0.1; }, z);
    await A.context().close(); await B.waitForFunction(() => window.__drones.MP.host === window.__drones.MP.id && window.__drones.racers.length === 1); none(e); await B.context().close();
  },
};
