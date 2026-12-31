// Home page and what the games share: trophies, daily challenges, week ranking, gamepad, offline mode.
'use strict';
const { serve, relay, browser, check } = require('./lib');
exports.before = async () => ({ web: await serve(), r: await relay(), b: await browser() });
exports.after = async c => { await c.b.close(); c.web.close(); c.r.close(); };
const visit = async (c, url, x) => { x = x || await c.b.newContext({ viewport: { width: 1100, height: 800 } }); const p = await x.newPage(), e = []; p.on('pageerror', q => e.push(q.message)); await p.route(/api\.github\.com/, r => r.abort()); await p.goto(c.web.url + url); await p.waitForFunction(() => window.Plus); return { p, e, x }; };
const done = async v => { check(!v.e.length, v.e.join('\n')); await v.x.close(); };
const post = (r, b, ip) => fetch(`${r.http}/scores`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify(b) });
const PAD = () => { const b = Array.from({ length: 17 }, () => ({ pressed: false })); window.__pad = b; navigator.getGamepads = () => [{ connected: true, buttons: b, axes: [0, 0, 0, 0] }]; };
exports.tests = {
  async 'relay: the week ranking adds up the places of every daily challenge'({ r }) {
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); let n = 0;
    for (const [game, name, score] of [['tour', 'Zoé', 90], ['tour', 'Ali', 50], ['panne', 'ali', 10], ['panne', 'Zoé', 5], ['neige', 'Ali', 7]]) check((await post(r, { game, board: 'defi', name, score, day }, '10.0.0.' + ++n)).ok, 'post refused');
    check((await post(r, { map: 'ville', level: 3, mode: 'solo', name: 'Zoé', score: 100, day }, '10.0.1.1')).ok, 'firefighter refused');
    const w = await (await fetch(`${r.http}/scores?week=1`)).json(); check(JSON.stringify(w.week.map(e => [e.name.toLowerCase(), e.points, e.played])) === JSON.stringify([['ali', 68, 3], ['zoé', 68, 3]]), JSON.stringify(w)); check(w.games.firefighter.name === 'Zoé' && w.games.panne.players === 2, JSON.stringify(w.games));
  },
  async 'a trophy won in a game shows on the home page, which lists every game'(c) {
    const v = await visit(c, '/frogger/'); await v.p.evaluate(() => { const F = window.__frog; F.setLevel(1); for (const q of F.HOUSE_COLS.slice(0, 4)) { F.put(q * 20, 20); F.move(0, -1); } }); await v.p.waitForSelector('.pl-toast');
    const w = await visit(c, '/?relay=' + c.r.ws, v.x); await w.p.waitForSelector('ol.top li'); check(await w.p.$$eval('.game-tile', l => l.length) === await w.p.evaluate(() => Object.keys(window.Plus.GAMES).length), 'a game is missing on the home page'); check(/^[2-9] ?\//.test((await w.p.textContent('.game-tile[href="/frogger/"] .tr')).replace('🎖️ ', '')), 'trophies not counted');
    await w.p.click('#b-tro'); check(await w.p.$$eval('.tro .won', l => l.length) >= 2, 'no trophy in the list'); check(await w.p.evaluate(() => Object.keys(window.Plus.GAMES).every(g => g === 'soiree' || window.Plus.list(g).length >= 20)), 'less than 20 trophies in a game'); check(!v.e.length, v.e.join()); await done(w);
  },
  async 'the links of the home page start the daily challenge'(c) {
    const MODE = { tour: '__tour', panne: '__panne', neige: '__neige', drones: '__drones', serveurs: '__serveurs', potager: '__potager', aiguilleur: '__aiguilleur', illuminations: '__illuminations', arkanoid: '__arkanoid' };
    for (const [g, k] of Object.entries(MODE)) { const v = await visit(c, `/${g}/#defi`); await v.p.waitForFunction(q => !['menu', undefined].includes((window[q] || {}).mode), k, { timeout: 20000 }); await done(v); }
    for (const [g, f] of [['floodcity', () => window.__fc && window.__fc.s.id], ['firefighter', () => !!document.querySelector('#home.hidden')]]) { const v = await visit(c, `/${g}/#defi`); await v.p.waitForFunction(f, null, { timeout: 40000 }); await done(v); }
  },
  async 'gamepad: picks a menu button, then moves the frog'(c) {
    const x = await c.b.newContext(); await x.addInitScript(PAD); const v = await visit(c, '/frogger/', x), hit = async i => { await v.p.evaluate(q => { window.__pad[q].pressed = true; }, i); await v.p.waitForTimeout(90); await v.p.evaluate(q => { window.__pad[q].pressed = false; }, i); await v.p.waitForTimeout(90); };
    await hit(13); await hit(0); check(await v.p.evaluate(() => window.__frog.s.state) === 'play', 'game not started'); const y = await v.p.evaluate(() => window.__frog.s.frog.y); await hit(12); check(await v.p.evaluate(() => window.__frog.s.frog.y) === y - 20, 'the frog did not move'); await done(v);
  },
  async 'offline: a kept game starts without network'(c) {
    const v = await visit(c, '/'); await v.p.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; }); await v.p.reload(); await v.p.waitForFunction(() => navigator.serviceWorker.controller);
    await v.p.click('#b-off'); await v.p.click('[data-g="panne"]'); await v.p.waitForFunction(() => /Prêt/.test(document.querySelector('[data-g="panne"]').textContent)); await v.x.setOffline(true);
    await v.p.goto(c.web.url + '/panne/'); await v.p.waitForFunction(() => window.__panne && window.Codes && window.Plus); await v.p.goto(c.web.url + '/'); check(await v.p.$$eval('.game-tile', l => l.length) > 7, 'home page not kept'); await done(v);
  },
};
