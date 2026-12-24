// Firefighter relay: robustness, reconnection, host takeover, scores.
'use strict';
const fs = require('fs'), WS = require('ws'), { relay, sleep, check } = require('./lib');
const open = (r, first) => new Promise((ok, no) => {
  const w = new WS(r.ws); w.log = []; w.on('error', no); w.on('open', () => w.send(typeof first === 'string' ? first : JSON.stringify(first)));
  w.on('message', m => w.log.push(JSON.parse(m))); w.got = t => w.log.filter(m => m.t === t).pop(); setTimeout(() => ok(w), 200);
});
const post = (r, body, ip) => fetch(r.http + '/scores', { method: 'POST', headers: { 'x-forwarded-for': ip || '1.1.1.1' }, body: typeof body === 'string' ? body : JSON.stringify(body) }).then(async x => ({ status: x.status, ...(await x.json()) }));
const game = async (r, n) => {
  const h = await open(r, { t: 'create', name: 'Host' }), code = h.got('joined').code, all = [h];
  for (let q = 1; q < n; q++) all.push(await open(r, { t: 'join', code, name: 'P' + q }));
  h.send('{"t":"lock","on":true}'); await sleep(100); return { code, all, tok: all.map(w => w.got('joined').token) };
};
exports.before = () => relay({ FF_AWAY_MS: '1500' });
exports.after = r => r.close();
exports.tests = {
  async 'survives invalid messages'(r) {
    for (const m of ['null', '3', '[]', '{', '"x"']) { (await open(r, m)).close(); await post(r, m); }
    check((await (await fetch(r.http + '/health')).json()).ok, 'relay is down');
  },
  async 'a player with a dead connection gets the seat back'(r) {
    const g = await game(r, 2), again = await open(r, { t: 'join', code: g.code, token: g.tok[1] });
    check(again.got('joined').rejoin && again.got('joined').id === 1, 'not recognised');
  },
  async 'host leaves: the next player becomes host'(r) {
    const g = await game(r, 3); g.all[0].send('{"t":"leave"}'); await sleep(150);
    for (const w of g.all.slice(1)) { check(w.got('host').id === 1, 'no new host'); check(w.got('left').id === 0, 'departure not announced'); check(!w.got('closed'), 'room closed'); }
  },
  async 'host cut off: replaced, then back as a player'(r) {
    const g = await game(r, 2); g.all[0].terminate(); await sleep(150);
    check(g.all[1].got('host').id === 1 && g.all[1].got('away').id === 0, 'not replaced');
    const back = await open(r, { t: 'join', code: g.code, token: g.tok[0] });
    check(back.got('joined').id === 0 && back.got('joined').host === 1, 'old host should be a player');
  },
  async 'everyone cut off: first one back is host, empty room closes later'(r) {
    const g = await game(r, 2); g.all.forEach(w => w.terminate()); await sleep(150);
    const back = await open(r, { t: 'join', code: g.code, token: g.tok[1] }); check(back.got('joined').host === 1, 'should be host');
    back.terminate(); await sleep(1900);
    check((await open(r, { t: 'join', code: g.code, name: 'x' })).got('error'), 'room still open');
  },
  async 'lobby: host leaves, the room goes on'(r) {
    const h = await open(r, { t: 'create', name: 'H' }), p = await open(r, { t: 'join', code: h.got('joined').code, name: 'P' }); h.close(); await sleep(150);
    check(p.got('host').id === 1 && p.got('peers').players.length === 1, 'room lost');
  },
  async 'daily challenge keeps the best score of each name'(r) {
    const { today } = await (await fetch(r.http + '/scores?day=today')).json(), s = { map: 'ville', level: 5, day: today, name: 'Zoé' };
    check((await post(r, { ...s, score: 500 }, '2.0.0.1')).rank === 1, 'first score');
    check((await post(r, { ...s, score: 300 }, '2.0.0.2')).kept === 500, 'lower score should not replace');
    check((await post(r, { ...s, score: 900 }, '2.0.0.3')).top.length === 1, 'one line per name');
    check((await post(r, { ...s, day: '2020-01-01', score: 1 }, '2.0.0.4')).status === 400, 'old day accepted');
    check(!(await (await fetch(r.http + '/scores?map=ville&level=5&mode=solo')).json()).top.length, 'daily score leaked in the normal board');
  },
  async 'other games have their own boards and rooms'(r) {
    const s = { game: 'tour', board: 'ile', name: 'Zoé' };
    check((await post(r, { ...s, score: 50 }, '3.0.0.1')).rank === 1, 'first score'); check((await post(r, { ...s, score: 20 }, '3.0.0.2')).kept === 50, 'best score kept');
    check((await post(r, { ...s, game: 'x', score: 1 }, '3.0.0.3')).status === 400 && (await post(r, { ...s, board: '../a', score: 1 }, '3.0.0.4')).status === 400, 'bad names accepted');
    check((await (await fetch(r.http + '/scores?game=tour&board=ile')).json()).top.length === 1, 'not listed');
    const h = await open(r, { t: 'create', name: 'H', game: 'drones' }); check((await open(r, { t: 'join', name: 'P', code: h.got('joined').code })).got('error'), 'a Firefighter player joined a drone race');
  },
  async 'scores are written when the server stops'(r) {
    r.proc.kill('SIGTERM'); await sleep(400);
    check(fs.readFileSync(r.file, 'utf8').includes('900'), 'score lost');
  },
};
