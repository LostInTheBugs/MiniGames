// Salle serveur, Potager, Aiguilleur, Illuminations: a simple player wins the first level, every level runs, shows can be sent.
'use strict';
const { serve, browser, check } = require('./lib');
exports.before = async () => ({ web: await serve(), b: await browser() });
exports.after = async c => { await c.b.close(); c.web.close(); };
const run = async (c, g, f, arg) => { const x = await c.b.newContext({ viewport: { width: 1000, height: 700 } }), p = await x.newPage(), e = []; p.on('pageerror', q => e.push(q.message)); await p.route(/api\.github\.com/, r => r.abort()); await p.goto(`${c.web.url}/${g}/`); await p.waitForFunction(q => window['__' + q], g); const r = await p.evaluate(f, arg); await p.waitForTimeout(150); check(!e.length, [...new Set(e)].join('\n')); await x.close(); return r; };
exports.tests = {
  async 'serveurs: faults are repaired, the first level is won, every level runs'(c) {
    const r = await run(c, 'serveurs', () => { const G = window.__serveurs, play = (n, t) => { G.start(n); for (let i = 0; i < t && G.mode === 'play'; i++) { G.step(.05); if (!G.tech.go && !G.queue.length) { const o = [...G.racks, ...G.clims].find(q => q.bad); if (o) { const k = G.NEED[o.bad]; if (k && G.tech.hand !== k) G.order(G.bins.find(b => b.item === k)); G.order(o); } } } return [G.game.fixed, Math.round(G.game.sla)]; }; return [play(0, 3000), ...G.LEVELS.map((_, n) => play(n, 500)), play('nuit', 800)]; });
    check(r[0][0] > 5 && r[0][1] > 60, JSON.stringify(r[0])); check(r.length === 17, 'levels');
  },
  async 'potager: a year can be won, every year runs'(c) {
    const r = await run(c, 'potager', () => { const G = window.__potager, play = (n, t) => { G.start(n); for (let i = 0; i < t && G.mode === 'play'; i++) { G.step(.05); if (i % 9) continue; if (G.game.can < 1) G.pick('puits'); const s = G.game.cfg.crops.find(k => G.CROPS[k].s.includes(G.sea())); if (s && s !== G.seed) G.pick(s); const p = G.plots.find(q => q.slug || q.crow || (q.k && (q.g >= 1 || q.w < .2))) || G.plots.find(q => !q.k); if (p) G.act(p); } return [G.game.earned, G.game.cfg.goal]; }; return [play(0, 5000), ...G.LEVELS.map((_, n) => play(n, 700))]; });
    check(r[0][0] >= r[0][1], JSON.stringify(r[0])); check(r.length === 13, 'years');
  },
  async 'aiguilleur: the first level is won, every network leads each colour to its station'(c) {
    const r = await run(c, 'aiguilleur', () => { const G = window.__aiguilleur, has = (e, k) => e.end ? e.to.c === k : e.to.out.some(o => has(o, k)); G.start(0); for (let i = 0; i < 6000 && G.mode === 'play'; i++) { G.step(.05); for (const T of G.trains) { const N = T.route[T.route.length - 1].to; if (N && N.out && !G.busy(N) && T === G.trains.filter(q => q.route[q.route.length - 1].to === N).sort((a, b) => b.s - a.s)[0]) { const w = has(N.out[0], T.c) ? 0 : 1; if (N.on !== w) G.toggle(N); } } } const won = [G.game.ok, G.game.bad]; return { won, nets: G.LEVELS.map((l, n) => { G.start(n); for (let i = 0; i < 200; i++) G.step(.05); return G.stations.length === l.k && G.nodes.length === l.k - 1; }) }; });
    check(r.won[0] >= 8 && r.won[1] === 0, JSON.stringify(r.won)); check(r.nets.every(Boolean), JSON.stringify(r.nets));
  },
  async 'illuminations: every tune can be played in full, a show comes back from its link'(c) {
    const r = await run(c, 'illuminations', () => { const G = window.__illuminations, C = window.Codes, o = []; for (const n of [0, 9, 18, 3, 12, 21, 6, 23]) { G.start(n); for (let i = 0; i < 9000 && G.mode === 'play'; i++) { G.step(.01); for (const q of G.game.notes) if (!q.hit && q.t <= G.pos) G.press(q.l); } o.push(G.mode === 'over' && G.game.miss === 0); } G.studio(); const s = JSON.parse(JSON.stringify(G.show)); s.song = 5; s.rows[3][31] = 1; s.cols[7] = 4; const code = C.code('IS', s); C.use(code); return { o, same: JSON.stringify(G.show) === JSON.stringify(s), n: code.length }; });
    check(r.o.every(Boolean), JSON.stringify(r.o)); check(r.same, 'show changed'); check(r.n < 85, `code of ${r.n} characters`);
  },
};
