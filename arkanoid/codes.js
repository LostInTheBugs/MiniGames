// Resume codes: a short code holds the whole progress of a game, so it can be picked up again later or on another device.
// Nothing leaves the browser: no account, no server, no personal data. The history of codes stays in localStorage.
// Source: shared/codes.js. Each game carries an identical copy; run `node shared/sync.js` after a change.
// A code = two letters (which game, which layout) + the numbers of the state packed together + two check characters.
// Layout of a prefix: fields may only be added at the end (old codes then read 0 for them); any other change needs a new prefix.
'use strict';
window.Codes = (() => {
  const C = {}, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', MAX = 30;
  const GAMES = { FG: 'Frogger', CA: 'CatAdventure', FD: 'Flood City', TR: 'Tour de contrôle', PN: 'Panne réseau', NG: 'Chasse-neige', FC: 'Firefighter (carrière)', FM: 'Firefighter (cartes)', PE: 'Panne réseau (niveau créé)', TE: 'Tour de contrôle (aéroport créé)', NE: 'Chasse-neige (ville créée)', SV: 'Salle serveur', PT: 'Potager', AG: 'Aiguilleur', IL: 'Illuminations', IS: 'Illuminations (spectacle)', AK: 'Arkanoid' };
  let kinds = {}, key = 'codes', root = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const check = s => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; h ^= h >>> 15; return ABC[h & 31] + ABC[h >>> 5 & 31]; };
  const hist = () => { try { const l = JSON.parse(localStorage.getItem(key)); return Array.isArray(l) ? l.filter(e => e && typeof e.c === 'string') : []; } catch (_) { return []; } };
  const keep = l => { try { localStorage.setItem(key, JSON.stringify(l.slice(0, MAX))); } catch (_) { /* stockage indisponible */ } };

  // fields = [[value, number of possible values], …]; the first one is read back first
  C.pack = (k, fields) => {
    let n = 0n; for (const [v, m] of fields.slice().reverse()) n = n * BigInt(m) + BigInt(Math.max(0, Math.min(m - 1, Math.floor(+v || 0))));
    let s = ''; while (n > 0n) { s = ABC[Number(n % 32n)] + s; n /= 32n; }
    while (s.length < 6 || (s.length + 2) % 4) s = '0' + s;
    s += check(k + s); return k + '-' + s.match(/.{4}/g).join('-');
  };
  // → { k, code, state } or { error }
  C.parse = text => {
    let s = String(text || ''); const link = /[#?&]code=([^&\s]+)/.exec(s); if (link) s = link[1];
    s = s.toUpperCase().replace(/[^A-Z0-9]/g, ''); const k = s.slice(0, 2), b = s.slice(2).replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
    if (!GAMES[k]) return { error: 'Ce code n\'existe pas. Il commence par deux lettres, par exemple ' + Object.keys(kinds)[0] + '.' };
    if (b.length < 8 || b.length > 80 || b.length % 4) return { error: 'Il manque un ou plusieurs caractères.' };
    if (check(k + b.slice(0, -2)) !== b.slice(-2)) return { error: 'Il y a une faute de frappe dans ce code.' };
    if (!kinds[k]) return { error: 'Ce code est pour un autre jeu : ' + GAMES[k] + '.' };
    let n = 0n; for (const c of b.slice(0, -2)) n = n * 32n + BigInt(ABC.indexOf(c));
    const state = kinds[k].dec(m => { const v = Number(n % BigInt(m)); n /= BigInt(m); return v; });
    return n > 0n ? { error: 'Ce code n\'est pas valable.' } : { k, code: k + '-' + b.match(/.{4}/g).join('-'), state };
  };
  C.code = (k, state) => C.pack(k, kinds[k].enc(state));
  // makes the code of a state and puts it on top of the history
  C.save = (k, state, quiet) => {
    const c = C.code(k, state), l = hist().filter(e => e.c !== c); l.unshift({ c, t: Date.now(), l: kinds[k].label(state) }); keep(l);
    if (!quiet) toast('🔑 Code pour reprendre ici : <b>' + c + '</b>'); return c;
  };
  C.chip = c => `<span class="cd-chip"><span>🔑 Code pour reprendre ici</span><button type="button" data-cd-copy="${c}" title="Copier le code"><b>${c}</b> 📋</button></span>`;
  // a created level: link to send, or code to type in
  C.link = c => location.href.split('#')[0] + '#code=' + c;
  C.share = (c, text) => `<span class="cd-chip"><span>${text || '✏️ Défie quelqu\'un sur ce niveau'}</span><button type="button" data-cd-copy="${esc(C.link(c))}">🔗 Copier le lien</button> <button type="button" data-cd-copy="${c}" title="Copier le code">Copier le code</button></span>`;
  C.hist = hist;

  let tt = 0;
  function toast(html) {
    let e = document.getElementById('cd-toast'); if (!e) { e = document.createElement('div'); e.id = 'cd-toast'; document.body.appendChild(e); }
    e.innerHTML = html; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('show'), 4500);
  }
  function copy(text, b) {
    const done = ok => { const o = b.innerHTML; if (b._busy) return; b._busy = true; b.textContent = ok ? '✅ Copié' : 'À recopier à la main'; setTimeout(() => { b.innerHTML = o; b._busy = false; }, 1300); };
    const old = () => { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { /* refusé */ } t.remove(); done(ok); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), old); else old();
  }
  C.isOpen = () => !!root && root.classList.contains('show');
  C.close = () => { if (root) root.classList.remove('show'); };
  function use(text) {
    const r = C.parse(text), m = root.querySelector('.cd-msg'); if (r.error) { m.textContent = '⚠️ ' + r.error; return false; }
    const K = kinds[r.k];
    if (K.now) { const s = K.now(); if (s) C.save(r.k, s, true); }   // la progression en place reste dans l'historique
    C.save(r.k, r.state, true); C.close(); K.apply(r.state); toast('✅ ' + esc(K.label(r.state))); return true;
  }
  C.use = text => { if (!root) build(); return use(text); };
  function build() {
    root = document.createElement('div'); root.id = 'cd-root'; root.innerHTML = '<div class="cd-box" role="dialog" aria-label="Codes de reprise"></div>'; document.body.appendChild(root);
    for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu']) root.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    root.addEventListener('click', e => { e.stopPropagation(); if (e.target === root) C.close(); });
  }
  C.open = prefill => {
    if (!root) build();
    const cur = Object.entries(kinds).map(([k, K]) => { const s = K.now && K.now(); return s ? { c: C.code(k, s), l: K.label(s) } : null; }).filter(Boolean), l = hist().filter(e => kinds[e.c.slice(0, 2)] && !cur.some(q => q.c === e.c)), box = root.firstChild;
    const line = (e, back) => `<li><div><b>${esc(e.c)}</b><small>${e.t ? new Date(e.t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' : ''}${esc(e.l || '')}</small></div>${back ? `<button type="button" data-use="${esc(e.c)}">Reprendre</button>` : ''}<button type="button" data-cd-copy="${esc(e.c)}" title="Copier le code">📋</button><button type="button" data-cd-copy="${esc(location.href.split('#')[0] + '#code=' + e.c)}" title="Copier un lien qui ouvre le jeu avec ce code">🔗</button></li>`;
    box.innerHTML = `<button type="button" class="cd-x" aria-label="Fermer">✕</button><h2>🔑 Reprendre avec un code</h2>
      <form><input autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${Object.keys(kinds)[0]}-XXXX-XXXX" aria-label="Code"><button class="cd-go">Reprendre</button></form><div class="cd-msg" role="status"></div>
      ${cur.length ? `<h3>Ta progression actuelle</h3><ul>${cur.map(e => line(e, false)).join('')}</ul>` : ''}
      <h3>Historique sur cet appareil</h3>${l.length ? `<ul class="cd-hist">${l.map(e => line(e, true)).join('')}</ul>` : `<p>${esc(C.hint || 'Rien pour l\'instant : un code arrive à chaque niveau franchi.')}</p>`}
      <p>Note le code (ou copie le lien 🔗) pour continuer sur un autre appareil. Pas de compte, pas de mot de passe : rien n'est envoyé sur Internet.${l.length ? ' <button type="button" class="cd-clear">Effacer l\'historique</button>' : ''}</p>`;
    const inp = box.querySelector('input'); inp.value = prefill || ''; box.querySelector('form').onsubmit = e => { e.preventDefault(); use(inp.value); }; box.querySelector('.cd-x').onclick = C.close;
    box.querySelectorAll('[data-use]').forEach(b => { b.onclick = () => use(b.dataset.use); });
    const cl = box.querySelector('.cd-clear'); if (cl) cl.onclick = () => { if (cl.dataset.sure) { keep([]); C.open(); } else { cl.dataset.sure = 1; cl.textContent = 'Sûr ? Clique encore pour effacer'; } };
    root.classList.add('show'); if (matchMedia('(pointer: fine)').matches || prefill) inp.focus();
  };
  // kinds: { XX: { enc(state) → fields, dec(read) → state, label(state), apply(state), now() → state or null } }
  C.init = c => {
    kinds = c.kinds; key = c.key; C.hint = c.hint;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const m = /[#&]code=([^&]+)/.exec(location.hash); if (m) { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => C.open(decodeURIComponent(m[1])), 300); }
  };
  // en premier (capture) : le jeu derrière la fenêtre ne reçoit ni touche ni clic
  addEventListener('keydown', e => { if (!C.isOpen()) return; if (e.key === 'Escape') { e.preventDefault(); C.close(); } else if (root.contains(e.target)) return; e.stopImmediatePropagation(); }, true);
  addEventListener('click', e => {
    const t = e.target.closest ? e.target : null, b = t && t.closest('[data-cd-copy]'), o = t && t.closest('[data-cd-open]');
    if (b) { e.stopPropagation(); e.preventDefault(); copy(b.dataset.cdCopy, b); } else if (o) { e.stopPropagation(); e.preventDefault(); o.blur(); C.open(); }
  }, true);

  const CSS = `#cd-root{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(4,8,16,.65);font:15px/1.45 Inter,'Segoe UI',system-ui,sans-serif;color:#eef3fb;text-align:left;letter-spacing:0;text-transform:none}#cd-root.show{display:flex}#cd-root *{box-sizing:border-box}
  #cd-root .cd-box{position:relative;width:min(560px,100%);max-height:100%;overflow-y:auto;padding:20px 22px;border-radius:16px;background:#111a2c;border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 50px rgba(0,0,0,.5)}
  #cd-root h2{margin:0 34px 12px 0;font-size:1.35em;color:#fff}#cd-root h3{margin:18px 0 6px;font-size:1em;color:#ffd166}#cd-root p{margin:8px 0 0;font-size:.9em;color:#a9b8cf}
  #cd-root button{margin:0;width:auto;min-width:0;height:auto;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.09);color:#fff;font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer;box-shadow:none}#cd-root button:hover{background:rgba(255,255,255,.2)}
  #cd-root .cd-x{position:absolute;right:12px;top:12px}#cd-root form{display:flex;gap:8px}#cd-root input{flex:1;min-width:0;padding:11px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:#0a1120;color:#fff;font:700 16px ui-monospace,Consolas,monospace;text-transform:uppercase;user-select:text;-webkit-user-select:text}
  #cd-root .cd-go{background:#ff8a2b;border-color:#ff8a2b;color:#1b0f02;font-weight:800}#cd-root .cd-go:hover{background:#ffa04f}#cd-root .cd-msg{min-height:1.4em;margin-top:6px;color:#ffb4a4;font-size:.92em}
  #cd-root ul{list-style:none;margin:0;padding:0}#cd-root .cd-hist{max-height:34vh;overflow-y:auto}#cd-root li{display:flex;align-items:center;gap:6px;margin:0 0 5px;padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.05)}#cd-root li div{flex:1;min-width:0}#cd-root li b{display:block;font:700 14px ui-monospace,Consolas,monospace;color:#fff;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}#cd-root li small{color:#9fb0c8;font-size:12.5px}
  @media(max-width:520px){#cd-root .cd-box{padding:16px 14px}#cd-root li{flex-wrap:wrap}#cd-root li div{flex-basis:100%}}
  #cd-root .cd-clear{padding:3px 8px;font-size:12.5px}
  #cd-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:100001;max-width:94vw;padding:9px 16px;border-radius:12px;background:rgba(10,16,28,.93);border:1px solid rgba(255,255,255,.2);color:#eef3fb;font:14px/1.35 Inter,'Segoe UI',system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}#cd-toast.show{opacity:1}#cd-toast b{font-family:ui-monospace,Consolas,monospace;color:#ffd166}
  .cd-chip{display:block;margin:12px auto 0;text-align:center;font-size:13px}.cd-chip>span{display:block;opacity:.8;margin-bottom:4px}.cd-chip button{width:auto!important;max-width:100%;margin:0!important;padding:8px 13px!important;border-radius:10px!important;border:1px dashed #ffd166!important;background:rgba(255,209,102,.12)!important;color:#ffd166!important;font:700 14px ui-monospace,Consolas,monospace!important;cursor:pointer;overflow-wrap:anywhere}`;
  return C;
})();
