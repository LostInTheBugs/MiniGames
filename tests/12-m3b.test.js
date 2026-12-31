const { serve, browser, page, check, relay } = require('./lib');
const fs = require('fs');
const path = require('path');

async function openGame(name) {
  const p = await page(exports._browser, [], name);
  await p.goto(exports._server.url + '/arkanoid/');
  await p.waitForFunction(() => window.__arkanoid);
  return p;
}

exports.before = async () => {
  exports._server = await serve();
  exports._browser = await browser();
};
exports.after = async () => {
  await exports._browser.close();
  exports._server.close();
};

exports.tests = {

  async 'm3b 1 twins bar totals sum both, maxHp 14, survives first twin death'() {
    const p = await openGame('m3b-twins-bar');
    const before = await p.evaluate(() => { window.__arkanoid.startRound(10); return window.__arkanoid.twinsBarTotals(); });
    check(before.hp === 14 && before.maxHp === 14 && before.alive, 'initial twins total 14/14: ' + JSON.stringify(before));
    // kill twin 0 (7 hits, clearing flash between hits)
    await p.evaluate(() => { for (let i = 0; i < 7; i++) { window.__arkanoid.hitBoss(0); window.__arkanoid.clearBossFlash(0); } });
    const after = await p.evaluate(() => ({ totals: window.__arkanoid.twinsBarTotals(), bosses: window.__arkanoid.bosses() }));
    check(after.totals.alive && after.totals.hp === 7 && after.totals.maxHp === 14,
      'bar still drawn with maxHp 14 and hp = survivor hp after twin 0 dies: ' + JSON.stringify(after));
  },

  async 'm3b 1 drawBosses source draws a single twins bar, no twin===0 bar'() {
    const src = fs.readFileSync(path.join(__dirname, '..', 'arkanoid', 'index.html'), 'utf8');
    check(src.includes('drawTwinsBar();'), 'drawBosses calls drawTwinsBar once');
    check(!src.includes('if (d.twin === 0) drawBossBar'), 'no per-twin-0 boss bar');
  },

  async 'm3b 2 last hit boss is tracked for the explosion'() {
    const p = await openGame('m3b-last-hit');
    const r = await p.evaluate(() => {
      window.__arkanoid.startRound(10);
      window.__arkanoid.hitBoss(1); window.__arkanoid.clearBossFlash(1);
      return window.__arkanoid.lastBossHit();
    });
    check(r && r.twin === 1, 'lastBossHit is twin 1 after hitting bosses[1]: ' + JSON.stringify(r));
  },

  async 'm3b 3 sentinel starts at y=84 below the boss bar'() {
    const p = await openGame('m3b-sentinel-y');
    const b = await p.evaluate(() => { window.__arkanoid.startRound(5); return window.__arkanoid.boss()[0]; });
    check(b && b.kind === 'sentinel' && b.y === 84, 'sentinel y=84: ' + JSON.stringify(b));
  },

  async 'm3b 4 doh hitbox width is 134'() {
    const src = fs.readFileSync(path.join(__dirname, '..', 'arkanoid', 'index.html'), 'utf8');
    check(src.includes('kind: "doh", x: W / 2, y: 84, w: 134'), 'doh created with w: 134');
    check(!src.includes('kind: "doh", x: W / 2, y: 84, w: 150'), 'doh no longer w: 150');
  },

  async 'm3b 5 bolt hitting a flashing boss is absorbed without damage'() {
    const p = await openGame('m3b-laser-absorb');
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      A.startRound(15); A.step(140);
      const b0 = A.boss()[0]; if (!b0) return { err: 'no boss after banner' };
      A.pushBolt({ x: b0.x, y: b0.y + 10 }); A.step(1);
      const hp1 = A.boss()[0].hp;
      const boltsAfterFirst = A.bolts().length;
      A.pushBolt({ x: b0.x, y: b0.y + 10 }); A.step(1);
      return { hp0: 16, hp1, hp2: A.boss()[0].hp, boltsAfterFirst, bolts: A.bolts().length };
    });
    check(r.hp1 === 15, 'first bolt damages boss 16->15: ' + JSON.stringify(r));
    check(r.hp2 === 15, 'second bolt on flashing boss does no damage: ' + JSON.stringify(r));
    check(r.bolts === 0, 'second bolt is absorbed (disappears): ' + JSON.stringify(r));
  },

  async 'm3b 7 boss drops a capsule every 4 hp lost, types never B or P'() {
    const p = await openGame('m3b-boss-caps');
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      A.startRound(15); // DOH, 16 hp
      for (let i = 0; i < 8; i++) { A.hitBoss(0); A.clearBossFlash(0); }
      const caps8 = A.capsules();
      for (let i = 0; i < 8; i++) { A.hitBoss(0); A.clearBossFlash(0); }
      return { caps8, caps16: A.capsules(), types: [...new Set(A.capsules().map(c => c.type))] };
    });
    check(r.caps8.length === 2, 'DOH drops 2 capsules after 8 hp lost: ' + JSON.stringify(r.caps8));
    check(r.caps16.length === 4, 'DOH drops 4 capsules after 16 hp lost: ' + JSON.stringify(r.caps16));
    check(r.types.every(t => 'LE CSDM'.includes(t)), 'boss capsule types only L/E/C/S/D/M: ' + JSON.stringify(r.types));
    check(!r.types.includes('B') && !r.types.includes('P'), 'boss capsules never B or P');
    const src = fs.readFileSync(path.join(__dirname, '..', 'arkanoid', 'index.html'), 'utf8');
    check(src.includes('b.capLost % 4 === 0'), 'bossHit drops every 4 hp lost');
  },

  async 'm3b 8/9 daily HUD record and hiScore untouched by daily'() {
    const p = await openGame('m3b-daily-hi');
    const before = await p.evaluate(() => { localStorage.setItem('arkanoid-hi', '1000'); location.reload(); return true; });
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      const hi0 = A.hiScore();
      A.startDaily();
      A.step(10);
      const hiDaily = A.hiScore();
      const storedDaily = localStorage.getItem('arkanoid-hi');
      A.endDaily(false);
      return { hi0, hiDaily, storedDaily, storedAfter: localStorage.getItem('arkanoid-hi'), hiAfter: A.hiScore() };
    });
    check(r.hi0 === 1000, 'hiScore loaded from storage: ' + JSON.stringify(r));
    check(r.hiDaily === 1000 && r.storedDaily === '1000', 'daily does not touch hiScore/storage: ' + JSON.stringify(r));
    check(r.hiAfter === 1000 && r.storedAfter === '1000', 'endDaily does not touch hiScore/storage: ' + JSON.stringify(r));
  },

  async 'm3b 10 publish name and go share menu-btn style on one line'() {
    const p = await openGame('m3b-pub');
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      A.newGame(); A.setWall(['.....1.......'].concat(Array(8).fill('.............'))); A.hit(5, 0); A.gameOver();
      const name = document.getElementById('pub-name');
      const go = document.getElementById('pub-go');
      const csN = name ? getComputedStyle(name) : null, csG = go ? getComputedStyle(go) : null;
      return { hasName: !!name, hasGo: !!go,
        name: csN && { bg: csN.backgroundColor, border: csN.borderColor, color: csN.color },
        go: csG && { bg: csG.backgroundColor, border: csG.borderColor, color: csG.color },
        sameLine: name && go ? Math.abs(name.getBoundingClientRect().top - go.getBoundingClientRect().top) < 2 : false,
        pubWidth: document.querySelector('.pub') ? document.querySelector('.pub').getBoundingClientRect().width : null };
    });
    check(r.hasName && r.hasGo, 'publish form present');
    check(r.name && r.name.bg === 'rgb(16, 24, 32)' && r.name.border === 'rgb(34, 48, 58)' && r.name.color === 'rgb(207, 224, 232)', 'pub-name menu-btn style: ' + JSON.stringify(r.name));
    check(r.go && r.go.bg === 'rgb(16, 24, 32)' && r.go.border === 'rgb(34, 48, 58)' && r.go.color === 'rgb(207, 224, 232)', 'pub-go menu-btn style: ' + JSON.stringify(r.go));
    check(r.sameLine, 'pub-name and pub-go on the same line');
    check(r.pubWidth && r.pubWidth <= 280, 'pub max 280px: ' + r.pubWidth);
  },

  async 'm3b 11 overlay safe center: h2 top visible at 360x560 with save'() {
    const p = await page(exports._browser, [], 'm3b-overlay', { viewport: { width: 360, height: 560 } });
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    await p.evaluate(() => {
      localStorage.setItem('arkanoid-save', JSON.stringify({ manche: 3, score: 1200, lives: 3 }));
      window.__arkanoid.showMenu();
    });
    const hasContinue = await p.evaluate(() => !!document.getElementById('btn-continue'));
    const r = await p.evaluate(() => {
      const ov = document.getElementById('overlay');
      const h2 = ov.querySelector('h2');
      ov.scrollTop = 0;
      return { scrollTop: ov.scrollTop, ovTop: ov.getBoundingClientRect().top, h2Top: h2.getBoundingClientRect().top, cs: getComputedStyle(ov).justifyContent };
    });
    check(hasContinue, 'Continue button present with a save');
    check(r.cs === 'safe center', 'overlay justify-content safe center: ' + r.cs);
    check(r.scrollTop === 0 && r.h2Top >= r.ovTop, 'h2 top visible at scrollTop 0: ' + JSON.stringify(r));
  },

  async 'm3c 1 publish result below .pub, .top full width (local relay)'() {
    const errors = [];
    const r = await relay();
    try {
      const p = await page(exports._browser, errors, 'm3c-publish-layout');
      await p.goto(exports._server.url + '/arkanoid/?relay=' + r.ws);
      await p.waitForFunction(() => window.__arkanoid);
      await p.evaluate(() => { window.__arkanoid.newGame(); window.__arkanoid.setWall(['.....1.......'].concat(Array(8).fill('.............'))); window.__arkanoid.hit(5, 0); window.__arkanoid.gameOver(); });
      await p.waitForSelector('#pub-name');
      await p.click('#pub-name');
      await p.keyboard.type('Madame Quad P');
      await p.click('#pub-go');
      await p.waitForFunction(() => document.getElementById('pub-msg') && document.getElementById('pub-msg').textContent.includes('Tu es 1er au classement !') && document.querySelector('.top'), null, { timeout: 10000 });
      const m = await p.evaluate(() => {
        const pub = document.querySelector('.pub').getBoundingClientRect();
        const msg = document.getElementById('pub-msg').getBoundingClientRect();
        const top = document.querySelector('.top').getBoundingClientRect();
        return { pubBottom: pub.bottom, msgTop: msg.top, topTop: top.top, topWidth: top.width };
      });
      check(m.msgTop >= m.pubBottom - 1, '#pub-msg below .pub: ' + JSON.stringify(m));
      check(m.topTop >= m.pubBottom - 1, '.top below .pub: ' + JSON.stringify(m));
      check(m.topWidth >= 150, '.top at least 150px wide: ' + JSON.stringify(m));
    } finally { await r.close(); }
    check(errors.length === 0, 'no JS error: ' + errors.join('; ') || 'none');
  },
};
