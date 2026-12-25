// Shared helpers: static file server, relay process, cuttable TCP proxy, browser pages.
'use strict';
const http = require('http'), net = require('net'), fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function serve() {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      let p = path.normalize(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
      if (p.lastIndexOf('/') === 0) p = '/hub' + p;   // comme en ligne : la page d'accueil est à la racine
      fs.readFile(path.join(ROOT, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); });
    }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
}
const freePort = () => new Promise(ok => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });

async function relay(env) {
  const port = await freePort(), file = path.join(os.tmpdir(), `ff-scores-${process.pid}-${port}.json`);
  const c = spawn(process.execPath, ['server.js'], { cwd: path.join(ROOT, 'firefighter/relay'), env: { ...process.env, PORT: port, FF_SCORES_FILE: file, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; c.stderr.on('data', d => { err += d; });
  await new Promise((ok, no) => { c.stdout.once('data', ok); c.once('exit', () => no(new Error('relay did not start: ' + err))); });
  return { port, file, proc: c, http: `http://127.0.0.1:${port}`, ws: `ws://127.0.0.1:${port}`, close: () => { c.kill('SIGKILL'); fs.rmSync(file, { force: true }); } };
}
// TCP proxy that can cut the network without telling the server (like a dead wifi)
async function proxy(target) {
  const pairs = new Set(); let down = false;
  const s = net.createServer(c => {
    if (down) { c.destroy(); return; }
    const o = net.connect(target, '127.0.0.1'), pair = [c, o]; pairs.add(pair);
    c.on('data', d => { if (!pair.dead) o.write(d); }); o.on('data', d => { if (!pair.dead && !c.destroyed) c.write(d); });
    c.on('error', () => {}); o.on('error', () => {}); c.on('close', () => { if (!pair.dead) o.destroy(); });
  });
  const port = await freePort(); await new Promise(ok => s.listen(port, '127.0.0.1', ok));
  return { ws: `ws://127.0.0.1:${port}`,
    cut() { down = true; for (const p of pairs) { p.dead = true; p[0].destroy(); } }, restore() { down = false; },
    close() { for (const p of pairs) p.forEach(x => x.destroy()); s.close(); } };
}
async function browser() {
  const { chromium } = require('playwright');
  return chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
}
// New isolated page. Everything outside the local server is blocked: a game must start without the Internet.
async function page(b, errors, name, opt) {
  const c = await b.newContext({ viewport: { width: 420, height: 300 }, ...opt }), p = await c.newPage();
  p.setDefaultTimeout(90000);
  await c.route(u => !['127.0.0.1', 'localhost'].includes(u.hostname), r => r.abort());
  p.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await p.addInitScript(() => { try { localStorage.setItem('firefighter_quality', '"basse"'); } catch (_) { /* no storage */ } });
  return p;
}
function check(ok, msg) { if (!ok) throw new Error(msg); }
module.exports = { ROOT, serve, relay, proxy, browser, page, sleep, check };
