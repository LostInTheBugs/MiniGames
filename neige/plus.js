// What every game and the hub share: trophies, daily challenges done, gamepad, offline mode.
// Everything stays in this browser (localStorage), under two keys common to all games: mg_trophies and mg_daily.
// Source: shared/plus.js. Each game carries an identical copy; run `node shared/sync.js` after a change.
'use strict';
window.Plus = (() => {
  const P = {}, get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (_) { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* stockage indisponible */ } };
  // ─── Trophées : [statistique, icône, texte ({n} = palier), paliers] ───
  const D1 = ['daily', '📅', 'Jouer {n} défi(s) du jour', [1, 7, 30]];
  P.GAMES = {
    catadventure: { name: 'CatAdventure', icon: '🐱', t: [['district', '🏘️', 'Atteindre le quartier {n}', [2, 4, 8, 12]], ['boss', '👹', 'Battre {n} gardien(s)', [1, 5, 20]], ['score', '⭐', 'Marquer {n} points', [5000, 20000, 60000]], ['fish', '🐟', 'Attraper {n} poissons', [100, 500, 2000]], ['gold', '🐠', 'Attraper {n} poisson(s) d\'or', [1, 10, 40]], ['level', '🎓', 'Amener le chat au niveau {n}', [5, 10]], ['clean', '😼', 'Battre un gardien sans être touché', [1]], ['sewer', '🕳️', 'Visiter les égouts {n} fois', [5]]] },
    floodcity: { name: 'Flood City', icon: '🌊', t: [['win', '🏆', 'Gagner {n} partie(s)', [1, 5, 20, 50]], ['level', '🪜', 'Réussir un niveau {n}', [3, 6, 9]], ['maps', '🗺️', 'Gagner sur {n} cartes différentes', [3, 8]], ['intact', '🛡️', 'Gagner {n} fois sans perdre un bâtiment', [1, 5]], ['waves', '🌊', 'Résister à {n} vagues', [25, 100, 500]], ['build', '🧱', 'Poser {n} défenses', [50, 250, 1000]], ['duo', '👥', 'Sauver {n} fois deux villes, à deux', [1, 5]], ['daily', '📅', 'Jouer {n} défi(s) du jour', [1, 7, 30]]] },
    firefighter: { name: 'Firefighter', icon: '🚒', t: [['win', '🏆', 'Réussir {n} mission(s)', [1, 5, 20, 50]], ['solved', '🚨', 'Réussir {n} interventions', [25, 150, 600]], ['safe', '💚', 'Réussir {n} mission(s) sans aucune victime', [1, 10]], ['level', '🪜', 'Réussir un niveau {n}', [5, 9]], ['maps', '🗺️', 'Réussir sur {n} cartes différentes', [3, 6]], ['night', '🌙', 'Réussir {n} mission(s) de nuit', [1, 5]], ['career', '🎖️', 'Réussir {n} mission(s) de carrière', [1, 8, 16]], ['coop', '👥', 'Finir une partie à plusieurs', [1]], ['daily', '📅', 'Jouer un défi du jour', [1]]] },
    frogger: { name: 'Frogger', icon: '🐸', t: [['level', '🪜', 'Atteindre le niveau {n}', [2, 5, 10, 15, 20]], ['score', '⭐', 'Marquer {n} points', [2000, 10000, 30000]], ['home', '🪷', 'Rentrer {n} grenouilles', [10, 50, 200]], ['fly', '🪰', 'Gober {n} moucherons', [5, 30]], ['heron', '🦢', 'Échapper à {n} héron(s)', [1, 3, 10]], ['clean', '💚', 'Finir {n} niveau(x) sans perdre de vie', [1, 10]], ['hard', '🔥', 'Atteindre le niveau {n} en difficile', [3, 8]], ['race', '🏁', 'Gagner {n} course(s) en ligne', [1, 10]]] },
    arkanoid: { name: 'Arkanoid', icon: '🧱', t: [['score', '⭐', 'Marquer {n} points', [1000, 5000, 15000, 40000]], ['round', '🧱', 'Terminer {n} manche(s)', [1, 3, 5, 9, 15]], ['brick', '💥', 'Casser {n} brique(s)', [100, 500, 2000]], ['boss', '👹', 'Battre {n} boss', [1, 3]], ['perfect', '💯', 'Finir {n} manche(s) sans perdre de vie', [1, 5]], ['lives3', '❤️', 'Finir {n} manche(s) avec 3 vies ou plus', [1, 5]], ['win', '🏆', 'Terminer le jeu {n} fois', [1, 3]], D1, ['cap_laser', '🔫', 'Attraper {n} capsule laser', [1]], ['cap_wide', '↔️', 'Attraper {n} capsule élargie', [1]], ['cap_catch', '🧲', 'Attraper {n} capsule de rattrapage', [1]], ['cap_slow', '🐌', 'Attraper {n} capsule ralenti', [1]], ['cap_sortie', '🌀', 'Attraper {n} capsule sortie', [1]], ['cap_multi', '🎱', 'Attraper {n} capsule ×3', [1]], ['cap_life', '💚', 'Attraper {n} capsule vie bonus', [1]], ['cap_mega', '💥', 'Attraper {n} capsule méga', [1]]] },
    tour: { name: 'Tour de contrôle', icon: '🗼', t: [['best', '🛬', 'Poser {n} appareils en une partie', [15, 35, 70, 100]], ['total', '✈️', 'Poser {n} appareils en tout', [100, 500, 2000]], ['open', '🔓', 'Ouvrir {n} aéroports', [2, 3, 4]], ['score', '⭐', 'Marquer {n} points', [500, 1500, 3000]], ['fuel', '⛽', 'Sauver {n} avion(s) à court de carburant', [1, 10]], ['heli', '🚁', 'Poser {n} hélicoptères', [10, 100]], D1, ['create', '✏️', 'Jouer sur un aéroport que tu as créé', [1]]] },
    panne: { name: 'Panne réseau', icon: '🔌', t: [['done', '🪜', 'Réparer {n} niveaux différents', [5, 10, 20, 30, 40]], ['stars', '⭐', 'Réunir {n} étoiles', [30, 60, 120]], ['perfect', '🎯', 'Réussir {n} niveau(x) en un minimum de gestes', [1, 10]], ['duty', '📟', 'Marquer {n} points en astreinte', [500, 2000, 5000]], ['fast', '⚡', 'Réparer {n} réseau(x) en moins de 15 secondes', [1, 10]], ['shift', '☎️', 'Finir {n} astreinte(s)', [1, 10]], D1, ['create', '✏️', 'Terminer un niveau que tu as créé', [1]]] },
    neige: { name: 'Chasse-neige', icon: '🚜', t: [['towns', '🏘️', 'Dégager {n} villes', [3, 6, 10]], ['stars', '⭐', 'Réunir {n} étoiles', [10, 20, 30]], ['clean', '🚗', 'Dégager {n} ville(s) sans accrochage', [1, 10]], ['big', '🌆', 'Dégager la métropole {n} fois', [1, 5]], ['win', '☀️', 'Finir {n} nuits à temps', [10, 50]], ['score', '🏆', 'Marquer {n} points', [2500, 4000]], ['early', '⏱️', 'Finir avec {n} secondes d\'avance', [15, 30, 60]], ['late', '🕗', 'Arriver trop tard, ça arrive', [1]], ['daily', '📅', 'Jouer {n} défi(s) du jour', [1, 7]], ['create', '✏️', 'Dégager une ville que tu as créée', [1]]] },
    drones: { name: 'Course de drones', icon: '🛸', t: [['race', '🏁', 'Finir {n} course(s)', [1, 10, 50]], ['win', '🥇', 'Gagner {n} course(s) contre les pilotes', [1, 5, 20]], ['hard', '🔥', 'Gagner {n} course(s) en difficile', [1, 5]], ['tracks', '🗺️', 'Finir les trois circuits', [3]], ['record', '⏱️', 'Battre {n} fois ton record', [1, 10]], ['multi', '👥', 'Finir {n} course(s) en ligne', [1, 10]], ['multiwin', '👑', 'Gagner une course en ligne', [1]], ['speed', '💨', 'Dépasser {n} km/h', [200, 225]], ['podium', '🏆', 'Monter {n} fois sur le podium', [3, 15]], ['daily', '📅', 'Jouer {n} défi(s) du jour', [1, 7]]] },
    serveurs: { name: 'Salle serveur', icon: '🗄️', t: [['done', '🪜', 'Réussir {n} niveaux', [3, 8, 15]], ['stars', '⭐', 'Réunir {n} étoiles', [10, 25, 45]], ['fix', '🔧', 'Réparer {n} pannes', [25, 200, 1000]], ['quick', '⚡', 'Réparer {n} pannes en moins de 6 secondes', [10, 100]], ['fire', '🧯', 'Éteindre {n} incendie(s)', [1, 20]], ['night', '🌙', 'Tenir {n} secondes en garde de nuit', [120, 240]], ['perfect', '💯', 'Finir un niveau à 100 % de disponibilité', [1]], ['big', '🏢', 'Réussir un niveau à 8 baies sans en perdre', [1]], D1] },
    potager: { name: 'Potager', icon: '🥕', t: [['done', '🪜', 'Réussir {n} année(s)', [1, 4, 8, 12]], ['stars', '⭐', 'Réunir {n} étoiles', [10, 24, 36]], ['crop', '🧺', 'Récolter {n} légumes', [50, 300, 1500]], ['order', '📦', 'Livrer {n} commandes', [5, 30, 100]], ['slug', '🐌', 'Chasser {n} limaces', [20, 200]], ['kinds', '🌱', 'Récolter {n} légumes différents', [5, 8]], ['lemon', '🍋', 'Récolter un citron', [1]], D1] },
    aiguilleur: { name: 'Aiguilleur', icon: '🚂', t: [['done', '🪜', 'Réussir {n} niveaux', [3, 8, 15, 20]], ['stars', '⭐', 'Réunir {n} étoiles', [15, 35, 60]], ['train', '🚉', 'Amener {n} trains à bon port', [50, 300, 1500]], ['row', '🔥', 'Enchaîner {n} trains sans erreur', [15, 40]], ['express', '🚄', 'Amener {n} express à bon port', [10, 80]], ['endless', '♾️', 'Trier {n} trains en mode sans fin', [30, 80]], ['clean', '💚', 'Réussir un niveau sans erreur', [1]], D1] },
    illuminations: { name: 'Illuminations', icon: '✨', t: [['done', '🎵', 'Terminer {n} morceau(x)', [1, 4, 8]], ['stars', '⭐', 'Réunir {n} étoiles', [6, 14, 24]], ['hit', '💡', 'Allumer {n} lumières en rythme', [200, 1500, 6000]], ['combo', '🔥', 'Enchaîner {n} notes', [30, 80, 150]], ['perfect', '🎯', 'Finir {n} morceau(x) sans rater une note', [1, 5]], ['hard', '🎹', 'Terminer {n} morceau(x) en difficile', [1, 8]], ['show', '🏠', 'Créer un spectacle', [1]], D1] },
    soiree: { name: 'Mode soirée', icon: '🎉', t: [['round', '🎲', 'Jouer {n} manche(s) sur cet écran', [1, 25, 100]], ['party', '👑', 'Finir {n} soirée(s)', [1, 10]], ['players', '👥', 'Réunir {n} joueurs', [4, 8]]] },
  };
  P.list = g => P.GAMES[g].t.flatMap(([s, icon, text, steps]) => steps.map((n, i) => ({ id: `${g}.${s}.${n}`, s, n, icon, rank: steps.length === 1 ? 2 : Math.min(2, Math.round(i * 2 / (steps.length - 1))), text: text.replace('{n}', n.toLocaleString('fr-FR')).replace(/\((\w+)\)/g, n > 1 ? '$1' : '') })));
  P.data = () => { const d = get('mg_trophies', {}); d.stats = d.stats || {}; d.won = d.won || {}; return d; };
  let id = null, cfg = {}, queue = [], showing = false;
  function change(stat, f) {
    if (!id) return; const d = P.data(), s = d.stats[id] = d.stats[id] || {}, v = f(s[stat]); if (v === s[stat]) return; s[stat] = v; const n = typeof v === 'object' ? Object.keys(v).length : v;
    for (const t of P.list(id)) if (t.s === stat && n >= t.n && !d.won[t.id]) { d.won[t.id] = Date.now(); queue.push(t); }
    set('mg_trophies', d); if (queue.length && !showing) { showing = true; setTimeout(next, 600); }
  }
  P.max = (s, v) => change(s, o => Math.max(o || 0, Math.floor(v) || 0));
  P.add = (s, n) => { n = n === undefined ? 1 : n; if (n > 0) change(s, o => (o || 0) + n); };
  P.mark = (s, k) => change(s, o => o && o[k] ? o : { ...o, [k]: 1 });
  function next() {
    if (!queue.length) { showing = false; return; }
    const l = queue.length > 3 ? queue.splice(0) : queue.splice(0, 1), e = document.createElement('div'); e.className = 'pl-toast';
    e.innerHTML = l.length > 1 ? `<i>🎖️</i><span><b>${l.length} trophées débloqués</b><small>à voir sur la page d'accueil des jeux</small></span>` : `<i>${l[0].icon}</i><span><b>Trophée ${['de bronze', 'd\'argent', 'd\'or'][l[0].rank]}</b><small>${l[0].text}</small></span>`;
    document.body.appendChild(e); setTimeout(() => e.classList.add('show'), 30); setTimeout(() => { e.classList.remove('show'); setTimeout(() => { e.remove(); next(); }, 300); }, 3600);
  }
  // ─── Défi du jour : fait ou pas, et série de jours ───
  P.day = n => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + (n || 0) * 864e5));
  P.daily = (day, score) => { if (!id || !day) return; const d = get('mg_daily', {}), t = d[day] = d[day] || {}, first = t[id] === undefined; t[id] = Math.max(t[id] || 0, Math.round(score) || 0); for (const k of Object.keys(d)) if (k < P.day(-60)) delete d[k]; set('mg_daily', d); if (first) P.add('daily'); };
  P.dailies = () => get('mg_daily', {});
  P.streak = () => { const d = P.dailies(); let n = 0, k = d[P.day()] ? 0 : -1; while (d[P.day(k)]) { n++; k--; } return n; };

  // ─── Manette : elle appuie sur les touches du jeu, et se déplace dans les menus ───
  const KEYS = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ' ': 'Space', Enter: 'Enter', Escape: 'Escape', p: 'KeyP', r: 'KeyR', m: 'KeyM' }, held = {};
  const fire = (type, key, repeat) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(type, { key, code: KEYS[key] || '', bubbles: true, cancelable: true, repeat: !!repeat }));
  const root = () => document.querySelector(['#cd-root.show'].concat(cfg.pad.menu || []).join(','));
  function move(r, k) {
    const l = [...r.querySelectorAll('button,a[href],select,input')].filter(b => !b.disabled && b.offsetParent), cur = l.includes(document.activeElement) ? document.activeElement : null; if (!l.length) return;
    let best = cur ? null : r.querySelector('button.main') || l[0], bd = 1e9; if (cur) { const a = cur.getBoundingClientRect(), dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0; for (const b of l) { if (b === cur) continue; const c = b.getBoundingClientRect(), x = c.left + c.width / 2 - a.left - a.width / 2, y = c.top + c.height / 2 - a.top - a.height / 2, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 6 && f + s * 2.5 < bd) { bd = f + s * 2.5; best = b; } } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); document.body.classList.add('pl-pad'); }
  }
  function press(k, on, now) {
    const h = held[k]; if (!on) { if (h) { delete held[k]; if (!h.menu) fire('keyup', h.key); } return; }
    const r = root(); if (h) { if (now > h.t) { h.t = now + 130; if (k.startsWith('Arrow')) { if (r) move(r, k); else fire('keydown', h.key, true); } } return; }
    let key = k; if (k === 'A') key = cfg.pad.a || ' '; else if (k === 'B') key = cfg.pad.b || 'Escape'; else if (k === 'START') key = cfg.pad.start || 'p'; if (typeof key === 'function') key = key();
    held[k] = { key, t: now + 260, menu: !!r };
    if (r) { if (k.startsWith('Arrow')) move(r, k); else if (k === 'A') { const b = document.activeElement; if (r.contains(b)) b.click(); else move(r, 'ArrowDown'); } else fire('keydown', 'Escape'); } else fire('keydown', key);
  }
  function poll(now) {
    requestAnimationFrame(poll); let g = null; for (const q of navigator.getGamepads()) if (q && q.connected) { g = q; break; } if (!g) return;
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed), x = g.axes[0] || 0, y = g.axes[1] || 0;
    press('ArrowLeft', b(14) || x < -.5, now); press('ArrowRight', b(15) || x > .5, now); press('ArrowUp', b(12) || y < -.5, now); press('ArrowDown', b(13) || y > .5, now); press('A', b(0) || b(7), now); press('B', b(1), now); press('START', b(9), now);
  }
  // ─── Hors ligne : le service worker du hub garde les jeux ouverts au moins une fois ───
  P.offline = () => { if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { /* refusé : le jeu marche quand même en ligne */ }); };

  // c : { id, pad: { menu: [sélecteurs], a, b, start }, daily: () => lance le défi du jour }
  P.init = c => {
    cfg = c; id = c.id || null; P.offline();
    const st = document.createElement('style'); st.textContent = `.pl-toast{position:fixed;right:14px;top:62px;z-index:100002;display:flex;align-items:center;gap:11px;max-width:min(340px,92vw);padding:10px 16px 10px 12px;border-radius:14px;background:linear-gradient(120deg,#2b2140,#152238);border:1px solid #ffd166;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.45);font:14px/1.3 Inter,'Segoe UI',system-ui,sans-serif;text-align:left;transform:translateX(120%);transition:transform .28s;pointer-events:none}.pl-toast.show{transform:none}.pl-toast i{font-style:normal;font-size:26px}.pl-toast b,.pl-toast small{display:block}.pl-toast b{color:#ffd166}.pl-toast small{font-size:13px;color:#d5deec}.pl-pad :focus{outline:3px solid #ffd166!important;outline-offset:2px}`;
    document.head.appendChild(st);
    if (c.pad && navigator.getGamepads) { let on = false; const go = () => { if (!on) { on = true; requestAnimationFrame(poll); } }; addEventListener('gamepadconnected', go); try { if ([...navigator.getGamepads()].some(Boolean)) go(); } catch (_) { /* interdit par la page */ } }
    if (c.daily && location.hash === '#defi') { history.replaceState(null, '', location.pathname + location.search); setTimeout(c.daily, 400); }
  };
  P.poll = poll;   // pour les tests
  return P;
})();
