// Every game starts and plays without error, with no Internet access.
'use strict';
const { serve, browser, page, check } = require('./lib');
const FF_MAPS = ['village', 'ville', 'port', 'montagne', 'massif', 'cote'];
exports.before = async () => ({ web: await serve(), b: await browser() });
exports.after = async c => { await c.b.close(); c.web.close(); };
const none = e => check(!e.length, [...new Set(e)].join(' | '));
exports.tests = {
  async 'catadventure and frogger start'({ web, b }) {
    for (const g of ['catadventure', 'frogger']) {
      const e = [], p = await page(b, e, g, { viewport: { width: 900, height: 600 } }); await p.goto(`${web.url}/${g}/`); await p.waitForTimeout(1200);
      await p.keyboard.press('Enter'); for (const k of ['ArrowUp', 'ArrowRight', 'Space', 'ArrowLeft']) { await p.keyboard.press(k); await p.waitForTimeout(200); }
      none(e); await p.context().close();
    }
  },
  async 'frogger: levels go up, the heron strikes'({ web, b }) {
    const e = [], p = await page(b, e, 'frogger', { viewport: { width: 900, height: 700 } }); await p.goto(`${web.url}/frogger/`); await p.waitForFunction(() => window.__frog);
    const r = await p.evaluate(() => { const F = window.__frog; F.setLevel(1); for (const c of F.HOUSE_COLS.slice(0, 4)) { F.put(c * 20, 20); F.move(0, -1); } for (let i = 0; i < 120 && F.s.level === 1; i++) F.step(); const up = F.s.level; for (let l = 1; l < 11; l++) { F.setLevel(l); for (let i = 0; i < 300 && F.s.state === 'play'; i++) F.step(); } F.setLevel(5); let n = 0; while (F.s.state === 'play' && n++ < 900) F.step(); return [up, F.s.reason]; });
    check(r[0] === 2, 'level 2 not reached'); check(r[1] === 'boss', `the heron did not strike (${r[1]})`); none(e); await p.context().close();
  },
  async 'catadventure: every guardian can be beaten'({ web, b }) {
    const e = [], p = await page(b, e, 'catadventure', { viewport: { width: 960, height: 540 } }); await p.goto(`${web.url}/catadventure/`); await p.waitForFunction(() => window.__cat);
    const r = await p.evaluate(() => [0, 1, 2].map(d => { for (let k = 0; k < 8; k++) { const C = window.__cat; C.resetGame(); C.setDistrict(d); C.skip(); let n = 0; while (n++ < 6000 && C.s.state === 'PLAYING' && C.s.district === d) { const P = C.s.player, B = C.s.boss, K = C.keys; K.ArrowLeft = K.ArrowRight = false; if (B && !B.dead) { const x = B.x + B.w / 2 - P.x - 15, a = Math.abs(x), go = s => { K[s > 0 ? 'ArrowRight' : 'ArrowLeft'] = true; }; if (!P.onGround) { if (a > 8) go(x); } else if (a < 150 && a > 40) C.pressed.Space = true; else if (a <= 40) go(-x); else if (a > 230) go(x); } C.step(); } C.keys.ArrowLeft = C.keys.ArrowRight = false; if (C.s.district > d) return true; } return false; }));
    check(r.every(Boolean), `beaten: ${r}`); none(e); await p.context().close();
  },
  async 'floodcity: every map starts, restarts and goes back to the menu'({ web, b }) {
    const e = [], p = await page(b, e, 'floodcity', { viewport: { width: 640, height: 400 } }); await p.goto(`${web.url}/floodcity/`);
    await p.waitForFunction(() => window.THREE_READY !== undefined || document.querySelectorAll('.map-card').length > 0);
    const n = await p.evaluate(() => document.querySelectorAll('.map-card').length); check(n >= 9, `only ${n} maps`);
    for (let i = 0; i < n; i++) {
      await p.evaluate(q => { const c = document.querySelectorAll('.map-card')[q]; (c.querySelector('button.play,.play-btn') || c).click(); }, i);
      await p.waitForTimeout(700); await p.keyboard.press('r'); await p.waitForTimeout(400); check(await p.evaluate(() => window.__fc.s.buildings.length) > 5, `map ${i}: empty city after a restart`); await p.keyboard.press('m'); await p.waitForTimeout(200);
    }
    none(e); await p.context().close();
  },
  async 'floodcity: new defences work, the daily challenge is the same for everyone'({ web, b }) {
    const e = [], p = await page(b, e, 'floodcity', { viewport: { width: 640, height: 400 } }); await p.goto(`${web.url}/floodcity/`); await p.waitForFunction(() => window.__fc);
    const r = await p.evaluate(() => {
      const F = window.__fc, run = armed => { F.startGame('littoral', 6); F.give(400); const w = F.s.plan; let n = 0; if (armed) for (const k of ['gate', 'basin', 'pump']) { F.selectTool(k); F.give(400); for (let z = -14; z < 0; z += 0.5) for (let x = -14; x < 14; x += 0.5) if (Math.abs(x - w.x) < w.width / 2 && F.valid(x, z, k) && n < 9) { F.give(400); if (F.placeAt(x, z)) n++; } } return n; };
      const placed = run(true), a = F.dailyOf('2026-12-25'); const day = () => { F.startDaily('2026-12-25'); return JSON.stringify([F.s.id, F.s.level, F.s.buildings.map(q => [q.x, q.z, q.h]), F.s.plan]); }; return { placed, kinds: 0, same: day() === day(), level: a.level };
    });
    check(r.placed > 2, `placed ${r.placed}`); check(r.same, 'the daily city differs');
    await p.evaluate(() => { const F = window.__fc; F.startGame('littoral', 3); F.give(400); const w = F.s.plan; F.selectTool('gate'); let z0 = null; for (let z = -16; z < 4 && z0 === null; z += 0.5) if (F.valid(w.x, z, 'gate') && F.placeAt(w.x, z)) z0 = z; F.soon(0.01); });
    await p.waitForFunction(() => window.__fc.s.waves.length); const hurt = await p.evaluate(() => { const F = window.__fc, w = F.s.waves[0], hp = () => w.segments.reduce((q, s) => q + Math.max(0, s.hp), 0), h = hp(); for (let i = 0; i < 240; i++) F.tick(1 / 30); return [h, hp(), F.s.gadgets.length]; });
    check(hurt[1] < hurt[0], `the mobile dike did nothing: ${hurt}`); none(e); await p.context().close();
  },
  async 'firefighter: every map plays 5 minutes'({ web, b }) {
    const e = [], p = await page(b, e, 'firefighter'); await p.goto(`${web.url}/firefighter/`); await p.waitForFunction(() => window.__ff);
    for (const m of FF_MAPS) for (const [l, night] of [[1, 0], [6, 1], [10, 0]]) {
      const bad = await p.evaluate(([map, lv, nt]) => {
        const F = window.__ff; F.setNight(!!nt); F.startGame(map, lv); const done = new Set();
        F.run(300, () => { for (const i of F.incidents) { if (i.over || done.has(i)) continue; done.add(i); for (const v of F.vehicles.filter(q => q.state === 'idle' || q.state === 'hold').slice(0, 3)) F.sendTo(v, i.x, i.z); } });
        return F.vehicles.filter(v => !isFinite(v.x + v.y + v.z + v.tank)).length + (isFinite(F.stats.score) ? 0 : 1) + (done.size ? 0 : 1);
      }, [m, l, night]);
      check(!bad, `${m} level ${l}: invalid state`);
    }
    none(e); await p.context().close();
  },
  async 'firefighter: daily challenge is the same for two players'({ web, b }) {
    const e = [], out = [];
    for (const upgraded of [false, true]) {
      const p = await page(b, e, 'daily'); await p.goto(`${web.url}/firefighter/`); await p.waitForFunction(() => window.__ff);
      if (upgraded) await p.evaluate(() => { localStorage.setItem('firefighter_upgrades', '{"fpt":true,"engine":true}'); });
      out.push(await p.evaluate(up => {
        const F = window.__ff; F.startDaily('2026-12-24'); const log = [F.map, F.level, F.vehicles.length, F.world.buildings.length];
        for (let q = 0; q < 6; q++) { F.run(15, up ? () => { const i = F.incidents[0]; if (i) F.sendTo(F.vehicles.find(v => v.type === 'fpt'), i.x, i.z); } : null); log.push(F.nextIncident.toFixed(1), F.wind.s.toFixed(3), F.wind.a.toFixed(3), F.meteo.rain.toFixed(2)); }
        return log.join();
      }, upgraded)); await p.context().close();
    }
    check(out[0] === out[1], out.join('\n       ')); none(e);
  },
  async 'firefighter: tutorial can be finished'({ web, b }) {
    const e = [], p = await page(b, e, 'tuto', { viewport: { width: 1000, height: 650 } }); await p.goto(`${web.url}/firefighter/`); await p.waitForFunction(() => window.__ff);
    await p.evaluate(() => window.__ff.startTuto()); await p.click('#tuto [data-a=next]');
    const step = n => p.waitForFunction(q => { const F = window.__ff; if (F.tuto.step < q) F.run(2); return F.tuto.step >= q; }, n, { polling: 200 });
    const send = (type, key) => p.evaluate(([t, k]) => { const F = window.__ff, o = F.tuto[k]; for (const v of F.vehicles.filter(q => q.type === t)) F.sendTo(v, o.x, o.z); }, [type, key]);
    await send('fpt', 'b'); await step(3); await send('canadair', 'f'); await step(4); await send('ccf', 'f'); await step(5);
    await send('fpt', 'a'); await send('vl', 'a'); await step(7); await send('dozer', 'f'); await step(8);
    await p.click('#tuto [data-a=next]'); check(await p.evaluate(() => window.__ff.map === 'village' && !window.__ff.tuto), 'level 1 did not start');
    none(e); await p.context().close();
  },
  async 'firefighter: every career mission starts, floods are pumped, progress is kept'({ web, b }) {
    const e = [], p = await page(b, e, 'career'); await p.goto(`${web.url}/firefighter/`); await p.waitForFunction(() => window.__ff);
    const bad = await p.evaluate(() => { const F = window.__ff, out = []; for (let i = 0; i < F.MISSIONS.length; i++) { F.startCareer(i); F.run(20); if (!F.career || F.career.i !== i || !F.vehicles.length || F.vehicles.some(v => !isFinite(v.x))) out.push(i + 1); } return out; });
    check(!bad.length, `missions ${bad}`);
    const pumped = await p.evaluate(() => { const F = window.__ff; F.startCareer(8); const f = F.makeIncident('flood'); F.incidents.push(Object.assign(f, { id: 999, sprite: { position: {}, removeFromParent() {}, material: { dispose() {} } } })); for (const v of F.vehicles.filter(q => q.type === 'fpt')) F.sendTo(v, f.x, f.z); F.run(60); return f.acc.done; });
    check(pumped, 'flood not pumped'); await p.evaluate(() => { const F = window.__ff; F.startCareer(0); F.setElapsed(F.L.duration + 1); F.run(0.2); });
    check(await p.evaluate(() => JSON.parse(localStorage.firefighter_career).i) === 1, 'next mission not unlocked'); none(e); await p.context().close();
  },
  async 'firefighter: touch control'({ web, b }) {
    const e = [], p = await page(b, e, 'touch', { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }); await p.goto(`${web.url}/firefighter/`); await p.waitForFunction(() => window.__ff);
    await p.evaluate(() => window.__ff.startTuto()); await p.tap('#tuto [data-a=next]'); await p.waitForTimeout(500);
    await p.tap('.fbtn[data-t=canadair]'); const at = await p.evaluate(() => { const o = window.__ff.tuto.b; return window.__ffProject(o.x, o.z); });
    const sent = () => p.evaluate(() => !!window.__ff.vehicles.find(v => v.type === 'canadair').target);
    await p.touchscreen.tap(at[0], at[1]); await p.waitForTimeout(300); check(!await sent(), 'first touch should only preview the drop');
    await p.touchscreen.tap(at[0], at[1]); await p.waitForTimeout(300); check(await sent(), 'second touch should send the plane');
    none(e); await p.context().close();
  },
};
