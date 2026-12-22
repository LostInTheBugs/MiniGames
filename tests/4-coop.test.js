// Two-player Firefighter game: network cut, host departure.
'use strict';
const { serve, relay, proxy, browser, page, check } = require('./lib');
exports.before = async () => { const r = await relay(); return { web: await serve(), r, px: await proxy(r.port), b: await browser() }; };
exports.after = async c => { await c.b.close(); c.web.close(); c.px.close(); c.r.close(); };
async function start({ web, r, b }, e, hostWs) {
  const A = await page(b, e, 'host'), B = await page(b, e, 'guest'), U = w => `${web.url}/firefighter/?relay=${w}`;
  await A.goto(U(hostWs || r.ws)); await A.waitForFunction(() => window.__ff);
  await A.evaluate(() => { document.querySelector('[data-tab=multi]').click(); document.querySelector('[data-id=mp_foret]').click(); document.querySelector('.md-play').click(); });
  await A.fill('#mp-name', 'Fred'); await A.evaluate(() => document.querySelector('[data-a=create]').click()); await A.waitForFunction(() => window.__ff.MP.code);
  const code = await A.evaluate(() => window.__ff.MP.code);
  await B.goto(`${U(r.ws)}&join=${code}`); await B.waitForFunction(() => window.__ff); await B.fill('#mp-name', 'Zoe');
  await B.evaluate(() => document.querySelector('[data-a=join]').click()); await B.waitForFunction(() => window.__ff.MP.code);
  await A.waitForFunction(() => window.__ff.MP.players.length === 2);
  await A.evaluate(() => document.querySelector('[data-a=start]').click()); await B.waitForFunction(() => window.__ff.elapsed > 0.2);
  // some life: a few alerts, vehicles on their way
  await A.evaluate(() => { const F = window.__ff; F.run(60, () => { for (const i of F.incidents) if (!i.sent) { i.sent = 1; for (const v of F.vehicles.filter(q => q.state === 'idle' || q.state === 'hold').slice(0, 2)) F.sendTo(v, i.x, i.z); } }); });
  const t = await A.evaluate(() => window.__ff.elapsed); await B.waitForFunction(q => window.__ff.elapsed >= q && window.__ff.MP.bk && window.__ff.MP.bk.e >= q, t);
  return { A, B, code };
}
const state = p => p.evaluate(() => { const F = window.__ff; return { host: F.MP.isHost, t: F.elapsed, burn: F.burning.size, inc: F.incidents.length, score: F.stats.score, mine: F.MP.owners.filter(o => o === F.MP.id).length, targets: F.vehicles.filter(v => v.target).length, bad: F.vehicles.filter(v => !isFinite(v.x + v.y + v.z)).length }; });
exports.tests = {
  async 'host leaves: the guest carries on with the whole mission'(c) {
    const e = [], { A, B } = await start(c, e), a = await state(A);
    await A.evaluate(() => { document.dispatchEvent(new Event('x')); window.confirm = () => true; dispatchEvent(new KeyboardEvent('keydown', { key: 'm' })); });
    await B.waitForFunction(() => window.__ff.MP.isHost); const b1 = await state(B);
    check(b1.t >= a.t - 1 && b1.inc >= a.inc - 1 && Math.abs(b1.burn - a.burn) < 12, `state lost: ${JSON.stringify([a, b1])}`);
    check(b1.targets > 0, 'vehicles forgot their orders');
    await B.waitForFunction(() => window.__ff.MP.owners.every(o => o === window.__ff.MP.id || o === -1));   // fleet handed over
    await B.evaluate(() => window.__ff.run(60)); const b2 = await state(B);
    check(b2.t > b1.t + 55 && !b2.bad, `mission stuck: ${JSON.stringify(b2)}`);
    check(!e.length, e.join(' | ')); await A.context().close(); await B.context().close();
  },
  async 'host loses the network: replaced, then comes back as a player'(c) {
    const e = [], { A, B } = await start(c, e, c.px.ws); c.px.cut();
    await B.waitForFunction(() => window.__ff.MP.isHost, null, { timeout: 40000 });
    check(await A.evaluate(() => window.__ff.paused), 'the cut-off host should be paused');
    await B.evaluate(() => window.__ff.run(20)); c.px.restore();
    await A.waitForFunction(() => window.__ff.MP.isClient && window.__ff.MP.ws && window.__ff.MP.ws.readyState === 1 && !window.__ff.MP.rejoinTry);
    const t = (await state(B)).t; await A.waitForFunction(q => window.__ff.elapsed >= q, t); const a = await state(A), b = await state(B);
    check(!a.host && b.host && a.mine > 0, `roles: ${JSON.stringify([a, b])}`); check(Math.abs(a.burn - b.burn) < 12 && Math.abs(a.inc - b.inc) <= 1, `out of sync: ${JSON.stringify([a, b])}`);
    // the old host can still give orders
    const id = await A.evaluate(() => { const F = window.__ff, v = F.vehicles.find(q => F.MP.owners[q.id] === F.MP.id && q.state === 'idle' && q.type !== 'dozer') || F.vehicles.find(q => F.MP.owners[q.id] === F.MP.id); F.MP.send({ k: 'go', v: v.id, x: 3, z: 3 }, F.MP.host); return v.id; });
    await B.waitForFunction(q => { const v = window.__ff.vehicles[q]; return v.target && v.target.x === 3; }, id);
    check(!e.length, e.join(' | ')); await A.context().close(); await B.context().close();
  },
  async 'guest reloads the page: back in the game'(c) {
    const e = [], { A, B } = await start(c, e); await B.reload();
    await B.waitForFunction(() => window.__ff && window.__ff.elapsed > 1); check((await state(B)).mine > 0, 'no vehicle'); check((await state(A)).host, 'host changed');
    check(!e.length, e.join(' | ')); await A.context().close(); await B.context().close();
  },
};
