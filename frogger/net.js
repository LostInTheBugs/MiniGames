// Online rooms for the games played by a few people: create or join with a 4-letter code, wait together, start.
// Uses the Firefighter relay, which only passes messages between the browsers of a room and stores nothing.
// Source: shared/net.js. Each game carries an identical copy; run `node shared/sync.js` after a change.
'use strict';
window.Net = (() => {
  const N = { id: -1, host: -1, code: null, players: [], wins: {}, playing: false }; let ws = null, c = null, root = null, opt = {};
  const esc = s => String(s).replace(/[&<>"']/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[q])), KEY = 'mg_name';
  N.COLORS = ['#58d86a', '#ff8a3d', '#4fb7ff', '#ff6fb5', '#ffd84a', '#b98cff', '#3fe0d0', '#ff5a4f'];
  N.relay = () => { const q = new URLSearchParams(location.search).get('relay'); return q ? q.replace(/\/+$/, '') : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/firefighter/ws'; };
  N.name = () => { try { return localStorage.getItem(KEY) || ''; } catch (_) { return ''; } };
  N.isHost = () => N.id === N.host; N.on = () => !!ws && !!N.code;
  const raw = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  N.send = d => raw({ t: 'msg', d });
  N.close = () => { const w = ws; ws = null; N.code = null; N.playing = false; N.players = []; if (w) { try { w.send('{"t":"leave"}'); w.close(); } catch (_) { /* déjà fermé */ } } };
  const hide = () => { if (root) root.classList.remove('show'); }; N.isOpen = () => !!root && root.classList.contains('show');
  function box(html) {
    if (!root) {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); root = document.createElement('div'); root.id = 'net-root'; root.innerHTML = '<div class="nt"></div>'; document.body.appendChild(root);
      for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel']) root.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    }
    const b = root.firstChild; b.innerHTML = html; root.classList.add('show'); return b;
  }
  const err = t => { const e = root && root.querySelector('.err'); if (e) e.textContent = t; };
  // o : { game, title, intro, min, max, opts: [[clé, libellé, [valeurs]]], go(opts, seed), msg(from, d), peers(players), over(why) }
  N.open = o => {
    c = o; N.wins = {}; opt = Object.fromEntries((o.opts || []).map(q => [q[0], q[3] || 0])); const j = (new URLSearchParams(location.search).get('join') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    const b = box(`<h2>${o.title}</h2><p>${o.intro}</p><input class="nm" maxlength="16" placeholder="Ton nom" value="${esc(N.name())}"><div class="row"><button class="main" data-a="new">➕ Créer un salon</button></div><div class="row"><input class="cd" maxlength="4" placeholder="CODE" value="${j}"><button data-a="join">➜ Rejoindre</button></div><p class="err"></p><div class="row"><button data-a="back">Retour</button></div>`);
    const nm = () => { const v = b.querySelector('.nm').value.trim().slice(0, 16) || 'Joueur'; try { localStorage.setItem(KEY, v); } catch (_) { /* stockage indisponible */ } return v; };
    b.querySelector('[data-a=new]').onclick = () => connect({ t: 'create', name: nm(), max: o.max }); b.querySelector('[data-a=join]').onclick = () => { const k = b.querySelector('.cd').value.trim().toUpperCase(); if (/^[A-Z]{4}$/.test(k)) connect({ t: 'join', code: k, name: nm() }); else err('Le code fait 4 lettres.'); };
    b.querySelector('[data-a=back]').onclick = () => { hide(); N.close(); if (o.over) o.over(''); }; b.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') b.querySelector(e.target.className === 'cd' || j ? '[data-a=join]' : '[data-a=new]').click(); };
  };
  function connect(first) {
    N.close(); let w; try { w = new WebSocket(N.relay()); } catch (_) { return err('Serveur multijoueur injoignable.'); } ws = w; const end = why => { const was = N.code; ws = null; N.code = null; N.playing = false; if (was) { hide(); if (c.over) c.over(why); } };
    w.onopen = () => w.send(JSON.stringify({ ...first, game: c.game })); w.onerror = () => { if (ws === w) err('Serveur multijoueur injoignable.'); }; w.onclose = () => { if (ws === w) end('Connexion au salon perdue'); };
    w.onmessage = e => {
      if (ws !== w) return; const m = JSON.parse(e.data);
      if (m.t === 'error') err(m.msg); else if (m.t === 'joined') { N.code = m.code; N.id = m.id; N.host = m.host; } else if (m.t === 'closed') end(m.why);
      else if (m.t === 'host') { N.host = m.id; if (!N.playing) lobby(); } else if (m.t === 'peers') { N.players = m.players.filter(p => !p.away); N.host = m.host; if (N.playing) { if (c.peers) c.peers(N.players); } else { if (N.isHost()) N.send({ n: 'opt', opt }); lobby(); } }
      else if (m.t === 'msg' && m.d && typeof m.d === 'object') { const d = m.d; if (d.n === 'opt' && m.from === N.host) { opt = { ...opt, ...d.opt }; if (!N.playing) lobby(); } else if (d.n === 'go' && m.from === N.host) begin(d); else if (d.n === 'lobby' && m.from === N.host) back(); else if (!d.n) c.msg(m.from, d); }
    };
  }
  function begin(d) { N.playing = true; hide(); c.go(d.opt, d.seed >>> 0); }
  const back = () => { N.playing = false; if (c.lobby) c.lobby(); lobby(); };
  N.again = () => { if (N.isHost()) { raw({ t: 'lock', on: false }); N.send({ n: 'lobby' }); back(); } };
  N.win = id => { N.wins[id] = (N.wins[id] || 0) + 1; };
  N.nameOf = id => (N.players.find(p => p.id === id) || { name: 'Joueur' }).name;
  function lobby() {
    if (!N.code) return; const h = N.isHost(), q = new URLSearchParams(location.search); q.set('join', N.code); const link = location.origin + location.pathname + '?' + q, ok = N.players.length >= (c.min || 2);
    const b = box(`<h2>${c.title}</h2><p>Donne ce code, ou le lien, aux autres joueurs (${c.max} au plus) :</p><div class="big">${N.code}</div><div class="row"><button data-a="link">🔗 Copier le lien</button></div>${N.players.map(p => `<div class="pl"><i style="background:${N.COLORS[p.id % 8]}"></i><span>${esc(p.name)}${p.id === N.id ? ' (toi)' : ''}${p.id === N.host ? ' ★' : ''}</span>${N.wins[p.id] ? `<b>🏆 ${N.wins[p.id]}</b>` : ''}</div>`).join('')}
      <div class="row">${(c.opts || []).map(([k, l, v]) => `<button data-o="${k}" ${h ? '' : 'disabled'}>${l} : <b>${v[opt[k]]}</b></button>`).join('')}</div><div class="row">${h ? `<button class="main" data-a="go" ${ok ? '' : 'disabled'}>${ok ? '▶ Commencer' : 'En attente d\'un autre joueur…'}</button>` : '<span class="w">L\'hôte ★ règle la partie et la lance.</span>'}<button data-a="quit">Quitter</button></div>`);
    b.querySelectorAll('[data-o]').forEach(x => { x.onclick = () => { const l = c.opts.find(z => z[0] === x.dataset.o)[2]; opt[x.dataset.o] = (opt[x.dataset.o] + 1) % l.length; N.send({ n: 'opt', opt }); lobby(); }; });
    b.querySelector('[data-a=quit]').onclick = () => { hide(); N.close(); if (c.over) c.over(''); }; const g = b.querySelector('[data-a=go]'); if (g) g.onclick = () => { const d = { n: 'go', opt, seed: Math.floor(Math.random() * 1e9) }; raw({ t: 'lock', on: true }); N.send(d); begin(d); };
    const l = b.querySelector('[data-a=link]'); l.onclick = () => { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(link).then(() => { l.textContent = '✅ Copié'; }, () => prompt('Lien :', link)); else prompt('Lien :', link); };
  }
  addEventListener('keydown', e => { if (N.isOpen() && !root.contains(e.target)) e.stopImmediatePropagation(); }, true);
  const CSS = `#net-root{position:fixed;inset:0;z-index:99990;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(4,8,16,.7);font:15px/1.45 Inter,'Segoe UI',system-ui,sans-serif;color:#eef3fb;text-align:left;letter-spacing:0}#net-root.show{display:flex}#net-root *{box-sizing:border-box}#net-root .nt{width:min(500px,100%);max-height:100%;overflow-y:auto;padding:20px 22px;border-radius:16px;background:#111a2c;border:1px solid rgba(255,255,255,.16)}#net-root h2{margin:0 0 6px;font-size:1.35em;color:#fff}#net-root p{margin:0 0 12px;color:#a9b8cf;font-size:.95em}#net-root .err{color:#ffb4a4;min-height:1.4em;margin:8px 0 0}
  #net-root .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}#net-root button{margin:0;width:auto;padding:10px 15px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.09);color:#fff;font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer}#net-root button:disabled{opacity:.55;cursor:default}#net-root .main{background:#ff8a2b;border-color:#ff8a2b;color:#1b0f02;font-weight:800}#net-root input{padding:11px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:#0a1120;color:#fff;font:600 16px inherit;font-family:inherit;width:100%;user-select:text;-webkit-user-select:text}#net-root .cd{width:120px;text-transform:uppercase;letter-spacing:4px;font-weight:800}
  #net-root .big{font:800 44px/1.1 ui-monospace,Consolas,monospace;letter-spacing:12px;text-align:center;color:#ffd166}#net-root .pl{display:flex;align-items:center;gap:10px;padding:7px 10px;margin-top:6px;border-radius:10px;background:rgba(255,255,255,.06)}#net-root .pl span{flex:1}#net-root .pl i{width:14px;height:14px;border-radius:50%}#net-root .w{color:#a9b8cf}`;
  return N;
})();
