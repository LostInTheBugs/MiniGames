'use strict';
const { serve, browser, page, check, relay } = require('./lib');
const none = e => e.join('; ') || 'none';

const WALL = (rows) => rows.slice(0, 9).concat(Array(Math.max(0, 9 - rows.length)).fill('.............'));

exports.before = async () => {
  exports._server = await serve();
  exports._browser = await browser();
};
exports.after = async () => {
  await exports._browser.close();
  exports._server.close();
};

const empty9 = () => Array(9).fill('.............');

exports.tests = {
  async 'explosive brick damages the 8 neighbours, silver loses hp, gold untouched'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.setWall([
        '.............',
        '....111......',
        '....1X1......',
        '....1GS......',
        '.............', '.............', '.............', '.............', '.............',
      ]);
      A.hit(5, 2);
      return { bricks: A.bricks(), score: A.score(), comboCount: A.comboCount(), combo: A.combo() };
    });
    check(r.bricks.length === 2, 'only gold and silver remain, got ' + JSON.stringify(r.bricks));
    check(r.bricks.some(b => b.type === 'gold' && b.hp === Infinity), 'gold untouched');
    check(r.bricks.some(b => b.type === 'silver' && b.hp === 1), 'silver lost 1 hp');
    check(r.comboCount === 7, 'comboCount 7, got ' + r.comboCount);
    check(r.combo === 2, 'combo x2, got ' + r.combo);
    check(r.score === 510, 'score with combo 510, got ' + r.score);
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'explosive chain triggers the second explosive and a shared neighbour is hit by both and destroyed'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.setWall([
        '.............',
        '....111......',
        '....XX.......',
        '.....S.......',
        '.............', '.............', '.............', '.............', '.............',
      ]);
      A.hit(4, 2);
      return { bricks: A.bricks(), comboCount: A.comboCount() };
    });
    check(r.bricks.length === 0, 'shared silver destroyed by both explosives, got ' + JSON.stringify(r.bricks));
    check(r.comboCount === 6, '6 destructions, got ' + r.comboCount);
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'mega ball destroys silver in one hit and passes through without bouncing'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.applyCap('M');
      const mega = A.megaT();
      A.setWall(['.....S.......'].concat(Array(8).fill('.............')));
      A.hit(5, 0);
      return { mega, left: A.bricks().filter(b => b.type === 'silver').length };
    });
    check(r.mega === 600, 'megaT 600 after M, got ' + r.mega);
    check(r.left === 0, 'silver destroyed in one hit');
    await p.waitForFunction(() => window.__arkanoid.state() === 'play', null, { timeout: 10000 });
    await p.evaluate(() => {
      const A = window.__arkanoid;
      A.applyCap('M');
      A.setWall(['.....1.......'].concat(Array(8).fill('.............')));
      A.setBall({ x: 25 + 5 * 30 + 15, y: 54 + 7 - 14, vx: 0, vy: 4 });
    });
    await p.waitForFunction(() => window.__arkanoid.bricks().length === 0, null, { timeout: 5000 });
    const through = await p.evaluate(() => {
      const A = window.__arkanoid;
      const b = A.balls()[0];
      return { vy: b ? b.vy : null, left: A.bricks().length, mega: A.megaT() };
    });
    check(through.left === 0, 'row cleared by mega pass-through, left=' + through.left);
    check(through.vy > 0, 'ball kept its downward direction, vy=' + through.vy);
    check(through.mega > 0 && through.mega < 600, 'mega still active and counting down: ' + through.mega);
    await p.waitForFunction(() => window.__arkanoid.state() === 'play', null, { timeout: 10000 });
    await p.evaluate(() => {
      const A = window.__arkanoid;
      A.applyCap('M');
      A.setWall(['.....G.......'].concat(Array(8).fill('.............')));
      A.setBall({ x: 25 + 5 * 30 + 15, y: 54 + 7 - 14, vx: 0, vy: 4 });
    });
    await p.waitForFunction(() => { const b = window.__arkanoid.balls()[0]; return b && b.vy < 0; }, null, { timeout: 5000 });
    const gold = await p.evaluate(() => {
      const A = window.__arkanoid;
      const b = A.balls()[0];
      return { vy: b ? b.vy : null, left: A.bricks().length };
    });
    check(gold.left === 1, 'gold brick remains, got ' + gold.left);
    check(gold.vy < 0, 'ball bounces on gold, vy=' + gold.vy);
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'combo tiers x1 x2 x3 and reset on paddle hit'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.setWall(['1111111111111'].concat(Array(8).fill('.............')));
      const snap = [];
      for (let c = 0; c < 10; c++) {
        A.hit(c, 0);
        snap.push({ n: A.comboCount(), combo: A.combo(), score: A.score() });
      }
      A.setBall({ x: 220, y: 540, vx: 0, vy: 4 });
      A.paddleHit();
      return { snap, after: { n: A.comboCount(), combo: A.combo() } };
    });
    check(r.snap[3].combo === 1 && r.snap[3].score === 160, '4 bricks x1: ' + JSON.stringify(r.snap[3]));
    check(r.snap[4].combo === 2 && r.snap[4].score === 240, '5th brick x2: ' + JSON.stringify(r.snap[4]));
    check(r.snap[9].combo === 3 && r.snap[9].score === 680, '10th brick x3: ' + JSON.stringify(r.snap[9]));
    check(r.after.n === 0 && r.after.combo === 1, 'combo reset on paddle hit: ' + JSON.stringify(r.after));
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'save is written at round 2 and the continue button resumes'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      window.__arkanoid.newGame();
      window.__arkanoid.startRound(2);
    });
    const saved = await p.evaluate(() => localStorage.getItem('arkanoid-save'));
    check(saved === JSON.stringify({ manche: 2, score: 0, lives: 3 }), 'save json: ' + saved);
    await p.reload();
    await p.waitForFunction(() => window.__arkanoid);
    const btn = await p.evaluate(() => {
      const b = document.getElementById('btn-continue');
      return b ? b.textContent : null;
    });
    check(btn === 'Continuer — manche 2', 'continue button: ' + btn);
    await p.click('#btn-continue');
    await p.waitForTimeout(200);
    const resumed = await p.evaluate(() => ({ manche: window.__arkanoid.manche(), score: window.__arkanoid.score(), lives: window.__arkanoid.lives() }));
    check(resumed.manche === 2 && resumed.score === 0 && resumed.lives === 3, 'resumed state: ' + JSON.stringify(resumed));
    const cleared = await p.evaluate(() => {
      localStorage.setItem('arkanoid-save', JSON.stringify({ manche: 3, score: 10, lives: 2 }));
      window.__arkanoid.victory();
      return localStorage.getItem('arkanoid-save');
    });
    check(cleared === null, 'save removed on victory, got ' + cleared);
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'walls 5 to 8 contain X bricks and the mega trophy is registered'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const counts = await p.evaluate(() => {
      const A = window.__arkanoid;
      const out = {};
      for (const n of [5, 6, 7, 8]) {
        A.startRound(n);
        out[n] = A.bricks().filter(b => b.type === 'explosive').length;
      }
      return out;
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    check(total >= 2, 'at least 2 X in walls 5-8, got ' + total + ' ' + JSON.stringify(counts));
    check(Object.values(counts).every(v => v > 0), 'each of walls 5-8 has an X: ' + JSON.stringify(counts));
    const fs = require('fs');
    const shared = fs.readFileSync(require('path').join(__dirname, '..', 'shared', 'plus.js'), 'utf8');
    const copy = fs.readFileSync(require('path').join(__dirname, '..', 'arkanoid', 'plus.js'), 'utf8');
    check(shared.includes('cap_mega') && shared.includes('Attraper {n} capsule méga'), 'trophy in shared/plus.js');
    check(copy.includes('cap_mega'), 'trophy propagated to arkanoid/plus.js');
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'test interface: setWall preserves state, balls/setBall roundtrip'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      A.newGame();
      const before = { manche: A.manche(), score: A.score(), state: A.state() };
      A.setWall(['.....1.......'].concat(Array(8).fill('.............')));
      const after = { manche: A.manche(), score: A.score(), state: A.state(), bricks: A.bricks() };
      A.setBall({ x: 100, y: 200, vx: 1, vy: 2 });
      return { before, after, ball: A.balls()[0], version: A.version };
    });
    check(r.version === '2026.12.002', 'version 2026.12.002, got ' + r.version);
    check(r.before.manche === r.after.manche && r.before.score === r.after.score && r.before.state === r.after.state, 'setWall preserves manche/score/state');
    check(r.after.bricks.length === 1 && r.after.bricks[0].type === 'color' && r.after.bricks[0].hp === 1, 'setWall builds the wall: ' + JSON.stringify(r.after.bricks));
    check(r.ball.x === 100 && r.ball.y === 200 && r.ball.vx === 1 && r.ball.vy === 2 && r.ball.stuck === false, 'setBall/balls roundtrip: ' + JSON.stringify(r.ball));
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'explosion chain: a silver beside two explosives is destroyed, others survive as specified'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.setWall(['.............','....1SG3.....','....2XX4.....','....S1S5.....','.............','..........6..']);
      A.hit(5, 2);
      return A.bricks();
    });
    const find = (c, rr) => r.find(b => b.c === c && b.r === rr);
    check(r.length === 3, 'exactly 3 bricks remain, got ' + JSON.stringify(r));
    check(find(10, 5) && find(10, 5).type === 'color' && find(10, 5).hp === 1, '10,5 color hp1, got ' + JSON.stringify(find(10, 5)));
    check(find(4, 3) && find(4, 3).type === 'silver' && find(4, 3).hp === 1, '4,3 silver hp1, got ' + JSON.stringify(find(4, 3)));
    check(find(6, 1) && find(6, 1).type === 'gold', '6,1 gold remains, got ' + JSON.stringify(find(6, 1)));
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'fixed 60 Hz step: update count follows elapsed time, not tick call count'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      const f0 = A.frame();
      A.tick(0);
      const fBase = A.frame();
      for (let t = 1; t <= 10; t++) A.tick(t);
      const fSmall = A.frame();
      A.tick(30);
      A.tick(51);
      const fElapsed = A.frame();
      const fBeforeStep = A.frame();
      A.step(2);
      return { f0, fBase, fSmall, fElapsed, fBeforeStep, fAfterStep: A.frame() };
    });
    check(r.fBase === r.f0, 'baseline tick(0) does no update: ' + JSON.stringify(r));
    check(r.fSmall === r.fBase, '10 tick calls over 10 ms do no update, got ' + JSON.stringify(r));
    check(r.fElapsed - r.fBase === 3, 'elapsed 51 ms gives 3 updates, got ' + JSON.stringify(r));
    check(r.fAfterStep - r.fBeforeStep === 2, 'step(2) runs 2 updates, got ' + JSON.stringify(r));
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'trapped ball is deviated after 720 idle steps, speed preserved, |vy| >= 25%'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid');
    await p.goto(exports._server.url + '/arkanoid/');
    await p.waitForFunction(() => window.__arkanoid);
    await p.evaluate(() => {
      localStorage.removeItem('arkanoid-save');
      const A = window.__arkanoid;
      A.newGame();
      A.step(200);
    });
    const r = await p.evaluate(() => {
      const A = window.__arkanoid;
      if (A.state() !== 'play') throw new Error('not in play: ' + A.state());
      A.setWall(Array(9).fill('.............'));
      A.setBall({ x: 220, y: 200, vx: 4, vy: 0 });
      A.step(719);
      const mid = A.balls()[0];
      A.step(1);
      const after = A.balls()[0];
      return { state: A.state(), mid, after, idle: A.idleSteps() };
    });
    check(r.state === 'play', 'still in play, got ' + r.state);
    check(Math.abs(r.mid.vx) === 4 && r.mid.vy === 0, 'no deviation before 720 steps, got ' + JSON.stringify(r.mid));
    check(r.after.vy !== 0, 'ball deviated on the 720th step, got ' + JSON.stringify(r.after));
    const spd = Math.hypot(r.after.vx, r.after.vy);
    check(Math.abs(spd - 4) < 1e-9, 'speed preserved (4), got ' + spd);
    check(Math.abs(r.after.vy) >= 0.25 * spd, '|vy| >= 25% of speed, got ' + JSON.stringify(r.after));
    check(r.idle === 0, 'idle counter reset after deviation, got ' + r.idle);
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'resume code from one browser restores round, lives and score in a fresh context'() {
    const errors = [];
    const p1 = await page(exports._browser, errors, 'arkanoid-code-1');
    await p1.goto(exports._server.url + '/arkanoid/');
    await p1.waitForFunction(() => window.__arkanoid);
    const code = await p1.evaluate(() => {
      const A = window.__arkanoid;
      localStorage.removeItem('arkanoid-save');
      A.newGame();
      A.setWall(['.....1.......'].concat(Array(8).fill('.............')));
      A.hit(5, 0); // 40 points
      A.startRound(2); // code generated at the start of round 2
      return A.lastCode();
    });
    check(/^AK-/.test(code), 'code generated, got ' + code);
    const p2 = await page(exports._browser, errors, 'arkanoid-code-2');
    await p2.goto(exports._server.url + '/arkanoid/');
    await p2.waitForFunction(() => window.__arkanoid);
    await p2.evaluate(c => window.Codes.use(c), code);
    await p2.waitForFunction(() => window.__arkanoid.manche() === 2);
    const r = await p2.evaluate(() => ({ manche: window.__arkanoid.manche(), lives: window.__arkanoid.lives(), score: window.__arkanoid.score() }));
    check(r.manche === 2 && r.lives === 3 && r.score === 40, 'restored state: ' + JSON.stringify(r));
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'two browsers get the same daily wall'() {
    const errors = [];
    const walls = [];
    for (const name of ['arkanoid-daily-1', 'arkanoid-daily-2']) {
      const p = await page(exports._browser, errors, name);
      await p.goto(exports._server.url + '/arkanoid/');
      await p.waitForFunction(() => window.__arkanoid);
      const w = await p.evaluate(() => { window.__arkanoid.startDaily(); return { day: window.__arkanoid.dailyDay(), mode: window.__arkanoid.mode(), lives: window.__arkanoid.lives(), bricks: window.__arkanoid.bricks() }; });
      check(w.mode === 'defi' && w.lives === 3, 'daily started: ' + JSON.stringify(w.mode) + '/' + w.lives);
      const rows = new Set(w.bricks.map(b => b.r));
      check(rows.size === 7, '7 rows, got ' + rows.size);
      const has = (c, r) => w.bricks.find(b => b.c === c && b.r === r);
      check(w.bricks.every(b => { const m = has(12 - b.c, b.r); return !m || m.type === b.type; }), 'wall symmetric left-right');
      walls.push(w.bricks);
    }
    check(JSON.stringify(walls[0]) === JSON.stringify(walls[1]), 'both browsers share the same daily wall');
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'the #defi link starts the daily challenge'() {
    const errors = [];
    const p = await page(exports._browser, errors, 'arkanoid-defi-link');
    await p.goto(exports._server.url + '/arkanoid/#defi');
    await p.waitForFunction(() => window.__arkanoid && window.__arkanoid.mode() === 'defi', null, { timeout: 20000 });
    check(await p.evaluate(() => window.__arkanoid.dailyDay()), 'daily day set');
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },

  async 'a published score appears in the ranking (local relay)'() {
    const errors = [];
    const r = await relay();
    try {
      const p = await page(exports._browser, errors, 'arkanoid-publish');
      await p.goto(exports._server.url + '/arkanoid/?relay=' + r.ws);
      await p.waitForFunction(() => window.__arkanoid);
      await p.evaluate(() => { window.__arkanoid.newGame(); window.__arkanoid.gameOver(); });
      await p.waitForSelector('#pub-name');
      await p.click('#pub-name');
      await p.keyboard.type('Madame Quad P');
      check(await p.$eval('#pub-name', el => el.value) === 'Madame Quad P', 'name field receives A, Q, D, M, P and space');
      await p.click('#pub-go');
      await p.waitForFunction(() => document.getElementById('pub-msg').textContent.includes('Enregistré'), null, { timeout: 10000 });
      const top = await (await fetch(`${r.http}/scores?game=arkanoid&board=classique`)).json();
      check(top.top && top.top.some(e => e.name === 'Madame Quad P'), 'published score in ranking: ' + JSON.stringify(top));
    } finally { await r.close(); }
    check(errors.length === 0, 'no JS error: ' + none(errors));
  },
};
