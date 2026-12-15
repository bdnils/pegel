/* Pegel – Jeder am eigenen Handy.
   Ein Handy macht einen Raum auf, die anderen kommen per QR-Code oder Raumcode dazu.
   Die Karten kommen vom Handy des Gastgebers, der Server (server/) verteilt nur und hält Geheimes zurück. */
'use strict';

/* ---------- QR-Code: feste Größe (Version 3, Fehlerkorrektur L, bis 53 Zeichen) ---------- */
function qrSvg(text) {
  const data = [...new TextEncoder().encode(text)], N = 29, CAP = 55, EC = 15;
  if (data.length > 53) return '';
  const bits = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); };
  put(4, 4); put(data.length, 8); data.forEach(b => put(b, 8)); put(0, 4);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join('').padEnd(8, '0'), 2));
  for (let p = 0xEC; cw.length < CAP; p ^= 0xEC ^ 0x11) cw.push(p);
  const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 0x11D : 0); } return r; };
  let gen = [1]; for (let i = 0, a = 1; i < EC; i++, a = mul(a, 2)) { const g = gen.concat(0); gen.forEach((c, j) => { g[j + 1] ^= mul(c, a); }); gen = g; }
  const rem = cw.concat(Array(EC).fill(0)); for (let i = 0; i < CAP; i++) { const f = rem[i]; if (f) gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); }); }
  const all = cw.concat(rem.slice(CAP));
  const m = Array.from({ length: N }, () => Array(N).fill(null)); // m[y][x]
  const finder = (cx, cy) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)), X = cx + x, Y = cy + y; if (X >= 0 && Y >= 0 && X < N && Y < N) m[Y][X] = d !== 2 && d !== 4 ? 1 : 0; } };
  finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) m[22 + y][22 + x] = Math.max(Math.abs(x), Math.abs(y)) !== 1 ? 1 : 0;
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = i % 2 ? 0 : 1;
  const F = 0x77C4, b = i => F >> i & 1; // Formatinfo für L, Maske 0
  for (let i = 0; i < 6; i++) m[i][8] = b(i);
  m[7][8] = b(6); m[8][8] = b(7); m[8][7] = b(8); for (let i = 9; i < 15; i++) m[8][14 - i] = b(i);
  for (let i = 0; i < 8; i++) m[8][N - 1 - i] = b(i);
  for (let i = 8; i < 15; i++) m[N - 15 + i][8] = b(i);
  m[N - 8][8] = 1;
  let k = 0;
  for (let r = N - 1; r > 0; r -= 2) {
    if (r === 6) r = 5;
    for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) {
      const x = r - j, y = (r + 1) & 2 ? v : N - 1 - v;
      if (m[y][x] === null) { const bit = k < all.length * 8 ? all[k >> 3] >> (7 - (k & 7)) & 1 : 0; k++; m[y][x] = bit ^ ((x + y) % 2 === 0 ? 1 : 0); }
    }
  }
  let d = ''; m.forEach((row, y) => row.forEach((v, x) => { if (v) d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="-3 -3 ${N + 6} ${N + 6}" shape-rendering="crispEdges" role="img" aria-label="QR-Code zum Raum"><path fill="#fff" d="M-3-3h${N + 6}v${N + 6}h-${N + 6}z"/><path fill="#000" d="${d}"/></svg>`;
}

/* ---------- Zahlen der Schätzfragen ---------- */
/** „1.234,5“ → 1234.5 */
function zahl(s) {
  s = String(s).trim().replace(/\s/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
}
/** Lösungstext → { lo, hi, unit }. Bei „40 bis 300 Millionen“ zählt alles dazwischen als Treffer. */
function loesung(t) {
  const s = t.replace(/\(.*?\)/g, '').replace(/\b1 zu /, '').replace(/, (?=[a-zäöü]).*$/, '');
  const Z = '\\d+(?:\\.\\d{3})*(?:,\\d+)?', m = s.match(new RegExp(`(${Z})(?: bis (${Z}))?`));
  if (!m) return null;
  const lo = zahl(m[1]), hi = m[2] ? zahl(m[2]) : lo;
  return { lo, hi, unit: s.slice(m.index + m[0].length).trim() };
}

window.PegelOnline = function (C) {
  const { $, esc, app, store, sheet, closeModal, toast, vib, beep, icon, rnd } = C;
  const WS = store.get('ws', 'wss://pegel.timecraften.de/ws');
  const PAGE = C.native ? 'https://bdnils.github.io/pegel/app/' : location.origin + location.pathname;
  const ERR = {
    no_room: 'Den Raum gibt es nicht. Stimmt der Code?', full: 'Der Raum ist voll.', name_taken: 'Den Namen hat schon jemand.', name_empty: 'Gib einen Namen ein.',
    slow_down: 'Zu viele Versuche. Warte kurz und probier es nochmal.', busy: 'Gerade sind zu viele Räume offen. Probier es später nochmal.', gone: 'Der Raum ist nicht mehr da.',
  };
  const MODES = [
    { id: 'wwe', min: 2, n: 'Wer würde eher', d: 'Alle stimmen geheim ab.' },
    { id: 'nie', min: 2, n: 'Ich hab noch nie', d: 'Alle antworten gleichzeitig.' },
    { id: 'schaetzen', min: 2, n: 'Schätzfragen', d: 'Jeder tippt seine Zahl.' },
    { id: 'spion', min: 3, n: 'Spion', d: 'Wort aufs eigene Handy.' },
    { id: 'paranoia', min: 3, n: 'Paranoia', d: 'Geheime Frage an einen.' },
  ];
  const deck = { wwe: C.memBag(WWE, 'wwe'), nie: C.memBag(NIE, 'nie'), schaetzen: C.memBag(SCHAETZ, 'schaetz'), spion: C.memBag(SPION, 'spion'), paranoia: C.memBag(PARANOIA, 'paranoia') };

  let ws = null, S = null, me = null /* {code, token} */, on = false, tries = 0, retry = null, sig = '', lock = null, hello = null;

  // ---------- Verbindung ----------
  function connect(first) {
    clearTimeout(retry); hello = first;
    if (ws) { ws.onclose = ws.onmessage = null; ws.close(); }
    const w = ws = new WebSocket(WS); let opened = false;
    const late = setTimeout(() => w.close(), 8000);
    w.onopen = () => { opened = true; clearTimeout(late); w.send(JSON.stringify(first)); };
    w.onmessage = e => { if (w !== ws) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } got(m); };
    w.onclose = () => {
      clearTimeout(late); if (w !== ws) return; ws = null;
      if (!on) { busy(false); if (hello) toast(opened ? 'Verbindung abgebrochen. Probier es nochmal.' : 'Der Pegel-Server ist nicht erreichbar. Habt ihr Internet?'); hello = null; return; }
      offline(true); tries++; retry = setTimeout(back, Math.min(10000, 600 * 2 ** Math.min(tries, 5)));
    };
  }
  const back = () => { if (on && me) connect({ t: 'rejoin', code: me.code, token: me.token }); };
  const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
  function got(m) {
    if (m.t === 'welcome') {
      me = { code: m.code, token: m.token }; store.set('room', { ...me, at: Date.now() });
      hello = null; tries = 0; offline(false);
      if (!on) { on = true; sig = ''; C.setScreen('online'); closeModal(); awake(); }
    } else if (m.t === 'state') { S = m; render(); }
    else if (m.t === 'err') {
      const was = on || (hello && hello.t === 'rejoin'); hello = null;
      if (was && m.why === 'slow_down') { toast(ERR.slow_down); if (on) { const w = ws; ws = null; w.onclose = null; w.close(); retry = setTimeout(back, 12000); } return; }
      if (was) return end(ERR.gone);
      busy(false); toast(ERR[m.why] || 'Das hat nicht geklappt.');
    } else if (m.t === 'bye') end('Du wurdest aus dem Raum geworfen. Trink einen auf den Schock.');
  }
  function end(msg) {
    on = false; me = null; S = null; hello = null; clearTimeout(retry); store.set('room', null);
    if (ws) { const w = ws; ws = null; w.onclose = null; w.close(); }
    if (lock) { lock.release().catch(() => {}); lock = null; }
    closeModal(); C.home(); if (msg) toast(msg);
  }
  // Bildschirm anlassen, sonst trennt das Handy die Verbindung
  async function awake() { try { if (on && navigator.wakeLock && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); } catch (e) { /* geht halt nicht */ } }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !on) return;
    awake(); if (!ws || ws.readyState > 1) { tries = 0; back(); }
  });
  function offline(x) { const b = $('.onoff', app); if (b) b.hidden = !x; }

  // ---------- Einstieg ----------
  const name0 = () => store.get('myname', '');
  function busy(x) { document.querySelectorAll('.modal .big[data-go]').forEach(b => { b.disabled = x; b.textContent = x ? 'Verbinde …' : b.dataset.txt; }); }
  function form(joining, code = '') {
    const m = sheet(`<div class="sheet-hero ink" style="--c1:#62C6F0;--fg:#1C1A17">${icon('phones', 'hero-ic')}<div><small>${joining ? 'Raumcode vom Gastgeber' : 'Du bist der Gastgeber'}</small><h2>${joining ? 'Beitreten' : 'Raum aufmachen'}</h2></div></div>
      <div class="sheet-body"><form class="onform">
      ${joining ? `<label>Raumcode<input id="oc" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}"></label>` : ''}
      <label>Dein Name<input id="on" maxlength="16" autocomplete="off" enterkeyhint="go" value="${esc(name0())}"></label>
      <button class="big" data-go data-txt="${joining ? 'Rein da' : 'Los geht’s'}">${joining ? 'Rein da' : 'Los geht’s'}</button></form></div>`, ['#62C6F0', '#1C1A17']);
    const c = $('#oc', m), n = $('#on', m);
    $('form', m).onsubmit = e => {
      e.preventDefault(); const name = n.value.trim().replace(/\s+/g, ' ');
      if (c && c.value.trim().length !== 5) return toast('Der Raumcode hat 5 Zeichen.');
      if (!name) return toast(ERR.name_empty);
      store.set('myname', name); busy(true);
      connect(joining ? { t: 'join', code: c.value.trim().toUpperCase(), name } : { t: 'create', name, f: C.haerte() });
    };
    (c && !c.value ? c : n).focus();
  }
  function panel() {
    const r = store.get('room', null), old = r && Date.now() - r.at < 12 * 3600e3;
    return `<section class="panel onpanel"><div class="panel-h"><span>Jeder am eigenen Handy</span></div>
      <p>Einer macht auf, die anderen scannen den Code. Geheim abstimmen, ohne Rumgeben.</p>
      ${old ? `<button class="big" data-on="back">Zurück in Raum ${esc(r.code)}</button>` : ''}
      <div class="btns2"><button class="big${old ? ' ghost' : ''}" data-on="new">Aufmachen</button><button class="big ghost" data-on="join">Beitreten</button></div></section>`;
  }
  function click(a) {
    if (a === 'new') form(false); else if (a === 'join') form(true);
    else { const r = store.get('room', null); if (r) { me = r; toast('Verbinde …'); connect({ t: 'rejoin', code: r.code, token: r.token }); } }
  }
  function leave() {
    const m = sheet(`<div class="sheet-body"><h2 class="onq">Raum verlassen?</h2><button class="big" data-yes>Ja, raus hier</button><button class="big ghost" data-close>Bleiben</button></div>`, ['#F3EAD8', '#1C1A17']);
    $('[data-yes]', m).onclick = () => { send({ t: 'leave' }); end(); };
  }

  // ---------- Anzeige ----------
  const nm = id => { const p = S.players.find(x => x.id === id); return `<span class="name">${esc(p ? p.name : 'Weg')}</span>`; };
  const list = ids => ids.length < 2 ? ids.map(nm).join('') : ids.slice(0, -1).map(nm).join(', ') + ' und ' + nm(ids[ids.length - 1]);
  const sips = n => { const k = Math.max(1, Math.round(n * S.f)); return `<b>${k === 1 ? '1 Schluck' : k + ' Schlücke'}</b>`; };
  const isHost = () => S.you === S.host;
  const drinks = ids => ids.length === 1 ? (ids[0] === S.you ? 'Du trinkst' : nm(ids[0]) + ' trinkt') : list(ids) + ' trinken';

  function startMode(id) {
    const c = deck[id](), m = { t: 'start', game: id, text: c, f: C.haerte(), dbl: (id === 'wwe' || id === 'nie') && Math.random() < 0.14 };
    if (id === 'schaetzen') { const l = loesung(c[1]); Object.assign(m, { text: c[0], sol: c[1], lo: l.lo, hi: l.hi, unit: l.unit }); }
    send(m);
  }

  function render() {
    if (!on || !S) return;
    const r = S.round, g = r && MODES.find(x => x.id === r.game), gi = g && C.game(g.id);
    // Solange sich für mich nichts ändert, nur die Häkchen erneuern – sonst ginge Getipptes verloren
    const s = r ? [r.n, r.phase, r.mine, r.part, S.host, r.peeked, S.players.length].join() : 'lobby' + JSON.stringify([S.players, S.host]);
    if (s === sig) return status();
    const neu = !r || !sig.startsWith(r.n + ',' + r.phase + ','); sig = s;
    const col = gi ? gi.c : ['#62C6F0', '#1C1A17'];
    app.onclick = null;
    app.innerHTML = `<div class="game online ${col[1] === '#1C1A17' ? 'ink' : 'cream'}" style="--c1:${col[0]};--fg:${col[1]}">
      <div class="ghead"><button class="iconbtn" data-x aria-label="Raum verlassen">✕</button><div class="t">${icon(g ? g.id : 'phones')}<span>${g ? g.n : 'Raum ' + esc(S.code)}</span></div>${r && isHost() ? '<button class="iconbtn" data-lobby aria-label="Zur Spielauswahl">☰</button>' : `<span class="codetag">${r ? esc(S.code) : ''}</span>`}</div>
      <div class="onoff" hidden>Verbindung weg – ich versuche es weiter …</div>
      <div class="gbody"></div></div>`;
    $('[data-x]', app).onclick = leave;
    const lb = $('[data-lobby]', app); if (lb) lb.onclick = () => send({ t: 'lobby' });
    const body = $('.gbody', app);
    if (!r) lobby(body);
    else {
      VIEW[r.game](body, r);
      if (isHost()) hostBar(body, r, g);
      status();
      if (neu) { if (r.phase === 'result') { vib([80, 40, 80]); beep(990, 0.12, 0.1, 'sine'); } else vib(60); }
    }
  }
  function status() {
    const r = S.round, el = $('.odone', app); if (!r || !el) return;
    const need = r.game === 'paranoia' ? [r.first] : r.parts;
    const open = need.filter(id => !r.done.includes(id));
    el.innerHTML = open.length > 3 ? `${need.length - open.length} von ${need.length} fertig` : open.length ? `Es fehlt noch: ${list(open)}` : '';
    const nx = $('[data-next]', app); if (nx && r.game !== 'spion') nx.disabled = !r.done.length;
  }

  function lobby(body) {
    const url = PAGE + '?r=' + S.code, h = isHost();
    body.innerHTML = `<div class="scroll"><div class="onroom">${qrSvg(url)}<div><small>Raumcode</small><b class="bigcode">${esc(S.code)}</b><button class="mini" data-share>Link teilen</button></div></div>
      <div class="onplayers">${S.players.map(p => `<span class="chip ${p.on ? '' : 'off'}">${esc(p.name)}${p.id === S.host ? ' 👑' : ''}${h && p.id !== S.you ? `<button data-kick="${p.id}" aria-label="rauswerfen">✕</button>` : ''}</span>`).join('')}</div>
      ${h ? `<div class="q">Was spielt ihr?</div><div class="ongames">${MODES.map(m => { const n = S.players.filter(p => p.on).length, c = C.game(m.id).c; return `<button data-m="${m.id}" ${n < m.min ? 'disabled' : ''} style="--c1:${c[0]};--fg:${c[1]}">${icon(m.id)}<span><b>${m.n}</b><small>${n < m.min ? `ab ${m.min} Leuten` : m.d}</small></span></button>`; }).join('')}</div>`
        : `<div class="q">${nm(S.host)} sucht gleich ein Spiel aus.</div><div class="qsub">Lass die App offen. Schon mal anstoßen schadet nicht.</div>`}</div>`;
    body.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => startMode(b.dataset.m); });
    body.querySelectorAll('[data-kick]').forEach(b => { b.onclick = () => { if (b.dataset.sure) return send({ t: 'kick', id: +b.dataset.kick }); b.dataset.sure = 1; b.textContent = 'raus?'; }; });
    $('[data-share]', body).onclick = async () => {
      try {
        if (C.PL.Share) await C.PL.Share.share({ title: 'Pegel', text: 'Komm in unseren Pegel-Raum', url });
        else if (navigator.share) await navigator.share({ title: 'Pegel', url });
        else { await navigator.clipboard.writeText(url); toast('Link kopiert'); }
      } catch (e) { /* abgebrochen */ }
    };
  }
  function hostBar(body, r, g) {
    const end = r.phase === 'result', ask = r.phase === 'ask';
    const b = document.createElement('div'); b.className = 'btns' + (end ? '' : r.game === 'paranoia' ? ' one' : '');
    b.innerHTML = end ? '<button class="gb dark" data-lobby2>Anderes Spiel</button><button class="gb gold" data-new>Nächste Runde</button>'
      : `<button class="gb dark" data-new>Überspringen</button>${r.game === 'paranoia' ? '' : `<button class="gb ${r.game === 'spion' && ask ? 'gold' : ''}" data-next>${r.game === 'spion' && ask ? 'Abstimmen' : 'Aufdecken'}</button>`}`;
    body.appendChild(b);
    $('[data-new]', b).onclick = () => startMode(g.id);
    const n = $('[data-next]', b); if (n) n.onclick = () => send({ t: 'next' });
    const l = $('[data-lobby2]', b); if (l) l.onclick = () => send({ t: 'lobby' });
  }

  const card = (label, main, sub = '') => `<div class="tapzone" style="cursor:default"><div class="pop">${label}${main}${sub ? `<div class="csub">${sub}</div>` : ''}</div></div>`;
  const dblTag = r => r.dbl ? '<span class="label shot">Doppelt</span>' : '';
  const wait = '<div class="odone"></div>';
  function pickList(body, r, self) {
    const ids = r.parts.filter(id => self || id !== S.you);
    return `<div class="rlist onpick">${ids.map(id => `<button class="rrow" data-v="${id}">${esc((S.players.find(p => p.id === id) || { name: '?' }).name)}${id === S.you ? ' (ich)' : ''}<span>👉</span></button>`).join('')}</div>`;
  }
  const bindPick = body => body.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { body.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; }); send({ t: 'answer', v: +b.dataset.v }); }; });
  const sent = r => `<div class="qsub onsent">${r.part ? 'Abgeschickt ✓' : 'Du bist ab der nächsten Runde dabei.'}</div>`;
  /** [[Spieler, gewählter Spieler]] → [[gewählter, Anzahl]], meiste zuerst */
  const count = r => { const c = {}; r.answers.forEach(([, v]) => { c[v] = (c[v] || 0) + 1; }); return Object.entries(c).map(([id, n]) => [+id, n]).sort((a, b) => b[1] - a[1]); };
  const rows = x => `<div class="onres">${x.map(([l, v, hot]) => `<div class="${hot ? 'hot' : ''}"><span>${l}</span><span>${v}</span></div>`).join('')}</div>`;

  const VIEW = {
    wwe(body, r) {
      const q = card(dblTag(r) + '<div class="pre">Wer würde eher …</div>', `<div class="ctext sm">${esc(r.text)}?</div>`);
      if (r.phase === 'result') {
        const per = r.dbl ? 2 : 1;
        body.innerHTML = `<div class="scroll">${q}${rows(count(r).map(([id, n], i) => [nm(id), `${n} ${n === 1 ? 'Stimme' : 'Stimmen'} · ${sips(n * per)}`, i === 0]))}</div>`;
        return;
      }
      const open = r.part && r.mine == null;
      body.innerHTML = `<div class="scroll">${q}${open ? pickList(body, r, true) : sent(r)}</div>${wait}`; bindPick(body);
    },
    nie(body, r) {
      const q = card(dblTag(r) + '<div class="pre">Ich hab noch nie …</div>', `<div class="ctext sm">${esc(r.text)}.</div>`, `Wer schon: ${sips(r.dbl ? 4 : 2)}`);
      if (r.phase === 'result') {
        const ja = r.answers.filter(a => a[1]).map(a => a[0]), nein = r.answers.filter(a => !a[1]).map(a => a[0]);
        body.innerHTML = `<div class="scroll">${q}<div class="onsum">${ja.length ? `${drinks(ja)} ${sips(r.dbl ? 4 : 2)}.` : 'Keiner hat schon. Langweiler! Alle trinken ' + sips(1) + '.'}</div>${ja.length && nein.length ? `<div class="qsub">Unschuldig: ${list(nein)}</div>` : ''}</div>`;
        return;
      }
      const open = r.part && r.mine == null;
      body.innerHTML = `<div class="scroll">${q}${open ? '' : sent(r)}</div>${open ? '<div class="btns"><button class="gb" data-b="1">Hab ich schon</button><button class="gb" data-b="0">Noch nie</button></div>' : ''}${wait}`;
      body.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => send({ t: 'answer', v: b.dataset.b === '1' }); });
    },
    schaetzen(body, r) {
      const q = card('<span class="label">Schätzt mal</span>', `<div class="ctext sm">${esc(r.text)}</div>`, r.phase === 'result' ? `Lösung: <b>${esc(r.sol)}</b>` : '');
      const fmt = v => v.toLocaleString('de-DE', { maximumFractionDigits: 6 }) + (r.unit ? ' ' + esc(r.unit) : '');
      if (r.phase === 'result') {
        const a = r.answers.map(([id, v]) => ({ id, v, d: v < r.lo ? r.lo - v : v > r.hi ? v - r.hi : 0 })).sort((x, y) => x.d - y.d);
        const best = a[0].d, worst = a[a.length - 1].d, w = a.filter(x => x.d === worst).map(x => x.id), b = a.filter(x => x.d === best).map(x => x.id);
        const exact = best === 0 ? r.parts.filter(id => !b.includes(id)) : [];
        const txt = worst === best ? (best === 0 ? 'Alle richtig! Verteilt jeder ' + sips(2) + '.' : 'Alle gleich weit weg. Alle trinken ' + sips(2) + '.')
          : `${drinks(w)} ${sips(4)}.<br>${b.length === 1 ? (b[0] === S.you ? 'Du verteilst' : nm(b[0]) + ' verteilt') : list(b) + ' verteilen je'} ${sips(3)}.${exact.length ? `<br>Volltreffer! Alle anderen trinken dazu ${sips(2)}.` : ''}`;
        body.innerHTML = `<div class="scroll">${q}<div class="onsum">${txt}</div>${rows(a.map((x, i) => [nm(x.id), fmt(x.v), i === 0]))}</div>`;
        return;
      }
      const open = r.part && r.mine == null;
      body.innerHTML = `<div class="scroll">${q}${open ? `<form class="onguess"><input inputmode="decimal" autocomplete="off" enterkeyhint="send" placeholder="Deine Zahl">${r.unit ? `<span>${esc(r.unit)}</span>` : ''}<button class="gb gold">Ab damit</button></form>` : sent(r) + (r.mine != null ? `<div class="qsub">Dein Tipp: ${fmt(r.mine)}</div>` : '')}</div>${wait}`;
      const f = $('form', body); if (f) f.onsubmit = e => { e.preventDefault(); const v = zahl($('input', f).value); if (Number.isNaN(v)) return toast('Nur eine Zahl, zum Beispiel 1.250 oder 3,5'); if (Math.abs(v) >= 1e15) return toast('So viel ist es dann doch nicht.'); send({ t: 'answer', v }); };
    },
    spion(body, r) {
      const sp = r.nspies > 1 ? 'Einige' : 'Einer';
      if (r.phase === 'ask') {
        body.innerHTML = !r.part ? `<div class="scroll">${sent(r)}</div>` : `<div class="tapzone peekz"><div class="pop"><div class="hid"><div class="bomb">🤫</div><div class="ctext sm">Gedrückt halten, um deine Rolle zu sehen</div></div>
          <div class="shown">${r.spy ? '<div class="bomb">🕵️</div><div class="ctext">Du bist der <span class="name">Spion</span>!</div><div class="csub">Hör gut zu und bluff dich durch.</div>'
            : `<span class="label">Das Wort</span><div class="ctext" style="font-size:${C.fit(r.text)}px">${esc(r.text)}</div><div class="csub">${sp} von euch kenn${r.nspies > 1 ? 'en' : 't'} es nicht.</div>`}</div></div></div>
          <div class="qsub">${nm(r.first)} fängt an. Reihum sagt jeder <b>ein Wort</b> dazu, zwei Runden. Dann startet ${isHost() ? 'du' : nm(S.host)} die Abstimmung.</div>`.replace('startet du', 'startest du');
        const z = $('.peekz', body);
        if (z) { const s = x => () => z.classList.toggle('show', x); z.onpointerdown = s(true); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => z.addEventListener(e, s(false))); z.oncontextmenu = e => e.preventDefault(); }
        return;
      }
      if (r.phase === 'vote') {
        body.innerHTML = `<div class="scroll"><div class="q">Wer ist der Spion?</div>${r.part && r.mine == null ? pickList(body, r, false) : sent(r)}</div>${wait}`; bindPick(body); return;
      }
      const c = count(r), top = c.filter(x => x[1] === c[0][1]), hit = top.length === 1 && r.spies.includes(top[0][0]), many = r.spies.length > 1;
      body.innerHTML = `<div class="scroll">${card(`<span class="label ${hit ? 'rule' : 'shot'}">${hit ? 'Erwischt!' : top.length > 1 ? 'Unentschieden!' : 'Falscher Verdacht!'}</span>`, `<div class="ctext sm">Spion${many ? 'e waren' : ' war'} ${list(r.spies)}</div>`, `Das Wort: <b>${esc(r.text)}</b>`)}
        <div class="onsum">${hit ? `${drinks([top[0][0]])} ${sips(4)}.` : `${many ? 'Die Spione verteilen je' : 'Der Spion verteilt'} ${sips(5)}, alle anderen trinken ${sips(3)}.`}</div>
        ${rows(c.map(([id, n], i) => [nm(id), `${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`, i === 0]))}</div>`;
    },
    paranoia(body, r) {
      const mine = r.first === S.you;
      if (r.phase !== 'result') {
        body.innerHTML = mine ? `<div class="scroll">${card('<span class="label rule">Geheim, nur für dich</span>', `<div class="ctext sm">${esc(r.text)}</div>`, 'Tipp an, wen du meinst. Alle sehen den Namen, aber nicht die Frage.')}${pickList(body, r, false)}</div>`
          : `${card('<div class="bomb">🤐</div>', `<div class="ctext sm">${nm(r.first)} liest gerade eine geheime Frage …</div>`, 'Die Antwort ist einer von euch.')}`;
        bindPick(body); return;
      }
      const t = r.target, ich = t === S.you, offen = r.heads || r.text;
      body.innerHTML = `<div class="scroll">${card(`<span class="label ${r.heads ? 'shot' : ''}">${r.heads ? 'Kopf: Frage wird verraten' : 'Zahl: bleibt geheim'}</span>`, `<div class="ctext sm">${nm(r.first)} hat ${ich ? '<span class="name">dich</span>' : nm(t)} genannt.</div>`,
        offen ? `„${esc(r.text)}“` : 'Was wohl die Frage war?')}
        <div class="onsum">${r.heads ? `${drinks([t])} ${sips(2)}.` : r.peeked ? `${ich ? 'Du hast' : nm(t) + ' hat'} ${sips(3)} getrunken und kennt die Frage.`.replace('Du hast', 'Du hast').replace('getrunken und kennt', ich ? 'getrunken und kennst' : 'getrunken und kennt')
          : ich ? `Trink ${sips(3)} und du erfährst die Frage.` : `${nm(t)} darf ${sips(3)} trinken, um sie zu erfahren.`}</div>
        ${ich && !r.heads && !r.peeked ? '<div class="btns one"><button class="gb" data-peek>Getrunken – Frage zeigen</button></div>' : ''}</div>`;
      const p = $('[data-peek]', body); if (p) p.onclick = () => send({ t: 'peek' });
    },
  };

  // Über den QR-Code gekommen?
  const q = new URLSearchParams(location.search).get('r');
  function boot() {
    if (!q || !/^[A-Za-z0-9]{5}$/.test(q)) return;
    history.replaceState(null, '', location.pathname);
    const r = store.get('room', null);
    if (r && r.code === q.toUpperCase()) click('back'); else form(true, q.toUpperCase());
  }
  return { panel, click, leave, boot };
};
