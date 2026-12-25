// MiniGames kit: what the small games have in common (storage, sound, scores, daily seed, dialogs, updates).
// Source: shared/kit.js. Each game carries an identical copy, so it can be served alone; run `node shared/sync.js` after a change.
'use strict';
const Kit = (() => {
  const K = {}, $ = s => document.querySelector(s);
  let cfg = { id: 'game', name: '', version: '0', safe: () => true };
  K.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.store = {
    get(k, d) { try { const v = localStorage.getItem(cfg.id + '_' + k); return v === null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(cfg.id + '_' + k, JSON.stringify(v)); } catch (_) { /* stockage indisponible */ } },
  };
  // ─── Hasard reproductible et jour courant (Paris, comme le serveur de scores) ───
  K.rng = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  K.day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  K.dayNo = d => Math.round(Date.parse((d || K.day()) + 'T00:00:00Z') / 864e5);
  K.dayFr = d => new Date((d || K.day()) + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  // ─── Son synthétisé ───
  const S = K.sound = { ctx: null, out: null, noise: null, muted: false };
  S.init = () => {
    if (S.ctx) { if (S.ctx.state === 'suspended' && !document.hidden) S.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { S.ctx = new AC(); } catch (_) { return; }
    const c = S.ctx, comp = c.createDynamicsCompressor(); S.out = c.createGain(); S.out.gain.value = S.muted ? 0 : 0.6; S.out.connect(comp); comp.connect(c.destination);
    S.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = S.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (S.onready) S.onready(c);
  };
  const env = (g, t, dur, vol, atk) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (atk || 0.012)); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); };
  S.tone = (f, at, dur, vol, type, to) => {
    const c = S.ctx; if (!c || S.muted) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, dur, vol); o.connect(g); g.connect(S.out); o.start(t); o.stop(t + dur + 0.03);
  };
  S.hiss = (at, dur, vol, type, f, to, atk) => {
    const c = S.ctx; if (!c || S.muted) return; const t = c.currentTime + at, n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    n.buffer = S.noise; n.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, dur, vol, atk); n.connect(b); b.connect(g); g.connect(S.out); n.start(t, Math.random()); n.stop(t + dur + 0.03);
  };
  // boucle continue : source = 'noise' ou une fréquence ; renvoie { gain(v), freq(f) }
  S.loop = (source, type, filter, wave) => {
    const c = S.ctx, b = c.createBiquadFilter(), g = c.createGain(); let n;
    if (source === 'noise') { n = c.createBufferSource(); n.buffer = S.noise; n.loop = true; } else { n = c.createOscillator(); n.type = wave || 'sawtooth'; n.frequency.value = source; }
    b.type = type; b.frequency.value = filter; g.gain.value = 0; n.connect(b); b.connect(g); g.connect(S.out); n.start();
    return { gain: v => g.gain.setTargetAtTime(v, c.currentTime, 0.12), freq: v => (source === 'noise' ? b.frequency : n.frequency).setTargetAtTime(v, c.currentTime, 0.08) };
  };
  S.win = () => [523, 659, 784, 1047].forEach((f, i) => S.tone(f, i * 0.13, i === 3 ? 0.7 : 0.2, 0.17, 'triangle'));
  S.lose = () => [392, 349, 311, 262].forEach((f, i) => S.tone(f, i * 0.2, i === 3 ? 0.9 : 0.26, 0.17, 'triangle'));
  S.mute = m => { S.muted = m; K.store.set('muted', m); if (S.ctx) S.out.gain.setTargetAtTime(m ? 0 : 0.6, S.ctx.currentTime, 0.03); document.querySelectorAll('.k-mute').forEach(b => { b.textContent = m ? '🔇' : '🔊'; }); };
  document.addEventListener('visibilitychange', () => { if (S.ctx) (document.hidden ? S.ctx.suspend() : S.ctx.resume()).catch(() => {}); });
  for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => S.init(), { capture: true, passive: true });

  // ─── Message bref et fenêtre ───
  K.toast = (text, ms) => { const e = $('#k-toast'); e.textContent = text; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), ms || 1800); };
  K.panel = (html, cls) => { const o = $('#k-over'), p = $('#k-panel'); p.className = cls || ''; p.innerHTML = html; p.scrollTop = 0; o.classList.add('show'); return p; };
  K.close = () => $('#k-over').classList.remove('show');
  K.isOpen = () => $('#k-over').classList.contains('show');

  // ─── Éditeur de niveau : un dessin SVG, des réglages, un lien à envoyer ───
  // o : { title, help, w, h, state, opts: [[clé, libellé, [valeurs affichées]]], svg(state), down(p), move(p), up(p), error(state) → texte ou '', change(state), play(state), code(state), random() }
  K.editor = o => {
    const p = K.panel(`<h2>${o.title}</h2><p>${o.help}</p><svg class="k-ed" viewBox="0 0 ${o.w} ${o.h}"></svg><div class="k-dim k-err"></div><div class="k-btns k-opts"></div><div class="k-btns"><button class="main" data-e="play">▶ Jouer</button><button data-e="link">🔗 Copier le lien</button>${o.random ? '<button data-e="rnd">🎲 Au hasard</button>' : ''}<button data-e="back">Retour</button></div>`, 'wide'), svg = p.querySelector('svg'), q = s => p.querySelector(s), S0 = o.state;
    const draw = () => {
      const e = o.error(S0); store.set('edit', S0); svg.innerHTML = o.svg(S0); q('.k-err').textContent = e ? '⚠️ ' + e : ' '; q('[data-e=play]').disabled = q('[data-e=link]').disabled = !!e;
      q('.k-opts').innerHTML = o.opts.map(([k, l, v]) => `<button data-o="${k}">${l} : <b>${v[S0[k]]}</b></button>`).join(''); p.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const v = o.opts.find(z => z[0] === b.dataset.o)[2]; S0[b.dataset.o] = (S0[b.dataset.o] + 1) % v.length; if (o.change) o.change(S0, b.dataset.o); draw(); q(`[data-o="${b.dataset.o}"]`).focus(); }; });
    };
    const store = K.store, at = e => { const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x: m.x, y: m.y }; }; let on = false;
    svg.onpointerdown = e => { e.preventDefault(); on = true; try { svg.setPointerCapture(e.pointerId); } catch (_) { /* déjà levé */ } o.down(at(e), S0); draw(); }; svg.onpointermove = e => { if (on && o.move) { o.move(at(e), S0); draw(); } }; svg.onpointerup = svg.onpointercancel = e => { if (on) { on = false; if (o.up) o.up(at(e), S0); draw(); } };
    q('[data-e=play]').onclick = () => o.play(S0); q('[data-e=back]').onclick = cfg.menu; q('[data-e=link]').onclick = e => { const c = o.code(S0), b = e.currentTarget; b.dataset.cdCopy = Codes.link(c); b.click(); delete b.dataset.cdCopy; }; if (o.random) q('[data-e=rnd]').onclick = () => { o.random(S0); draw(); }; draw(); return p;
  };

  // ─── Classement en ligne (relais de Firefighter) ───
  const relay = () => { const q = new URLSearchParams(location.search).get('relay'); return q ? q.replace(/\/+$/, '') : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/firefighter/ws'; };
  K.relay = relay;
  const api = () => relay().replace(/^ws/, 'http') + '/scores';
  K.name = () => K.store.get('name', '') || '';
  K.top = async (board, day) => (await (await fetch(`${api()}?game=${cfg.id}&board=${board}${day ? '&day=' + day : ''}`)).json()).top || [];
  K.fmt = s => cfg.fmt ? cfg.fmt(s) : s;   // un jeu au chrono affiche des temps
  K.topHtml = (top, me) => top.length ? `<ol class="k-lb">${top.map((e, q) => `<li class="${me && e.name === me.name && e.score === me.score ? 'me' : ''}"><span>${q < 3 ? ['🥇', '🥈', '🥉'][q] : q + 1}</span><span>${K.esc(e.name)}</span><b>${K.fmt(e.score)}</b></li>`).join('')}</ol>` : '<div class="k-dim">Aucun score pour l\'instant : à toi de jouer !</div>';
  K.publishHtml = () => `<div class="k-pub"><input maxlength="16" placeholder="Ton nom" value="${K.esc(K.name())}"><button>🏆 Publier</button></div><div class="k-out"></div>`;
  K.bindPublish = (root, board, score, day) => {
    if (day && window.Plus) Plus.daily(day, score);
    const b = root.querySelector('.k-pub button'), out = root.querySelector('.k-out'); if (!b) return;
    b.onclick = async () => {
      const name = root.querySelector('.k-pub input').value.trim().slice(0, 16) || 'Joueur'; K.store.set('name', name); b.disabled = true; out.textContent = 'Envoi…';
      try {
        const r = await fetch(api(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: cfg.id, board, name, score, day: day || undefined }) }), j = await r.json();
        if (!r.ok) { out.textContent = '⚠️ ' + (j.error || 'envoi impossible'); b.disabled = false; return; }
        out.innerHTML = `<div class="k-rank">${j.kept ? `Ton meilleur score reste ${K.fmt(j.kept)}` : `Tu es ${j.rank}${j.rank === 1 ? 'er' : 'e'} !`}</div>` + K.topHtml(j.top.slice(0, 5), { name, score });
      } catch (_) { out.textContent = '⚠️ Serveur de classement injoignable'; b.disabled = false; }
    };
  };
  K.showTop = async (el, board, day, n) => { try { el.innerHTML = K.topHtml((await K.top(board, day)).slice(0, n || 5)); } catch (_) { el.innerHTML = '<div class="k-dim">Serveur de classement injoignable pour l\'instant.</div>'; } };

  // ─── Mises à jour : releases GitHub (annonce) et version.json (ce qui est installé ici) ───
  function updates() {
    const API = 'https://api.github.com/repos/LostInTheBugs/MiniGames/releases?per_page=50', TAG = cfg.id + '-', HOUR = 36e5, get = K.store.get, set = K.store.set;
    const parse = v => { const m = /^(\d{4})\.(\d{2})\.(\d{3})(?:-c(\d+))?$/.exec(v || ''); return m ? [+m[1], +m[2], +m[3], +(m[4] || 0)] : null; };
    const newer = (a, b) => { const x = parse(a), y = parse(b); if (!x || !y) return false; for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
    let served = null, list = [], failed = false;
    const ready = () => newer(served, cfg.version), news = () => list.filter(x => newer(x.v, cfg.version)).sort((a, b) => newer(a.v, b.v) ? -1 : 1);
    async function releases(force) {
      const c = get('releases', null); if (!force && c && Date.now() - c.t < HOUR - 6e4) return c.list;
      const r = await fetch(API, { headers: c && c.etag ? { 'If-None-Match': c.etag } : {} });
      if (r.status === 304 && c) { set('releases', { ...c, t: Date.now() }); return c.list; }
      if (!r.ok) throw new Error('GitHub ' + r.status);
      const l = (await r.json()).filter(x => x.tag_name.startsWith(TAG) && !x.draft && !x.prerelease).map(x => ({ v: x.tag_name.slice(TAG.length), body: String(x.body || '').slice(0, 4000) })).filter(x => parse(x.v));
      set('releases', { t: Date.now(), etag: r.headers.get('etag'), list: l }); return l;
    }
    async function check(force) {
      failed = false;
      try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) served = (await r.json()).version; } catch (_) { /* hors ligne */ }
      try { list = await releases(force); } catch (_) { failed = true; }
      badge(); auto();
    }
    function badge() { const n = ready() || news().length > 0; document.querySelectorAll('.k-ver').forEach(b => { b.textContent = 'v' + cfg.version + (n ? ' ↑' : ''); b.classList.toggle('new', n); }); }
    function auto() { if (!get('auto', false) || !ready() || !cfg.safe() || K.isOpen() || get('tried', '') === served) return; set('tried', served); location.reload(); }
    K.versionPanel = () => {
      const n = news(), p = K.panel(`<h2>Version de ${K.esc(cfg.name)}</h2><p>Version installée : ${cfg.version}. ${ready() ? `La ${K.esc(served)} est prête : recharge la page pour l'avoir.` : n.length ? `La ${n[0].v} est publiée, mais pas encore installée sur ce serveur.` : failed ? 'Impossible de joindre GitHub pour le moment.' : 'Le jeu est à jour.'}</p>
        ${n.length ? `<pre>${K.esc(n.map(x => x.body.trim() || x.v).join('\n\n'))}</pre>` : ''}
        <label><input type="checkbox" data-k="check" ${get('check', true) ? 'checked' : ''}> Vérifier toutes les heures</label><label><input type="checkbox" data-k="auto" ${get('auto', false) ? 'checked' : ''}> Mettre à jour tout seul (au menu)</label>
        <div class="k-btns">${ready() ? '<button class="main" data-a="go">Recharger</button>' : ''}<button data-a="now">Vérifier maintenant</button><button data-a="close">Fermer</button></div>`);
      p.querySelectorAll('[data-k]').forEach(c => { c.onchange = () => set(c.dataset.k, c.checked); });
      p.querySelector('[data-a=close]').onclick = () => { K.close(); if (cfg.menu) cfg.menu(); }; p.querySelector('[data-a=now]').onclick = async () => { await check(true); K.versionPanel(); };
      const g = p.querySelector('[data-a=go]'); if (g) g.onclick = () => location.reload();
    };
    K.badge = badge;
    setTimeout(() => { if (get('check', true)) check(); }, 2000 + Math.random() * 8000);
    setInterval(() => { if (get('check', true)) check(); }, HOUR); setInterval(auto, 5000);
  }

  const CSS = `*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%;overflow:hidden;background:#0c1220;color:#eef3fb;font:15px/1.45 Inter,'Segoe UI',system-ui,sans-serif;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  canvas{display:block;touch-action:none}button,input,select{font:inherit;color:inherit}button{cursor:pointer}
  .k-glass,#k-panel{background:rgba(13,19,33,.86);border:1px solid rgba(255,255,255,.12);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.4);backdrop-filter:blur(8px)}
  #k-over{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,9,18,.5);z-index:20;padding:10px}#k-over.show{display:flex}
  #k-panel{width:min(560px,100%);max-height:100%;overflow-y:auto;padding:22px 24px}#k-panel.wide{width:min(940px,100%)}
  #k-panel h1{font-size:2em;line-height:1.1;letter-spacing:.5px}#k-panel h2{font-size:1.45em;margin-bottom:8px}#k-panel p{color:#b9c6da;margin:6px 0 12px}#k-panel pre{white-space:pre-wrap;font:12.5px/1.45 ui-monospace,monospace;background:rgba(0,0,0,.3);padding:10px;border-radius:9px;max-height:200px;overflow:auto;margin-bottom:10px;user-select:text}
  #k-panel label{display:block;margin:6px 0;cursor:pointer}.k-btns{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}
  #k-panel button,.k-tool button{padding:9px 15px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);font-weight:600}#k-panel button:hover,.k-tool button:hover{background:rgba(255,255,255,.16)}
  #k-panel button.main{background:linear-gradient(90deg,var(--a,#ff9a3d),var(--b,#ff5a36));border:none;color:#fff;font-weight:800}#k-panel button:disabled{opacity:.4;cursor:default}
  .k-tool{position:fixed;right:10px;top:10px;display:flex;gap:6px;z-index:10}.k-tool button{width:42px;height:40px;padding:0;font-size:17px;background:rgba(13,19,33,.75)}
  #k-toast{position:fixed;left:50%;top:64px;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:rgba(13,19,33,.9);border:1px solid rgba(255,255,255,.15);font-weight:700;opacity:0;transition:opacity .2s;pointer-events:none;z-index:15;text-align:center;max-width:92vw}#k-toast.show{opacity:1}
  .k-lb{list-style:none;margin:8px 0}.k-lb li{display:grid;grid-template-columns:32px 1fr auto;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,.05);margin-bottom:3px}.k-lb li.me{background:rgba(255,160,60,.28)}
  .k-dim{color:#8fa0ba;font-size:.92em}.k-pub{display:flex;gap:8px;margin-top:12px}.k-pub input{flex:1;min-width:0;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);user-select:text;-webkit-user-select:text}.k-rank{font-weight:800;color:#ffd166;margin:8px 0 2px}
  .k-ver{border:none!important;background:none!important;color:#8fa0ba;font-size:.82em;padding:4px!important}.k-ver.new{color:#ffd166}
  .k-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin:14px 0}.k-card{text-align:left;padding:0!important;overflow:hidden;display:flex;flex-direction:column}.k-card canvas,.k-card .art{width:100%;height:96px;object-fit:cover}.k-card span{padding:9px 12px 11px;display:block}.k-card b{display:block}.k-card small{color:#9fb0c8;font-weight:400;display:block;line-height:1.35}
  .k-card.on{outline:2px solid var(--a,#ff9a3d)}.k-foot{display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px}
  .k-ed{display:block;width:100%;max-height:56vh;border-radius:12px;background:#0a1322;touch-action:none;cursor:pointer}.k-opts button{font-weight:400!important}.k-err{min-height:1.5em;color:#ffb4a4;margin-top:6px}
  @media(max-width:560px){#k-panel{padding:16px 14px}.k-cards{grid-template-columns:1fr 1fr;gap:8px}.k-card canvas,.k-card .art{height:70px}}`;
  K.init = c => {
    Object.assign(cfg, c); K.cfg = cfg;
    const st = document.createElement('style'); st.textContent = CSS; document.head.prepend(st);
    document.body.insertAdjacentHTML('beforeend', '<div id="k-toast"></div><div id="k-over"><div id="k-panel"></div></div>');
    S.muted = !!K.store.get('muted', false); updates();
  };
  // boutons communs du pied de menu : son, version, retour au hub
  K.foot = () => `<div class="k-foot"><div><button class="k-mute">${S.muted ? '🔇' : '🔊'}</button> <button data-a="hub">🎮 Autres jeux</button></div><button class="k-ver"></button></div>`;
  K.bindFoot = p => { p.querySelector('.k-mute').onclick = () => S.mute(!S.muted); p.querySelector('[data-a=hub]').onclick = () => { location.href = '/'; }; p.querySelector('.k-ver').onclick = K.versionPanel; K.badge(); };
  // canvas plein écran, net sur les écrans haute densité
  K.canvas = onsize => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); document.body.prepend(cv);
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; onsize(innerWidth, innerHeight, d); };
    addEventListener('resize', fit); setTimeout(fit); return { cv, g, fit };
  };
  return K;
})();
