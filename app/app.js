/* Pegel – Trinkspiele zum Vorglühen */
'use strict';
(function () {
  const VERSION = '1.17.0';
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** Ziehstapel: gibt alles einmal in zufälliger Reihenfolge aus, dann neu gemischt */
  function bag(arr) { let b = []; return () => { if (!b.length) b = shuffle(arr); return b.pop(); }; }

  // ---------- Speicher ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('pegel.' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('pegel.' + k, JSON.stringify(v)); } catch (e) { /* voll */ } },
  };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  /** Ziehstapel mit Gedächtnis: merkt sich auch nach dem Schließen der App, was schon dran war.
      Erst wenn alles einmal kam, geht es von vorn los – das zuletzt gesehene Viertel bleibt noch gesperrt. */
  function memBag(arr, key) {
    const k = 'bag.' + key, ids = arr.map(x => hash(Array.isArray(x) ? x.join('|') : x));
    return () => {
      let seen = store.get(k, []); if (!Array.isArray(seen)) seen = [];
      const free = () => { const s = new Set(seen); return ids.map((h, i) => i).filter(i => !s.has(ids[i])); };
      let f = free();
      if (!f.length) { seen = seen.slice(-Math.floor(arr.length / 4)); f = free(); }
      const i = f[rnd(f.length)]; seen.push(ids[i]); store.set(k, seen);
      return arr[i];
    };
  }
  let players = store.get('players', []);
  let haerte = store.get('haerte', 1.5);
  const HAERTE = [{ f: 1, n: 'Locker', d: 'Normale Schluckzahlen.' }, { f: 1.5, n: 'Hart', d: 'Alle Schlücke × 1,5. Für richtiges Vorglühen.' }, { f: 2, n: 'Eskalation', d: 'Alle Schlücke × 2. Ihr wurdet gewarnt.' }];
  const AV = ['#ffd23f', '#ff7eb6', '#7cf0c5', '#8fb6ff', '#ffa45c', '#c9a6ff', '#7fe3ff', '#f8ff8a'];

  // ---------- Schlücke & Platzhalter ----------
  const n2 = n => Math.max(1, Math.round(n * haerte));
  const sipTxt = k => k === 1 ? '1 Schluck' : k + ' Schlücke';
  const sips = n => sipTxt(n2(n));
  /** fair: wer länger nicht dran war, kommt eher dran (nie zweimal hintereinander derselbe als Erster) */
  const picked = {}; let lastP = null;
  function fairPick(pool) {
    const w = pool.map(n => (n === lastP ? 0.05 : 1) * Math.pow(3, -(picked[n] || 0) + Math.min(...pool.map(m => picked[m] || 0))));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }
  function pickPlayers(exclude) {
    const pool = players.filter(p => p !== exclude);
    if (!pool.length) return { p: 'Jemand', p2: 'Jemand' };
    const p = fairPick(pool); picked[p] = (picked[p] || 0) + 1; lastP = p;
    const rest = pool.filter(x => x !== p); const p2 = rest.length ? fairPick(rest) : p;
    if (p2 !== p) picked[p2] = (picked[p2] || 0) + 0.5;
    return { p, p2 };
  }
  function fill(t, ctx) {
    return esc(t)
      .replace(/\{p2\}/g, `<span class="name">${esc(ctx.p2)}</span>`)
      .replace(/\{p\}/g, `<span class="name">${esc(ctx.p)}</span>`)
      .replace(/\{(\d+)\}/g, (m, n) => `<b>${sips(+n)}</b>`);
  }

  // ---------- Pegel-Stand (Schluck-Zähler) ----------
  let tally = store.get('tally', {});
  let played = store.get('played', {});
  let since = store.get('since', Date.now()); store.set('since', since);
  function addSips(name, k) { if (!name || !players.includes(name)) return; const t = tally[name] = tally[name] || { s: 0, sh: 0 }; t.s += k; store.set('tally', tally); }
  function addShot(name, k = 1) { if (!name || !players.includes(name)) return; const t = tally[name] = tally[name] || { s: 0, sh: 0 }; t.sh += k; store.set('tally', tally); }
  const score = n => { const t = tally[n] || { s: 0, sh: 0 }; return t.s + t.sh * 4; };
  function ranking() { return players.map(n => ({ n, s: (tally[n] || {}).s || 0, sh: (tally[n] || {}).sh || 0, x: score(n) })).sort((a, b) => b.x - a.x); }
  function tallySheet(onClose) {
    const draw = () => {
      const r = ranking(), max = Math.max(1, ...r.map(x => x.x));
      return `<div class="sheet-hero ink" style="--c1:#FFC53D;--fg:#1C1A17">${icon('beer', 'hero-ic')}<div><small>Tippen = eintragen · Shot zählt wie 4 Schlücke</small><h2>Pegel-Stand</h2></div></div>
        <div class="sheet-body"><div class="tally">${r.map((x, i) => `<div class="trow"><div class="tn"><b>${i === 0 && x.x > 0 ? '<span class="crown">1.</span> ' : ''}${esc(x.n)}</b><span>${x.s} Schl. · ${x.sh} ${x.sh === 1 ? 'Shot' : 'Shots'}</span><div class="tbar"><i style="width:${Math.round(x.x / max * 100)}%"></i></div></div>
          <button data-ts="${esc(x.n)}" data-k="1">+1</button><button data-ts="${esc(x.n)}" data-k="3">+3</button><button data-tsh="${esc(x.n)}">🥃</button></div>`).join('')}</div>
        <button class="big" data-bon>${icon('receipt')} Abend-Bilanz</button><button class="big ghost" data-close>Fertig</button><button class="big ghost sm" data-reset>Zähler zurücksetzen</button></div>`;
    };
    const m = sheet(draw(), ['#ffd23f', '#ff8a00']);
    const sh = $('.sheet', m);
    sh.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.bon != null) { bonSheet(); return; }
      if (b.dataset.ts) { addSips(b.dataset.ts, +b.dataset.k); vib(20); }
      else if (b.dataset.tsh) { addShot(b.dataset.tsh); vib(40); }
      else if (b.dataset.reset != null) { if (b.dataset.sure) { tally = {}; played = {}; since = Date.now(); store.set('tally', tally); store.set('played', played); store.set('since', since); } else { b.dataset.sure = 1; b.textContent = 'Wirklich zurücksetzen?'; return; } }
      else return;
      const y = sh.scrollTop; sh.innerHTML = draw(); sh.scrollTop = y;
    };
    const old = modalOpen; modalOpen = () => { old(); onClose && onClose(); };
  }

  // ---------- Abend-Bilanz als Kassenbon ----------
  function bonData() {
    const r = ranking(), tot = r.reduce((a, x) => a + x.s, 0), sh = r.reduce((a, x) => a + x.sh, 0);
    const pg = Object.entries(played).sort((a, b) => b[1] - a[1]);
    const top = pg.length ? GAMES.find(g => g.id === pg[0][0]) : null;
    const awards = [];
    if (r[0] && r[0].x > 0) awards.push(['Pegelkönig', r[0].n]);
    const shotK = r.slice().sort((a, b) => b.sh - a.sh)[0]; if (shotK && shotK.sh > 0) awards.push(['Shot-Held', shotK.n]);
    if (r.length > 1) awards.push(['Wasserträger', r[r.length - 1].n]);
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    return { r, tot, sh, top, awards, games: pg.reduce((a, x) => a + x[1], 0),
      date: `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      beers: (tot / 20 + sh * 0.2).toFixed(1).replace('.', ','), no: String(1000 + (Math.floor(since / 1000) % 9000)) };
  }
  function bonHTML(b) {
    const line = (l, rr) => `<div class="bl"><span>${l}</span><span>${rr}</span></div>`;
    return `<div class="bon"><div class="bon-h"><b>PEGEL</b><span>Bar &amp; Spiele</span><span>Bon Nr. ${b.no} · ${b.date} · ${b.time}</span></div>
      <div class="bon-sep"></div>
      ${b.r.map(x => `<div class="bp"><b>${esc(x.n)}</b>${line(`${x.s} × Schluck`, '')}${x.sh ? line(`${x.sh} × Shot`, '') : ''}</div>`).join('')}
      <div class="bon-sep"></div>
      ${line('Schlücke gesamt', b.tot)}${line('Shots gesamt', b.sh)}${line('Spiele gespielt', b.games)}${b.top ? line('Meistgespielt', esc(b.top.name)) : ''}
      <div class="bon-sum">${line('≈ BIER', b.beers)}</div>
      <div class="bon-sep"></div>
      ${b.awards.map(a => line(a[0], `<b>${esc(a[1])}</b>`)).join('')}
      <div class="bon-bar"></div>
      <div class="bon-f">Danke für euren Besuch!<br>Trinkt Wasser. Keiner fährt.</div></div>`;
  }
  function bonSheet() {
    const b = bonData();
    const m = sheet(`<div class="sheet-body bonwrap">${bonHTML(b)}
      <button class="big" data-share>${icon('receipt')} Als Bild teilen</button><button class="big ghost" data-close>Schließen</button></div>`, ['#F3EAD8', '#1C1A17']);
    $('[data-share]', m).onclick = () => shareBon(b);
  }
  async function bonCanvas(b) {
    try { await Promise.all(['400 20px "Space Mono"', '700 20px "Space Mono"', '40px "Anton"'].map(f => document.fonts.load(f))); } catch (e) { /* egal */ }
    const W = 720, rows = [];
    const add = (t, l, r, h) => rows.push({ t, l, r, h });
    add('title'); add('sub', 'Bar & Spiele'); add('sub', `Bon Nr. ${b.no} · ${b.date} · ${b.time}`); add('sep');
    b.r.forEach(x => { add('name', x.n); add('line', `${x.s} × Schluck`); if (x.sh) add('line', `${x.sh} × Shot`); });
    add('sep'); add('line', 'Schlücke gesamt', b.tot); add('line', 'Shots gesamt', b.sh); add('line', 'Spiele gespielt', b.games);
    if (b.top) add('line', 'Meistgespielt', b.top.name);
    add('big', '≈ BIER', b.beers); add('sep'); b.awards.forEach(a => add('award', a[0], a[1])); add('bar'); add('foot', 'Danke für euren Besuch!'); add('foot', 'Trinkt Wasser. Keiner fährt.');
    const hOf = r => ({ title: 110, sub: 34, sep: 40, name: 48, line: 36, big: 64, award: 40, bar: 120, foot: 34 })[r.t];
    const H = 80 + rows.reduce((a, r) => a + hOf(r), 0) + 60;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#E9DFCB'; x.fillRect(0, 0, W, H);
    const P = 60; x.fillStyle = '#FFFDF7'; x.beginPath(); x.moveTo(P, 30);
    for (let i = 0; i <= 20; i++) x.lineTo(P + (W - 2 * P) * i / 20, 30 + (i % 2 ? 12 : 0));
    x.lineTo(W - P, H - 30); for (let i = 20; i >= 0; i--) x.lineTo(P + (W - 2 * P) * i / 20, H - 30 - (i % 2 ? 12 : 0)); x.closePath(); x.fill();
    let y = 80; const L = P + 40, Rr = W - P - 40; x.fillStyle = '#1C1A17'; x.textBaseline = 'alphabetic';
    rows.forEach(r => {
      const h = hOf(r);
      if (r.t === 'title') { x.font = '92px "Anton", Impact, sans-serif'; x.textAlign = 'center'; x.fillText('PEGEL', W / 2, y + 86); }
      else if (r.t === 'sub' || r.t === 'foot') { x.font = '400 22px "Space Mono", monospace'; x.textAlign = 'center'; x.fillText(r.l, W / 2, y + 24); }
      else if (r.t === 'sep') { x.font = '400 22px "Space Mono", monospace'; x.textAlign = 'center'; x.fillText('- - - - - - - - - - - - - - - - - - -', W / 2, y + 26); }
      else if (r.t === 'name') { x.font = '700 28px "Space Mono", monospace'; x.textAlign = 'left'; x.fillText(r.l.toUpperCase(), L, y + 36); }
      else if (r.t === 'big') { x.font = '700 40px "Space Mono", monospace'; x.textAlign = 'left'; x.fillText(r.l, L, y + 48); x.textAlign = 'right'; x.fillText(String(r.r), Rr, y + 48); }
      else if (r.t === 'bar') { let bx = L + 20; while (bx < Rr - 20) { const w = 2 + Math.floor(Math.random() * 6); x.fillRect(bx, y + 20, w, 80); bx += w + 3 + Math.floor(Math.random() * 5); } }
      else { x.font = (r.t === 'award' ? '700 ' : '400 ') + '24px "Space Mono", monospace'; x.textAlign = 'left'; x.fillText(r.l, L + (r.t === 'line' && r.r == null ? 24 : 0), y + 28); if (r.r != null) { x.textAlign = 'right'; x.fillText(String(r.r), Rr, y + 28); } }
      y += h;
    });
    x.save(); x.translate(W - 150, 118); x.rotate(-0.22); x.strokeStyle = '#D63A2B'; x.fillStyle = '#D63A2B'; x.lineWidth = 5;
    x.strokeRect(-90, -38, 180, 70); x.font = '44px "Anton", Impact, sans-serif'; x.textAlign = 'center'; x.fillText('BEZAHLT', 0, 20); x.restore();
    return c;
  }
  async function shareBon(b) {
    const c = await bonCanvas(b), url = c.toDataURL('image/png'), name = `pegel-bilanz-${b.date.replace(/\./g, '-')}.png`;
    try {
      if (PL.Filesystem && PL.Share) {
        const w = await PL.Filesystem.writeFile({ path: name, data: url.split(',')[1], directory: 'CACHE' });
        await PL.Share.share({ title: 'Pegel – Abend-Bilanz', files: [w.uri] }); return;
      }
      const blob = await (await fetch(url)).blob(), file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Pegel – Abend-Bilanz' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Bild gespeichert');
  }

  // ---------- Native Hülle ----------
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const PL = {};
  if (NATIVE) ['App', 'StatusBar', 'Share', 'Filesystem', 'Browser'].forEach(n => {
    const C0 = window.Capacitor;
    if (C0.Plugins && C0.Plugins[n]) PL[n] = C0.Plugins[n];
    else if (C0.registerPlugin) { try { PL[n] = C0.registerPlugin(n); } catch (e) { /* fehlt */ } }
  });
  let fx = store.get('fx', { sound: true, vib: true });
  function vib(p) { if (!fx.vib) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* egal */ } }

  // ---------- Ton (für Bombe) ----------
  let ac = null;
  function beep(freq, dur, vol = 0.15, type = 'square') {
    if (!fx.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch (e) { /* kein Ton */ }
  }
  function boomSound() {
    if (!fx.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const len = ac.sampleRate * 1.2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.9;
      s.buffer = buf; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    } catch (e) { /* kein Ton */ }
  }

  // ---------- Spielkarten ----------
  const SUITS = ['♥', '♦', '♣', '♠'];
  const isRed = s => s === '♥' || s === '♦';
  const RN = { 11: 'B', 12: 'D', 13: 'K', 14: 'A' };
  const rName = r => RN[r] || String(r);
  const newDeck = () => shuffle(SUITS.flatMap(s => [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => ({ r, s }))));
  function cardHTML(c, cls = '') {
    if (!c) return `<div class="pc back ${cls}"></div>`;
    return `<div class="pc ${isRed(c.s) ? 'red' : ''} ${cls}"><span class="tl">${rName(c.r)}<br>${c.s}</span><span class="mid">${c.s}</span><span class="br">${rName(c.r)}<br>${c.s}</span></div>`;
  }

  // ---------- Screens ----------
  let cur = null;        // laufendes Spiel { g, stop() }
  let modalOpen = null;  // Funktion zum Schließen
  let screen = 'home';
  function toast(t) {
    const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; document.body.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  }

  const FILTERS = [
    { id: 'all', n: 'Alle', ok: () => true },
    { id: 'read', n: 'Vorlesen', ok: g => /liest|zeigen/.test(g.mode) },
    { id: 'pass', n: 'Rumgeben', ok: g => /rumgeben|Bluffen/.test(g.mode) },
    { id: 'cards', n: 'Karten', ok: g => ['rof', 'bus', 'pferde', 'hot', 'pyramide', 'saufjack'].includes(g.id) },
    { id: 'spicy', n: 'Spicy', ok: g => ['vorgluehen', 'nie', 'wwe', 'wop', 'paranoia'].includes(g.id) },
  ];
  let filter = 'all';
  function renderHome() {
    screen = 'home';
    const h = HAERTE.find(x => x.f === haerte) || HAERTE[1];
    const list = GAMES.filter(g => FILTERS.find(f => f.id === filter).ok(g));
    const r = ranking().filter(x => x.x > 0);
    app.innerHTML = `<div class="home">
      <header class="mast">
        <div class="mast-top"><span class="kicker">Vortrinken · Spiele · Eskalation</span><button class="iconbtn" data-a="about" aria-label="Info">${icon('info')}</button></div>
        <h1 class="wordmark">Pegel<span class="lvl"></span></h1>
        <div class="mast-sub"><span class="stamp">${GAMES.length} Spiele</span><span>Heute auf der Karte</span></div>
      </header>
      <section class="panel">
        <div class="panel-h"><span>Am Tisch <i>${players.length}</i></span><button data-a="players">Bearbeiten</button></div>
        <div class="chips">${players.map((p, i) => `<span class="chip" style="--av:${AV[i % AV.length]}"><b>${esc(p[0].toUpperCase())}</b>${esc(p)}</span>`).join('')}<button class="chip add" data-a="players">+ Spieler</button></div>
      </section>
      ${r.length ? `<section class="panel tallyp" data-a="tally">
        <div class="panel-h"><span>Pegel-Stand</span><span class="ph-btns"><button data-a="bon">${icon('receipt')} Bilanz</button><button data-a="tally">Alle</button></span></div>
        <ol class="podium">${r.slice(0, 3).map((x, i) => `<li><span class="rk">${i + 1}</span><b>${esc(x.n)}</b><small>${x.s} Schl. · ${x.sh} ${x.sh === 1 ? 'Shot' : 'Shots'}</small></li>`).join('')}</ol>
      </section>` : ''}
      ${online.panel()}
      <section class="panel">
        <div class="panel-h"><span>Härte</span><span class="note">${h.d}</span></div>
        <div class="seg">${HAERTE.map(x => `<button class="${x.f === haerte ? 'on' : ''}" data-h="${x.f}">${x.n}<small>×${String(x.f).replace('.', ',')}</small></button>`).join('')}</div>
        <div class="toggles"><button class="tg ${fx.sound ? 'on' : ''}" data-fx="sound"><i></i>Ton</button><button class="tg ${fx.vib ? 'on' : ''}" data-fx="vib"><i></i>Vibration</button></div>
      </section>
      <div class="sect"><h2>Spielkarte</h2><button class="rndbtn" data-a="random">${icon('dice')}Zufall</button></div>
      <div class="filters">${FILTERS.map(f => `<button class="${f.id === filter ? 'on' : ''}" data-f="${f.id}">${f.n}</button>`).join('')}</div>
      <div class="grid">${list.map((g, i) => `<button class="gc ${i === 0 && filter === 'all' ? 'wide' : ''} ${g.c[1] === '#1C1A17' ? 'ink' : 'cream'}" style="--c1:${g.c[0]};--fg:${g.c[1]};--i:${i};--r:${[-1.2, 0.9, -0.6, 1.3, -0.9, 0.5][i % 6]}deg" data-g="${g.id}">
        <span class="no">${String(GAMES.indexOf(g) + 1).padStart(2, '0')}</span>${icon(g.id, 'gic')}
        <h3${g.name.split(' ').some(w => w.length > 11) ? ' class="lg"' : ''}>${g.name}</h3><p>${g.sub}</p><span class="tag">${({ 'Einer liest vor': 'Vorlesen', 'Alle zeigen': 'Zeigen', 'Handy rumgeben': 'Rumgeben', 'Zwei gegeneinander': 'Duell', 'Bluffen': 'Bluffen' })[g.mode] || g.mode}</span></button>`).join('')}</div>
      <footer class="foot"><span class="stamp sm">ab 18</span> Pegel ${VERSION} · trinkt zwischendurch Wasser · keiner fährt danach Auto</footer>
    </div>`;
    app.onclick = e => {
      const b = e.target.closest('button') || e.target.closest('[data-a="tally"]'); if (!b) return;
      if (b.dataset.on) return online.click(b.dataset.on);
      if (b.dataset.a === 'players') return renderPlayers();
      if (b.dataset.a === 'about') return about();
      if (b.dataset.a === 'bon') { e.stopPropagation(); return bonSheet(); }
      if (b.dataset.a === 'tally') return tallySheet(renderHome);
      if (b.dataset.h) { haerte = +b.dataset.h; store.set('haerte', haerte); return renderHome(); }
      if (b.dataset.fx) { fx[b.dataset.fx] = !fx[b.dataset.fx]; store.set('fx', fx); const y = window.scrollY; renderHome(); window.scrollTo(0, y); if (b.dataset.fx === 'vib') vib(60); else beep(880, 0.08); return; }
      if (b.dataset.g) openGame(GAMES.find(g => g.id === b.dataset.g));
      if (b.dataset.f) { filter = b.dataset.f; const y = window.scrollY; renderHome(); window.scrollTo(0, y); }
      if (b.dataset.a === 'random') { const pool = GAMES.filter(g => g.min <= Math.max(players.length, 2)); const g = pool[rnd(pool.length)]; b.classList.add('spin'); vib(40); setTimeout(() => openGame(g), 450); }
    };
  }

  function renderPlayers(after) {
    screen = 'players';
    const draw = () => {
      app.innerHTML = `<div class="page"><div class="top"><button class="iconbtn" data-a="back">←</button><h2>Wer spielt mit?</h2></div>
        <form class="addrow"><input id="pn" maxlength="16" placeholder="Name eingeben" autocomplete="off" enterkeyhint="done"><button type="submit">+</button></form>
        <div class="plist">${players.map((p, i) => `<div class="prow"><div class="av" style="background:${AV[i % AV.length]}">${esc(p[0].toUpperCase())}</div><span>${esc(p)}</span>
          <button data-up="${i}" aria-label="nach oben">↑</button><button data-del="${i}" aria-label="entfernen">✕</button></div>`).join('')}</div>
        ${players.length < 2 ? '<div class="hint">Mindestens 2 Spieler eintragen.<br>Die Reihenfolge ist die Sitzreihenfolge – beim Weitergeben geht es in dieser Reihe.</div>' : '<div class="hint">Reihenfolge = Sitzreihenfolge. Mit ↑ umsortieren.</div>'}
        <button class="big" data-a="done" ${players.length < 2 ? 'disabled' : ''}>${after ? 'Weiter zum Spiel' : 'Fertig'}</button></div>`;
      const f = $('form', app), inp = $('#pn', app);
      f.onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim().replace(/\s+/g, ' ');
        if (!v) return; if (players.some(p => p.toLowerCase() === v.toLowerCase())) { toast('Den Namen gibt es schon.'); return; }
        players.push(v); store.set('players', players); draw(); $('#pn', app).focus();
      };
    };
    draw();
    app.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.del != null) { players.splice(+b.dataset.del, 1); store.set('players', players); draw(); }
      else if (b.dataset.up != null) { const i = +b.dataset.up; if (i > 0) { [players[i - 1], players[i]] = [players[i], players[i - 1]]; store.set('players', players); draw(); } }
      else if (b.dataset.a === 'back') renderHome();
      else if (b.dataset.a === 'done') { if (after) after(); else renderHome(); }
    };
  }

  function sheet(html, c) {
    closeModal();
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="sheet" style="--c1:${c[0]};--c2:${c[1]}">${html}</div>`;
    document.body.appendChild(m);
    modalOpen = () => { m.remove(); modalOpen = null; };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
    return m;
  }
  function closeModal() { if (modalOpen) modalOpen(); }

  function rulesHTML(g, withStart) {
    return `<div class="sheet-hero ${g.c[1] === '#1C1A17' ? 'ink' : 'cream'}" style="--c1:${g.c[0]};--fg:${g.c[1]}">${icon(g.id, 'hero-ic')}<div><small>Nr. ${String(GAMES.indexOf(g) + 1).padStart(2, '0')} · ${g.mode} · ${g.min > 1 ? 'ab ' + g.min + ' Spielern' : 'beliebig viele'}</small><h2>${g.name}</h2></div></div>
      <div class="sheet-body"><ol>${g.rules().map(r => `<li>${r}</li>`).join('')}</ol>
      <button class="big" data-close ${withStart ? 'data-start' : ''}>${withStart ? 'Los geht’s' : 'Weiter spielen'}</button></div>`;
  }
  function openGame(g) {
    if (players.length < g.min) { toast(`Für ${g.name} braucht ihr mindestens ${g.min} Spieler.`); return renderPlayers(() => openGame(g)); }
    const m = sheet(rulesHTML(g, true), g.c);
    $('[data-start]', m).addEventListener('click', () => startGame(g));
  }
  function about() {
    sheet(`<div class="sheet-hero" style="--c1:#FFC53D;--fg:#1C1A17">${icon('beer', 'hero-ic')}<div><small>Version ${VERSION}</small><h2>Pegel</h2></div></div>
      <div class="sheet-body"><ol>
      <li><b>Spieler</b> einmal eintragen – sie gelten für alle Spiele. Die Reihenfolge ist eure Sitzreihenfolge.</li>
      <li><b>Härte</b> multipliziert alle Schlücke: Locker ×1, Hart ×1,5, Eskalation ×2.</li>
      <li>Ein <b>Schluck</b> ist ein richtiger Schluck, kein Nippen. Ein <b>Shot</b> ist ein Shot.</li>
      <li>Wer nicht mehr kann, steigt aus oder trinkt Wasser. Niemand wird gezwungen. Und keiner fährt danach.</li>
      </ol><button class="big" data-close>Alles klar</button></div>`, ['#7c5cff', '#ff5fa2']);
  }

  function startGame(g) {
    screen = 'game';
    app.onclick = null;
    played[g.id] = (played[g.id] || 0) + 1; store.set('played', played);
    app.innerHTML = `<div class="game ${g.c[1] === '#1C1A17' ? 'ink' : 'cream'}" style="--c1:${g.c[0]};--fg:${g.c[1]}">
      <div class="ghead"><button class="iconbtn" data-x aria-label="Beenden">✕</button><div class="t">${icon(g.id)}<span>${g.name}</span></div><button class="iconbtn" data-tl aria-label="Pegel-Stand">${icon('beer')}</button><button class="iconbtn" data-i aria-label="Anleitung">?</button></div>
      <div class="gbody"></div></div>`;
    const body = $('.gbody', app);
    $('[data-x]', app).onclick = () => quitGame();
    $('[data-i]', app).onclick = () => sheet(rulesHTML(g, false), g.c);
    $('[data-tl]', app).onclick = () => tallySheet();
    const stop = g.play(body) || (() => {});
    cur = { g, stop };
  }
  function quitGame() { if (cur) { try { cur.stop(); } catch (e) { /* egal */ } cur = null; } renderHome(); }

  /** Kartenstapel mit Blättern: tippen/nach links wischen = weiter, links tippen/nach rechts wischen = zurück */
  function deckNav(body, gen) {
    const hist = []; let pos = -1, x0 = null, y0 = 0;
    function show(dir) {
      body.innerHTML = hist[pos];
      const z = $('.tapzone', body); if (z) z.classList.add(dir < 0 ? 'in-l' : 'in-r');
      if (pos < hist.length - 1 || pos > 0) body.insertAdjacentHTML('beforeend', `<div class="navhint">${pos > 0 ? '‹ zurück' : ''}<span>${pos < hist.length - 1 ? 'vor ›' : ''}</span></div>`);
    }
    function fwd() { if (pos < hist.length - 1) pos++; else { hist.push(gen()); pos++; if (hist.length > 80) { hist.shift(); pos--; } } show(1); }
    function back() { if (pos > 0) { pos--; show(-1); vib(15); } }
    body.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    body.addEventListener('pointerup', e => {
      if (x0 == null || e.target.closest('button')) { x0 = null; return; }
      const dx = e.clientX - x0, dy = e.clientY - y0; const xs = x0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? fwd() : back();
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return xs < body.getBoundingClientRect().width * 0.25 ? back() : fwd();
    });
    fwd();
  }
  // Helfer für Spiele
  const fitWord = w => Math.min(44, Math.floor(520 / Math.max(...w.split(/[ -]/).map(x => x.length))));
  const tapCard = (body, inner, note = 'Tippen = weiter · links tippen oder wischen = zurück') =>
    `<div class="tapzone">${inner}</div>${note ? `<div class="tapnote">${note}</div>` : ''}`;
  function overlay(body, cls, em, title, text, btn, fn, btn2, fn2) {
    const d = document.createElement('div'); d.className = 'res ' + cls;
    d.innerHTML = `<div class="resbox"><div class="em">${em}</div><h2>${title}</h2><p>${text}</p><button class="gb">${btn}</button>${btn2 ? `<button class="gb dark">${btn2}</button>` : ''}</div>`;
    body.appendChild(d);
    const bs = d.querySelectorAll('button');
    bs[0].onclick = e => { e.stopPropagation(); d.remove(); fn && fn(); };
    if (bs[1]) bs[1].onclick = e => { e.stopPropagation(); d.remove(); fn2 && fn2(); };
  }

  // =====================================================================
  //  DIE 10 SPIELE
  // =====================================================================
  const GAMES = [];

  // 1 ---------- Vorglühen ----------
  GAMES.push({
    id: 'vorgluehen', name: 'Vorglühen', em: '🔥', c: ['#ff8a00', '#e5235a'], min: 2, mode: 'Einer liest vor',
    sub: 'Der Klassiker: Aufgaben, Duelle, Regeln, Shots – alles gemischt.',
    rules: () => [
      'Einer hält das Handy und <b>liest jede Karte laut vor</b>. Antippen = nächste Karte.',
      'Es gibt <b>Aufgaben</b> für einzelne Spieler, Karten für <b>alle</b>, <b>Duelle</b> und ab und zu einen <b>Shot</b>.',
      '<b>Regeln</b> gelten eine Weile – die App sagt euch, wann sie vorbei sind. Wer eine Regel bricht, trinkt.',
      'Wer eine Aufgabe verweigert, trinkt das Doppelte. Endlos spielbar.',
    ],
    play(body) {
      const draw = memBag(VORGLUEHEN, 'vorgluehen'), boss = memBag(ENDBOSS, 'endboss'); let n = 0, bossAt = 18 + rnd(8); const active = [];
      const LBL = { a: ['Aufgabe', ''], g: ['Alle', ''], d: ['Duell', ''], s: ['Shot', 'shot'], v: ['Neue Regel', 'rule'] };
      function next() {
        n++;
        let label, cls = '', text;
        if (n >= bossAt) {
          bossAt = n + 20 + rnd(10); vib([300, 100, 300, 100, 500]); boomSound();
          return `<div class="count">Karte ${n}</div><div class="bossbg"></div>` + tapCard(body, `<div class="pop bosscard"><div class="bossem">👹</div><span class="label boss">Endboss</span><div class="ctext">${fill(boss(), pickPlayers())}</div></div>`);
        }
        const ended = active.findIndex(v => v.at <= n);
        if (ended >= 0) { const v = active.splice(ended, 1)[0]; label = 'Regel vorbei'; cls = 'rule'; text = v.end; }
        else {
          const c = draw(); const ctx = pickPlayers();
          [label, cls] = LBL[c[0]]; text = fill(c[1], ctx);
          if (c[0] === 'v') active.push({ end: fill(c[2], ctx), at: n + 6 + rnd(8) });
          if (c[0] === 's') vib(200);
        }
        return `<div class="count">Karte ${n}</div>` + tapCard(body, `<div class="pop"><span class="label ${cls}">${label}</span><div class="ctext">${text}</div></div>`);
      }
      deckNav(body, next);
    },
  });

  // 2 ---------- Ich hab noch nie ----------
  GAMES.push({
    id: 'nie', name: 'Ich hab noch nie', em: '🙈', c: ['#ff5fa2', '#9b2bd6'], min: 0, mode: 'Einer liest vor',
    sub: 'Wer es schon gemacht hat, trinkt. Mit spicy Fragen.',
    rules: () => [
      'Einer liest die Karte vor: <b>„Ich hab noch nie …“</b>',
      `Jeder, der das <b>schon mal gemacht hat</b>, trinkt – normal ${sips(2)}.`,
      'Bei <b>Doppelt</b>-Karten zählt es doppelt. Lügen bringt nichts, die Kumpels wissen es eh.',
      'Ehrenregel: Wer bei einer Geschichte erwischt wird, die er verschweigt, trinkt einen Shot.',
    ],
    play(body) {
      const draw = memBag(NIE, 'nie'); let n = 0;
      function next() {
        n++; const dbl = n > 3 && Math.random() < 0.14;
        return `<div class="count">Karte ${n}</div>` + tapCard(body, `<div class="pop">${dbl ? '<span class="label shot">Doppelt</span>' : ''}
          <div class="pre">Ich hab noch nie …</div><div class="ctext">${esc(draw())}.</div>
          <div class="csub">Wer schon: <b>${sips(dbl ? 4 : 2)}</b></div></div>`);
      }
      deckNav(body, next);
    },
  });

  // 3 ---------- Wer würde eher ----------
  GAMES.push({
    id: 'wwe', name: 'Wer würde eher', em: '👉', c: ['#00c2a8', '#0a6bd6'], min: 0, mode: 'Alle zeigen',
    sub: 'Auf drei zeigen alle auf einen. Jeder Finger kostet.',
    rules: () => [
      'Einer liest die Frage vor: <b>„Wer würde eher …?“</b>',
      'Dann zählt ihr laut <b>3 – 2 – 1</b> und alle zeigen gleichzeitig auf einen Spieler. Auf sich selbst zeigen ist erlaubt.',
      `<b>Jeder trinkt pro Finger</b>, der auf ihn zeigt, ${sips(1)}.`,
      'Bei <b>Doppelt</b> zählt jeder Finger doppelt. Wer zu spät zeigt, trinkt 1 Schluck extra.',
    ],
    play(body) {
      const draw = memBag(WWE, 'wwe'); let n = 0;
      function next() {
        n++; const dbl = n > 3 && Math.random() < 0.14;
        return `<div class="count">Frage ${n}</div>` + tapCard(body, `<div class="pop">${dbl ? '<span class="label shot">Doppelt</span>' : ''}
          <div class="pre">Wer würde eher …</div><div class="ctext">${esc(draw())}?</div>
          <div class="csub">3 – 2 – 1 – zeigen!<br>Pro Finger auf dich: <b>${sips(dbl ? 2 : 1)}</b></div></div>`);
      }
      deckNav(body, next);
    },
  });

  // 4 ---------- Wahrheit oder Pflicht ----------
  GAMES.push({
    id: 'wop', name: 'Wahrheit oder Pflicht', em: '😈', c: ['#ff3d3d', '#7a0f3a'], min: 2, mode: 'Handy rumgeben',
    sub: 'Antworte ehrlich, mach die Pflicht – oder trink einen Shot.',
    rules: () => [
      'Das Handy geht <b>reihum</b>. Wer dran ist, wählt <b>Wahrheit</b> oder <b>Pflicht</b>.',
      'Die Aufgabe laut vorlesen und erfüllen. Wahrheiten ehrlich beantworten – die Runde entscheidet, ob es gilt.',
      `<b>Erfüllt?</b> Du verteilst ${sips(2)} (bei Pflicht) oder ${sips(1)} (bei Wahrheit).`,
      '<b>Verweigert?</b> Einen Shot. Zweimal hintereinander Wahrheit geht nicht – dann ist Pflicht dran.',
    ],
    play(body) {
      const dT = memBag(WAHRHEIT, 'wahrheit'), dP = memBag(PFLICHT, 'pflicht'); let i = rnd(players.length); const lastT = {};
      function choose() {
        const p = players[i]; const forced = lastT[p];
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Handy an</span><div class="ctext"><span class="name">${esc(p)}</span></div>
          <div class="csub">Wahrheit oder Pflicht?</div></div>`, '') +
          `<div class="btns"><button class="gb" data-t ${forced ? 'disabled' : ''}>Wahrheit</button><button class="gb gold" data-p>Pflicht</button></div>`;
        if (forced) body.insertAdjacentHTML('beforeend', '<div class="tapnote">Zweimal Wahrheit geht nicht – Pflicht!</div>');
        $('[data-t]', body).onclick = () => task(false);
        $('[data-p]', body).onclick = () => task(true);
      }
      function task(pf) {
        const p = players[i]; lastT[p] = !pf;
        const ctx = pickPlayers(p);
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label ${pf ? 'shot' : 'rule'}">${pf ? 'Pflicht' : 'Wahrheit'} · ${esc(p)}</span>
          <div class="ctext sm">${fill(pf ? dP() : dT(), ctx)}</div></div>`, '') +
          `<div class="btns"><button class="gb" data-ok>Gemacht ✓</button><button class="gb dark" data-no>Verweigert</button></div>`;
        $('[data-ok]', body).onclick = () => { toast(`${esc(p)} verteilt ${sips(pf ? 2 : 1)}`); i = (i + 1) % players.length; choose(); };
        $('[data-no]', body).onclick = () => overlay(body, 'bad', '🥃', 'Feigling!', `${esc(p)} trinkt einen Shot.`, 'Nächster', () => { addShot(p); i = (i + 1) % players.length; choose(); });
      }
      choose();
    },
  });

  // 5 ---------- Ring of Fire ----------
  const ROF = {
    14: ['Wasserfall', () => 'Alle trinken gleichzeitig. Du fängst an, keiner darf absetzen, bevor sein Vordermann absetzt.'],
    2: ['Du', () => `Such dir jemanden aus: Er trinkt ${sips(2)}.`],
    3: ['Ich', () => `Du trinkst ${sips(3)}.`],
    4: ['Boden', () => `Alle fassen auf den Boden. Der Letzte trinkt ${sips(3)}.`],
    5: ['Daumen', () => `Du bist Daumenmeister bis zur nächsten 5. Legst du den Daumen auf den Tisch, machen alle nach. Der Letzte trinkt ${sips(2)}.`],
    6: ['Jungs', () => `Alle Jungs trinken ${sips(2)}. Also … alle.`],
    7: ['Himmel', () => `Alle Hände hoch. Der Letzte trinkt ${sips(3)}.`],
    8: ['Kumpel', () => 'Such dir einen Trinkpartner. Bis zur nächsten 8 trinkt er jedes Mal mit, wenn du trinkst.'],
    9: ['Reim', () => `Sag ein Wort, reihum wird gereimt. Wer stockt: ${sips(3)}.`],
    10: ['Kategorie', () => `Nenn eine Kategorie, reihum Beispiele. Wer stockt: ${sips(3)}. Idee: <b>${esc(memBag(BOMBE, 'bombe')())}</b>`],
    11: ['Regel', () => `Stell eine Regel auf. Wer sie bricht, trinkt ${sips(2)}. Gilt bis zum nächsten Buben.`],
    12: ['Fragenmeister', () => `Bis zur nächsten Dame: Wer dir eine Frage beantwortet, trinkt ${sips(2)}.`],
    13: ['King’s Cup', () => 'Kipp einen ordentlichen Schluck deines Getränks in den Becher in der Mitte.'],
  };
  GAMES.push({
    id: 'rof', name: 'Ring of Fire', em: '👑', c: ['#ffb800', '#e0561b'], min: 0, mode: 'Handy rumgeben',
    sub: 'Jede Karte eine Regel. Der vierte König trinkt den Becher.',
    rules: () => [
      'Stellt einen <b>leeren Becher</b> in die Mitte. Das Handy geht reihum, jeder zieht eine Karte.',
      'Jede Karte hat eine <b>Regel</b> – sie steht unter der Karte. Ass = Wasserfall, 3 = Ich, 7 = Himmel, Bube = Regel …',
      'Bei jedem <b>König</b> kippt der Zieher etwas in den Becher. Wer den <b>vierten König</b> zieht, <b>trinkt den Becher aus</b>.',
      '52 Karten pro Deck, danach wird neu gemischt.',
    ],
    play(body) {
      let deck = newDeck(), kings = 0, n = 0;
      function next() {
        if (!deck.length) { deck = newDeck(); kings = 0; toast('Neues Deck gemischt'); }
        const c = deck.pop(); n++;
        let [title, txt] = ROF[c.r]; txt = txt();
        if (c.r === 13) { kings++; if (kings === 4) { title = 'Vierter König!'; txt = 'Du trinkst den King’s Cup aus. Komplett. Danach neuer Becher.'; vib([200, 100, 400]); } }
        const html = `<div class="stats"><span class="stat">${deck.length} Karten übrig</span><span class="stat">👑 ${kings}/4</span></div>` +
          tapCard(body, `${cardHTML(c, 'flip')}<div class="rule-title pop">${title}</div><div class="rule-text">${txt}</div>`, 'Tippen = nächste Karte · Handy weitergeben');
        if (kings === 4) kings = 0;
        return html;
      }
      deckNav(body, next);
    },
  });

  // 6 ---------- Busfahrer ----------
  GAMES.push({
    id: 'bus', name: 'Busfahrer', em: '🚌', c: ['#2bb3ff', '#3b2aa8'], min: 1, mode: 'Handy rumgeben',
    sub: 'Vier Fragen richtig – sonst von vorn. Und trinken.',
    rules: () => [
      'Reihum fährt jeder einmal <b>Bus</b>. Wer dran ist, beantwortet vier Fragen zu vier Karten:',
      '<b>1.</b> Rot oder Schwarz? <b>2.</b> Höher oder tiefer als Karte 1? <b>3.</b> Zwischen Karte 1 und 2 oder außerhalb? <b>4.</b> Welches Zeichen?',
      `<b>Falsch</b> = trinken (Frage 1: ${sips(1)}, Frage 2: ${sips(2)}, Frage 3: ${sips(3)}, Frage 4: ${sips(4)}) und <b>wieder von vorn</b>.`,
      'Gleiche Zahl zählt immer als falsch. Ass ist die höchste Karte. Erst wer alle vier schafft, steigt aus.',
    ],
    play(body) {
      let pi = rnd(players.length), deck = newDeck(), cards = [], stage = 0, total = 0;
      const Q = ['Rot oder Schwarz?', 'Höher oder tiefer?', 'Dazwischen oder außerhalb?', 'Welches Zeichen?'];
      const draw = () => { if (deck.length < 5) deck = newDeck(); return deck.pop(); };
      function render(flipIdx) {
        const p = players[pi] || 'Du';
        const slots = [0, 1, 2, 3].map(k => cardHTML(cards[k], 'sm' + (k === flipIdx ? ' flip' : ''))).join('');
        let btns = '';
        if (stage === 0) btns = `<div class="btns"><button class="gb red" data-v="r">Rot</button><button class="gb" data-v="b">Schwarz</button></div>`;
        if (stage === 1) btns = `<div class="btns"><button class="gb" data-v="h">Höher ▲</button><button class="gb" data-v="t">Tiefer ▼</button></div>`;
        if (stage === 2) btns = `<div class="btns"><button class="gb" data-v="i">Dazwischen</button><button class="gb" data-v="o">Außerhalb</button></div>`;
        if (stage === 3) btns = `<div class="btns four">${SUITS.map(s => `<button class="gb suit ${isRed(s) ? 'red' : ''}" data-v="${s}">${s}</button>`).join('')}</div>`;
        body.innerHTML = `<div class="stats"><span class="stat">Fahrer: ${esc(p)}</span><span class="stat">getrunken: ${total}</span></div>
          <div class="tapzone" style="cursor:default"><div class="slots">${slots}</div>
          <div class="q">${Q[stage]}</div><div class="qsub">Frage ${stage + 1} von 4 · Falsch = ${sips(stage + 1)}</div></div>${btns}`;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => answer(b.dataset.v));
      }
      function answer(v) {
        const c = draw(); cards[stage] = c; let ok;
        if (stage === 0) ok = (v === 'r') === isRed(c.s);
        if (stage === 1) ok = v === 'h' ? c.r > cards[0].r : c.r < cards[0].r;
        if (stage === 2) { const lo = Math.min(cards[0].r, cards[1].r), hi = Math.max(cards[0].r, cards[1].r); ok = v === 'i' ? c.r > lo && c.r < hi : c.r < lo || c.r > hi; }
        if (stage === 3) ok = c.s === v;
        const st = stage; render(st);
        body.querySelectorAll('[data-v]').forEach(b => b.disabled = true);
        setTimeout(() => {
          if (ok) {
            stage++;
            if (stage === 4) { vib([100, 60, 100]); overlay(body, 'good', '🎉', 'Ausgestiegen!', `${esc(players[pi])} ist durch – mit ${total} Schlücken.`, players.length > 1 ? 'Nächster Fahrer' : 'Nochmal', nextPlayer); }
            else render();
          } else {
            const k = n2(st + 1); total += k; vib(300); addSips(players[pi], k);
            overlay(body, 'bad', '🍺', 'Falsch!', `${esc(players[pi])} trinkt <b>${sipTxt(k)}</b>.<br>Zurück auf Anfang.`, 'Getrunken – nochmal', () => { cards = []; stage = 0; render(); });
          }
        }, 650);
      }
      function nextPlayer() { pi = (pi + 1) % players.length; cards = []; stage = 0; total = 0; render(); }
      render();
    },
  });

  // 7 ---------- Pferderennen ----------
  GAMES.push({
    id: 'pferde', name: 'Pferderennen', em: '🏇', c: ['#3ccf4e', '#0b7a5c'], min: 2, mode: 'Einer liest vor',
    sub: 'Wettet Schlücke auf ein Ass. Gewinner verteilen das Doppelte.',
    rules: () => [
      'Jeder setzt auf ein <b>Pferd</b> (♥ ♦ ♣ ♠) und eine Zahl <b>Schlücke</b> (1–10). Mehrere dürfen aufs gleiche Pferd.',
      'Die App zieht Karten: Das Pferd mit dem gezogenen Zeichen läuft <b>ein Feld vor</b>.',
      'Haben alle Pferde eine Reihe passiert, wird die <b>Seitenkarte</b> der Reihe aufgedeckt – das Pferd mit diesem Zeichen muss <b>ein Feld zurück</b>.',
      'Wer aufs Siegerpferd gesetzt hat, <b>verteilt das Doppelte</b> seines Einsatzes. Alle anderen <b>trinken ihren Einsatz</b>.',
    ],
    play(body) {
      const bets = players.map(() => ({ s: null, a: 3 }));
      let timer = null;
      function setup() {
        body.innerHTML = `<div class="q" style="margin:4px 0 12px">Wetten platzieren</div><div class="scroll">${players.map((p, k) => `<div class="bet">
          <span class="n">${esc(p)}</span>${SUITS.map(s => `<button class="s ${bets[k].s === s ? 'on' : ''} ${isRed(s) ? 'r' : ''}" data-k="${k}" data-s="${s}">${s}</button>`).join('')}
          <span class="amt"><button data-k="${k}" data-d="-1">−</button><b>${bets[k].a}</b><button data-k="${k}" data-d="1">+</button></span></div>`).join('')}</div>
          <div class="btns one"><button class="gb gold" data-go ${bets.every(b => b.s) ? '' : 'disabled'}>Rennen starten</button></div>`;
        body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { bets[+b.dataset.k].s = b.dataset.s; setup(); });
        body.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const x = bets[+b.dataset.k]; x.a = Math.min(10, Math.max(1, x.a + +b.dataset.d)); setup(); });
        $('[data-go]', body).onclick = race;
      }
      function race() {
        let deck = newDeck().filter(c => c.r !== 14);
        const side = deck.splice(0, 7), open = [false, false, false, false, false, false, false];
        const pos = { '♥': 0, '♦': 0, '♣': 0, '♠': 0 };
        let last = null, event = '', done = false, auto = false;
        function draw() {
          if (done) return;
          if (!deck.length) deck = shuffle(newDeck().filter(c => c.r !== 14));
          last = deck.pop(); pos[last.s]++; event = `${last.s} läuft vor`;
          // Seitenkarten aufdecken, sobald alle Pferde die Reihe passiert haben
          for (let k = 0; k < 7; k++) {
            if (!open[k] && Object.values(pos).every(v => v >= k + 1)) {
              open[k] = true; const sc = side[k]; if (pos[sc.s] > 0 && pos[sc.s] < 8) pos[sc.s]--; event = `Seitenkarte ${sc.s}: ${sc.s} muss zurück!`; vib(80);
            }
          }
          const win = SUITS.find(s => pos[s] >= 8);
          render();
          if (win) { done = true; stopAuto(); setTimeout(() => finish(win), 900); }
        }
        function render() {
          const lanes = SUITS.map(s => `<div class="lane">${Array.from({ length: 9 }, (_, k) => k === pos[s] ? `<div class="cell"><div class="horse ${isRed(s) ? 'red' : 'blk'}">${s}</div></div>` : `<div class="cell ${k === 8 ? 'fin' : ''}"></div>`).join('')}</div>`).join('');
          const sideRow = `<div class="lane side"><div class="cell"></div>${side.map((c, k) => `<div class="cell"><div class="mini ${open[k] ? 'open ' + (isRed(c.s) ? 'red' : '') : 'back'}">${open[k] ? c.s : ''}</div></div>`).join('')}<div class="cell"></div></div>`;
          body.innerHTML = `<div class="track">${sideRow}${lanes}</div>
            <div class="drawn">${last ? cardHTML(last, 'flip') : ''}<div class="event">${event || 'Bereit? Erste Karte ziehen!'}</div></div>
            <div class="btns"><button class="gb gold" data-d ${done ? 'disabled' : ''}>Karte ziehen</button><button class="gb dark" data-auto>${auto ? 'Stopp' : 'Automatisch'}</button></div>`;
          $('[data-d]', body).onclick = draw;
          $('[data-auto]', body).onclick = () => { if (auto) stopAuto(); else { auto = true; timer = setInterval(draw, 1100); draw(); } render(); };
        }
        function stopAuto() { auto = false; clearInterval(timer); timer = null; }
        render();
      }
      function finish(win) {
        const rows = players.map((p, k) => {
          const w = bets[k].s === win; if (!w) addSips(p, bets[k].a);
          return `<div class="rrow ${w ? 'win' : ''}"><span>${esc(p)} ${bets[k].s}</span><span>${w ? 'verteilt ' + sipTxt(bets[k].a * 2) : 'trinkt ' + sipTxt(bets[k].a)}</span></div>`;
        }).join('');
        body.innerHTML = `<div class="tapzone" style="cursor:default"><div class="em" style="font-size:70px">🏆</div><div class="q">${win} gewinnt!</div>
          <div class="rlist">${rows}</div></div><div class="btns one"><button class="gb gold" data-again>Neues Rennen</button></div>`;
        vib([150, 80, 150]);
        $('[data-again]', body).onclick = setup;
      }
      setup();
      return () => clearInterval(timer);
    },
  });

  // 8 ---------- Bombe ----------
  GAMES.push({
    id: 'bombe', name: 'Bombe', em: '💣', c: ['#ff4b2b', '#2b1055'], min: 0, mode: 'Handy rumgeben',
    sub: 'Begriff sagen, Handy weitergeben. Wer sie hält, wenn sie hochgeht …',
    rules: () => [
      'Die App zeigt eine <b>Kategorie</b>, z. B. „Biermarken“. Dann wird die Bombe scharf gemacht.',
      'Wer das Handy hat, nennt <b>einen passenden Begriff</b> und gibt das Handy schnell an den Nächsten weiter.',
      'Wiederholungen oder Quatsch zählen nicht – dann muss man nochmal. Die Bombe tickt <b>20 bis 60 Sekunden</b>, keiner weiß wie lange.',
      `Wer das Handy hält, wenn es <b>BOOM</b> macht, trinkt einen <b>Shot</b> oder ${sips(5)} – die App entscheidet.`,
    ],
    play(body) {
      const draw = memBag(BOMBE, 'bombe'); let t1 = null, t2 = null;
      function ready() {
        const cat = draw();
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Kategorie</span><div class="ctext">${esc(cat)}</div><div class="bomb">💣</div></div>`, '') +
          `<div class="btns"><button class="gb dark" data-new>Andere Kategorie</button><button class="gb gold" data-go>Scharf machen</button></div>`;
        $('[data-new]', body).onclick = ready;
        $('[data-go]', body).onclick = () => arm(cat);
      }
      function arm(cat) {
        const total = 20000 + rnd(40000), t0 = Date.now();
        body.innerHTML = tapCard(body, `<span class="label">Kategorie</span><div class="ctext">${esc(cat)}</div><div class="bomb tick">💣</div>`, 'Begriff sagen – weitergeben – schnell!');
        beep(660, 0.08);
        const tick = () => {
          const left = total - (Date.now() - t0);
          if (left <= 0) return explode();
          beep(left < 5000 ? 1100 : 880, 0.05, 0.12);
          t1 = setTimeout(tick, Math.max(140, Math.min(1000, left / 9)));
        };
        t1 = setTimeout(tick, 600);
      }
      function explode() {
        boomSound(); vib([500, 100, 500]);
        const shot = Math.random() < 0.5;
        const d = document.createElement('div'); d.className = 'res bad boom';
        d.innerHTML = `<div class="resbox"><div class="em" style="font-size:96px">💥</div><h2>BOOM!</h2><p>Wer das Handy hält, trinkt<br><b>${shot ? 'einen Shot' : sips(5)}</b>.</p><button class="gb">Nächste Runde</button></div>`;
        body.appendChild(d);
        $('button', d).onclick = () => { d.remove(); ready(); };
      }
      ready();
      return () => { clearTimeout(t1); clearTimeout(t2); };
    },
  });

  // 9 ---------- Mäxchen ----------
  const CLAIMS = [31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21];
  const rank = v => CLAIMS.indexOf(v);
  const val = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return hi * 10 + lo; };
  const vName = v => v === 21 ? 'Mäxchen' : v % 11 === 0 ? `${v / 11}er-Pasch` : String(v);
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const dieHTML = (n, roll) => `<div class="die ${roll ? 'roll' : ''}">${Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[n].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`;
  GAMES.push({
    id: 'maexchen', name: 'Mäxchen', em: '🎲', c: ['#b05cff', '#3d1a8f'], min: 2, mode: 'Handy rumgeben',
    sub: 'Würfeln, bluffen, aufdecken. Wer lügt, trinkt.',
    rules: () => [
      'Wer dran ist, <b>würfelt heimlich</b>, schaut sich das Ergebnis an und wählt eine <b>Ansage</b> – die muss höher sein als die davor. Lügen ist erlaubt!',
      'Reihenfolge (niedrig → hoch): 31, 32, 41 … 65, dann Päsche 11 … 66, ganz oben <b>Mäxchen (21)</b>. Die höhere Zahl steht immer vorne.',
      'Der Nächste entscheidet: <b>Glauben</b> (dann selbst würfeln und höher ansagen) oder <b>Aufdecken</b>.',
      `Beim Aufdecken verliert, wer falsch lag: der Lügner oder der Misstrauische. Verlierer trinkt ${sips(2)}. Geht es um <b>Mäxchen</b>, ${sips(4)}. Mäxchen glauben ohne Aufdecken: ${sips(2)}.`,
    ],
    play(body) {
      let pi = rnd(players.length), claim = null, actual = null, dice = null;
      const P = k => esc(players[(k + players.length) % players.length]);
      function start(msg) {
        claim = null; actual = null;
        body.innerHTML = tapCard(body, `<div class="pop">${msg ? `<span class="label">${msg}</span>` : ''}<div class="ctext"><span class="name">${P(pi)}</span> fängt an</div><div class="cover">🎲</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-r>Würfeln</button></div>`;
        $('[data-r]', body).onclick = roll;
      }
      function roll() {
        dice = [1 + rnd(6), 1 + rnd(6)]; actual = val(dice[0], dice[1]); vib(60);
        const minR = claim == null ? -1 : rank(claim);
        body.innerHTML = `<div class="tapzone" style="cursor:default;justify-content:flex-start">
          <span class="label">Nur ${P(pi)} schaut!</span><div class="dice">${dieHTML(dice[0], 1)}${dieHTML(dice[1], 1)}</div>
          <div class="qsub" style="margin-bottom:8px">Du hast <b>${vName(actual)}</b>${claim != null ? ` · Vorher angesagt: <b>${vName(claim)}</b>` : ''}</div></div>
          <div class="q" style="font-size:18px;margin-bottom:8px">Was sagst du an?</div>
          <div class="claims">${CLAIMS.map(v => `<button data-c="${v}" class="${v === 21 ? 'mx' : ''}" ${rank(v) <= minR ? 'disabled' : ''}>${v === 21 ? 'Mäxchen' : v}</button>`).join('')}</div>`;
        body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { claim = +b.dataset.c; pass(); });
      }
      function pass() {
        body.innerHTML = tapCard(body, `<div class="pop"><div class="cover">🤫</div><div class="ctext sm">Becher zu! Sag laut <b>„${vName(claim)}“</b> und gib das Handy an <span class="name">${P(pi + 1)}</span>.</div></div>`, '') +
          `<div class="btns one"><button class="gb" data-n>Ich bin ${P(pi + 1)}</button></div>`;
        $('[data-n]', body).onclick = decide;
      }
      function decide() {
        const prev = pi; pi = (pi + 1) % players.length;
        const mx = claim === 21;
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">${P(prev)} sagt</span><div class="ctext" style="font-size:54px">${vName(claim)}</div><div class="cover">🎲</div><div class="csub">${P(pi)}, glaubst du das?</div></div>`, '') +
          `<div class="btns"><button class="gb gold" data-o>Aufdecken!</button><button class="gb" data-b>${mx ? `Glauben (${sips(2)})` : 'Glauben & würfeln'}</button></div>`;
        $('[data-o]', body).onclick = () => reveal(prev);
        $('[data-b]', body).onclick = () => {
          if (mx) addSips(players[pi], n2(2));
          if (mx) overlay(body, 'bad', '🍺', 'Mäxchen geglaubt', `${P(pi)} trinkt <b>${sips(2)}</b> und fängt neu an.`, 'Neue Runde', () => start('Neue Runde'));
          else roll();
        };
      }
      function reveal(prev) {
        const honest = rank(actual) >= rank(claim);
        const loser = honest ? pi : prev; const mx = claim === 21 || actual === 21;
        body.innerHTML = tapCard(body, `<span class="label">Aufgedeckt</span><div class="dice">${dieHTML(dice[0], 1)}${dieHTML(dice[1], 1)}</div><div class="q">${vName(actual)}</div>`, '');
        setTimeout(() => {
          vib(250); addSips(players[loser], n2(mx ? 4 : 2));
          overlay(body, 'bad', honest ? '😇' : '🤥', honest ? 'Stimmt!' : 'Gelogen!',
            `Angesagt: ${vName(claim)}, gewürfelt: ${vName(actual)}.<br><span class="name">${P(loser)}</span> trinkt <b>${sips(mx ? 4 : 2)}</b>.`,
            'Neue Runde', () => { pi = loser; start(`${P(loser)} hat verloren`); });
        }, 900);
      }
      start();
    },
  });

  // 10 ---------- Höher oder Tiefer ----------
  GAMES.push({
    id: 'hot', name: 'Höher oder Tiefer', em: '📈', c: ['#ff9a3c', '#b8235a'], min: 2, mode: 'Handy rumgeben',
    sub: 'Der Stapel wächst – wer falsch liegt, trinkt ihn.',
    rules: () => [
      'Eine Karte liegt offen. Wer dran ist, tippt: <b>Höher</b> oder <b>Tiefer</b>?',
      'Richtig: Der <b>Stapel wächst</b> um 1 und das Handy geht an den Nächsten.',
      `Falsch: Du trinkst <b>so viele Schlücke, wie der Stapel hoch ist</b> (bei „Hart“ ×1,5). Danach fängt der Stapel bei 1 an.`,
      `Gleiche Karte: Glück gehabt – <b>alle anderen</b> trinken ${sips(2)}. Ass ist hoch.`,
    ],
    play(body) {
      let deck = newDeck(), card = deck.pop(), pile = 1, pi = rnd(players.length), best = 0;
      const draw = () => { if (!deck.length) deck = newDeck(); return deck.pop(); };
      function render(flip) {
        body.innerHTML = `<div class="stats"><span class="stat">Stapel: ${pile}</span><span class="stat">Rekord: ${best}</span></div>
          <div class="tapzone" style="cursor:default"><span class="label">${esc(players[pi])} ist dran</span>${cardHTML(card, flip ? 'flip' : '')}
          <div class="csub">Falsch = <b>${sips(pile)}</b></div></div>
          <div class="btns"><button class="gb" data-h>Höher ▲</button><button class="gb" data-t>Tiefer ▼</button></div>`;
        $('[data-h]', body).onclick = () => guess(true);
        $('[data-t]', body).onclick = () => guess(false);
      }
      function guess(up) {
        const c = draw(), old = card; card = c;
        const p = esc(players[pi]);
        render(true); body.querySelectorAll('.gb').forEach(b => b.disabled = true);
        setTimeout(() => {
          if (c.r === old.r) { overlay(body, 'neutral', '🍀', 'Gleich!', `Alle außer ${p} trinken <b>${sips(2)}</b>.`, 'Weiter', () => { pi = (pi + 1) % players.length; render(); }); return; }
          if ((c.r > old.r) === up) { pile++; best = Math.max(best, pile); pi = (pi + 1) % players.length; vib(40); toast(`Richtig! Weiter an ${esc(players[pi])}`); render(); }
          else { const k = sips(pile); vib(300); addSips(players[pi], n2(pile)); overlay(body, 'bad', '🍺', 'Falsch!', `${p} trinkt <b>${k}</b>.<br>Stapel zurück auf 1.`, 'Getrunken', () => { pile = 1; pi = (pi + 1) % players.length; render(); }); }
        }, 550);
      }
      render();
    },
  });

  // 11 ---------- Spion ----------
  GAMES.push({
    id: 'spion', name: 'Spion', em: '🕵️', c: ['#2d3a8c', '#0d0a24'], min: 3, mode: 'Handy rumgeben',
    sub: 'Alle kennen das Wort – nur der Spion nicht. Findet ihn.',
    rules: () => [
      'Das Handy geht reihum. Jeder schaut <b>heimlich</b> auf seine Rolle: Alle sehen dasselbe <b>Wort</b>, nur der <b>Spion</b> nicht' + (players.length >= 6 ? ' (bei 6+ Spielern gibt es zwei Spione)' : '') + '.',
      'Dann sagt reihum jeder <b>ein Wort</b>, das zum Begriff passt – nicht zu offensichtlich, sonst weiß der Spion Bescheid. Zwei Runden.',
      `Danach zeigt ihr auf drei auf den Verdächtigen und tippt ihn an. <b>Spion erwischt:</b> Er trinkt ${sips(4)} – darf aber das Wort raten. Richtig geraten: alle anderen trinken ${sips(3)}.`,
      `<b>Falscher Verdacht:</b> Alle außer dem Spion trinken ${sips(3)}, der Spion verteilt ${sips(5)}. Der Unschuldige, auf den gezeigt wurde, darf ${sips(2)} verteilen.`,
    ],
    play(body) {
      const draw = memBag(SPION, 'spion'); let word, spies, k, start;
      function newRound() {
        word = draw(); k = 0; start = rnd(players.length);
        const order = shuffle(players.map((_, i) => i));
        spies = order.slice(0, players.length >= 6 ? 2 : 1);
        handOver();
      }
      const who = () => (start + k) % players.length;
      function handOver() {
        if (k >= players.length) return discuss();
        const p = esc(players[who()]);
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">${k + 1} / ${players.length}</span><div class="ctext">Handy an <span class="name">${p}</span></div><div class="bomb">🤫</div><div class="csub">Keiner sonst schaut!</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-show>Ich bin ${p} – zeigen</button></div>`;
        $('[data-show]', body).onclick = reveal;
      }
      function reveal() {
        const spy = spies.includes(who());
        body.innerHTML = tapCard(body, spy
          ? `<div class="pop"><div class="bomb">🕵️</div><div class="ctext">Du bist der <span class="name">Spion</span>!</div><div class="csub">Du kennst das Wort nicht. Hör gut zu und bluff dich durch.</div></div>`
          : `<div class="pop"><span class="label">Das Wort</span><div class="ctext" style="font-size:${fitWord(word)}px">${esc(word)}</div><div class="csub">Merk es dir. Einer von euch kennt es nicht.</div></div>`, '') +
          `<div class="btns one"><button class="gb" data-hide>Verstecken & weitergeben</button></div>`;
        $('[data-hide]', body).onclick = () => { k++; handOver(); };
      }
      function discuss() {
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Alle haben geschaut</span><div class="ctext sm"><span class="name">${esc(players[rnd(players.length)])}</span> beginnt. Reihum sagt jeder ein Wort zum Begriff – zwei Runden.</div>
          <div class="csub">Dann auf drei auf den Spion zeigen!</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-vote>Abstimmen</button></div>`;
        $('[data-vote]', body).onclick = vote;
      }
      function vote() {
        body.innerHTML = `<div class="q" style="margin:6px 0 14px">Auf wen zeigen die meisten?</div><div class="scroll"><div class="rlist">${players.map((p, i) => `<button class="rrow" data-v="${i}">${esc(p)}<span>👉</span></button>`).join('')}</div></div>`;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => result(+b.dataset.v));
      }
      function result(i) {
        const names = spies.map(s => esc(players[s])).join(' & ');
        vib(300);
        if (spies.includes(i)) { addSips(players[i], n2(4));
          overlay(body, 'good', '🎯', 'Erwischt!', `<span class="name">${esc(players[i])}</span> ist Spion und trinkt <b>${sips(4)}</b>.<br>Jetzt darf er das Wort raten …`, 'Wort zeigen', () =>
            overlay(body, 'neutral', '🔎', esc(word), `Richtig geraten? Dann trinken alle anderen <b>${sips(3)}</b>.${spies.length > 1 ? `<br>Zweiter Spion war: ${names}` : ''}`, 'Neue Runde', newRound));
        } else {
          overlay(body, 'bad', '🤡', 'Falscher Verdacht!', `${esc(players[i])} ist unschuldig und verteilt <b>${sips(2)}</b>.<br>Spion war: <span class="name">${names}</span> – er verteilt <b>${sips(5)}</b>, alle anderen trinken <b>${sips(3)}</b>.<br>Das Wort: <b>${esc(word)}</b>`, 'Neue Runde', newRound);
        }
      }
      newRound();
    },
  });

  // 12 ---------- Saufrad ----------
  const RAD = [
    { l: 'Trink 2', c: '#ff5fa2', t: () => `Du trinkst ${sips(2)}.` },
    { l: 'Verteile 3', c: '#ffd23f', t: () => `Verteile ${sips(3)}.` },
    { l: 'SHOT', c: '#ff3d3d', t: () => 'Du trinkst einen Shot. Sofort.' },
    { l: 'Links', c: '#7c5cff', t: () => `Dein linker Nachbar trinkt ${sips(3)}.` },
    { l: 'Alle', c: '#00c2a8', t: () => `Alle trinken ${sips(2)}. Prost!` },
    { l: 'Rechts', c: '#2bb3ff', t: () => `Dein rechter Nachbar trinkt ${sips(3)}.` },
    { l: 'Trink 4', c: '#ff8a00', t: () => `Du trinkst ${sips(4)}.` },
    { l: 'Wasserfall', c: '#3ccf4e', t: () => 'Wasserfall! Du fängst an, keiner setzt ab, bevor sein Vordermann absetzt.' },
    { l: 'Doppelt', c: '#b05cff', t: () => 'Dreh nochmal – das nächste Ergebnis zählt doppelt!', again: true },
    { l: 'Regel', c: '#fff', dark: true, t: () => `Stell eine Regel auf. Wer sie bricht, trinkt ${sips(2)}. Gilt bis zum nächsten Regel-Feld.` },
    { l: 'Wahrheit', c: '#e5235a', t: () => `Die Runde stellt dir eine Frage. Antworte ehrlich – oder trink ${sips(5)}.` },
    { l: 'Joker', c: '#16161d', t: () => 'Glück gehabt: Du bist sicher. Gib den Joker weiter, wenn du willst – dann trinkt der, den du wählst, ' + sips(3) + '.' },
  ];
  GAMES.push({
    id: 'rad', name: 'Saufrad', em: '🎡', c: ['#ff3d77', '#5b1fa8'], min: 2, mode: 'Handy rumgeben',
    sub: 'Dreh am Rad. Shot, Wasserfall, Doppelt – alles drin.',
    rules: () => [
      'Das Handy geht <b>reihum</b>. Wer dran ist, <b>dreht am Rad</b> (antippen).',
      'Das Feld unter dem Pfeil bestimmt, was passiert: trinken, verteilen, Nachbarn, Wasserfall, Shot …',
      '<b>Doppelt</b>: nochmal drehen, das nächste Ergebnis zählt doppelt. Kommt wieder Doppelt, verdreifacht es sich.',
      'Wer das Feld nicht ausführt, trinkt einen Shot.',
    ],
    play(body) {
      let pi = rnd(players.length), rot = 0, mult = 1, busy = false;
      const N = RAD.length, seg = 360 / N;
      const grad = RAD.map((s, i) => `${s.c} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
      const labels = RAD.map((s, i) => `<span class="wl" style="transform:rotate(${i * seg + seg / 2}deg);color:${s.dark || s.c === '#ffd23f' ? '#1b1240' : '#fff'}"><b>${s.l}</b></span>`).join('');
      function render() {
        body.innerHTML = `<div class="stats"><span class="stat">${esc(players[pi])} dreht</span>${mult > 1 ? `<span class="stat" style="background:#ffd23f;color:#3a2800">×${mult}</span>` : ''}</div>
          <div class="tapzone" data-spin><div class="wheelwrap"><div class="pointer">▼</div><div class="wheel" style="background:conic-gradient(${grad});transform:rotate(${rot}deg)">${labels}<div class="hub">🍺</div></div></div></div>
          <div class="tapnote">Rad antippen zum Drehen</div>`;
        $('[data-spin]', body).onclick = spin;
      }
      function spin() {
        if (busy) return; busy = true;
        const i = rnd(N), jit = (Math.random() - 0.5) * seg * 0.7;
        const target = 360 - (i * seg + seg / 2) + jit;
        rot = rot - (rot % 360) + 360 * 6 + target;
        const w = $('.wheel', body); w.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.12,1)'; w.style.transform = `rotate(${rot}deg)`;
        let last = 0; const t0 = Date.now();
        const tick = () => { const p = Date.now() - t0; if (p < 4000) { if (p - last > 60 + p / 12) { beep(1500, 0.015, 0.05); last = p; } requestAnimationFrame(tick); } };
        tick();
        setTimeout(() => {
          busy = false; vib(120);
          const s = RAD[i];
          if (s.again) { mult = mult === 1 ? 2 : 3; overlay(body, 'neutral', '✖️', `Doppelt!`, `Nochmal drehen – das nächste Ergebnis zählt <b>×${mult}</b>.`, 'Nochmal drehen', render); return; }
          const m = mult; mult = 1;
          const me = players[pi]; if (s.l === 'SHOT') addShot(me, m); else if (s.l === 'Trink 2') addSips(me, n2(2) * m); else if (s.l === 'Trink 4') addSips(me, n2(4) * m);
          const txt = m === 1 ? s.t() : s.l === 'SHOT' ? `<b>×${m}:</b> Du trinkst ${m} Shots. Viel Spaß.` : `<b>×${m}:</b> ${s.t().replace(/(\d+) Schl(uck|ücke)/g, (x, n) => sipTxt(+n * m))}`;
          overlay(body, s.l === 'SHOT' ? 'bad' : 'neutral', '🎡', s.l, `<span class="name">${esc(players[pi])}</span>: ${txt}`, 'Weitergeben', () => { pi = (pi + 1) % players.length; render(); });
        }, 4300);
      }
      render();
    },
  });

  // 13 ---------- Paranoia ----------
  GAMES.push({
    id: 'paranoia', name: 'Paranoia', em: '🤐', c: ['#1fd1c1', '#1a237e'], min: 3, mode: 'Handy rumgeben',
    sub: 'Geheime Frage, laute Antwort. Willst du wissen, warum dein Name fiel?',
    rules: () => [
      'Das Handy geht <b>reihum</b>. Wer es hat, liest die Frage <b>still</b> – keiner sonst darf sie sehen.',
      'Dann sagt er <b>laut nur einen Namen</b> aus der Runde und tippt ihn an. Die Frage bleibt geheim.',
      `Jetzt kommt der Münzwurf: <b>Kopf</b> – die Frage wird verraten, der Genannte trinkt ${sips(2)}. <b>Zahl</b> – die Frage bleibt geheim.`,
      `Bleibt sie geheim, darf der Genannte <b>${sips(3)} trinken</b>, um die Frage doch zu sehen. Sonst grübelt er den Rest des Abends.`,
    ],
    play(body) {
      const draw = memBag(PARANOIA, 'paranoia'); let pi = rnd(players.length), q;
      function hand() {
        q = draw();
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Handy an</span><div class="ctext"><span class="name">${esc(players[pi])}</span></div><div class="bomb">🤐</div><div class="csub">Nur du liest die Frage!</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-s>Frage zeigen</button></div>`;
        $('[data-s]', body).onclick = ask;
      }
      function ask() {
        body.innerHTML = `<div class="tapzone" style="cursor:default;flex:0 0 auto;padding:10px 0 16px"><span class="label rule">Geheim</span><div class="ctext sm">${esc(q)}</div></div>
          <div class="q" style="font-size:17px;margin-bottom:8px">Sag laut einen Namen und tipp ihn an:</div>
          <div class="scroll"><div class="rlist">${players.map((p, i) => i === pi ? '' : `<button class="rrow" data-v="${i}">${esc(p)}<span>👉</span></button>`).join('')}</div></div>`;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => coin(+b.dataset.v));
      }
      function coin(t) {
        const name = esc(players[t]);
        body.innerHTML = tapCard(body, `<div class="ctext sm"><span class="name">${name}</span> wurde genannt.</div><div class="coin flipping">€</div><div class="csub">Münzwurf …</div>`, '');
        setTimeout(() => {
          const kopf = Math.random() < 0.5; vib(150); if (kopf) addSips(players[t], n2(2));
          const next = () => { pi = (pi + 1) % players.length; hand(); };
          if (kopf) overlay(body, 'bad', '🗣️', 'Kopf – raus damit!', `Die Frage war:<br><b>„${esc(q)}“</b><br><br>${name} trinkt <b>${sips(2)}</b>.`, 'Nächste Runde', next);
          else overlay(body, 'neutral', '🤫', 'Zahl – bleibt geheim', `${name}, willst du die Frage wissen? Dann trink <b>${sips(3)}</b>.`, 'Nicht wissen wollen', next, `Trinken & Frage sehen`, () => (addSips(players[t], n2(3)),
            overlay(body, 'bad', '👀', 'Die Frage war', `<b>„${esc(q)}“</b>`, 'Nächste Runde', next)));
        }, 1600);
      }
      hand();
    },
  });

  // 14 ---------- Reaktionsduell ----------
  GAMES.push({
    id: 'reaktion', name: 'Reaktionsduell', em: '⚡', c: ['#ffe600', '#ff6a00'], min: 2, mode: 'Zwei gegeneinander',
    sub: 'Handy in die Mitte. Wer bei JETZT zuerst tippt, gewinnt.',
    rules: () => [
      'Die App lost <b>zwei Spieler</b> aus. Legt das Handy flach zwischen euch – jeder bekommt eine Hälfte des Bildschirms.',
      'Erst ist alles rot: <b>Finger weg!</b> Irgendwann wird es grün mit <b>JETZT!</b> – wer zuerst auf seine Hälfte tippt, gewinnt.',
      `<b>Verlierer trinkt ${sips(3)}.</b> Wer zu früh tippt (Fehlstart), verliert sofort und trinkt ${sips(4)}.`,
      'Manchmal kommt ein <b>Fake</b> in Gelb – wer darauf tippt, hat einen Fehlstart.',
    ],
    play(body) {
      let a, b, state, t1 = null; const wins = {};
      players.forEach(p => wins[p] = 0);
      function pair() {
        const s = shuffle(players.map((_, i) => i)); a = s[0]; b = s[1];
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Nächstes Duell</span><div class="ctext"><span class="name">${esc(players[a])}</span><br>gegen<br><span class="name">${esc(players[b])}</span></div>
          <div class="csub">Handy flach in die Mitte legen</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-go>Bereit</button></div>`;
        $('[data-go]', body).onclick = duel;
      }
      function duel() {
        state = 'wait';
        body.innerHTML = `<div class="duel"><div class="half top" data-h="a"><span>${esc(players[a])}</span><b>Finger weg …</b></div><div class="half" data-h="b"><span>${esc(players[b])}</span><b>Finger weg …</b></div></div>`;
        const d = $('.duel', body);
        body.querySelectorAll('[data-h]').forEach(h => h.addEventListener('pointerdown', e => { e.preventDefault(); hit(h.dataset.h); }));
        const fake = Math.random() < 0.3;
        t1 = setTimeout(() => {
          if (fake) { d.className = 'duel fake'; setLabel('Noch nicht!'); beep(400, 0.1); t1 = setTimeout(go, 1200 + rnd(2500)); }
          else go();
        }, 1800 + rnd(3500));
        function go() { state = 'go'; d.className = 'duel go'; setLabel('JETZT!'); beep(1200, 0.15, 0.2); vib(60); }
        function setLabel(t) { body.querySelectorAll('.half b').forEach(x => x.textContent = t); }
      }
      function hit(h) {
        if (state !== 'wait' && state !== 'go') return;
        clearTimeout(t1);
        const me = h === 'a' ? a : b, other = h === 'a' ? b : a;
        const early = state === 'wait';
        state = 'done'; vib(200);
        let winner, loser, txt;
        if (early) { winner = other; loser = me; txt = `Fehlstart von <span class="name">${esc(players[me])}</span>! Er trinkt <b>${sips(4)}</b>.`; }
        else { winner = me; loser = other; txt = `<span class="name">${esc(players[me])}</span> war schneller. <span class="name">${esc(players[other])}</span> trinkt <b>${sips(3)}</b>.`; }
        wins[players[winner]]++; addSips(players[loser], n2(early ? 4 : 3));
        const board = Object.entries(wins).sort((x, y) => y[1] - x[1]).map(([n, w]) => `${esc(n)} ${w}`).join(' · ');
        overlay(body, early ? 'bad' : 'good', early ? '🚫' : '⚡', early ? 'Fehlstart!' : 'Gewonnen!', `${txt}<br><small style="opacity:.75;font-size:14px">Siege: ${board}</small>`, 'Nächstes Duell', pair, 'Revanche', duel);
      }
      pair();
      return () => clearTimeout(t1);
    },
  });

  // 15 ---------- Saufpyramide ----------
  GAMES.push({
    id: 'pyramide', name: 'Saufpyramide', em: '🔺', c: ['#ff6a88', '#6a11cb'], min: 2, mode: 'Bluffen',
    sub: 'Merk dir deine Karten. Verteile – oder bluff dich durch.',
    rules: () => [
      'Jeder bekommt <b>3 Handkarten</b>: Das Handy geht reihum, jeder merkt sich seine Karten heimlich.',
      'Dann wird die <b>Pyramide</b> von unten nach oben aufgedeckt. Unterste Reihe ist 1 Schluck wert, die Spitze 5 – bei „Hart“ ×1,5.',
      'Hast du den Wert der aufgedeckten Karte auf der Hand (z. B. eine 7), darfst du die Schlücke <b>an jemanden verteilen</b>. Pro passender Karte einmal. <b>Bluffen ist erlaubt!</b>',
      'Wer verteilt bekommt, kann <b>anzweifeln</b>: Mit „Karte prüfen“ checkt die App. <b>Gelogen?</b> Der Bluffer trinkt das Doppelte. <b>Stimmt?</b> Der Zweifler trinkt das Doppelte.',
    ],
    play(body) {
      let deck, hands, pyr, open, k;
      const ROWS = [5, 4, 3, 2, 1];
      function deal() {
        deck = newDeck(); hands = players.map(() => [deck.pop(), deck.pop(), deck.pop()]);
        pyr = []; ROWS.forEach((n, r) => { for (let i = 0; i < n; i++) pyr.push({ c: deck.pop(), row: r }); });
        open = 0; k = 0; showHand();
      }
      function showHand() {
        if (k >= players.length) return board();
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Karten verteilen · ${k + 1}/${players.length}</span><div class="ctext">Handy an <span class="name">${esc(players[k])}</span></div><div class="bomb">🃏</div><div class="csub">Keiner sonst schaut!</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-s>Meine Karten zeigen</button></div>`;
        $('[data-s]', body).onclick = () => {
          body.innerHTML = tapCard(body, `<span class="label">${esc(players[k])}, merk sie dir!</span><div class="hand">${hands[k].map(c => cardHTML(c, 'flip')).join('')}</div>`, '') +
            `<div class="btns one"><button class="gb" data-h>Gemerkt – verstecken</button></div>`;
          $('[data-h]', body).onclick = () => { k++; showHand(); };
        };
      }
      function board(flip) {
        const cur = open > 0 ? pyr[open - 1] : null;
        const rowsHTML = [4, 3, 2, 1, 0].map(r => `<div class="prow2">${pyr.map((x, i) => x.row === r ? `<div class="pc sm ${i < open && isRed(x.c.s) ? 'red' : ''} ${i === open - 1 && flip ? 'flip' : ''} ${i === open - 1 ? 'hl' : ''} ${i < open ? '' : 'back'}">${i < open ? `<span class="tl">${rName(x.c.r)}</span><span class="mid">${x.c.s}</span>` : ''}</div>` : '').join('')}<span class="rv">${r + 1}</span></div>`).join('');
        const ART = { 11: 'einen <b>Buben</b>', 12: 'eine <b>Dame</b>', 13: 'einen <b>König</b>', 14: 'ein <b>Ass</b>' };
        const info = cur ? `Wer ${ART[cur.c.r] || `eine <b>${cur.c.r}</b>`} hat, verteilt <b>${sips(cur.row + 1)}</b> pro Karte.` : 'Deckt die erste Karte auf!';
        body.innerHTML = `<div class="pyr">${rowsHTML}</div><div class="csub" style="text-align:center;margin:10px auto 0;font-size:16px">${info}</div>
          <div class="btns"><button class="gb dark" data-chk ${cur ? '' : 'disabled'}>Karte prüfen</button><button class="gb gold" data-n>${open >= pyr.length ? 'Neue Runde' : 'Aufdecken'}</button></div>
          <div class="tapnote"><button data-mine style="text-decoration:underline;font-weight:800">Meine Karten nochmal ansehen</button></div>`;
        $('[data-n]', body).onclick = () => { if (open >= pyr.length) return deal(); open++; vib(40); board(true); };
        $('[data-chk]', body).onclick = check;
        $('[data-mine]', body).onclick = peek;
      }
      function pickPlayer(title, fn) {
        body.innerHTML = `<div class="q" style="margin:6px 0 14px">${title}</div><div class="scroll"><div class="rlist">${players.map((p, i) => `<button class="rrow" data-v="${i}">${esc(p)}<span>👉</span></button>`).join('')}</div></div>
          <div class="btns one"><button class="gb dark" data-b>Zurück</button></div>`;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => fn(+b.dataset.v));
        $('[data-b]', body).onclick = () => board();
      }
      function check() {
        const cur = pyr[open - 1];
        pickPlayer('Wer wird angezweifelt?', i => {
          const has = hands[i].filter(c => c.r === cur.c.r).length;
          vib(250); if (!has) addSips(players[i], n2((cur.row + 1) * 2));
          overlay(body, has ? 'good' : 'bad', has ? '😇' : '🤥', has ? 'Stimmt!' : 'Geblufft!',
            has ? `${esc(players[i])} hat ${has === 1 ? 'eine passende Karte' : has + ' passende Karten'}. Der Zweifler trinkt <b>${sips((cur.row + 1) * 2)}</b>.`
                : `${esc(players[i])} hat <b>keine</b> passende Karte und trinkt <b>${sips((cur.row + 1) * 2)}</b>.`, 'Weiter', () => board());
        });
      }
      function peek() {
        pickPlayer('Wer will seine Karten sehen?', i => {
          body.innerHTML = tapCard(body, `<span class="label">Nur ${esc(players[i])} schaut!</span><div class="hand">${hands[i].map(c => cardHTML(c)).join('')}</div>`, '') +
            `<div class="btns one"><button class="gb" data-h>Verstecken</button></div>`;
          $('[data-h]', body).onclick = () => board();
        });
      }
      deal();
    },
  });

  // 16 ---------- Schätzfragen ----------
  GAMES.push({
    id: 'schaetzen', name: 'Schätzfragen', em: '🎯', c: ['#43e97b', '#1e6fd9'], min: 2, mode: 'Einer liest vor',
    sub: 'Alle schätzen. Wer am weitesten weg liegt, trinkt.',
    rules: () => [
      'Einer liest die Frage vor. Jeder sagt <b>reihum laut seine Schätzung</b> – keiner darf eine Zahl doppelt nehmen.',
      'Dann wird die <b>Lösung</b> aufgedeckt.',
      `Wer <b>am weitesten daneben</b> liegt, trinkt ${sips(4)}. Wer <b>am nächsten dran</b> ist, verteilt ${sips(3)}.`,
      `Trifft jemand <b>genau</b>, trinken alle anderen ${sips(2)}. Wer googelt, trinkt einen Shot.`,
    ],
    play(body) {
      const draw = memBag(SCHAETZ, 'schaetz'); let n = 0;
      function ask() {
        const [q, a] = draw(); n++;
        body.innerHTML = `<div class="count">Frage ${n}</div>` + tapCard(body, `<div class="pop"><span class="label">Schätzt mal</span><div class="ctext sm">${esc(q)}</div>
          <div class="csub">Reihum schätzen – <span class="name">${esc(pickPlayers().p)}</span> fängt an</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-a>Lösung zeigen</button></div>`;
        $('[data-a]', body).onclick = () => { vib(80); overlay(body, 'neutral', '🎯', esc(a), `Am weitesten weg: <b>${sips(4)}</b><br>Am nächsten dran: verteilt <b>${sips(3)}</b><br>Genau getroffen: alle anderen <b>${sips(2)}</b>`, 'Nächste Frage', ask); };
      }
      ask();
    },
  });

  // 17 ---------- Wer bin ich? ----------
  GAMES.push({
    id: 'stirn', name: 'Wer bin ich?', em: '🤔', c: ['#f7971e', '#d1295b'], min: 2, mode: 'Handy rumgeben',
    sub: 'Handy an die Stirn, die anderen erklären. 60 Sekunden.',
    rules: () => [
      'Wer dran ist, hält das Handy <b>quer an die Stirn</b> – Bildschirm zu den anderen. Die anderen <b>erklären</b> den Begriff, ohne ihn zu sagen.',
      '<b>Erraten?</b> Handy kurz <b>nach unten kippen</b> (Bildschirm zum Boden). <b>Keine Ahnung?</b> <b>Nach oben kippen</b> = überspringen. Danach wieder gerade halten.',
      'Klappt das Kippen nicht, geht es auch per Tippen: rechte Hälfte = erraten, linke = weiter.',
      `Pro übersprungenem Begriff trinkt der Rater ${sips(1)}. Unter 4 Treffern zusätzlich ${sips(3)}.`,
      `Schafft er <b>8 oder mehr</b>, verteilt er ${sips(5)}. Dann geht das Handy an den Nächsten.`,
    ],
    play(body) {
      const draw = memBag(STIRN, 'stirn'); let pi = rnd(players.length), t1 = null, t2 = null;
      function ready() {
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Rater</span><div class="ctext"><span class="name">${esc(players[pi])}</span></div><div class="bomb">🤔</div><div class="csub">Handy <b>quer</b> an die Stirn, Bildschirm zu den anderen.<br>⬇ Nach unten kippen = erraten<br>⬆ Nach oben kippen = weiter</div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-go>Start (60 Sek.)</button></div>`;
        $('[data-go]', body).onclick = countdown;
      }
      // --- Querformat + Kippen: Handy quer an die Stirn, nach unten kippen = erraten, nach oben = weiter ---
      let full = null, frame = null, rot = 90, zf = 0, armed = false, lastAct = 0, onTilt = null, sensor = false;
      function setRot(r) {
        if (window.innerWidth > window.innerHeight) r = 0;
        rot = r; if (!frame) return;
        const W = window.innerWidth, H = window.innerHeight, land = r !== 0;
        frame.style.width = (land ? H : W) + 'px'; frame.style.height = (land ? W : H) + 'px';
        frame.style.transform = `translate(-50%, -50%) rotate(${r}deg)`;
      }
      function motion(e) {
        const g = e.accelerationIncludingGravity; if (!g || g.z == null) return;
        sensor = true; zf = zf * 0.6 + g.z * 0.4;
        if (Math.abs(g.x || 0) > 6) { const r = g.x > 0 ? 90 : -90; if (r !== rot) setRot(r); }
        if (!onTilt) return;
        if (Math.abs(zf) < 3.5) armed = true;
        else if (armed && Math.abs(zf) > 7 && Date.now() - lastAct > 500) { armed = false; lastAct = Date.now(); onTilt(zf < 0); }
      }
      function openFull(html) {
        if (!full) {
          full = document.createElement('div'); full.className = 'stirnfull';
          full.style.setProperty('--c1', '#f7971e'); full.style.setProperty('--c2', '#d1295b');
          full.innerHTML = '<div class="srot"></div>'; document.body.appendChild(full);
          frame = $('.srot', full); window.addEventListener('devicemotion', motion); window.addEventListener('resize', onResize);
        }
        frame.innerHTML = html; setRot(rot);
      }
      const onResize = () => setRot(rot);
      function closeFull() {
        window.removeEventListener('devicemotion', motion); window.removeEventListener('resize', onResize);
        if (full) full.remove(); full = frame = null; onTilt = null;
      }
      function countdown() {
        let c = 3;
        const tick = () => {
          if (c === 0) return run();
          openFull(`<div class="scount"><b>${c}</b><span>Handy quer an die Stirn!</span><small>⬇ nach unten kippen = erraten · ⬆ nach oben kippen = weiter</small></div><button class="sx" data-q>✕</button>`);
          $('[data-q]', frame).onclick = () => { clearTimeout(t1); closeFull(); ready(); };
          beep(700, 0.08); c--; t1 = setTimeout(tick, 1000);
        };
        tick();
      }
      function run() {
        const ok = [], skip = []; let word = draw(), end = Date.now() + 60000;
        openFull(`<div class="stirn"><div class="sbar"><i></i></div><div class="sscore"></div><div class="sword"></div>
          <div class="shalf l" data-s="0"><span>⬆ kippen = weiter</span></div><div class="shalf r" data-s="1"><span>⬇ kippen = erraten</span></div><button class="sx" data-q>✕</button></div>`);
        const W = $('.sword', frame), bar = $('.sbar i', frame), sc = $('.sscore', frame), st = $('.stirn', frame);
        const show = () => { W.textContent = word; W.classList.remove('pop'); void W.offsetWidth; W.classList.add('pop'); sc.textContent = `✓ ${ok.length}   ✗ ${skip.length}`; };
        let busy = false;
        function act(good) {
          if (Date.now() > end || busy) return;
          busy = true; (good ? ok : skip).push(word); sc.textContent = `✓ ${ok.length}   ✗ ${skip.length}`;
          st.classList.remove('flash-ok', 'flash-no'); void st.offsetWidth; st.classList.add(good ? 'flash-ok' : 'flash-no');
          W.textContent = good ? 'Richtig!' : 'Weiter!';
          good ? (beep(1300, 0.1), beep(1700, 0.12, 0.1, 'sine'), vib(40)) : (beep(300, 0.18), vib(150));
          setTimeout(() => { busy = false; if (Date.now() <= end) { word = draw(); show(); } }, 550);
        }
        onTilt = act; armed = false; zf = 0;
        show(); beep(1000, 0.12);
        frame.querySelectorAll('[data-s]').forEach(h => h.addEventListener('pointerdown', e => { e.preventDefault(); act(h.dataset.s === '1'); }));
        $('[data-q]', frame).onclick = () => { clearTimeout(t2); closeFull(); ready(); };
        const loop = () => {
          const left = end - Date.now(); bar.style.width = Math.max(0, left / 600) + '%';
          if (left <= 0) { closeFull(); return done(ok, skip); }
          if (left < 5000 && Math.floor(left / 1000) !== Math.floor((left + 100) / 1000)) beep(900, 0.05);
          t2 = setTimeout(loop, 100);
        };
        loop();
      }
      function done(ok, skip) {
        boomSound(); vib([200, 80, 200]);
        const p = players[pi]; let k = n2(1) * skip.length; if (ok.length < 4) k += n2(3);
        if (k) addSips(p, k);
        const txt = `<b>${ok.length}</b> erraten, <b>${skip.length}</b> übersprungen.<br>` + (ok.length >= 8 ? `Stark! ${esc(p)} verteilt <b>${sips(5)}</b>${k ? ` – trinkt aber trotzdem <b>${sipTxt(k)}</b>` : ''}.` : k ? `${esc(p)} trinkt <b>${sipTxt(k)}</b>.` : 'Sauber durchgekommen.');
        overlay(body, ok.length >= 8 ? 'good' : 'bad', ok.length >= 8 ? '🧠' : '🍺', 'Zeit um!', txt + (skip.length ? `<br><small style="opacity:.75;font-size:14px">Verpasst: ${skip.slice(0, 6).map(esc).join(', ')}</small>` : ''), 'Nächster Rater', () => { pi = (pi + 1) % players.length; ready(); });
      }
      ready();
      return () => { clearTimeout(t1); clearTimeout(t2); closeFull(); };
    },
  });

  // 18 ---------- Saufroulette ----------
  GAMES.push({
    id: 'roulette', name: 'Saufroulette', em: '💀', c: ['#434343', '#c31432'], min: 2, mode: 'Handy rumgeben',
    sub: '8 Becher, einer ist geladen. Der Pott wächst mit jedem Zug.',
    rules: () => [
      'Auf dem Tisch stehen <b>8 Becher</b>. Einer ist <b>geladen 💀</b>, einer ist <b>golden ⭐</b>, der Rest ist leer.',
      `Reihum tippt jeder einen Becher an. Leerer Becher: Glück gehabt – aber der <b>Pott wächst</b> um ${sips(1)}.`,
      '<b>Geladen:</b> Du trinkst einen <b>Shot</b> plus den ganzen Pott. Dann neue Runde.',
      '<b>Golden:</b> Du <b>verteilst</b> den ganzen Pott, der Pott geht auf null. Gespielt wird weiter.',
    ],
    play(body) {
      let cups, pot, pi = rnd(players.length);
      function round() { cups = shuffle(['💀', '⭐', '', '', '', '', '', '']).map(t => ({ t, open: false })); pot = 0; render(); }
      function render(flip) {
        body.innerHTML = `<div class="stats"><span class="stat"><span class="name">${esc(players[pi])}</span> ist dran</span><span class="stat">🍺 Pott: ${sipTxt(n2(1) * pot)}</span></div>
          <div class="tapzone" style="cursor:default"><div class="cups">${cups.map((c, i) => `<button class="cup ${c.open ? 'open' : ''} ${c.open && c.t === '💀' ? 'dead' : ''} ${c.open && c.t === '⭐' ? 'gold' : ''} ${i === flip ? 'flip' : ''}" data-c="${i}" ${c.open ? 'disabled' : ''}>${c.open ? (c.t || '✓') : '🥤'}</button>`).join('')}</div>
          <div class="qsub" style="margin-top:18px">Tipp einen Becher an …</div></div>`;
        body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => pick(+b.dataset.c));
      }
      function pick(i) {
        const c = cups[i]; c.open = true; const p = players[pi]; const potS = n2(1) * pot;
        render(i);
        setTimeout(() => {
          if (c.t === '💀') {
            boomSound(); vib([300, 100, 300]); addShot(p); if (potS) addSips(p, potS);
            overlay(body, 'bad', '💀', 'Geladen!', `<span class="name">${esc(p)}</span> trinkt einen <b>Shot</b>${potS ? ` plus den Pott: <b>${sipTxt(potS)}</b>` : ''}.`, 'Neue Runde', () => { pi = (pi + 1) % players.length; round(); });
          } else if (c.t === '⭐') {
            vib([80, 50, 80]); beep(1500, 0.2, 0.15, 'sine');
            overlay(body, 'good', '⭐', 'Goldener Becher!', potS ? `<span class="name">${esc(p)}</span> verteilt den Pott: <b>${sipTxt(potS)}</b>.` : `Der Pott ist noch leer – ${esc(p)} verteilt trotzdem <b>${sips(2)}</b>.`, 'Weiter', () => { pot = 0; pi = (pi + 1) % players.length; render(); });
          } else {
            pot++; vib(30); beep(900, 0.05);
            const left = cups.filter(x => !x.open).length;
            toast(`Puh! Leer. Pott jetzt ${sipTxt(n2(1) * pot)}${left <= 3 ? ' – es wird eng 😬' : ''}`);
            pi = (pi + 1) % players.length; render();
          }
        }, 450);
      }
      round();
    },
  });

  // 19 ---------- Saufjack ----------
  GAMES.push({
    id: 'saufjack', name: 'Saufjack', em: '🃏', c: ['#0f9b58', '#063d24'], min: 1, mode: 'Handy rumgeben',
    sub: '17 und 4 gegen die Bank. Wer sich überkauft, trinkt.',
    rules: () => [
      'Reihum spielt jeder gegen die <b>Bank</b> (die App). Vorher setzt du <b>Schlücke</b> (1–10).',
      'Ziel: näher an <b>21</b> als die Bank, ohne drüber. Bildkarten zählen 10, das Ass 11 oder 1. <b>Ziehen</b> = noch eine Karte, <b>Bleiben</b> = fertig. <b>Verdoppeln</b> = Einsatz ×2, genau eine Karte.',
      'Die Bank zieht bis mindestens 17. <b>Verloren oder über 21:</b> Du trinkst deinen Einsatz. <b>Gewonnen:</b> Du verteilst ihn.',
      '<b>Saufjack</b> (21 mit zwei Karten): Alle anderen trinken deinen Einsatz. Unentschieden: Ihr trinkt beide – du und der Kumpel links von dir.',
    ],
    play(body) {
      let pi = rnd(players.length), bet = 3, deck = newDeck(), me, bank, doubled;
      const draw = () => { if (deck.length < 10) deck = newDeck(); return deck.pop(); };
      const val = h => { let t = 0, a = 0; h.forEach(c => { t += c.r === 14 ? 11 : Math.min(c.r, 10); if (c.r === 14) a++; }); while (t > 21 && a) { t -= 10; a--; } return t; };
      const hand = (h, hide) => `<div class="bjhand">${h.map((c, i) => cardHTML(i === 1 && hide ? null : c, 'bj' + (i === h.length - 1 ? ' flip' : ''))).join('')}</div>`;
      function betScreen() {
        body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Am Tisch</span><div class="ctext"><span class="name">${esc(players[pi])}</span></div>
          <div class="csub">Wie viele Schlücke setzt du?</div>
          <div class="betpick"><button data-d="-1">−</button><b>${bet}</b><button data-d="1">+</button></div></div>`, '') +
          `<div class="btns one"><button class="gb gold" data-deal>Karten geben</button></div>`;
        body.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { bet = Math.min(10, Math.max(1, bet + +b.dataset.d)); betScreen(); });
        $('[data-deal]', body).onclick = deal;
      }
      function deal() {
        me = [draw(), draw()]; bank = [draw(), draw()]; doubled = false; vib(30);
        if (val(me) === 21) return finish();
        table(true);
      }
      function table(hide) {
        const v = val(me);
        body.innerHTML = `<div class="stats"><span class="stat">${esc(players[pi])}</span><span class="stat">Einsatz: ${sipTxt(bet * (doubled ? 2 : 1))}</span></div>
          <div class="bjtable"><div class="bjside"><span>Bank ${hide ? val([bank[0]]) + ' + ?' : val(bank)}</span>${hand(bank, hide)}</div>
          <div class="bjside"><span>Du: <b>${v}</b></span>${hand(me)}</div></div>` +
          (hide ? `<div class="btns ${me.length === 2 ? 'three' : ''}"><button class="gb" data-h>Ziehen</button><button class="gb gold" data-s>Bleiben</button>${me.length === 2 ? '<button class="gb dark" data-x2>×2</button>' : ''}</div>` : '');
        if (!hide) return;
        $('[data-h]', body).onclick = () => { me.push(draw()); vib(20); if (val(me) > 21) return finish(); if (val(me) === 21) return bankPlays(); table(true); };
        $('[data-s]', body).onclick = bankPlays;
        const x2 = $('[data-x2]', body); if (x2) x2.onclick = () => { doubled = true; me.push(draw()); if (val(me) > 21) return finish(); bankPlays(); };
      }
      function bankPlays() {
        table(false);
        const step = () => { if (val(bank) < 17) { bank.push(draw()); table(false); setTimeout(step, 650); } else setTimeout(finish, 500); };
        setTimeout(step, 650);
      }
      function finish() {
        const p = players[pi], left = players[(pi - 1 + players.length) % players.length];
        const b = bet * (doubled ? 2 : 1), v = val(me), bv = val(bank), bj = v === 21 && me.length === 2;
        table(false);
        let cls, em, title, txt;
        if (bj) { cls = 'good'; em = '🤑'; title = 'Saufjack!'; txt = `Alle außer ${esc(p)} trinken <b>${sipTxt(b)}</b>.`; players.forEach(x => x !== p && addSips(x, b)); }
        else if (v > 21) { cls = 'bad'; em = '💥'; title = `Überkauft (${v})`; txt = `${esc(p)} trinkt <b>${sipTxt(b)}</b>.`; addSips(p, b); }
        else if (bv > 21 || v > bv) { cls = 'good'; em = '😎'; title = 'Gewonnen!'; txt = `${bv > 21 ? 'Die Bank hat sich überkauft. ' : `${v} gegen ${bv}. `}${esc(p)} verteilt <b>${sipTxt(b)}</b>.`; }
        else if (v === bv) { cls = 'neutral'; em = '🤝'; title = `Unentschieden (${v})`; txt = `${esc(p)} und ${esc(left)} trinken je <b>${sipTxt(b)}</b>.`; addSips(p, b); if (left !== p) addSips(left, b); }
        else { cls = 'bad'; em = '🏦'; title = 'Bank gewinnt'; txt = `${bv} gegen ${v}. ${esc(p)} trinkt <b>${sipTxt(b)}</b>.`; addSips(p, b); }
        vib(cls === 'bad' ? 300 : 80);
        setTimeout(() => overlay(body, cls, em, title, txt, players.length > 1 ? 'Nächster Spieler' : 'Nochmal', () => { pi = (pi + 1) % players.length; betScreen(); }), 700);
      }
      betScreen();
    },
  });

  // 20 ---------- Song-Quiz (Spotify) ----------
  // Spotify Web API mit PKCE-Login. Spielt über die Spotify-App des Handys (Premium nötig).
  const SP = {
    id: 'e0e3c466fcd04f58922b3f124af15730',
    scope: 'user-read-playback-state user-modify-playback-state playlist-read-private playlist-read-collaborative user-library-read',
    tok: store.get('sp', null),
    mock: store.get('spmock', false),
    redirect() { return NATIVE ? 'pegel://callback' : location.hostname === 'bdnils.github.io' ? 'https://bdnils.github.io/pegel/app/' : location.origin + location.pathname.replace(/index\.html$/, ''); },
    b64(u8) { return btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    async login() {
      const v = this.b64(crypto.getRandomValues(new Uint8Array(48)));
      const ch = this.b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
      const st = this.b64(crypto.getRandomValues(new Uint8Array(12)));
      store.set('spv', { v, st, r: this.redirect() });
      const u = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: this.id, response_type: 'code', redirect_uri: this.redirect(), code_challenge_method: 'S256', code_challenge: ch, state: st, scope: this.scope, show_dialog: 'true' });
      if (NATIVE && PL.Browser) PL.Browser.open({ url: u }); else location.href = u;
    },
    async tokenCall(params) {
      const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: this.id, ...params }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.access_token) throw new Error('Login fehlgeschlagen: ' + (j.error_description || j.error || r.status));
      this.tok = { a: j.access_token, r: j.refresh_token || (this.tok && this.tok.r), e: Date.now() + (j.expires_in - 60) * 1000 };
      store.set('sp', this.tok);
    },
    async finish(url) {
      const q = new URL(url).searchParams, s = store.get('spv', null);
      if (NATIVE && PL.Browser) PL.Browser.close().catch(() => {});
      if (q.get('error')) throw new Error(q.get('error') === 'access_denied' ? 'Spotify-Anmeldung abgebrochen.' : 'Spotify: ' + q.get('error'));
      if (!s || q.get('state') !== s.st) throw new Error('Anmeldung passt nicht zusammen – bitte nochmal.');
      await this.tokenCall({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: s.r, code_verifier: s.v });
      store.set('spv', null);
    },
    logout() { this.tok = null; store.set('sp', null); },
    async api(path, opt = {}, retry = true) {
      if (this.mock) return mockSpotify(path, opt);
      if (!this.tok) throw Object.assign(new Error('Nicht mit Spotify verbunden.'), { st: 401 });
      if (Date.now() > this.tok.e && this.tok.r) await this.tokenCall({ grant_type: 'refresh_token', refresh_token: this.tok.r });
      const r = await fetch('https://api.spotify.com/v1' + path, { method: opt.method || 'GET', headers: { Authorization: 'Bearer ' + this.tok.a, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) }, body: opt.body ? JSON.stringify(opt.body) : undefined });
      if (r.status === 401 && retry && this.tok.r) { this.tok.e = 0; return this.api(path, opt, false); }
      if (r.status === 204 || r.status === 202) return null;
      const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* kein JSON */ }
      if (!r.ok) { const m = (j && j.error && (j.error.message || j.error.reason)) || r.status; throw Object.assign(new Error(String(m)), { st: r.status, reason: j && j.error && j.error.reason }); }
      return j;
    },
    track(t) {
      if (!t || t.type !== 'track' || t.is_local || !t.uri) return null;
      return { uri: t.uri, name: t.name, by: (t.artists || []).map(a => a.name).join(', '), year: ((t.album && t.album.release_date) || '').slice(0, 4), img: t.album && t.album.images && t.album.images.length ? t.album.images[0].url : '', ms: t.duration_ms || 180000 };
    },
    async myPlaylists() {
      const me = await this.api('/me'), out = [];
      for (let off = 0; off < 200; off += 50) {
        const j = await this.api(`/me/playlists?limit=50&offset=${off}`);
        (j.items || []).forEach(p => { if (p && (p.owner && p.owner.id === me.id || p.collaborative)) out.push({ id: p.id, name: p.name, n: ((p.items || p.tracks) || {}).total || 0 }); });
        if (!j.next) break;
      }
      return out.filter(p => p.n > 0);
    },
    async playlist(id) {
      const out = [];
      for (let off = 0; off < 600; off += 100) {
        const j = await this.api(`/playlists/${id}/items?limit=100&offset=${off}`);
        (j.items || []).forEach(e => { const t = this.track(e && (e.item || e.track)); if (t) out.push(t); });
        if (!j.next) break;
      }
      return out;
    },
    async liked() {
      const out = [];
      for (let off = 0; off < 400; off += 50) {
        const j = await this.api(`/me/tracks?limit=50&offset=${off}`);
        (j.items || []).forEach(e => { const t = this.track(e && (e.item || e.track)); if (t) out.push(t); });
        if (!j.next) break;
      }
      return out;
    },
    async search(q) {
      const offs = shuffle([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140]).slice(0, 7), out = [], seen = new Set();
      for (const off of offs) {
        const j = await this.api(`/search?type=track&limit=10&offset=${off}&q=${encodeURIComponent(q)}`);
        ((j.tracks && j.tracks.items) || []).forEach(x => { const t = this.track(x); if (t && !seen.has(t.name + t.by)) { seen.add(t.name + t.by); out.push(t); } });
      }
      return out;
    },
    async device() {
      const j = await this.api('/me/player/devices'), d = (j && j.devices) || [];
      return d.find(x => x.is_active) || d.find(x => x.type === 'Smartphone') || d[0] || null;
    },
    play(dev, t, pos) { return this.api(`/me/player/play?device_id=${dev.id}`, { method: 'PUT', body: { uris: [t.uri], position_ms: pos } }); },
    pause(dev) { return this.api(`/me/player/pause${dev ? '?device_id=' + dev.id : ''}`, { method: 'PUT' }); },
    resume(dev) { return this.api(`/me/player/play?device_id=${dev.id}`, { method: 'PUT' }); },
  };
  // Testmodus ohne Spotify (localStorage pegel.spmock = true)
  function mockSpotify(path) {
    const T = (n, by, y) => ({ type: 'track', uri: 'spotify:track:' + n.length, name: n, artists: [{ name: by }], album: { release_date: y + '-01-01', images: [] }, duration_ms: 200000 });
    const tr = [T('Layla', 'DJ Robin & Schürze', 2022), T('Mr. Brightside', 'The Killers', 2004), T('Wonderwall', 'Oasis', 1995), T('Atemlos durch die Nacht', 'Helene Fischer', 2013), T('Sweet Caroline', 'Neil Diamond', 1969)];
    if (path === '/me') return Promise.resolve({ id: 'me' });
    if (path.startsWith('/me/playlists')) return Promise.resolve({ items: [{ id: 'p1', name: 'Vorglühen Bangers', owner: { id: 'me' }, items: { total: 5 } }], next: null });
    if (path.startsWith('/playlists/') || path.startsWith('/me/tracks')) return Promise.resolve({ items: tr.map(t => ({ item: t })), next: null });
    if (path.startsWith('/search')) return Promise.resolve({ tracks: { items: tr } });
    if (path === '/me/player/devices') return Promise.resolve({ devices: [{ id: 'd1', name: 'Handy', type: 'Smartphone', is_active: true }] });
    return Promise.resolve(null);
  }
  const SAUFHYMNE = /layla|joana|mama laudaaa|zehn nackte|skandal im sperrbezirk|cordula gr|atemlos|helikopter 117|resi|mallorca|sweet caroline|country roads|stern des s|bumsbar|dicke titten|olivia|ein stern/i;
  const DECADES = [['80er', 'year:1980-1989'], ['90er', 'year:1990-1999'], ['2000er', 'year:2000-2009'], ['2010er', 'year:2010-2019'], ['Aktuell', 'year:2021-2026'], ['Deutschrap', 'genre:"german hip hop"'], ['Schlager & Malle', 'genre:schlager']];

  GAMES.push({
    id: 'songquiz', name: 'Song-Quiz', em: '🎵', c: ['#7FA4FF', '#1C1A17'], min: 2, mode: 'Alle raten',
    sub: 'Spotify spielt, ihr ratet. Wer’s nicht erkennt, trinkt.',
    rules: () => [
      'Braucht <b>Spotify Premium</b> und die <b>Spotify-App</b> auf dem Handy. Einmal anmelden, dann eine <b>Quelle</b> wählen: eure Playlist, Lieblingssongs oder ein Jahrzehnt-Mix.',
      'Ein Song läuft an, Titel bleibt geheim. <b>Song erkennen:</b> Wer Titel oder Interpret zuerst laut ruft, hat ihn. Danach antippen, wer es wusste – alle anderen trinken ' + sips(2) + '.',
      '<b>Jahr raten:</b> Reihum sagt jeder eine Jahreszahl. Pro 3 Jahre daneben 1 Schluck (max. 5). Genau getroffen = Shot verteilen.',
      '<b>Weitersingen:</b> Die Musik stoppt plötzlich. Wer richtig weitersingt, verteilt ' + sips(2) + '. Wer schweigt oder Quatsch singt, trinkt ' + sips(3) + '.',
      'Läuft eine <b>Saufhymne</b> (Layla, Joana & Co.), trinken alle ' + sips(2) + ' extra.',
    ],
    play(body) {
      let dev = null, list = [], draw = null, n = 0, alive = true, timer = null, t = null, kind = 'titel';
      const kinds = bag(['titel', 'titel', 'titel', 'titel', 'jahr', 'jahr', 'weiter', 'weiter']);
      const KL = { titel: 'Song erkennen', jahr: 'Jahr raten', weiter: 'Weitersingen' };
      const msg = (label, text, btns) => { if (!alive) return; body.innerHTML = tapCard(body, `<div class="pop"><span class="label">${label}</span><div class="ctext sm">${text}</div></div>`, '') + `<div class="btns ${btns.length === 1 ? 'one' : ''}">${btns.map((b, i) => `<button class="gb ${i === 0 ? 'gold' : ''}" data-b="${i}">${b[0]}</button>`).join('')}</div>`; btns.forEach((b, i) => { $(`[data-b="${i}"]`, body).onclick = b[1]; }); };
      const fail = e => msg('Hoppla', esc(e.message || String(e)), [['Nochmal', start], ['Abmelden', () => { SP.logout(); start(); }]]);
      const loading = txt => { if (alive) body.innerHTML = tapCard(body, `<div class="pop"><span class="label">Spotify</span><div class="eq"><i></i><i></i><i></i><i></i><i></i></div><div class="csub">${txt}</div></div>`, ''); };

      function start() {
        if (!SP.tok && !SP.mock) return msg('Spotify verbinden', 'Meldet euch einmal mit dem Spotify-Konto an, das auf diesem Handy läuft (Premium).<div class="csub">Danach öffnet sich Pegel wieder von selbst.</div>', [['Mit Spotify anmelden', () => { SP.login().catch(fail); loading('Warte auf Spotify …'); }]]);
        sources();
      }
      async function sources() {
        loading('Lade eure Playlists …');
        let pls = [];
        try { pls = await SP.myPlaylists(); } catch (e) { if (e.st === 401 || e.st === 403) { SP.logout(); return fail(e); } }
        if (!alive) return;
        body.innerHTML = `<div class="q">Welche Musik?</div><div class="qsub">Eigene Playlists, Lieblingssongs oder ein Mix</div>
          <div class="scroll"><div class="rlist" style="margin-top:12px">
          <button class="rrow" data-s="liked"><span>Meine Lieblingssongs</span><span>♥</span></button>
          ${pls.map((p, i) => `<button class="rrow" data-s="p${i}"><span>${esc(p.name)}</span><span class="stat">${p.n}</span></button>`).join('')}
          ${DECADES.map((d, i) => `<button class="rrow mix" data-s="d${i}"><span>Mix: ${d[0]}</span><span>🎲</span></button>`).join('')}
          </div></div>`;
        body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => load(b.dataset.s, pls));
      }
      async function load(s, pls) {
        loading('Songs werden gemischt …');
        try {
          list = s === 'liked' ? await SP.liked() : s[0] === 'p' ? await SP.playlist(pls[+s.slice(1)].id) : await SP.search(DECADES[+s.slice(1)][1]);
          if (!alive) return;
          if (list.length < 3) return msg('Zu wenig Songs', 'Da sind kaum abspielbare Songs drin. Nehmt eine andere Quelle.<div class="csub">Spotify erlaubt nur <b>eigene</b> Playlists – fertige Spotify-Playlists gehen leider nicht.</div>', [['Andere Quelle', sources]]);
          draw = bag(list); findDevice();
        } catch (e) { fail(e); }
      }
      async function findDevice() {
        loading('Suche euer Handy bei Spotify …');
        try { dev = await SP.device(); } catch (e) { return fail(e); }
        if (!alive) return;
        if (!dev) return msg('Spotify schläft', 'Öffnet kurz die <b>Spotify-App</b>, spielt irgendeinen Song an und pausiert ihn wieder. Dann zurück zu Pegel.', [['Nochmal suchen', findDevice], ['Spotify öffnen', () => { try { location.href = 'spotify:'; } catch (e) { /* egal */ } }]]);
        round();
      }
      async function round() {
        clearTimeout(timer); t = draw(); n++; kind = kinds();
        loading('Song läuft gleich …');
        try { await SP.play(dev, t, Math.round(t.ms * (0.2 + Math.random() * 0.3))); }
        catch (e) {
          if (e.st === 404) return findDevice();
          if (e.st === 403) return fail(new Error('Spotify sagt nein: Abspielen geht nur mit Premium (' + e.message + ').'));
          return fail(e);
        }
        if (!alive) return;
        const txt = { titel: 'Wer erkennt den Song? <b>Titel oder Interpret</b> laut reinrufen!', jahr: 'Aus welchem <b>Jahr</b> ist der Song? Reihum sagt jeder eine Jahreszahl.', weiter: 'Gut zuhören – gleich <b>stoppt</b> die Musik. Dann weitersingen!' }[kind];
        body.innerHTML = `<div class="count">Song ${n}</div>` + tapCard(body, `<div class="pop"><span class="label">${KL[kind]}</span><div class="eq"><i></i><i></i><i></i><i></i><i></i></div><div class="ctext sm">${txt}</div>${kind === 'jahr' ? `<div class="csub"><span class="name">${esc(pickPlayers().p)}</span> fängt an</div>` : ''}</div>`, '') +
          `<div class="btns"><button class="gb" data-skip>Anderer Song</button><button class="gb gold" data-rev>Auflösen</button></div>`;
        $('[data-skip]', body).onclick = round;
        $('[data-rev]', body).onclick = reveal;
        if (kind === 'weiter') timer = setTimeout(() => { if (!alive) return; SP.pause(dev).catch(() => {}); vib([100, 50, 100]); const eq = $('.eq', body); if (eq) eq.classList.add('off'); const c = $('.ctext', body); if (c) c.innerHTML = '<b>STOPP!</b> Wer singt weiter?'; }, 9000 + rnd(7000));
      }
      function reveal() {
        clearTimeout(timer); vib(60);
        if (kind === 'weiter') SP.resume(dev).catch(() => {});
        const hymn = SAUFHYMNE.test(t.name + ' ' + t.by);
        const rule = { titel: 'Wer hatte ihn? Antippen – alle anderen trinken <b>' + sips(2) + '</b>.', jahr: `Pro 3 Jahre daneben <b>1 Schluck</b> (max. 5). Genau getroffen: <b>Shot verteilen</b>.`, weiter: `Richtig weitergesungen: verteilt <b>${sips(2)}</b>. Falsch oder still: <b>${sips(3)}</b>.` }[kind];
        body.innerHTML = `<div class="count">Song ${n}</div>` + tapCard(body, `<div class="pop"><span class="label">${KL[kind]}</span>
          ${t.img ? `<img class="sqcover" src="${esc(t.img)}" alt="">` : ''}
          <div class="ctext">${esc(t.name)}</div><div class="qsub" style="margin-top:4px">${esc(t.by)}${t.year ? ' · ' + t.year : ''}</div>
          ${hymn ? `<div class="csub"><b>Saufhymne!</b> Alle trinken ${sips(2)}.</div>` : ''}
          <div class="csub">${rule}</div>
          ${kind === 'titel' ? `<div class="chips sqpick">${players.map((p, i) => `<button class="chip" data-p="${i}"><b>${esc(p[0].toUpperCase())}</b>${esc(p)}</button>`).join('')}</div>` : ''}</div>`, '') +
          `<div class="btns one"><button class="gb gold" data-next>Nächster Song</button></div>`;
        body.querySelectorAll('[data-p]').forEach(b => b.onclick = () => b.classList.toggle('on'));
        $('[data-next]', body).onclick = () => {
          if (hymn) players.forEach(p => addSips(p, n2(2)));
          if (kind === 'titel') {
            const ok = new Set([...body.querySelectorAll('[data-p].on')].map(b => players[+b.dataset.p]));
            const lose = players.filter(p => !ok.has(p)); lose.forEach(p => addSips(p, n2(2)));
            if (!ok.size) toast('Keiner wusste es – alle trinken!');
            else if (lose.length) toast(`${lose.join(', ')} trinken ${sipTxt(n2(2))}`);
          }
          round();
        };
      }
      start();
      return () => { alive = false; clearTimeout(timer); if (dev) SP.pause(dev).catch(() => {}); };
    },
  });
  // Rückkehr vom Spotify-Login (Web: ?code=… in der Adresse, App: pegel://callback)
  function spotifyReturn(url) {
    SP.finish(url).then(() => { toast('Mit Spotify verbunden'); const g = GAMES.find(x => x.id === 'songquiz'); if (screen === 'game' && cur && cur.g === g) { quitGame(); } startGame(g); })
      .catch(e => toast(e.message || 'Spotify-Login fehlgeschlagen'));
  }

  // ---------- Look: feste Farbe + eigenes Icon pro Spiel ----------
  // [Hintergrund, Schrift: d = dunkel, l = hell]
  const PAL = {
    vorgluehen: ['#FF5A1F', 'd'], nie: ['#FF8FB8', 'd'], wwe: ['#2EC4B6', 'd'], wop: ['#E23B2E', 'l'], rof: ['#FFC53D', 'd'],
    bus: ['#2F5BEA', 'l'], pferde: ['#1E9E55', 'l'], bombe: ['#A9B4BE', 'd'], maexchen: ['#7D4CE8', 'l'], hot: ['#FF9F1C', 'd'],
    spion: ['#C8B6FF', 'd'], rad: ['#FF4F8B', 'd'], paranoia: ['#B9E04A', 'd'], reaktion: ['#FFE14D', 'd'], pyramide: ['#C2461A', 'l'],
    schaetzen: ['#62C6F0', 'd'], stirn: ['#F46A55', 'd'], roulette: ['#D4B48C', 'd'], saufjack: ['#0F7B4A', 'l'], songquiz: ['#7FA4FF', 'd'],
  };
  GAMES.forEach(g => { const c = PAL[g.id] || ['#FF5A1F', 'd']; g.c = [c[0], c[1] === 'd' ? '#1C1A17' : '#FFF7EA']; });
  const IC = {
    vorgluehen: '<path d="M24 5c2 8 11 11 11 22a11 11 0 0 1-22 0c0-6 3-9 6-12 1 4 3 6 5 7-1-6 0-11 0-17z"/><path d="M24 40a5 5 0 0 1-5-5c0-3 3-5 4-7 2 3 6 4 6 7a5 5 0 0 1-5 5z"/>',
    nie: '<path d="M6 24c5-7 11-10 18-10s13 3 18 10c-5 7-11 10-18 10S11 31 6 24z"/><circle cx="24" cy="24" r="5"/><path d="M8 40 40 8"/>',
    wwe: '<path d="M6 27h22M22 19l8 8-8 8"/><path d="M30 13h6a6 6 0 0 1 6 6v16"/><circle cx="12" cy="13" r="5"/>',
    wop: '<circle cx="24" cy="28" r="13"/><path d="M14 19 10 6l10 8M34 19l4-13-10 8"/><path d="M18 33c3 3 9 3 12 0"/><path d="M18 25h3M27 25h3"/>',
    rof: '<path d="M8 35 10 13l8 9 6-13 6 13 8-9 2 22z"/><path d="M8 41h32"/>',
    bus: '<rect x="9" y="7" width="30" height="29" rx="5"/><path d="M9 21h30M17 7v14M31 7v14"/><circle cx="16" cy="40" r="3"/><circle cx="32" cy="40" r="3"/>',
    pferde: '<path d="M13 40V23a11 11 0 0 1 22 0v17"/><path d="M8 40h10M30 40h10"/><path d="M16 27h0M32 27h0M18 17h0M30 17h0"/>',
    bombe: '<circle cx="21" cy="29" r="13"/><path d="M30 20l5-5"/><path d="M36 8v4M40 12h4M39 6l-2 2"/>',
    maexchen: '<rect x="8" y="8" width="32" height="32" rx="7"/><path d="M17 17h0M31 17h0M24 24h0M17 31h0M31 31h0"/>',
    hot: '<path d="M16 38V10M9 17l7-7 7 7M32 10v28M25 31l7 7 7-7"/>',
    spion: '<path d="M7 21h34M13 21l4-12h14l4 12"/><circle cx="16" cy="32" r="6"/><circle cx="32" cy="32" r="6"/><path d="M22 31c1-1 3-1 4 0"/>',
    rad: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="3"/><path d="M24 7v14M24 27v14M7 24h14M27 24h14M12 12l10 10M26 26l10 10M36 12 26 22M22 26 12 36"/>',
    paranoia: '<circle cx="24" cy="24" r="17"/><path d="M13 27h22"/><path d="M17 24v6M22 24v6M27 24v6M32 24v6"/><path d="M16 17h3M29 17h3"/>',
    reaktion: '<path d="M27 4 11 27h11l-3 17 18-24H26z"/>',
    pyramide: '<path d="M24 7 42 39H6z"/><path d="M12 29h24M18 19h12"/>',
    schaetzen: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/><path d="M24 24 40 8M34 8h6v6"/>',
    stirn: '<path d="M16 17a8 8 0 1 1 11 7c-2 1-3 3-3 6v2"/><path d="M24 39h0"/>',
    roulette: '<path d="M13 10h22l-3 30H16z"/><path d="M19 20l10 10M29 20 19 30"/>',
    saufjack: '<rect x="6" y="11" width="20" height="28" rx="3" transform="rotate(-10 16 25)"/><rect x="22" y="9" width="20" height="28" rx="3" transform="rotate(8 32 23)"/><path d="M32 18c3 3 4 5 0 9-4-4-3-6 0-9z"/>',
    songquiz: '<path d="M18 36V11l22-5v25"/><circle cx="12" cy="36" r="6"/><circle cx="34" cy="31" r="6"/><path d="M18 18l22-5"/>',
    phones: '<rect x="6" y="12" width="16" height="28" rx="3"/><rect x="26" y="8" width="16" height="28" rx="3"/><path d="M13 35h2M33 31h2"/>',
    beer: '<path d="M12 14h20v24a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"/><path d="M32 19h4a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4"/><path d="M12 14c0-4 3-6 6-6 1-2 3-3 5-3s5 2 5 4c3 0 4 2 4 5"/><path d="M18 22v12M26 22v12"/>',
    info: '<circle cx="24" cy="24" r="17"/><path d="M24 22v11M24 15h0"/>',
    dice: '<rect x="8" y="8" width="32" height="32" rx="7"/><path d="M17 17h0M31 31h0M24 24h0"/>',
    receipt: '<path d="M11 5h26v38l-4-3-4 3-5-3-5 3-4-3-4 3z"/><path d="M17 15h14M17 22h14M17 29h8"/>',
  };
  const icon = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[id] || IC.dice}</svg>`;

  // ---------- Start ----------
  function nativeSetup() {
    if (!NATIVE) return;
    try {
      if (PL.StatusBar) {
        PL.StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
        PL.StatusBar.setBackgroundColor({ color: '#F3EAD8' }).catch(() => {});
        PL.StatusBar.setStyle({ style: 'LIGHT' }).catch(() => {});
      }
    } catch (e) { /* egal */ }
    if (PL.App) PL.App.addListener('appUrlOpen', e => { if (e && e.url && e.url.startsWith('pegel://callback')) spotifyReturn(e.url); });
    if (PL.App) PL.App.addListener('backButton', () => {
      if (modalOpen) return closeModal();
      if (screen === 'game') return quitGame();
      if (screen === 'online') return online.leave();
      if (screen !== 'home') return renderHome();
      PL.App.exitApp();
    });
  }
  nativeSetup();
  const online = window.PegelOnline({ $, esc, app, store, sheet, closeModal, toast, vib, beep, icon, rnd, memBag, PL, native: NATIVE, fit: fitWord,
    haerte: () => haerte, home: renderHome, setScreen: s => { screen = s; }, game: id => GAMES.find(g => g.id === id) });
  renderHome();
  if (!NATIVE && /[?&](code|error)=/.test(location.search) && store.get('spv', null)) { const u = location.href; history.replaceState(null, '', location.pathname); spotifyReturn(u); }
  if (!store.get('seen18', false)) {
    sheet(`<div class="sheet-hero" style="--c1:#D63A2B;--fg:#FFF7EA"><span class="stamp" style="color:#FFF7EA;border-color:#FFF7EA;font-size:34px">18+</span><div><small>Kurz vorab</small><h2>Nur ab 18</h2></div></div>
      <div class="sheet-body"><ol><li>Pegel ist ein Trinkspiel für Erwachsene. Fragen und Aufgaben sind teilweise <b>spicy</b>.</li>
      <li>Jeder darf jederzeit aussteigen oder Wasser trinken. Danach fährt keiner mehr Auto.</li></ol>
      <button class="big" data-close>Ich bin 18+ – los</button></div>`, ['#ff5fa2', '#7c5cff']);
    store.set('seen18', true);
    const zu = modalOpen; modalOpen = () => { zu(); online.boot(); }; // erst 18+, dann Raum
  } else online.boot();
})();
