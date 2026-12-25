// Resume codes: each game gives a code, a clean browser takes it and lands in the same place.
'use strict';
const { serve, browser, check } = require('./lib');
exports.before = async () => { const web = await serve(), b = await browser(); return { web, b }; };
exports.after = async c => { await c.b.close(); c.web.close(); };
const visit = async ({ web, b }, game, seed, hash) => {
  const x = await b.newContext({ viewport: { width: 1000, height: 720 } }), p = await x.newPage(), e = []; p.on('pageerror', q => e.push(q.message));
  await p.route(/api\.github\.com/, r => r.abort()); if (seed) await p.addInitScript(s => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, seed);
  await p.goto(`${web.url}/${game}/${hash || ''}`); await p.waitForFunction(() => window.Codes); return { p, e, close: () => x.close() };
};
const type = async (p, code) => { await p.evaluate(() => window.Codes.open()); await p.fill('#cd-root input', code); await p.press('#cd-root input', 'Enter'); };
const done = async v => { check(!v.e.length, v.e.join('\n')); await v.close(); };
// games that keep a progress: the seed is what the browser stored, `keys` must come back identical elsewhere
const KEPT = {
  serveurs: { serveurs_s0: 3, serveurs_s4: 1 }, potager: { potager_s0: 2, potager_s11: 3 }, aiguilleur: { aiguilleur_s0: 1, aiguilleur_s19: 2 }, illuminations: { illuminations_s0: 3, illuminations_s23: 1 },
  tour: { tour_best_campagne: 34, tour_best_ile: 13 }, panne: { panne_s0: 3, panne_s1: 1, panne_s2: 2 }, neige: { neige_s0: 2, neige_s1: 3 },
  floodcity: { floodcity_level_ile: 7, floodcity_level_polder: 3 }, firefighter: { firefighter_unlocked_port: 6, firefighter_credits: 1234, firefighter_upgrades: { fpt: true, armor: true } },
};
exports.tests = Object.fromEntries(Object.entries(KEPT).map(([g, seed]) => [`${g}: progress comes back from its code`, async c => {
  const v = await visit(c, g, seed); await v.p.evaluate(() => window.Codes.open()); const code = await v.p.getAttribute('#cd-root ul [data-cd-copy]', 'data-cd-copy'); check(/^[A-Z]{2}(-[0-9A-Z]{4})+$/.test(code), `no code: ${code}`); await done(v);
  const w = await visit(c, g); await type(w.p, code.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o'));
  check(!await w.p.evaluate(() => window.Codes.isOpen()), 'code refused: ' + await w.p.textContent('#cd-root .cd-msg'));
  const got = await w.p.evaluate(k => k.map(q => JSON.parse(localStorage.getItem(q))), Object.keys(seed)); check(JSON.stringify(got) === JSON.stringify(Object.values(seed)), `${code} → ${JSON.stringify(got)}`); await done(w);
}]));
Object.assign(exports.tests, {
  async 'firefighter: the career comes back, the one in place stays in the history'(c) {
    const career = (year, i, money) => ({ v: 1, year, i, money, veh: { fpt: 5, epa: 2, vl: 1, ccf: 1, helico: 1, canadair: 1 }, crew: [['Inès', 'fpt', 460], ['Marco', 'epa', 60], ['Lucie', 'vl', 0], ['Karim', 'ccf', 160], ['Théo', 'dozer', 0], ['Anna', 'helico', 700], ['Paul', 'canadair', 40]].map(([n, t, xp]) => ({ n, f: 'x', t, xp, out: n === 'Marco' ? 1 : 0 })), medals: Object.fromEntries(Array.from({ length: i }, (_, q) => [`${year}-${q}`, 1 + q % 3])), missions: 0 });
    const v = await visit(c, 'firefighter', { firefighter_career: career(2, 15, 1230) }); await v.p.evaluate(() => window.Codes.open()); const code = await v.p.getAttribute('#cd-root ul [data-cd-copy]', 'data-cd-copy'); await done(v);
    const w = await visit(c, 'firefighter', { firefighter_career: career(1, 3, 90) }); await type(w.p, code);
    const r = await w.p.evaluate(() => ({ c: JSON.parse(localStorage.getItem('firefighter_career')), h: window.Codes.hist() })), a = career(2, 15, 1230);
    check(r.c.year === 2 && r.c.i === 15 && r.c.money === 1230, JSON.stringify(r.c)); check(JSON.stringify(r.c.medals) === JSON.stringify(a.medals), 'medals'); check(r.c.crew.every((p, q) => p.t === a.crew[q].t && p.xp === a.crew[q].xp && p.out === a.crew[q].out), 'crew');
    check(Object.entries(a.veh).every(([k, n]) => r.c.veh[k] === n), 'vehicles'); check(r.h.length === 2 && /mission 4/.test(r.h[1].l), 'history: ' + JSON.stringify(r.h)); await done(w);
  },
  async 'frogger: each level gives a code, the game starts again there'(c) {
    const v = await visit(c, 'frogger'); const r = await v.p.evaluate(() => { const F = window.__frog; F.setLevel(4); for (const q of F.HOUSE_COLS.slice(0, 4)) { F.put(q * 20, 20); F.move(0, -1); } for (let i = 0; i < 200 && F.s.level === 4; i++) F.step(); return { h: window.Codes.hist(), score: F.s.score, lives: F.s.lives }; }); check(r.h.length === 1, 'no code'); await done(v);
    const w = await visit(c, 'frogger', null, '#code=' + r.h[0].c); await w.p.waitForFunction(() => window.Codes.isOpen()); await w.p.press('#cd-root input', 'Enter');
    const s = await w.p.evaluate(() => { const q = window.__frog.s; return [q.state, q.level, q.score, q.lives]; }); check(JSON.stringify(s) === JSON.stringify(['play', 5, r.score, r.lives]), JSON.stringify([s, r])); await done(w);
  },
  async 'catadventure: a code brings the district, the score and the level back'(c) {
    const v = await visit(c, 'catadventure'); const code = await v.p.evaluate(() => window.Codes.code('CA', { district: 9, level: 6, xp: 50, score: 12340, gold: 4 })); await type(v.p, code);
    const s = await v.p.evaluate(() => { const q = window.__cat.s; return [q.state, q.district, q.score, q.player.level, q.player.maxJumps, q.player.maxHealth]; }); check(JSON.stringify(s) === JSON.stringify(['PLAYING', 9, 12340, 6, 3, 8]), JSON.stringify(s)); await done(v);
  },
  async 'typing errors and codes of another game are refused with a clear message'(c) {
    const v = await visit(c, 'panne'); const r = await v.p.evaluate(() => { const K = window.Codes, k = K.code('PN', [3, 2, 1].concat(Array(37).fill(0))); let miss = 0; for (let i = 3; i < k.length; i++) for (const x of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (k[i] !== '-' && x !== k[i] && !K.parse(k.slice(0, i) + x + k.slice(i + 1)).error) miss++; return { miss, n: k.length * 31, short: K.parse('PN-12').error, none: K.parse('').error, bad: K.parse('ZZ-0000-0000').error }; });
    check(r.miss <= r.n * 0.01, `${r.miss} wrong codes accepted out of ${r.n}`); check(r.short && r.none && r.bad, JSON.stringify(r));
    const f = await visit(c, 'frogger'), code = await f.p.evaluate(() => window.Codes.code('FG', { d: 1, level: 5, lives: 3, score: 900 })); await done(f); await type(v.p, code); check(/autre jeu : Frogger/.test(await v.p.textContent('#cd-root .cd-msg')), 'wrong game not explained'); await done(v);
  },
});
