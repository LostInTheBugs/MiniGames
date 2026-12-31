// Firefighter — relais WebSocket du mode coopératif.
// Ne fait tourner aucune simulation : il crée des salons (code de 4 lettres, 4 joueurs max)
// et fait suivre les messages entre l'hôte (qui simule la partie) et les autres joueurs.
'use strict';
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = parseInt(process.env.PORT || process.env.FF_RELAY_PORT || '8008', 10);
const MAX_PLAYERS = parseInt(process.env.FF_MAX_PLAYERS || '4', 10);
const MAX_ROOMS = parseInt(process.env.FF_MAX_ROOMS || '200', 10);
const MAX_MSG = 512 * 1024;                       // un instantané de grande carte tient largement
const ROOM_IDLE_MS = 30 * 60 * 1000;              // salon sans message depuis 30 min : fermé
const AWAY_MS = parseInt(process.env.FF_AWAY_MS || '120000', 10);   // place gardée 2 min à un joueur déconnecté en pleine partie
const PING_MS = parseInt(process.env.FF_PING_MS || '8000', 10);      // une connexion muette est déclarée morte après deux battements
const MAX_SPECS = parseInt(process.env.FF_MAX_SPECTATORS || '4', 10);
const SCORES_FILE = process.env.FF_SCORES_FILE || '/data/scores.json';   // classement en ligne (volume Docker)
const fs = require('fs'), path = require('path');
const VERSION = require('./package.json').version;
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ';          // sans I ni O (confusion avec 1 et 0)

const crypto = require('crypto');
// code → { code, host, players: Map(id → ws), away: Map(id → { name, token, timer }), next, locked, last }
const rooms = new Map();

function newCode() {
  for (let n = 0; n < 1000; n++) {
    let c = ''; for (let q = 0; q < 4; q++) c += ALPHA[Math.floor(Math.random() * ALPHA.length)];
    if (!rooms.has(c)) return c;
  }
  return null;
}
function send(ws, obj) { if (ws.readyState === 1) ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); }
function cleanName(s) { return String(s || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 16) || 'Pompier'; }
const isObj = m => !!m && typeof m === 'object' && !Array.isArray(m);   // JSON.parse accepte aussi null, 3, "x"…
const token = () => crypto.randomBytes(12).toString('hex');
function peers(room) {
  // triés par numéro : les couleurs des joueurs restent stables même après une reconnexion
  const list = [...room.players.values()].map(ws => ({ id: ws.pid, name: ws.name }))
    .concat([...room.away].map(([id, a]) => ({ id, name: a.name, away: true }))).sort((a, b) => a.id - b.id);
  const specs = [...room.specs.values()].map(ws => ({ id: ws.pid, name: ws.name }));
  for (const ws of all(room)) send(ws, { t: 'peers', host: room.host, players: list, specs, locked: room.locked });
}
const all = room => [...room.players.values(), ...room.specs.values()];
function closeRoom(room, why) {
  for (const o of all(room)) { send(o, { t: 'closed', why }); o.room = null; }
  for (const a of room.away.values()) clearTimeout(a.timer);
  rooms.delete(room.code);
}
// L'hôte n'est plus là : le joueur connecté au plus petit numéro reprend la partie
function promote(room, old, name) {
  const id = Math.min(...room.players.keys());
  room.host = id;
  const next = room.players.get(id).name;
  for (const o of all(room)) send(o, { t: 'host', id, name: next, old, oldName: name });
}
// Place gardée AWAY_MS à un joueur déconnecté en pleine partie
function keepPlace(room, ws) {
  const a = { name: ws.name, token: ws.token };
  a.timer = setTimeout(() => {
    if (!room.away.delete(ws.pid)) return;
    if (!room.players.size) { if (!room.away.size) closeRoom(room, 'Tous les joueurs sont partis'); return; }
    for (const o of all(room)) send(o, { t: 'left', id: ws.pid, name: ws.name });
    peers(room);
  }, AWAY_MS);
  room.away.set(ws.pid, a);
}
// gone = départ définitif ; sinon (fermeture de connexion en pleine partie) on garde la place un moment
function leave(ws, gone) {
  const room = ws.room; if (!room) return;
  ws.room = null;
  if (ws.spec) { room.specs.delete(ws.pid); for (const o of all(room)) send(o, { t: 'specleft', id: ws.pid, name: ws.name }); return peers(room); }
  room.players.delete(ws.pid);
  const keep = !gone && room.locked;
  if (keep) keepPlace(room, ws);
  if (!room.players.size) {
    // plus personne de connecté : on attend un retour si une place est gardée, sinon le salon ferme
    if (!room.away.size) return closeRoom(room, 'L\'hôte a quitté la partie');
    for (const o of all(room)) send(o, { t: 'away', id: ws.pid, name: ws.name });
    return peers(room);
  }
  if (ws.pid === room.host) promote(room, ws.pid, ws.name);
  for (const o of all(room)) send(o, { t: keep ? 'away' : 'left', id: ws.pid, name: ws.name });
  peers(room);
}

// ─── Classement en ligne ───────────────────────────────────────
// scores['jour|AAAA-MM-JJ'] = défi du jour : une ligne par nom (son meilleur score), gardé 30 jours
// scores[carte|niveau|mode] = [{ name, score, night, players, t }] (50 meilleurs gardés, 20 renvoyés)
const MAPS_OK = /^(village|ville|port|montagne|massif|cote|mp_foret|mp_littoral|mp_montagne|mp_metro)$/;
const DAY_OK = /^\d{4}-\d\d-\d\d$/;
// Jour courant à Paris (les défis changent à minuit, heure française), décalé de n jours
const day = n => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + (n || 0) * 864e5));
// Autres jeux du dépôt : tableaux libres « jeu|<jeu>|<tableau>[|jour] », une ligne par nom
const GAMES_OK = /^(tour|floodcity|panne|neige|drones|frogger|arkanoid|catadventure|serveurs|potager|aiguilleur|illuminations)$/, BOARD_OK = /^[a-z0-9_-]{1,24}$/;
let scores = {};
try { scores = JSON.parse(fs.readFileSync(SCORES_FILE, 'utf8')) || {}; } catch (_) { scores = {}; }
let saveT = null;
function saveScores() {
  clearTimeout(saveT);
  saveT = setTimeout(writeScores, 2000);
}
function writeScores() {
    clearTimeout(saveT); saveT = null;
    try { fs.mkdirSync(path.dirname(SCORES_FILE), { recursive: true }); const tmp = SCORES_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(scores)); fs.renameSync(tmp, SCORES_FILE); }
    catch (e) { console.error('scores: écriture impossible', e.message); }
}
// Arrêt du conteneur : on écrit les scores en attente avant de sortir
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { if (saveT) writeScores(); process.exit(0); });
// Classement commun des défis du jour : des points selon la place dans chaque jeu, additionnés sur la journée et sur sept jours
const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2];
function week() {
  const days = Array.from({ length: 7 }, (_, i) => day(-i)), sum = { day: new Map(), week: new Map() }, games = {};
  const add = (m, name, p) => { const k = name.toLowerCase(), e = m.get(k) || { name, points: 0, played: 0 }; e.points += p; e.played++; m.set(k, e); };
  for (const [k, list] of Object.entries(scores)) {
    const p = k.split('|'), d = p[0] === 'jour' ? p[1] : p[0] === 'jeu' && p[2] === 'defi' ? p[3] : null; if (!d || !days.includes(d)) continue;
    list.forEach((e, i) => { add(sum.week, e.name, POINTS[i] || 1); if (d === days[0]) add(sum.day, e.name, POINTS[i] || 1); });
    if (d === days[0] && list[0]) games[p[0] === 'jour' ? 'firefighter' : p[1]] = { name: list[0].name, players: list.length };
  }
  const top = m => [...m.values()].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name)).slice(0, 20);
  return { today: days[0], from: days[6], day: top(sum.day), week: top(sum.week), games };
}
const lastPost = new Map();   // anti-spam : un envoi toutes les 15 s par adresse
function json(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' }); res.end(JSON.stringify(obj)); }
function handleScores(req, res, q) {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (req.method === 'GET') {
    if (q.has('week')) return json(res, 200, week());
    if (q.has('game')) {
      const g = String(q.get('game')), b = String(q.get('board')), d = q.get('day');
      if (!GAMES_OK.test(g) || !BOARD_OK.test(b) || (d && !DAY_OK.test(d))) return json(res, 400, { error: 'paramètres invalides' });
      return json(res, 200, { game: g, board: b, top: (scores[`jeu|${g}|${b}${d ? '|' + d : ''}`] || []).slice(0, 20) });
    }
    if (q.has('day')) {
      const d = q.get('day') === 'today' ? day() : String(q.get('day'));
      if (!DAY_OK.test(d)) return json(res, 400, { error: 'paramètres invalides' });
      return json(res, 200, { day: d, today: day(), top: (scores['jour|' + d] || []).slice(0, 20) });
    }
    const map = String(q.get('map') || ''), level = parseInt(q.get('level'), 10), mode = q.get('mode') === 'coop' ? 'coop' : 'solo';
    if (!MAPS_OK.test(map) || !(level >= 1 && level <= 10)) return json(res, 400, { error: 'paramètres invalides' });
    return json(res, 200, { map, level, mode, top: (scores[`${map}|${level}|${mode}`] || []).slice(0, 20) });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'méthode' });
  let body = '';
  req.on('data', c => { body += c; if (body.length > 4000) req.destroy(); });
  req.on('end', () => {
    let m; try { m = JSON.parse(body); } catch (_) { m = null; }
    if (!isObj(m)) return json(res, 400, { error: 'json' });
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const now = Date.now();
    if (now - (lastPost.get(ip) || 0) < 15000) return json(res, 429, { error: 'Patiente quelques secondes avant de publier un autre score' });
    if (m.game !== undefined) {
      const g = String(m.game), b = String(m.board), sc = Math.round(+m.score), dd = m.day === undefined ? null : String(m.day);
      if (!GAMES_OK.test(g) || !BOARD_OK.test(b) || !(sc >= 0 && sc <= 10000000)) return json(res, 400, { error: 'score invalide' });
      if (dd !== null && dd !== day() && dd !== day(-1)) return json(res, 400, { error: 'Ce défi est terminé' });
      lastPost.set(ip, now);
      for (const k of Object.keys(scores)) { const p = k.split('|'); if (p[0] === 'jeu' && p[3] && p[3] < day(-30)) delete scores[k]; }
      const key = `jeu|${g}|${b}${dd ? '|' + dd : ''}`, list = scores[key] = scores[key] || [], e = { name: cleanName(m.name), score: sc, t: now };
      const old = list.findIndex(o => o.name.toLowerCase() === e.name.toLowerCase());
      if (old >= 0 && list[old].score >= sc) return json(res, 200, { ok: true, kept: list[old].score, rank: old + 1, top: list.slice(0, 20) });
      if (old >= 0) list.splice(old, 1);
      list.push(e); list.sort((a, c) => c.score - a.score); list.length = Math.min(list.length, 50); saveScores();
      return json(res, 200, { ok: true, rank: list.indexOf(e) + 1 || null, top: list.slice(0, 20) });
    }
    const map = String(m.map || ''), level = parseInt(m.level, 10), mode = m.mode === 'coop' ? 'coop' : 'solo', score = Math.round(+m.score);
    if (!MAPS_OK.test(map) || !(level >= 1 && level <= 10) || !(score >= 0 && score <= 500000)) return json(res, 400, { error: 'score invalide' });
    // défi du jour : celui du jour ou de la veille (partie commencée avant minuit)
    const d = m.day === undefined ? null : String(m.day);
    if (d !== null && (mode !== 'solo' || (d !== day() && d !== day(-1)))) return json(res, 400, { error: 'Ce défi est terminé' });
    lastPost.set(ip, now);
    const e = { name: cleanName(m.name), score, night: !!m.night, t: now };
    if (mode === 'coop' && Array.isArray(m.players)) e.players = m.players.slice(0, 4).map(cleanName);
    const key = d ? 'jour|' + d : `${map}|${level}|${mode}`, list = scores[key] = scores[key] || [];
    if (d) {
      const old = list.findIndex(o => o.name.toLowerCase() === e.name.toLowerCase());
      if (old >= 0 && list[old].score >= score) return json(res, 200, { ok: true, kept: list[old].score, rank: old + 1, top: list.slice(0, 20) });
      if (old >= 0) list.splice(old, 1);
      const limit = 'jour|' + day(-30);
      for (const k of Object.keys(scores)) if (k.startsWith('jour|') && k < limit) delete scores[k];
    }
    list.push(e); list.sort((a, b) => b.score - a.score); list.length = Math.min(list.length, 50);
    saveScores();
    const rank = list.indexOf(e) + 1;
    return json(res, 200, { ok: true, rank: rank || null, top: list.slice(0, 20) });
  });
}
setInterval(() => { const now = Date.now(); for (const [ip, t] of lastPost) if (now - t > 60000) lastPost.delete(ip); }, 60000).unref();

const server = http.createServer((req, res) => {
  // derrière un reverse proxy qui retire le préfixe (StripPrefix de Traefik), l'URL peut arriver sans « / » initial
  const full = String(req.url || '').replace(/^\/*/, '/');
  const u = full.split('?')[0], q = new URLSearchParams(full.split('?')[1] || '');
  if (u === '/scores' || u.endsWith('/scores')) return handleScores(req, res, q);
  if (u === '/health' || u.endsWith('/health')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, version: VERSION, rooms: rooms.size }));
  }
  res.writeHead(426, { 'content-type': 'text/plain' }); res.end('Firefighter relay: WebSocket only\n');
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MSG });

wss.on('connection', ws => {
  ws.alive = true; ws.room = null;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', (raw, isBin) => {
    if (isBin) return;
    let m; try { m = JSON.parse(raw); } catch (_) { return; }
    if (!isObj(m)) return;
    const room = ws.room;
    if (m.t === 'create' && !room) {
      if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'error', msg: 'Serveur plein, réessaie plus tard' });
      const code = newCode(); if (!code) return send(ws, { t: 'error', msg: 'Aucun code libre' });
      const r = { code, game: String(m.game || 'firefighter').slice(0, 16), host: 0, players: new Map(), away: new Map(), specs: new Map(), next: 1, locked: false, last: Date.now(), max: MAX_PLAYERS };
      if (r.game !== 'firefighter' && m.max !== undefined) r.max = Math.max(2, Math.min(9, Math.floor(+m.max) || 2));   // mode soirée : la télé et huit téléphones
      rooms.set(code, r);
      ws.pid = 0; ws.name = cleanName(m.name); ws.token = token(); ws.room = r; r.players.set(0, ws);
      send(ws, { t: 'joined', code, id: 0, host: 0, token: ws.token });
      return peers(r);
    }
    if (m.t === 'join' && !room) {
      const r = rooms.get(String(m.code || '').toUpperCase().trim());
      if (!r || r.game !== String(m.game || 'firefighter').slice(0, 16)) return send(ws, { t: 'error', msg: 'Salon introuvable : vérifie le code' });
      // coupure réseau franche : l'ancienne connexion peut sembler vivante une quinzaine de secondes.
      // Le jeton prouve que c'est le même joueur, la nouvelle connexion remplace l'ancienne.
      if (m.token) for (const o of r.players.values()) if ((o.pid !== r.host || r.locked) && o.token === String(m.token)) {
        send(o, { t: 'closed', why: 'Partie reprise depuis une autre connexion' });
        leave(o, false); o.terminate(); break;
      }
      // retour d'un joueur déconnecté : il reprend sa place grâce à son jeton
      if (m.token) for (const [id, a] of r.away) if (a.token === String(m.token)) {
        clearTimeout(a.timer); r.away.delete(id);
        ws.pid = id; ws.name = a.name; ws.token = a.token; ws.room = r; r.players.set(id, ws); r.last = Date.now();
        if (!r.players.has(r.host)) r.host = id;   // tout le monde était coupé : le premier revenu tient la partie
        send(ws, { t: 'joined', code: r.code, id, host: r.host, token: ws.token, rejoin: true });
        for (const o of all(r)) if (o !== ws) send(o, { t: 'back', id, name: ws.name });
        return peers(r);
      }
      if (m.spectator) {   // spectateur : peut arriver en pleine partie, ne commande rien
        if (r.specs.size >= MAX_SPECS) return send(ws, { t: 'error', msg: `Déjà ${MAX_SPECS} spectateurs dans ce salon` });
        ws.pid = 100 + r.next++; ws.name = cleanName(m.name); ws.spec = true; ws.room = r; r.specs.set(ws.pid, ws); r.last = Date.now();
        send(ws, { t: 'joined', code: r.code, id: ws.pid, host: r.host, spectator: true });
        const h = r.players.get(r.host); if (h) send(h, { t: 'spec', id: ws.pid, name: ws.name });
        return peers(r);
      }
      if (r.locked) return send(ws, { t: 'error', msg: 'La partie a déjà commencé dans ce salon (tu peux la regarder en spectateur)' });
      if (r.players.size + r.away.size >= r.max) return send(ws, { t: 'error', msg: `Salon complet (${r.max} joueurs)` });
      ws.pid = r.next++; ws.name = cleanName(m.name); ws.token = token(); ws.room = r; r.players.set(ws.pid, ws); r.last = Date.now();
      send(ws, { t: 'joined', code: r.code, id: ws.pid, host: r.host, token: ws.token });
      return peers(r);
    }
    if (!room) return;
    room.last = Date.now();
    if (m.t === 'leave') return leave(ws, true);
    if (m.t === 'lock' && ws.pid === room.host) {
      room.locked = !!m.on;
      if (!room.locked) for (const [id, a] of room.away) { clearTimeout(a.timer); room.away.delete(id); for (const p of room.players.values()) send(p, { t: 'left', id, name: a.name }); }
      return peers(room);
    }
    if (m.t === 'kick' && ws.pid === room.host) {
      const o = room.players.get(m.id) || room.specs.get(m.id);
      if (o && o !== ws) { send(o, { t: 'closed', why: 'Retiré du salon par l\'hôte' }); leave(o, true); }
      else if (room.away.has(m.id)) { const a = room.away.get(m.id); clearTimeout(a.timer); room.away.delete(m.id); for (const p of room.players.values()) send(p, { t: 'left', id: m.id, name: a.name }); peers(room); }
      return;
    }
    if (m.t === 'msg') {
      // relais : vers un joueur (to) ou vers tous les autres. Seul l'hôte peut écrire à un joueur précis.
      const out = JSON.stringify({ t: 'msg', from: ws.pid, d: m.d });
      if (typeof m.to === 'number') { const o = room.players.get(m.to) || room.specs.get(m.to); if (o) send(o, out); }
      else for (const o of all(room)) if (o !== ws) send(o, out);
    }
  });
  ws.on('close', () => leave(ws, false));
  ws.on('error', () => leave(ws, false));
});

// battement de cœur (connexions mortes) et salons abandonnés
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch (_) { /* fermé */ } }
  const now = Date.now();
  for (const r of rooms.values()) if (now - r.last > ROOM_IDLE_MS) for (const ws of all(r)) { send(ws, { t: 'closed', why: 'Salon inactif' }); ws.close(); }
}, PING_MS).unref();

server.listen(PORT, () => console.log(`Firefighter relay ${VERSION} on :${PORT}`));
