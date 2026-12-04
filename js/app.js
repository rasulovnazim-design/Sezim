/* =====================================================================
   SEZIM AIR: game logic
   All words live in js/content.js. You should not need to edit this file
   to change questions, notes or labels.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.SEZIM_CONTENT;
  var appRoot = document.getElementById('app');
  if (!C || !C.flights || !C.ui || !C.cities) {
    if (appRoot) {
      appRoot.innerHTML = '<p class="noscript">js/content.js could not be read. Check it for a missing comma or quote.</p>';
    }
    return;
  }

  const app = appRoot;
  const layer = document.getElementById('layer');
  const toastEl = document.getElementById('toast');

  const N = C.flights.length;
  const PASS = Number(C.passMark) || 4;
  const KEY = 'sezim-air:v1';
  const MAX_ANSWER = 1500;
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  const pad = (n) => String(n).padStart(2, '0');
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  const isISO = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  function fmtDate(iso) {
    if (!isISO(iso)) return '';
    const p = iso.split('-');
    return p[2] + '.' + p[1] + '.' + p[0];
  }
  function stampDate(iso) {
    if (!isISO(iso)) return '';
    const p = iso.split('-').map(Number);
    const months = (C.ui[state.lang] && C.ui[state.lang].months) || C.ui.ru.months || [];
    const m = months[p[1] - 1] || pad(p[1]);
    return pad(p[2]) + ' ' + String(m).toUpperCase() + ' ' + p[0];
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ------------------------------------------------------------------
     Saving (localStorage, with safe fallbacks)
     ------------------------------------------------------------------ */
  const storage = {
    ok: true,
    load() {
      let raw = null;
      try {
        raw = window.localStorage.getItem(KEY);
      } catch (e) {
        this.ok = false;
        return null;
      }
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null; // corrupted save: start fresh
      }
    },
    save(data) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(data));
        this.ok = true;
      } catch (e) {
        this.ok = false;
      }
    }
  };

  function defaults() {
    return {
      v: 1,
      lang: 'ru',
      sound: false,
      briefed: false,
      revealSeen: false,
      issuedAt: todayISO(),
      completedAt: null,
      unlocked: 1,
      planeAt: 0,
      best: new Array(N).fill(null),
      answers: new Array(N).fill(''),
      opened: new Array(N).fill(false),
      sent: new Array(N).fill(false),
      stamps: new Array(N).fill(null)
    };
  }

  function sanitize(raw) {
    const s = defaults();
    if (!raw || typeof raw !== 'object') return s;
    if (raw.lang === 'ru' || raw.lang === 'en') s.lang = raw.lang;
    s.sound = raw.sound === true;
    s.briefed = raw.briefed === true;
    s.revealSeen = raw.revealSeen === true;
    if (isISO(raw.issuedAt)) s.issuedAt = raw.issuedAt;
    for (let i = 0; i < N; i++) {
      const b = Array.isArray(raw.best) ? raw.best[i] : null;
      if (Number.isInteger(b) && b >= 0 && b <= qTotal(i)) s.best[i] = b;
      const ans = Array.isArray(raw.answers) ? raw.answers[i] : '';
      if (typeof ans === 'string') s.answers[i] = ans.slice(0, MAX_ANSWER);
      const st = Array.isArray(raw.stamps) ? raw.stamps[i] : null;
      if (isISO(st)) s.stamps[i] = st;
      s.opened[i] = Array.isArray(raw.opened) && raw.opened[i] === true;
      s.sent[i] = Array.isArray(raw.sent) && raw.sent[i] === true;
    }
    if (s.revealSeen) s.opened[N - 1] = true;
    // Stamps must form an unbroken run from the first flight.
    let run = 0;
    while (run < N && s.stamps[run]) run++;
    for (let i = run; i < N; i++) s.stamps[i] = null;
    for (let i = 0; i < run; i++) if (s.best[i] == null) s.best[i] = Math.min(PASS, qTotal(i));
    // A flight is only finished once its note has been opened and her
    // answer to the note's question has been sent.
    let done = 0;
    while (done < run && s.opened[done] && s.sent[done]) done++;
    for (let i = done + 1; i < N; i++) { s.stamps[i] = null; s.opened[i] = false; s.sent[i] = false; }
    s.unlocked = Math.min(N, done + 1);
    s.planeAt = Number.isInteger(raw.planeAt) ? Math.max(0, Math.min(done, raw.planeAt)) : 0;
    if (done === N) {
      s.completedAt = isISO(raw.completedAt) ? raw.completedAt : s.stamps[N - 1];
    } else if (!(done === N - 1 && s.stamps[N - 1])) {
      // Keep the reveal as seen only while she still has the last answer to send.
      s.revealSeen = false;
    }
    return s;
  }

  function qTotal(f) { return C.flights[f].questions.length; }

  let state = sanitize(storage.load());
  const save = () => storage.save(state);
  save();

  /* ------------------------------------------------------------------
     Language
     ------------------------------------------------------------------ */
  function L(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] != null ? obj[state.lang] : (obj.ru != null ? obj.ru : '');
  }
  function t(key, vars) {
    let s = C.ui[state.lang] && C.ui[state.lang][key];
    if (s == null) s = C.ui.ru[key];
    if (s == null) return key;
    if (vars) s = String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }
  const T = (key, vars) => esc(t(key, vars));

  /* ------------------------------------------------------------------
     Progress helpers
     ------------------------------------------------------------------ */
  const from = (f) => C.cities[f];
  const to = (f) => C.cities[f + 1];
  const passed = (f) => !!state.stamps[f];
  const opened = (f) => !!state.opened[f];
  const sent = (f) => !!state.sent[f];
  const complete = (f) => passed(f) && opened(f) && sent(f);
  // Flights finished in a row from the start: passed, note opened AND her
  // answer to the note's question sent.
  function passedCount() {
    let n = 0;
    while (n < N && complete(n)) n++;
    return n;
  }
  function markOpened(f) {
    if (f == null || f < 0 || f >= N || !passed(f) || state.opened[f]) return;
    state.opened[f] = true;
    state.unlocked = Math.min(N, passedCount() + 1);
    if (passedCount() === N && !state.completedAt) state.completedAt = todayISO();
    save();
  }
  function markSent(f) {
    if (f == null || f < 0 || f >= N || !passed(f) || state.sent[f]) return;
    state.opened[f] = true;
    state.sent[f] = true;
    state.unlocked = Math.min(N, passedCount() + 1);
    if (passedCount() === N && !state.completedAt) state.completedAt = todayISO();
    save();
  }
  const readyForManifest = () => passedCount() >= N - 1 && passed(N - 1);
  const allDone = () => passedCount() === N;
  function starsFor(score, total) {
    if (score == null || score < PASS) return 0;
    if (score >= total) return 3;
    if (score >= total - 1) return 2;
    return 1;
  }
  function totalStars() {
    let s = 0;
    for (let i = 0; i < N; i++) if (passed(i)) s += starsFor(state.best[i], qTotal(i));
    return s;
  }

  /* ------------------------------------------------------------------
     Sound (Web Audio, generated on the fly, off by default)
     ------------------------------------------------------------------ */
  const Sound = {
    ctx: null,
    get() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { this.ctx = new AC(); } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended' && this.ctx.resume) {
        try { this.ctx.resume(); } catch (e) { /* ignore */ }
      }
      return this.ctx;
    },
    tone(c, freq, at, dur, type, vol) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(at);
      o.stop(at + dur + 0.05);
    },
    thump(c, at) {
      const len = Math.floor(c.sampleRate * 0.16);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = c.createBufferSource();
      src.buffer = buf;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 700;
      const g = c.createGain();
      g.gain.value = 0.55;
      src.connect(lp);
      lp.connect(g);
      g.connect(c.destination);
      src.start(at);
      this.tone(c, 90, at, 0.18, 'sine', 0.25);
    },
    play(name) {
      if (!state.sound) return;
      try {
        const c = this.get();
        if (!c) return;
        const t0 = c.currentTime + 0.02;
        switch (name) {
          case 'correct':
            this.tone(c, 784, t0, 0.2, 'sine', 0.09);
            this.tone(c, 1046.5, t0 + 0.09, 0.32, 'sine', 0.09);
            break;
          case 'wrong':
            this.tone(c, 233, t0, 0.26, 'triangle', 0.1);
            this.tone(c, 196, t0 + 0.12, 0.32, 'triangle', 0.09);
            break;
          case 'chime': // the cabin "ding-dong"
            this.tone(c, 659.3, t0, 1.2, 'sine', 0.13);
            this.tone(c, 523.3, t0 + 0.5, 1.5, 'sine', 0.13);
            break;
          case 'stamp':
            this.thump(c, t0);
            break;
          case 'tick':
            this.tone(c, 1318.5, t0, 0.07, 'square', 0.025);
            break;
          case 'reveal':
            [523.3, 659.3, 784, 1046.5].forEach((f, k) => this.tone(c, f, t0 + k * 0.13, 0.9, 'sine', 0.08));
            break;
          default:
            break;
        }
      } catch (e) { /* sound is optional */ }
    }
  };

  /* ------------------------------------------------------------------
     Timers (cleared on every screen change)
     ------------------------------------------------------------------ */
  let timers = [];
  let rafId = 0;
  function later(ms, fn) { const id = setTimeout(fn, ms); timers.push(id); return id; }
  function every(ms, fn) { const id = setInterval(fn, ms); timers.push(id); return id; }
  function clearTimers() {
    timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
    timers = [];
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ------------------------------------------------------------------
     Graphics
     ------------------------------------------------------------------ */
  const PLANE = 'M21.5 12c0 .8-.9 1.3-2 1.3h-5.2L9.6 20.6H7.7l2.6-7.3H5.6l-1.6 2.3H2.6l1-3.6-1-3.6h1.4l1.6 2.3h4.7L7.7 3.4h1.9l4.7 7.3h5.2c1.1 0 2 .5 2 1.3z';

  const ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cross: '<path d="M7 7l10 10M17 7L7 17"/>',
    send: '<path d="M21 3L3 10.5l7 2.5 2.5 7L21 3z"/><path d="M10 13l4.5-4.5"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  function logoSVG() {
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="24" r="23" fill="#163F45"/>' +
      '<circle cx="20.5" cy="22.5" r="6.5" fill="#E0894C"/>' +
      '<path d="M2.83 33 L15 21.5 L20 26.5 L27 17.5 L45.17 33 A23 23 0 0 1 2.83 33 Z" fill="#FBF7F0"/>' +
      '<path d="M27 17.5 L30.6 20.6 L28.4 20.2 L26.6 22.4 L24.9 20.3 Z" fill="#163F45" opacity=".16"/>' +
      '<path d="M5 37 L43 37 A23 23 0 0 1 5 37 Z" fill="#2F6E73"/>' +
      '<path d="M9.5 15 C16.5 8.5 30 8 38.5 13" fill="none" stroke="#E6C987" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="24" r="21.6" fill="none" stroke="#E6C987" stroke-width=".9" opacity=".55"/>' +
      '</svg>';
  }
  const brandHTML = () => '<div class="brand">' + logoSVG() + '<span class="brand-name">Sezim <i>Air</i></span></div>';

  function wingsSVG(cls) {
    const feathers =
      '<path d="M108 27 C135 15 170 9 197 11 C182 21 150 29 108 34 Z"/>' +
      '<path d="M108 35 C133 27 162 24 186 26 C170 33 142 38 108 41 Z"/>' +
      '<path d="M108 42 C130 37 152 36 172 39 C156 45 132 47 108 48 Z"/>' +
      '<path d="M108 49 C124 47 141 47 155 50 C142 55 124 56 108 54 Z"/>';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 200 70" aria-hidden="true" focusable="false">' +
      '<g fill="url(#gold)" stroke="#9C6F2A" stroke-width=".7">' + feathers +
      '<g transform="translate(200 0) scale(-1 1)">' + feathers + '</g></g>' +
      '<circle cx="100" cy="37" r="16" fill="url(#gold)" stroke="#9C6F2A" stroke-width="1"/>' +
      '<circle cx="100" cy="37" r="12.2" fill="none" stroke="#9C6F2A" stroke-width=".7" opacity=".7"/>' +
      '<text x="100" y="43.5" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="18" fill="#5C3D12">S</text>' +
      '</svg>';
  }

  function starsHTML(n) {
    const star = (on) => '<svg class="' + (on ? 's-on' : 's-off') + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
    return star(n >= 1) + star(n >= 2) + star(n >= 3);
  }

  function barcodeSVG(seed, w, h, cls) {
    let r = 7;
    for (let i = 0; i < seed.length; i++) r = (Math.imul(r, 31) + seed.charCodeAt(i)) >>> 0;
    let x = 0;
    let bars = '';
    while (x < w - 4) {
      r = (Math.imul(r, 1103515245) + 12345) >>> 0;
      const bw = 1 + ((r >>> 16) % 3);
      const gap = 1 + ((r >>> 9) % 3);
      bars += '<rect x="' + x + '" width="' + bw + '" height="' + h + '"/>';
      x += bw + gap;
    }
    return '<svg class="' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" fill="#2A2421" aria-hidden="true" focusable="false">' + bars + '</svg>';
  }

  /* Passport stamps: one ink colour and shape per arrival city. */
  const STAMP_STYLE = [
    { shape: 'circle', color: '#34509A' },
    { shape: 'rect', color: '#B23A3A' },
    { shape: 'oval', color: '#1E7566' },
    { shape: 'octagon', color: '#2B63A8' },
    { shape: 'circle', color: '#7A3E8F' },
    { shape: 'rect', color: '#B5552A' }
  ];
  const STAMP_ROT = [-7, 5, -3, 8, -6, 4];
  let uid = 0;

  function stampSVG(f, iso) {
    const st = STAMP_STYLE[f % STAMP_STYLE.length];
    const city = to(f);
    const name = esc(L(city).toUpperCase());
    const code = esc(city.code);
    const date = esc(stampDate(iso));
    const arr = T('arrival');
    const c = st.color;
    const id = 'stp' + (++uid);
    const txt = (x, y, size, content, extra) =>
      '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" ' + (extra || '') + '>' + content + '</text>';
    let body = '';

    if (st.shape === 'circle') {
      body =
        '<circle cx="60" cy="60" r="55" fill="none" stroke="' + c + '" stroke-width="3.2"/>' +
        '<circle cx="60" cy="60" r="43.5" fill="none" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path id="' + id + 't" d="M13.5 60 A46.5 46.5 0 0 1 106.5 60" fill="none"/>' +
        '<path id="' + id + 'b" d="M8.6 60 A51.4 51.4 0 0 0 111.4 60" fill="none"/>' +
        '<text font-size="10.5" font-weight="700" letter-spacing="2" text-anchor="middle" class="st-sans">' +
        '<textPath href="#' + id + 't" xlink:href="#' + id + 't" startOffset="50%">' + name + '</textPath></text>' +
        '<text font-size="8" letter-spacing="1.6" text-anchor="middle" class="st-mono">' +
        '<textPath href="#' + id + 'b" xlink:href="#' + id + 'b" startOffset="50%">' + arr + '</textPath></text>' +
        '<path d="' + PLANE + '" transform="translate(51.5 30) scale(.72)"/>' +
        txt(60, 70, 23, code, 'font-weight="800" class="st-mono"') +
        txt(60, 85, 8.5, date, 'class="st-mono"');
    } else if (st.shape === 'rect') {
      body =
        '<rect x="7" y="17" width="106" height="86" rx="9" fill="none" stroke="' + c + '" stroke-width="3.2"/>' +
        '<rect x="13.5" y="23.5" width="93" height="73" rx="4" fill="none" stroke="' + c + '" stroke-width="1.2"/>' +
        txt(60, 37, 7.8, arr, 'letter-spacing="1.8" class="st-mono"') +
        txt(60, 53, 11, name, 'font-weight="700" letter-spacing="1.2" class="st-sans"') +
        '<line x1="22" y1="58" x2="98" y2="58" stroke="' + c + '" stroke-width="1"/>' +
        txt(60, 78, 22, code, 'font-weight="800" class="st-mono"') +
        txt(60, 91, 8.2, date, 'class="st-mono"');
    } else if (st.shape === 'oval') {
      body =
        '<ellipse cx="60" cy="60" rx="57" ry="41" fill="none" stroke="' + c + '" stroke-width="3.2"/>' +
        '<ellipse cx="60" cy="60" rx="49" ry="33" fill="none" stroke="' + c + '" stroke-width="1.2"/>' +
        txt(60, 41, 7.5, arr, 'letter-spacing="1.8" class="st-mono"') +
        txt(60, 55, 11, name, 'font-weight="700" letter-spacing="1.2" class="st-sans"') +
        txt(60, 74, 20, code, 'font-weight="800" class="st-mono"') +
        txt(60, 86, 8, date, 'class="st-mono"');
    } else {
      const oct = (r) => {
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const a = (Math.PI / 8) + k * (Math.PI / 4);
          pts.push((60 + r * Math.cos(a)).toFixed(1) + ',' + (60 + r * Math.sin(a)).toFixed(1));
        }
        return pts.join(' ');
      };
      body =
        '<polygon points="' + oct(56) + '" fill="none" stroke="' + c + '" stroke-width="3.2"/>' +
        '<polygon points="' + oct(48) + '" fill="none" stroke="' + c + '" stroke-width="1.2"/>' +
        txt(60, 36, 7.8, arr, 'letter-spacing="1.8" class="st-mono"') +
        txt(60, 52, 11, name, 'font-weight="700" letter-spacing="1.2" class="st-sans"') +
        txt(60, 75, 22, code, 'font-weight="800" class="st-mono"') +
        txt(60, 89, 8.2, date, 'class="st-mono"');
    }
    return '<svg class="stamp" viewBox="0 0 120 120" role="img" aria-label="' + esc(L(city)) + ' ' + esc(fmtDate(iso)) + '">' +
      '<g filter="url(#ink)" fill="' + c + '" opacity=".92">' + body + '</g></svg>';
  }

  /* ------------------------------------------------------------------
     Route map geometry (a stylised map, not to scale)
     ------------------------------------------------------------------ */
  const MAP_PTS = [[30, 60], [66, 106], [148, 120], [196, 196], [248, 112], [318, 74], [298, 152]];
  const LABEL_ABOVE = [true, false, false, false, false, true, false];
  const GEO = (function () {
    const segs = [];
    for (let i = 0; i < MAP_PTS.length - 1; i++) {
      const p0 = MAP_PTS[i];
      const p1 = MAP_PTS[i + 1];
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy);
      let nx = -dy / len;
      let ny = dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const k = 0.2 * len;
      const seg = { p0: p0, c: [(p0[0] + p1[0]) / 2 + nx * k, (p0[1] + p1[1]) / 2 + ny * k], p1: p1 };
      let L2 = 0;
      let prev = p0;
      for (let s = 1; s <= 40; s++) {
        const pt = qPoint(seg, s / 40);
        L2 += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
        prev = pt;
      }
      seg.len = Math.ceil(L2);
      segs.push(seg);
    }
    return segs;
  })();
  function qPoint(s, t) {
    const u = 1 - t;
    return [u * u * s.p0[0] + 2 * u * t * s.c[0] + t * t * s.p1[0], u * u * s.p0[1] + 2 * u * t * s.c[1] + t * t * s.p1[1]];
  }
  function qAngle(s, t) {
    const dx = 2 * (1 - t) * (s.c[0] - s.p0[0]) + 2 * t * (s.p1[0] - s.c[0]);
    const dy = 2 * (1 - t) * (s.c[1] - s.p0[1]) + 2 * t * (s.p1[1] - s.c[1]);
    return Math.atan2(dy, dx) * 180 / Math.PI;
  }
  function planePose(k) {
    const seg = k < GEO.length ? GEO[k] : GEO[GEO.length - 1];
    const tt = k < GEO.length ? 0 : 1;
    const p = qPoint(seg, tt);
    return { x: p[0], y: p[1], a: qAngle(seg, tt) };
  }
  const planeTransform = (p) => 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + p.a.toFixed(1) + ')';

  function mapSVG(shownAt) {
    const pc = passedCount();
    const next = pc < N ? pc + 1 : -1;
    let s = '<svg class="route-map" viewBox="0 0 340 240" role="img" aria-label="' +
      esc(C.cities.map((c) => L(c)).join(' → ')) + '">';
    [44, 94, 144, 194].forEach((y) => { s += '<path class="grat" d="M-10 ' + y + ' Q170 ' + (y - 16) + ' 350 ' + y + '"/>'; });
    [70, 150, 230, 310].forEach((x) => { s += '<path class="grat" d="M' + x + ' -10 Q' + (x - 12) + ' 120 ' + x + ' 250"/>'; });
    s += '<g class="compass" transform="translate(26 208)"><circle r="12"/><path d="M0 -9 L3 0 L0 9 L-3 0 Z"/><text y="-15">N</text></g>';
    GEO.forEach((g, i) => {
      const d = 'M' + g.p0.join(' ') + ' Q' + g.c.map((v) => v.toFixed(1)).join(' ') + ' ' + g.p1.join(' ');
      s += '<path class="seg" d="' + d + '"/>';
      s += '<path class="seg-prog" data-seg="' + i + '" d="' + d + '" style="stroke-dasharray:' + g.len + ' ' + g.len +
        ';stroke-dashoffset:' + (i < shownAt ? 0 : g.len) + '"/>';
    });
    MAP_PTS.forEach((p, i) => {
      const city = C.cities[i];
      const cls = ['city'];
      if (i <= shownAt) cls.push('reached');
      if (i === next) cls.push('next');
      const above = LABEL_ABOVE[i];
      const codeY = above ? p[1] - 22 : p[1] + 20;
      const nameY = above ? p[1] - 10 : p[1] + 32;
      s += '<g class="' + cls.join(' ') + '" data-city="' + i + '">' +
        (i === next ? '<circle class="city-ring" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>' : '') +
        '<circle class="city-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>' +
        '<text class="city-code" x="' + p[0] + '" y="' + codeY + '" text-anchor="middle">' + esc(city.code) + '</text>' +
        '<text class="city-name" x="' + p[0] + '" y="' + nameY + '" text-anchor="middle">' + esc(L(city)) + '</text></g>';
    });
    s += '<g class="plane-g" transform="' + planeTransform(planePose(shownAt)) + '">' +
      '<path class="plane" d="' + PLANE + '" transform="scale(.9) translate(-12 -12)"/></g>';
    return s + '</svg>';
  }

  function animatePlane(fromIdx, toIdx) {
    const svg = app.querySelector('.route-map');
    const plane = svg && svg.querySelector('.plane-g');
    state.planeAt = toIdx;
    save();
    if (!plane) return;
    const finishSeg = (i) => {
      const prog = svg.querySelector('.seg-prog[data-seg="' + i + '"]');
      if (prog) prog.style.strokeDashoffset = '0';
      const city = svg.querySelector('[data-city="' + (i + 1) + '"]');
      if (city) city.classList.add('reached');
    };
    if (reduceMotion) {
      for (let i = fromIdx; i < toIdx; i++) finishSeg(i);
      plane.setAttribute('transform', planeTransform(planePose(toIdx)));
      return;
    }
    let seg = fromIdx;
    let start = null;
    const dur = 1500;
    const step = (ts) => {
      if (!plane.isConnected) return;
      if (start === null) start = ts;
      const raw = Math.min(1, (ts - start) / dur);
      const e = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const g = GEO[seg];
      const p = qPoint(g, e);
      plane.setAttribute('transform', planeTransform({ x: p[0], y: p[1], a: qAngle(g, e) }));
      const prog = svg.querySelector('.seg-prog[data-seg="' + seg + '"]');
      if (prog) prog.style.strokeDashoffset = String(g.len * (1 - e));
      if (raw < 1) {
        rafId = requestAnimationFrame(step);
        return;
      }
      finishSeg(seg);
      seg++;
      if (seg < toIdx) {
        start = null;
        rafId = requestAnimationFrame(step);
      }
    };
    later(500, () => { rafId = requestAnimationFrame(step); });
  }

  /* ------------------------------------------------------------------
     Shared pieces
     ------------------------------------------------------------------ */
  function topbar(opts) {
    opts = opts || {};
    return '<header class="topbar">' +
      '<div class="topbar-left">' + (opts.left || brandHTML()) + '</div>' +
      '<div class="topbar-title">' + (opts.title || '') + '</div>' +
      '<div class="topbar-right">' +
      '<button class="pill-btn" data-action="lang" aria-label="' + T('langSwitchLabel') + '">' + T('langSwitch') + '</button>' +
      '<button class="icon-btn" data-action="settings" aria-label="' + T('settings') + '">' + icon('sliders') + '</button>' +
      '</div></header>';
  }
  const navBtn = (name, dest, label) =>
    '<button class="icon-btn" data-action="go" data-to="' + dest + '" aria-label="' + esc(label) + '">' + icon(name) + '</button>';

  function noteHTML(f) {
    const n = C.flights[f].note[state.lang] || C.flights[f].note.ru;
    const signed = (state.revealSeen || f === N - 1) ? T('signRevealed') : T('signHidden');
    return '<article class="note">' +
      '<p class="note-from">' + T('noteFrom') + '</p>' +
      '<p class="note-text">' + esc(n.text) + '</p>' +
      '<p class="note-sign">' + signed + '</p>' +
      '</article>';
  }

  /* The question from Nazim's note, with an answer box that sends the
     answer by Telegram: straight to Nazim's chat if telegramUsername is set
     in content.js, otherwise she picks the chat herself. */
  const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  function noteQuestion(f) {
    const n = C.flights[f].note[state.lang] || C.flights[f].note.ru;
    return cap(n.question);
  }
  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  }
  function answerMessage(f, text) {
    return fill(L(C.answerMessage), {
      flight: C.flights[f].number,
      city: L(to(f)),
      question: noteQuestion(f),
      answer: String(text).trim()
    });
  }
  function telegramUser() {
    const u = String(C.telegramUsername || '').trim()
      .replace(/^https?:\/\//i, '').replace(/^(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
    return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u) ? u : '';
  }
  function telegramURL(msg) {
    const u = telegramUser();
    return u
      ? 'https://t.me/' + u + '?text=' + encodeURIComponent(msg)
      : 'https://t.me/share/url?url=' + encodeURIComponent(msg);
  }
  function questionCardHTML(f) {
    const draft = state.answers[f] || '';
    const has = draft.trim() !== '';
    const id = 'ans-' + f + '-' + (++uid);
    return '<section class="qcard" aria-labelledby="' + id + '-l">' +
      '<p class="qcard-label" id="' + id + '-l">' + icon('chat') + T('questionForYou') + '</p>' +
      '<p class="qcard-q">' + esc(noteQuestion(f)) + '</p>' +
      '<label class="visually-hidden" for="' + id + '">' + T('yourAnswer') + '</label>' +
      '<textarea class="answer" id="' + id + '" data-answer="' + f + '" rows="3" maxlength="' + MAX_ANSWER + '" ' +
      'placeholder="' + T('answerPlaceholder') + '">' + esc(draft) + '</textarea>' +
      '<p class="send-label">' + T('sendAnswerLabel') + '</p>' +
      '<a class="btn btn-primary send-btn' + (has ? '' : ' is-empty') + '" data-action="send-answer" data-send="tg" data-f="' + f + '" ' +
      'href="' + (has ? esc(telegramURL(answerMessage(f, draft))) : '#') + '" target="_blank" rel="noopener noreferrer">' +
      icon('send') + T('sendTelegram') + '</a>' +
      '<p class="send-hint" role="status">' + T(telegramUser() ? 'answerHintDirect' : 'answerHint') + '</p>' +
      '</section>';
  }
  function updateSendLinks(card, f) {
    if (!card) return;
    const text = (state.answers[f] || '').trim();
    card.querySelectorAll('a[data-send]').forEach((a) => {
      a.setAttribute('href', text ? telegramURL(answerMessage(f, text)) : '#');
      a.classList.toggle('is-empty', !text);
    });
    const hint = card.querySelector('.send-hint');
    if (hint && text && hint.classList.contains('warn')) {
      hint.className = 'send-hint';
      hint.textContent = t(telegramUser() ? 'answerHintDirect' : 'answerHint');
    }
  }

  /* ------------------------------------------------------------------
     SCREEN: Home
     ------------------------------------------------------------------ */
  function viewHome() {
    const pc = passedCount();
    const done = pc === N;
    const issued = isISO(state.issuedAt) ? state.issuedAt.slice(5, 7) + '.' + state.issuedAt.slice(0, 4) : '';
    let dots = '';
    for (let i = 0; i < N; i++) dots += '<span class="' + (complete(i) ? 'on' : '') + '"></span>';

    const badge =
      '<section class="badge" aria-label="' + T('crewId') + '">' +
      '<div class="badge-top"><div class="badge-top-row">' + brandHTML() +
      '<span class="badge-kind">' + T('crewShort') + '</span></div></div>' +
      '<div class="badge-body">' +
      '<div class="badge-avatar" aria-hidden="true">' + esc(L(C.her).charAt(0)) +
      (done ? '<span class="badge-pin">' + wingsSVG() + '</span>' : '') + '</div>' +
      '<h1 class="badge-name" tabindex="-1">' + esc(L(C.her)) + '</h1>' +
      '<p class="badge-role">' + T(done ? 'roleCrew' : 'roleTrainee') + '</p>' +
      '<dl class="badge-fields">' +
      '<div><dt>' + T('crewNo') + '</dt><dd>0001</dd></div>' +
      '<div><dt>' + T('base') + '</dt><dd>' + T('baseValue') + '</dd></div>' +
      '<div><dt>' + T('issued') + '</dt><dd>' + esc(issued) + '</dd></div>' +
      '<div><dt>' + T('flightsDone') + '</dt><dd>' + pc + '/' + N + '</dd></div>' +
      '</dl>' +
      '<div class="badge-progress" aria-hidden="true">' + dots + '</div>' +
      '</div>' +
      '<div class="badge-foot">' + barcodeSVG('SEZIM-CREW-0001', 150, 30) + '<span>CREW · 0001</span></div>' +
      '</section>';

    let countdown = '';
    if (done) {
      countdown =
        '<section class="card countdown" data-countdown>' +
        '<h2>' + T('countdownTitle') + '</h2>' +
        '<div class="cd-grid">' +
        '<div class="cd-cell"><b data-cd="d">0</b><span>' + T('cdDays') + '</span></div>' +
        '<div class="cd-cell"><b data-cd="h">00</b><span>' + T('cdHours') + '</span></div>' +
        '<div class="cd-cell"><b data-cd="m">00</b><span>' + T('cdMin') + '</span></div>' +
        '<div class="cd-cell"><b data-cd="s">00</b><span>' + T('cdSec') + '</span></div>' +
        '</div></section>';
    }

    let actions;
    if (!done) {
      actions =
        '<button class="btn btn-primary" data-action="go" data-to="map">' + T(pc > 0 ? 'continueShift' : 'startShift') + icon('arrow') + '</button>' +
        '<button class="btn btn-secondary" data-action="go" data-to="passport">' + T('passport') + '</button>';
    } else if (!state.revealSeen) {
      actions =
        '<button class="btn btn-warm" data-action="go" data-to="manifest">' + T('openManifest') + '</button>' +
        '<button class="btn btn-secondary" data-action="go" data-to="passport">' + T('passport') + '</button>';
    } else {
      actions =
        '<button class="btn btn-warm" data-action="go" data-to="pass">' + T('boardingPass') + '</button>' +
        '<div class="actions-row">' +
        '<button class="btn btn-secondary" data-action="go" data-to="wings">' + T('wings') + '</button>' +
        '<button class="btn btn-secondary" data-action="go" data-to="passport">' + T('passport') + '</button>' +
        '</div>' +
        '<button class="btn btn-ghost" data-action="go" data-to="map">' + T('routeAgain') + '</button>';
    }

    const warn = storage.ok ? '' : '<p class="notice">' + T('storageWarning') + '</p>';

    return '<main class="screen screen-home">' + topbar() +
      '<p class="eyebrow">' + T(done ? 'tagline' : 'welcome') + '</p>' +
      badge + countdown + warn +
      '<div class="actions">' + actions + '</div>' +
      '</main>';
  }

  function startCountdown() {
    const box = app.querySelector('[data-countdown]');
    if (!box) return;
    const target = Date.parse(C.countdownTo);
    const cells = {};
    box.querySelectorAll('[data-cd]').forEach((el) => { cells[el.getAttribute('data-cd')] = el; });
    const tick = () => {
      const ms = target - Date.now();
      if (!(ms > 0)) {
        box.querySelector('.cd-grid').outerHTML = '<p class="cd-done">' + T('countdownDone') + '</p>';
        return false;
      }
      const s = Math.floor(ms / 1000);
      cells.d.textContent = String(Math.floor(s / 86400));
      cells.h.textContent = pad(Math.floor((s % 86400) / 3600));
      cells.m.textContent = pad(Math.floor((s % 3600) / 60));
      cells.s.textContent = pad(s % 60);
      return true;
    };
    if (tick()) every(1000, tick);
  }

  /* ------------------------------------------------------------------
     SCREEN: Route map
     ------------------------------------------------------------------ */
  function viewMap() {
    const pc = passedCount();
    const brief = state.briefed ? '' :
      '<section class="card briefing" id="briefing"><h2>' + T('briefingTitle') + '</h2>' +
      '<p>' + T('briefingText', { pass: PASS }) + '</p>' +
      '<button class="btn btn-primary" data-action="brief-ok">' + T('briefingOk') + '</button></section>';

    const cards = C.flights.map((fl, i) => {
      const unlocked = i < state.unlocked;
      const isDone = complete(i);
      const waiting = passed(i) && !isDone;
      const needNote = !opened(i);
      const cls = isDone ? 'is-done' : (unlocked ? 'is-current' : 'is-locked');
      const best = state.best[i];
      let foot;
      if (waiting) {
        foot = '<span class="fc-note">' + T(needNote ? 'noteWaiting' : 'answerWaiting') + '</span>' +
          '<span class="fc-cta">' + T(i === N - 1 ? 'openManifestShort' : (needNote ? 'openNoteBtn' : 'answerBtn')) + icon('arrow') + '</span>';
      } else if (!unlocked) {
        foot = '<span class="fc-lock">' + icon('lock') + T('lockedAfter', { n: C.flights[i - 1].number }) + '</span>';
      } else {
        foot = '<span class="fc-meta">' +
          (isDone
            ? '<span class="stars" aria-hidden="true">' + starsHTML(starsFor(best, qTotal(i))) + '</span><span>' + best + '/' + qTotal(i) + '</span>'
            : (best != null ? '<span>' + T('best') + ': ' + best + '/' + qTotal(i) + '</span>' : '')) +
          '</span><span class="fc-cta">' + T(isDone ? 'flyAgain' : 'depart') + icon('arrow') + '</span>';
      }
      return '<li class="flight-card ' + cls + '">' +
        '<button class="flight-btn" ' + (waiting ? 'data-action="go" data-to="landing/' + i + '"' :
          (unlocked ? 'data-action="fly" data-i="' + i + '"' : 'disabled')) + '>' +
        '<span class="fc-row"><span class="fc-no">' + T('flight') + ' ' + esc(fl.number) + '</span>' +
        '<span class="fc-codes">' + esc(from(i).code) + ' → ' + esc(to(i).code) + '</span></span>' +
        '<span class="fc-cities">' + esc(L(from(i))) + ' → ' + esc(L(to(i))) + '</span>' +
        '<span class="fc-topic">' + esc(L(fl.topic)) + '</span>' +
        '<span class="seat-tag">' + T(state.revealSeen ? 'seatKnown' : 'seatTaken') + '</span>' +
        '<span class="fc-foot">' + foot + '</span>' +
        '</button></li>';
    }).join('');

    return '<main class="screen screen-map">' +
      topbar({ left: navBtn('back', '', t('back')) }) + brief +
      '<section class="card map-card"><div class="map-head"><div>' +
      '<h1 tabindex="-1">' + T('routeTitle') + '</h1><p>' + T('routeSub') + '</p></div>' +
      '<span class="map-count">' + pc + '/' + N + '</span></div>' +
      mapSVG(Math.min(state.planeAt, pc)) + '</section>' +
      '<ol class="flight-list">' + cards + '</ol>' +
      '</main>';
  }

  /* ------------------------------------------------------------------
     SCREEN: Flight (quiz)
     ------------------------------------------------------------------ */
  let quiz = null;
  let lastResult = null;

  function newQuiz(f) {
    const qs = C.flights[f].questions;
    return {
      f: f,
      opts: qs.map((q) => shuffle((q.ru || q.en).a.map((_, k) => k))),
      i: 0,
      score: 0,
      results: [],
      answered: false,
      picked: null,
      phase: 'q'
    };
  }
  function qText(f, qi) {
    const q = C.flights[f].questions[qi];
    return q[state.lang] || q.ru;
  }

  function viewFlight(f) {
    const fl = C.flights[f];
    const total = qTotal(f);
    const frac = (quiz.results.length / total) * 100;
    const head = topbar({
      left: navBtn('close', 'map', t('leaveFlight')),
      title: '<b>' + T('flight') + ' ' + esc(fl.number) + '</b><small>' + esc(from(f).code) + ' → ' + esc(to(f).code) + '</small>'
    });
    const track =
      '<div class="track-wrap" aria-hidden="true"><span>' + esc(from(f).code) + '</span>' +
      '<div class="track"><div class="track-fill" style="width:' + frac + '%"></div>' +
      '<svg class="track-plane" viewBox="0 0 24 24" style="left:' + frac + '%"><path d="' + PLANE + '"/></svg></div>' +
      '<span>' + esc(to(f).code) + '</span></div>';
    let dots = '';
    for (let k = 0; k < total; k++) dots += '<span class="' + dotClass(k) + '"></span>';
    const body = quiz.phase === 'goaround' ? viewGoAround(f) : viewQuestion(f);
    return '<main class="screen screen-flight">' + head + track +
      '<div class="q-dots" aria-hidden="true">' + dots + '</div>' +
      '<div id="q-area">' + body + '</div></main>';
  }

  function dotClass(k) {
    if (k < quiz.results.length) return quiz.results[k] ? 'ok' : 'no';
    if (k === quiz.i && quiz.phase === 'q') return 'now';
    return '';
  }

  function viewQuestion(f) {
    const total = qTotal(f);
    const qi = quiz.i;
    const Q = qText(f, qi);
    const opts = quiz.opts[qi].map((orig, pos) => {
      let cls = 'opt';
      let mark = '';
      if (quiz.answered) {
        if (orig === 0) { cls += ' correct'; mark = icon('check'); }
        else if (orig === quiz.picked) { cls += ' wrong'; mark = icon('cross'); }
        else cls += ' dim';
      }
      return '<button class="' + cls + '" data-action="answer" data-k="' + orig + '"' + (quiz.answered ? ' disabled' : '') + '>' +
        '<span class="opt-key">' + 'ABCD'.charAt(pos) + '</span>' +
        '<span class="opt-text">' + esc(Q.a[orig]) + '</span>' +
        '<span class="opt-mark">' + mark + '</span></button>';
    }).join('');
    return '<section class="card q-card">' +
      '<p class="q-count">' + T('questionOf', { n: qi + 1, total: total }) + '</p>' +
      '<p class="q-topic">' + esc(L(C.flights[f].topic)) + '</p>' +
      '<h1 class="q-text" tabindex="-1">' + esc(Q.q) + '</h1>' +
      '<div class="options" role="group">' + opts + '</div>' +
      '<div class="fb-slot" aria-live="polite">' + (quiz.answered ? feedbackHTML() : '') + '</div>' +
      '</section>';
  }

  function feedbackHTML() {
    const f = quiz.f;
    const Q = qText(f, quiz.i);
    const ok = quiz.picked === 0;
    const last = quiz.i >= qTotal(f) - 1;
    return '<div class="feedback ' + (ok ? 'is-correct' : 'is-wrong') + '">' +
      '<p class="fb-title">' + T(ok ? 'correct' : 'wrong') + '</p>' +
      (ok ? '' : '<p class="fb-answer">' + T('rightAnswer', { a: Q.a[0] }) + '</p>') +
      '<p class="fb-why">' + esc(Q.why) + '</p>' +
      '<button class="btn btn-primary" data-action="next">' + T(last ? 'finish' : 'next') + icon('arrow') + '</button>' +
      '</div>';
  }

  function updateTrack() {
    const total = qTotal(quiz.f);
    const frac = (quiz.results.length / total) * 100;
    const fill = app.querySelector('.track-fill');
    const plane = app.querySelector('.track-plane');
    if (fill) fill.style.width = frac + '%';
    if (plane) plane.style.left = frac + '%';
    app.querySelectorAll('.q-dots span').forEach((el, k) => { el.className = dotClass(k); });
  }

  function answer(k) {
    if (!quiz || quiz.answered || quiz.phase !== 'q') return;
    quiz.answered = true;
    quiz.picked = k;
    const ok = k === 0;
    quiz.results.push(ok);
    if (ok) quiz.score++;
    Sound.play(ok ? 'correct' : 'wrong');
    app.querySelectorAll('.opt').forEach((b) => {
      const orig = Number(b.getAttribute('data-k'));
      b.disabled = true;
      if (orig === 0) {
        b.classList.add('correct');
        b.querySelector('.opt-mark').innerHTML = icon('check');
      } else if (orig === k) {
        b.classList.add('wrong');
        b.querySelector('.opt-mark').innerHTML = icon('cross');
      } else {
        b.classList.add('dim');
      }
    });
    const slot = app.querySelector('.fb-slot');
    if (slot) slot.innerHTML = feedbackHTML();
    updateTrack();
    const fb = app.querySelector('.feedback');
    if (fb) {
      later(60, () => {
        fb.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        const btn = fb.querySelector('button');
        if (btn) btn.focus({ preventScroll: true });
      });
    }
  }

  function nextQuestion() {
    if (!quiz || !quiz.answered) return;
    if (quiz.i < qTotal(quiz.f) - 1) {
      quiz.i++;
      quiz.answered = false;
      quiz.picked = null;
      document.getElementById('q-area').innerHTML = viewQuestion(quiz.f);
      updateTrack();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      focusHeading();
    } else {
      finishFlight();
    }
  }

  function finishFlight() {
    const f = quiz.f;
    const score = quiz.score;
    const prevBest = state.best[f];
    state.best[f] = prevBest == null ? score : Math.max(prevBest, score);
    if (score >= PASS) {
      const firstTime = !state.stamps[f];
      if (firstTime) state.stamps[f] = todayISO();
      state.unlocked = Math.min(N, passedCount() + 1);
      save();
      lastResult = { f: f, score: score, firstTime: firstTime, record: prevBest != null && prevBest >= PASS && score > prevBest };
      quiz = null;
      navigate('landing/' + f, true);
    } else {
      save();
      quiz.phase = 'goaround';
      document.getElementById('q-area').innerHTML = viewGoAround(f);
      updateTrack();
      Sound.play('wrong');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      focusHeading();
    }
  }

  function viewGoAround(f) {
    const total = qTotal(f);
    return '<section class="card goaround">' +
      '<svg class="loop" viewBox="0 0 150 96" aria-hidden="true">' +
      '<path class="loop-path" d="M8 74 C40 74 58 22 90 20 C124 18 138 56 112 68 C92 77 70 58 84 40"/>' +
      '<g transform="translate(84 40) rotate(-52)"><path d="' + PLANE + '" transform="translate(-12 -12)" fill="#163F45"/></g></svg>' +
      '<h1 tabindex="-1">' + T('goAroundTitle') + '</h1>' +
      '<p>' + T('goAroundText', { pass: PASS, total: total, score: quiz.score }) + '</p>' +
      '<div class="actions">' +
      '<button class="btn btn-primary" data-action="retry">' + T('tryAgain') + '</button>' +
      '<button class="btn btn-secondary" data-action="go" data-to="map">' + T('backToRoute') + '</button>' +
      '</div></section>';
  }

  /* ------------------------------------------------------------------
     SCREEN: Landing
     ------------------------------------------------------------------ */
  let noteOpen = false;

  function viewLanding(f) {
    const fl = C.flights[f];
    const total = qTotal(f);
    const res = (lastResult && lastResult.f === f) ? lastResult : { score: state.best[f], firstTime: false, record: false };
    const stars = starsFor(res.score, total);
    const final = f === N - 1;
    const tags = [];
    if (res.firstTime) tags.push('<span class="tag">' + T('newStamp') + '</span>');
    if (res.record) tags.push('<span class="tag">' + T('newRecord') + '</span>');

    let lower;
    if (final) {
      lower = '<p class="final-teaser">' + T('finalTeaser') + '</p>' +
        '<div class="actions"><button class="btn btn-warm" data-action="go" data-to="manifest">' + T('openManifest') + icon('arrow') + '</button></div>';
    } else {
      lower = '<section class="note-wrap">' + ((noteOpen || opened(f)) ? openedNoteHTML(f) : envelopeHTML()) + '</section>';
    }

    return '<main class="screen screen-landing">' +
      topbar({ left: navBtn('back', 'map', t('backToRoute')) }) +
      '<p class="eyebrow">' + T('landed') + ' · ' + T('flight') + ' ' + esc(fl.number) + '</p>' +
      '<h1 class="landing-title" tabindex="-1">' + (final ? T('welcomeHome') : T('welcomeTo', { city: L(to(f)) })) + '</h1>' +
      '<div class="stamp-stage thud"><div class="stamp-anim">' + stampSVG(f, state.stamps[f]) + '</div></div>' +
      '<p class="landing-score"><span class="stars" role="img" aria-label="' + stars + '/3">' + starsHTML(stars) + '</span>' +
      '<span class="score-line">' + T('scoreOf', { score: res.score, total: total }) + '</span></p>' +
      (tags.length ? '<p class="tags">' + tags.join('') + '</p>' : '') +
      lower +
      '</main>';
  }

  function envelopeHTML() {
    return '<p class="note-alert"><span class="dot" aria-hidden="true"></span>' + T('noteAlert') + '</p>' +
      '<p class="note-required">' + T('noteRequired') + '</p>' +
      '<button class="envelope" data-action="open-note">' +
      '<span class="seal" aria-hidden="true">' + T('seatValue') + '</span>' +
      '<span class="env-cta">' + T('openNoteBtn') + '</span>' +
      '</button>';
  }
  function openedNoteHTML(f) {
    return noteHTML(f) + questionCardHTML(f) + nextHTML(f);
  }
  /* "Next flight" (or, after the last flight, "Get your boarding pass") stays
     locked until she has written her answer and tapped Send on Telegram. */
  function nextHTML(f) {
    const ok = sent(f);
    const last = f === N - 1;
    return '<p class="next-lock" data-lock-for="' + f + '"' + (ok ? ' hidden' : '') + '>' + icon('lock') +
      '<span>' + T(last ? 'answerRequiredPass' : 'answerRequired') + '</span></p>' +
      '<div class="actions">' +
      '<button class="btn ' + (last ? 'btn-warm' : 'btn-primary') + ' next-btn' + (ok ? '' : ' is-locked') + '" ' +
      'data-action="next-flight" data-f="' + f + '" aria-disabled="' + !ok + '">' +
      T(last ? 'getPass' : 'nextFlight') + icon('arrow') + '</button>' +
      (last ? '' : '<button class="btn btn-secondary" data-action="go" data-to="passport">' + T('openPassport') + '</button>') +
      '</div>';
  }
  function refreshNext(f) {
    const ok = sent(f);
    document.querySelectorAll('[data-action="next-flight"][data-f="' + f + '"]').forEach((b) => {
      b.classList.toggle('is-locked', !ok);
      b.setAttribute('aria-disabled', String(!ok));
    });
    document.querySelectorAll('.next-lock[data-lock-for="' + f + '"]').forEach((el) => { el.hidden = ok; });
  }

  function openNote() {
    const r = parseRoute();
    if (r.name !== 'landing') return;
    noteOpen = true;
    markOpened(r.arg);
    const wrap = app.querySelector('.note-wrap');
    if (!wrap) return;
    wrap.innerHTML = openedNoteHTML(r.arg);
    Sound.play('tick');
    later(80, () => wrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }));
  }

  /* ------------------------------------------------------------------
     SCREEN: Passenger manifest (final reveal)
     ------------------------------------------------------------------ */
  function viewManifest() {
    const name = L(C.me).toUpperCase();
    const shown = state.revealSeen;
    const rows = C.flights.map((fl, i) =>
      '<li class="mf-row"><span>' + esc(fl.number) + '</span>' +
      '<span class="mf-route">' + esc(from(i).code) + '→' + esc(to(i).code) + '</span>' +
      '<span class="mf-seat">' + T('seatValue') + '</span>' +
      '<span class="mf-name' + (shown ? ' revealed' : '') + '" data-name="' + esc(name) + '">' +
      (shown ? esc(name) : '■'.repeat(name.length)) + '</span></li>'
    ).join('');
    return '<main class="screen screen-manifest">' +
      topbar({ left: navBtn('back', '', t('home')) }) +
      '<h1 class="page-title" tabindex="-1">' + T('manifestTitle') + '</h1>' +
      '<p class="page-sub">' + T('manifestSub') + '</p>' +
      '<section class="card manifest">' +
      '<div class="mf-head"><span>' + T('colFlight') + '</span><span>' + T('colRoute') + '</span><span>' + T('colSeat') + '</span><span>' + T('colName') + '</span></div>' +
      '<ol class="mf-rows">' + rows + '</ol></section>' +
      '<div class="mf-after"' + (shown ? '' : ' hidden') + '>' +
      '<p class="mf-reveal">' + T('manifestReveal') + '</p>' +
      noteHTML(N - 1) + questionCardHTML(N - 1) + nextHTML(N - 1) +
      '</div></main>';
  }

  function runReveal() {
    const cells = app.querySelectorAll('.mf-name');
    const alphabet = state.lang === 'ru' ? 'АБВГДЕЖЗИКЛМНОПРСТУФХЭЮЯ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const gap = reduceMotion ? 120 : 560;
    cells.forEach((cell, k) => {
      const finalName = cell.getAttribute('data-name');
      later(900 + k * gap, () => {
        let frame = 0;
        const frames = reduceMotion ? 0 : 7;
        const scramble = () => {
          if (frame < frames) {
            let s = '';
            for (let c = 0; c < finalName.length; c++) s += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
            cell.textContent = s;
            frame++;
            later(45, scramble);
          } else {
            cell.textContent = finalName;
            cell.classList.add('revealed');
            Sound.play('tick');
          }
        };
        scramble();
      });
    });
    later(900 + cells.length * gap + 500, () => {
      const after = app.querySelector('.mf-after');
      state.revealSeen = true;
      save();
      if (!after) return;
      after.hidden = false;
      Sound.play('reveal');
      later(120, () => {
        const top = after.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* ------------------------------------------------------------------
     SCREEN: Boarding pass
     ------------------------------------------------------------------ */
  function viewPass() {
    const inv = C.invitation || {};
    const msg = L(C.replyMessage);
    // Opens Nazim's Telegram chat (or Telegram's chat picker if no username
    // is set in content.js) with the message filled in.
    const tg = telegramURL(msg);
    const first = C.cities[0];
    const last = C.cities[C.cities.length - 1];
    return '<main class="screen screen-pass">' +
      topbar({ left: navBtn('back', '', t('home')) }) +
      '<article class="bp" aria-label="' + T('bpTitle') + '">' +
      '<header class="bp-head">' + brandHTML() + '<div class="bp-kind">' + T('bpTitle') + '</div></header>' +
      '<div class="bp-body">' +
      '<div class="bp-route">' +
      '<div class="bp-city"><b>' + esc(first.code) + '</b><span>' + esc(L(first)) + '</span></div>' +
      '<div class="bp-fly" aria-hidden="true"><i></i><svg viewBox="0 0 24 24"><path d="' + PLANE + '"/></svg><i></i></div>' +
      '<div class="bp-city to"><b>' + esc(last.code) + '</b><span>' + esc(L(last)) + '</span></div>' +
      '</div>' +
      '<div class="bp-grid">' +
      '<div class="bp-field wide"><small>' + T('passenger') + '</small><strong>' + esc(L(C.me).toUpperCase()) + '</strong></div>' +
      '<div class="bp-field"><small>' + T('seat') + '</small><strong class="xl">' + T('seatValue') + '</strong></div>' +
      '<div class="bp-field wide"><small>' + T('date') + '</small><strong>' + esc(L(inv.date)) + '</strong></div>' +
      '<div class="bp-field"><small>' + T('flight') + '</small><strong>SEZIM 001</strong></div>' +
      '<div class="bp-field"><small>' + T('cabin') + '</small><strong>' + T('cabinValue') + '</strong></div>' +
      '<div class="bp-field"><small>' + T('gate') + '</small><strong class="accent">' + T('gateValue') + '</strong></div>' +
      '<div class="bp-field"><small>' + T('boarding') + '</small><strong>' + T('boardingValue') + '</strong></div>' +
      '</div></div>' +
      '<div class="bp-perf" aria-hidden="true"></div>' +
      '<div class="bp-stub"><div class="bp-field"><small>' + T('invitationLabel') + '</small></div>' +
      '<h1 class="bp-invite" tabindex="-1">' + esc(L(inv.plan)) + '</h1>' +
      barcodeSVG('NAZIM-1A-LHR-FRU', 300, 46, 'bp-barcode') + '</div>' +
      '</article>' +
      '<h2 class="board-q">' + T('willYouBoard') + '</h2>' +
      '<div class="actions">' +
      '<a class="btn btn-primary" href="' + esc(tg) + '" target="_blank" rel="noopener noreferrer">' + icon('send') + T('replyTelegram') + '</a>' +
      '</div>' +
      '<p class="hint">' + T(telegramUser() ? 'replyHintDirect' : 'replyHint') + '</p>' +
      '<div class="actions"><button class="btn btn-secondary" data-action="go" data-to="wings">' + T('getWings') + '</button></div>' +
      '</main>';
  }

  /* ------------------------------------------------------------------
     SCREEN: Wings certificate
     ------------------------------------------------------------------ */
  function viewWings() {
    let stamps = 0;
    for (let i = 0; i < N; i++) if (passed(i)) stamps++;
    return '<main class="screen screen-wings">' +
      topbar({ left: navBtn('back', '', t('home')) }) +
      '<article class="cert"><div class="cert-inner">' +
      wingsSVG('cert-wings') +
      '<p class="cert-airline">SEZIM AIR</p>' +
      '<h1 class="cert-title" tabindex="-1">' + T('certTitle') + '</h1>' +
      '<p class="cert-intro">' + T('certIntro') + '</p>' +
      '<p class="cert-name">' + esc(L(C.her)) + '</p>' +
      '<p class="cert-body">' + T('certBody') + '</p>' +
      '<div class="cert-stats">' +
      '<div><b>' + N + '</b><span>' + T('certFlights') + '</span></div>' +
      '<div><b>' + stamps + '</b><span>' + T('certStamps') + '</span></div>' +
      '<div><b>' + totalStars() + '/' + (N * 3) + '</b><span>' + T('certStars') + '</span></div>' +
      '</div>' +
      '<div class="cert-foot">' +
      '<div><span class="cert-sig">' + esc(L(C.me)) + '</span><small>' + T('certSigner') + '</small></div>' +
      '<div class="cert-seal" aria-hidden="true">' + T('seatValue') + '</div>' +
      '<div><span class="cert-date">' + esc(fmtDate(state.completedAt)) + '</span><small>' + T('certDate') + '</small></div>' +
      '</div></div></article>' +
      '<p class="hint">' + T('screenshotHint') + '</p>' +
      '<div class="actions"><button class="btn btn-primary" data-action="go" data-to="">' + T('home') + '</button></div>' +
      '</main>';
  }

  /* ------------------------------------------------------------------
     SCREEN: Passport
     ------------------------------------------------------------------ */
  function viewPassport() {
    let count = 0;
    const slots = C.flights.map((fl, i) => {
      if (passed(i)) {
        count++;
        return '<button class="stamp-slot has-stamp" data-action="stamp" data-i="' + i + '" style="transform:rotate(' + STAMP_ROT[i % 6] + 'deg)" ' +
          'aria-label="' + esc(L(to(i))) + ', ' + esc(fmtDate(state.stamps[i])) + '">' + stampSVG(i, state.stamps[i]) + '</button>';
      }
      return '<div class="stamp-slot empty"><b>' + esc(L(to(i))) + '</b><small>' + T('stillAhead') + '</small></div>';
    }).join('');
    const extra = (allDone() && state.revealSeen) ?
      '<div class="actions actions-row">' +
      '<button class="btn btn-warm" data-action="go" data-to="pass">' + T('boardingPass') + '</button>' +
      '<button class="btn btn-secondary" data-action="go" data-to="wings">' + T('wings') + '</button></div>' : '';
    return '<main class="screen screen-passport">' +
      topbar({ left: navBtn('back', '', t('home')) }) +
      '<section class="pp-cover">' + logoSVG() +
      '<h1 tabindex="-1">' + T('passportTitle') + '</h1>' +
      '<p>SEZIM AIR · ' + esc(L(C.her).toUpperCase()) + '</p></section>' +
      '<section class="pp-page"><div class="pp-head"><span>' + T('stampsCount', { n: count, total: N }) + '</span></div>' +
      '<div class="stamp-grid">' + slots + '</div>' +
      (count ? '<p class="hint">' + T('tapStamp') + '</p>' : '') +
      '</section>' + extra +
      '</main>';
  }

  /* ------------------------------------------------------------------
     Sheets (settings, reset, notes in the passport)
     ------------------------------------------------------------------ */
  let sheet = null; // { kind, arg }
  let lastFocus = null;

  function sheetHTML() {
    if (!sheet) return '';
    if (sheet.kind === 'settings') {
      return '<div class="sheet-grip"></div><h2 id="sheet-h">' + T('settings') + '</h2>' +
        '<div class="set-row"><span>' + T('language') + '</span><div class="seg" role="group" aria-label="' + T('language') + '">' +
        '<button data-action="set-lang" data-lang="ru" aria-pressed="' + (state.lang === 'ru') + '">Русский</button>' +
        '<button data-action="set-lang" data-lang="en" aria-pressed="' + (state.lang === 'en') + '">English</button></div></div>' +
        '<div class="set-row"><span id="snd-label">' + T('sound') + '</span>' +
        '<button class="switch" role="switch" data-action="sound" aria-checked="' + state.sound + '" aria-labelledby="snd-label"></button></div>' +
        '<button class="btn btn-danger-ghost" data-action="reset">' + T('reset') + '</button>' +
        '<p class="about">' + T('about') + '</p>' +
        '<button class="btn btn-secondary" data-action="close-sheet">' + T('close') + '</button>';
    }
    if (sheet.kind === 'reset') {
      return '<div class="sheet-grip"></div><h2 id="sheet-h">' + T('reset') + '</h2>' +
        '<p>' + T('resetConfirm') + '</p>' +
        '<button class="btn btn-danger" data-action="reset-yes">' + T('resetYes') + '</button>' +
        '<button class="btn btn-secondary" data-action="settings">' + T('cancel') + '</button>';
    }
    if (sheet.kind === 'stamp') {
      const i = sheet.arg;
      return '<div class="sheet-grip"></div><h2 id="sheet-h">' + esc(L(to(i))) + '</h2>' +
        '<div class="sheet-meta"><span>' + T('flight') + ' ' + esc(C.flights[i].number) + ' · ' + esc(fmtDate(state.stamps[i])) + '</span>' +
        '<span class="stars" aria-hidden="true">' + starsHTML(starsFor(state.best[i], qTotal(i))) + '</span></div>' +
        noteHTML(i) + questionCardHTML(i) +
        '<button class="btn btn-secondary" data-action="close-sheet">' + T('close') + '</button>';
    }
    return '';
  }

  function openSheet(kind, arg) {
    const wasOpen = !!sheet;
    sheet = { kind: kind, arg: arg };
    if (!wasOpen) lastFocus = document.activeElement;
    layer.innerHTML = '<div class="backdrop" data-action="close-sheet"></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">' + sheetHTML() + '</div>';
    if (wasOpen) layer.querySelector('.sheet').style.animation = 'none';
    document.body.style.overflow = 'hidden';
    const first = layer.querySelector('.sheet button');
    if (first) first.focus({ preventScroll: true });
  }
  function refreshSheet() {
    const el = layer.querySelector('.sheet');
    if (sheet && el) el.innerHTML = sheetHTML();
  }
  function closeSheet() {
    sheet = null;
    layer.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function setLang(lang) {
    if (lang !== 'ru' && lang !== 'en') return;
    state.lang = lang;
    save();
    document.documentElement.lang = lang;
    render({ quiet: true });
    refreshSheet();
  }

  function doReset() {
    const keep = { lang: state.lang, sound: state.sound };
    state = defaults();
    state.lang = keep.lang;
    state.sound = keep.sound;
    save();
    quiz = null;
    lastResult = null;
    closeSheet();
    navigate('', true);
    toast(t('resetDone'));
  }

  /* ------------------------------------------------------------------
     Router
     ------------------------------------------------------------------ */
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    const arg = parts[1] != null && parts[1] !== '' ? parseInt(parts[1], 10) : null;
    return { name: parts[0] || 'home', arg: Number.isInteger(arg) ? arg : null };
  }

  function navigate(path, replace) {
    const url = '#/' + path;
    if (replace) {
      history.replaceState(null, '', url);
      render();
    } else if (location.hash === url) {
      render();
    } else {
      location.hash = url;
    }
  }

  function redirect(path) {
    history.replaceState(null, '', '#/' + path);
    return parseRoute();
  }

  let currentKey = null;

  function render(opts) {
    opts = opts || {};
    clearTimers();
    let r = parseRoute();

    // Guards: never show a screen she has not unlocked yet.
    if (r.name === 'flight' && !(r.arg != null && r.arg >= 0 && r.arg < N && r.arg < state.unlocked)) r = redirect('map');
    if (r.name === 'landing' && !(r.arg != null && r.arg >= 0 && r.arg < N && passed(r.arg))) r = redirect('map');
    if (r.name === 'manifest' && !readyForManifest()) r = redirect('map');
    if ((r.name === 'pass' || r.name === 'wings') && !(allDone() && state.revealSeen)) r = redirect(readyForManifest() ? 'manifest' : '');
    if (r.name === 'manifest') markOpened(N - 1);
    if (['home', 'map', 'flight', 'landing', 'manifest', 'pass', 'wings', 'passport'].indexOf(r.name) === -1) r = redirect('');

    const key = r.name + '/' + r.arg;
    const same = key === currentKey;
    if (!same) {
      noteOpen = false;
      if (r.name !== 'flight') quiz = null;
      if (r.name !== 'landing') lastResult = null;
    }
    currentKey = key;
    const quiet = !!opts.quiet && same;

    let html;
    switch (r.name) {
      case 'map': html = viewMap(); break;
      case 'flight':
        if (!quiz || quiz.f !== r.arg) quiz = newQuiz(r.arg);
        html = viewFlight(r.arg);
        break;
      case 'landing': html = viewLanding(r.arg); break;
      case 'manifest': html = viewManifest(); break;
      case 'pass': html = viewPass(); break;
      case 'wings': html = viewWings(); break;
      case 'passport': html = viewPassport(); break;
      default: html = viewHome();
    }
    app.innerHTML = html;
    const main = app.firstElementChild;
    if (quiet && main) main.classList.add('static');

    // After-render effects
    if (r.name === 'home') startCountdown();
    if (r.name === 'map') {
      const pc = passedCount();
      if (state.planeAt < pc) animatePlane(state.planeAt, pc);
    }
    if (r.name === 'landing' && !quiet) {
      later(150, () => Sound.play('chime'));
      later(820, () => Sound.play('stamp'));
    }
    if (r.name === 'manifest' && !state.revealSeen) runReveal();

    if (!quiet) {
      window.scrollTo(0, 0);
      focusHeading();
    }
  }

  function focusHeading() {
    const h = app.querySelector('h1[tabindex="-1"]');
    if (h) {
      try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
    }
  }

  /* ------------------------------------------------------------------
     Events
     ------------------------------------------------------------------ */
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const a = el.getAttribute('data-action');
    switch (a) {
      case 'go': navigate(el.getAttribute('data-to') || ''); break;
      case 'fly': navigate('flight/' + el.getAttribute('data-i')); break;
      case 'answer': answer(Number(el.getAttribute('data-k'))); break;
      case 'next': nextQuestion(); break;
      case 'retry':
        if (quiz) {
          quiz = newQuiz(quiz.f);
          render();
        }
        break;
      case 'open-note': openNote(); break;
      case 'next-flight': {
        const f = Number(el.getAttribute('data-f'));
        if (sent(f)) { navigate(f === N - 1 ? 'pass' : 'map'); break; }
        const ta = app.querySelector('textarea[data-answer="' + f + '"]');
        const card = ta && ta.closest('.qcard');
        const hint = card && card.querySelector('.send-hint');
        const empty = !(state.answers[f] || '').trim();
        if (hint) { hint.className = 'send-hint warn'; hint.textContent = t(empty ? 'answerEmpty' : 'answerSendFirst'); }
        if (card) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        if (ta && empty) {
          try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
        }
        break;
      }
      case 'brief-ok': {
        state.briefed = true;
        save();
        const b = document.getElementById('briefing');
        if (b) b.remove();
        break;
      }
      case 'lang': setLang(state.lang === 'ru' ? 'en' : 'ru'); break;
      case 'set-lang': setLang(el.getAttribute('data-lang')); break;
      case 'settings': openSheet('settings'); break;
      case 'close-sheet': closeSheet(); break;
      case 'sound':
        state.sound = !state.sound;
        save();
        el.setAttribute('aria-checked', String(state.sound));
        if (state.sound) Sound.play('chime');
        break;
      case 'reset': openSheet('reset'); break;
      case 'reset-yes': doReset(); break;
      case 'send-answer': {
        const f = Number(el.getAttribute('data-f'));
        const card = el.closest('.qcard');
        const hint = card && card.querySelector('.send-hint');
        const text = (state.answers[f] || '').trim();
        if (!text) {
          ev.preventDefault();
          if (hint) { hint.className = 'send-hint warn'; hint.textContent = t('answerEmpty'); }
          const ta = card && card.querySelector('textarea');
          if (ta) ta.focus();
          break;
        }
        save();
        markSent(f);
        refreshNext(f);
        el.setAttribute('href', telegramURL(answerMessage(f, text)));
        if (hint) { hint.className = 'send-hint ok'; hint.textContent = t('answerSent'); }
        break;
      }
      case 'stamp': {
        const i = Number(el.getAttribute('data-i'));
        if (i === N - 1 && !state.revealSeen) navigate('manifest');
        else { markOpened(i); openSheet('stamp', i); }
        break;
      }
      default: break;
    }
  });

  let answerTimer = 0;
  document.addEventListener('input', (ev) => {
    const ta = ev.target;
    if (!ta || !ta.matches || !ta.matches('textarea[data-answer]')) return;
    const f = Number(ta.getAttribute('data-answer'));
    state.answers[f] = ta.value.slice(0, MAX_ANSWER);
    clearTimeout(answerTimer);
    answerTimer = setTimeout(save, 400);
    updateSendLinks(ta.closest('.qcard'), f);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && sheet) closeSheet();
  });

  // Unlock audio on iOS on the first touch, if she has turned sound on.
  document.addEventListener('pointerdown', () => { if (state.sound) Sound.get(); }, { passive: true });

  window.addEventListener('hashchange', () => {
    if (sheet) closeSheet();
    render();
  });

  /* Keep her copy up to date. Phones keep an open tab in memory for days,
     so if a newer version of the site has been published since this page
     loaded, reload it when she comes back to the tab. Never mid-flight or
     during the passenger-list reveal. Does nothing when opened from disk. */
  const loadedAt = Date.parse(document.lastModified);
  let lastCheck = 0;
  function checkForUpdate() {
    if (!/^https?:$/.test(location.protocol) || !window.fetch || !loadedAt) return;
    if (document.visibilityState === 'hidden' || Date.now() - lastCheck < 20000) return;
    lastCheck = Date.now();
    fetch(location.pathname + '?fresh=' + Date.now(), { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        const live = Date.parse(res.headers.get('Last-Modified') || '');
        if (!res.ok || !live || live <= loadedAt + 2000) return;
        const r = parseRoute();
        if (r.name === 'flight' || (r.name === 'manifest' && !state.revealSeen)) return;
        const mark = KEY + ':reloaded-for';
        try {
          if (sessionStorage.getItem(mark) === String(live)) return;
          sessionStorage.setItem(mark, String(live));
        } catch (e) { return; }
        save();
        location.reload();
      })
      .catch(() => {});
  }
  document.addEventListener('visibilitychange', checkForUpdate);
  window.addEventListener('pageshow', (ev) => { if (ev.persisted) checkForUpdate(); });
  setTimeout(checkForUpdate, 1500);

  document.documentElement.lang = state.lang;
  render();
})();
