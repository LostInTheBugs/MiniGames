// Time-lapse of a game: a small picture of the whole map every now and then, played back at the end, savable as a video.
// The pictures stay in the memory of the page and go away with it; nothing is sent.
// Source: shared/replay.js. Each game carries an identical copy; run `node shared/sync.js` after a change.
'use strict';
window.Replay = (() => {
  const R = { list: [], on: false, title: 'partie' }, W = 854, H = 480, MAX = 360, FPS = 14; let c = null, x = null, next = 0, thin = 1, seq = 0, root = null, busy = 0;
  R.start = title => { R.list = []; R.on = true; R.title = title || 'partie'; next = 0; thin = 1; seq++; R.close(); };
  R.stop = () => { R.on = false; };
  // à chaque image du jeu : now en secondes, gap = écart voulu entre deux photos, render() dessine la vue d'ensemble dans src
  R.frame = (now, gap, render, src, label) => {
    if (!R.on || now < next || document.hidden || busy > 2) return; next = now + gap * thin; if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); }
    render(); const k = Math.max(W / src.width, H / src.height), w = src.width * k, h = src.height * k; x.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
    if (label) { x.font = '700 20px system-ui, sans-serif'; const l = x.measureText(label).width; x.fillStyle = 'rgba(8,14,26,.62)'; x.beginPath(); x.roundRect(12, H - 46, l + 24, 34, 9); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(label, 24, H - 28); }
    const id = seq, slot = { b: null }; R.list.push(slot); busy++; c.toBlob(b => { busy--; if (id === seq) slot.b = b; }, 'image/jpeg', 0.74);
    if (R.list.length > MAX) { R.list = R.list.filter((_, i) => i % 2 === 0); thin *= 2; }   // longue partie : une photo sur deux, et deux fois moins souvent
  };
  R.chip = () => R.list.length > 8 ? '<button type="button" class="rp-chip" data-rp-open>🎬 Revoir la partie en accéléré</button>' : '';
  R.close = () => { if (root) { root.classList.remove('show'); root.innerHTML = ''; } R.playing = null; };
  R.open = () => {
    if (!root) { root = document.createElement('div'); root.id = 'rp-root'; document.body.appendChild(root); for (const ev of ['keydown', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel', 'touchstart', 'click']) root.addEventListener(ev, e => e.stopPropagation(), { passive: true }); }
    const l = R.list.filter(s => s.b).map(s => s.b), P = R.playing = { i: 0, run: true, shown: -1 }; root.innerHTML = `<div class="rp"><canvas width="${W}" height="${H}"></canvas><div class="rp-bar"><button data-a="pp">⏸</button><input type="range" min="0" max="${l.length - 1}" value="0" aria-label="Position"><button data-a="save">💾 Enregistrer la vidéo</button><button data-a="x">✕ Fermer</button></div></div>`; root.classList.add('show');
    const v = root.querySelector('canvas'), g = v.getContext('2d'), s = root.querySelector('input'), pp = root.querySelector('[data-a=pp]'), sv = root.querySelector('[data-a=save]'); let last = 0, wait = false, rec = null; const mark = () => { pp.textContent = P.run ? '⏸' : '▶'; };
    const show = async i => { if (wait || i === P.shown || !l[i]) return; wait = true; try { const m = await createImageBitmap(l[i]); g.drawImage(m, 0, 0); m.close(); P.shown = i; } catch (_) { /* image illisible */ } wait = false; };
    const loop = now => { if (R.playing !== P) { if (rec && rec.state !== 'inactive') rec.stop(); return; } requestAnimationFrame(loop); if (P.run && now - last > 1000 / FPS && !wait) { last = now; if (P.i < l.length - 1) P.i++; else if (rec) { rec.stop(); rec = null; P.run = false; mark(); } else { P.run = false; mark(); } s.value = P.i; } show(P.i); }; requestAnimationFrame(loop);
    pp.onclick = () => { if (!P.run && P.i >= l.length - 1) P.i = 0; P.run = !P.run; mark(); }; s.oninput = () => { P.i = +s.value; P.run = false; mark(); }; root.querySelector('[data-a=x]').onclick = R.close;
    const type = window.MediaRecorder && v.captureStream ? ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) : null; if (!type) sv.style.display = 'none';
    sv.onclick = () => { if (rec) return; const parts = []; rec = new MediaRecorder(v.captureStream(FPS * 2), { mimeType: type, videoBitsPerSecond: 5e6 }); sv.disabled = true; sv.textContent = '⏺ Enregistrement…'; const r = rec; r.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; r.onstop = () => { sv.disabled = false; sv.textContent = '💾 Enregistrer la vidéo'; if (R.playing !== P) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(parts, { type })); a.download = `${R.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}.${type.includes('mp4') ? 'mp4' : 'webm'}`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }; P.i = 0; P.run = true; mark(); r.start(500); };
  };
  const st = document.createElement('style'); st.textContent = `#rp-root{position:fixed;inset:0;z-index:99980;display:none;align-items:center;justify-content:center;background:rgba(3,6,14,.86);padding:10px}#rp-root.show{display:flex}#rp-root .rp{width:min(1100px,100%,calc((100vh - 90px) * 1.78))}#rp-root canvas{display:block;width:100%;border-radius:14px;background:#000}#rp-root .rp-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}#rp-root input{flex:1;min-width:120px;accent-color:#ff8a2b}#rp-root button,.rp-chip{padding:10px 15px;border-radius:11px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}#rp-root button:hover,.rp-chip:hover{background:rgba(255,255,255,.24)}.rp-chip{display:block;margin:12px auto 0}`; document.head.appendChild(st);
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rp-open]'); if (b) { e.stopPropagation(); e.preventDefault(); b.blur(); R.open(); } }, true);
  addEventListener('keydown', e => { if (!R.playing) return; if (e.key === 'Escape') { e.preventDefault(); R.close(); } else if (root.contains(e.target)) return; e.stopImmediatePropagation(); }, true);
  return R;
})();
