// Offline mode of games.cloudfr.net: network first, and the last known copy when the network is missing or too slow.
// Pictures, sounds and libraries are served from the copy, then refreshed in the background.
'use strict';
const CACHE = 'mg-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('mg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const store = async (req, res) => { if (res.ok && res.status === 200 && res.type === 'basic') { const c = await caches.open(CACHE); await c.put(new URL(req.url).pathname, res.clone()); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/firefighter/ws') || r.headers.has('range')) return;
  const copy = () => caches.match(u.pathname), net = fetch(r).then(x => store(r, x)); e.waitUntil(net.catch(() => { /* hors ligne */ }));
  if (/\.(png|jpe?g|svg|mp3|webp)$|\/vendor\//.test(u.pathname)) { e.respondWith(copy().then(c => c || net)); return; }
  e.respondWith(new Promise((ok, no) => {
    let done = false; const end = x => { if (!done) { done = true; ok(x); } }, late = setTimeout(() => copy().then(c => { if (c) end(c); }), 4000);
    net.then(x => { clearTimeout(late); end(x); }, async er => { clearTimeout(late); const c = await copy(); if (c) end(c); else if (!done) { done = true; no(er); } });
  }));
});
