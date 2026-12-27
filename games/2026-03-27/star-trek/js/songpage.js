// The voyage sings back: a sheet of vellum on which the score of the whole voyage writes itself as it is played.
//
//   const page = createSongPage({audio, act});  page.open(run, sum);  page.close();
//
// The page looks after itself: it puts itself over everything else, holds the focus while it is open and gives it back
// afterwards. It keeps time with the music when there is some, and by its own clock when there is none.
import { h, $, say } from './dom.js';
import { icon, flourish } from './ink.js';
import { settings, isCalm } from './store.js';
import { DIFFICULTY, CHOIR, BELL_BY_ID } from './content.js';
import * as B from './bookplate.js';
import { makeSouvenir, souvenirName } from './souvenir.js';

B.bindCss();
const { INK, SEPIA, RUBRIC, MOSS, FELL, mix, clamp01, ease } = B, TAU = Math.PI * 2;
const VOICE_INK = ['#2b6556', '#1f3a78', '#7a3a5c', '#8a5a14', '#4a5a2a', '#5a3f7a', '#7c2f1a'];
const RISE = .42;                       // seconds a mark takes to be written
const DATE = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export function createSongPage({ audio, act, compose } = {}) {
  let run = null, sum = null, song = null, score = null, sheet = null, handle = null, playing = false, ended = false,
    opened = false, T = 0, raf = 0, last = 0;
  let heard = { t: -1, at: 0 }, scroll = 0, speed = 0, W = 0, H = 0, R = 1, handUntil = 0, poster = null,
    posterUrl = '', lastFocus = null, stale = true, voyage = 0, sparks = [];

  const canvas = h('canvas', { class: 'score', role: 'img', tabindex: '-1' }), g = canvas.getContext('2d', { alpha: false });
  const button = (ic, label, fn, cls = '') => h('button', {
    type: 'button', class: 'press songkey ' + cls, onclick: (e) => {
      if (e.detail) e.currentTarget.blur();
      fn();
    }
  }, h('span', null, h('i', { html: icon(ic) }), h('b', null, label)));
  const playKey = button('play', 'Play', () => toggle(), 'main'),
    againKey = button('repeat', 'Start again', () => start()),
    keepKey = button('star', 'Keep the poster', () => showPoster());
  const line = h('i'), clock = h('div', { class: 'songline', 'aria-hidden': 'true' }, line);
  const shut = h('button',
    { type: 'button', class: 'plain shut', 'aria-label': 'Close', html: icon('close'), onclick: () => close() });
  const dock = h('div', { class: 'songdock' }, clock, h('div', { class: 'songkeys' }, playKey, againKey, keepKey));
  const plate = h('div', { class: 'posterplate', hidden: true });
  const el = h('section',
    { class: 'songpage', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'The song of your voyage' }, canvas,
    shut, dock, plate);

  // ------------------------------------------------------------------ setting the page
  function layout() {
    const r = canvas.getBoundingClientRect(); W = Math.max(280, r.width || innerWidth); H = Math.max(240, r.height || innerHeight);
    R = Math.min(devicePixelRatio || 1, settings.quality === 'low' ? 1.25 : 2);
    if (W * H * R * R > 9e6) R = Math.sqrt(9e6 / (W * H));
    canvas.width = Math.round(W * R); canvas.height = Math.round(H * R); g.setTransform(R, 0, 0, R, 0, 0);
    sheet = score ? setPage(score, W, H) : null; backdrop = null; stale = true;
  }
  let backdrop = null;

  /**
   * Break the music into lines that fill the page. Every star is a titled section, kept in one piece where it can be; several
   * short ones share a line. A voice adds its stave from the star where it was found.
   */
  function setPage(sc, w, height) {
    const narrow = w < 640, type = settings.text || 1,
      S = narrow ? 9 : Math.min(17, Math.max(10, Math.min(w / 112, height / 58))), S2 = S * .62,
      margin = narrow ? 18 : Math.max(46, w * .06), clefW = S * (narrow ? 4.2 : 5);
    const wide = w - margin * 2 - clefW, most = Math.max(2, Math.round(wide / (S * (narrow ? 18 : 21)))), rows = []; let row = null;
    for (const sec of sc.sections) {
      const n = sec.bars.length; let i = 0;
      while (i < n) {
        const room = row ? most - row.n : 0;
        if (!row || room <= 0 || (n - i > room && !(n > most && room >= 2))) {
          rows.push(row = { n: 0, segs: [] });
          continue;
        }
        const take = Math.min(n - i, room);
        row.segs.push({ sec, bars: sec.bars.slice(i, i + take), first: !i, last: i + take >= n });
        row.n += take;
        i += take;
      }
    }
    const lines = []; let y = narrow ? 162 * type : Math.max(190, height * .25) * Math.max(1, type * .9);
    for (const q of rows) {
      const titled = q.segs.some((z) => z.first), head = titled ? S * 4.4 * Math.max(1, type * .95) : S * 1.2,
        bell = y + head + S * 5.4, w1 = Math.min(wide / q.n, S * (narrow ? 60 : 44)), xs = margin + clefW,
        voices = q.segs[q.segs.length - 1].sec.voices;
      const L = {
        y, bell, S, S2, x0: margin, xs, x1: xs + w1 * q.n, bars: [], segs: [], staves: [], cache: null, inked: 0,
        marks: [], t0: q.segs[0].bars[0].t0, t1: 0
      };
      let x = xs;
      for (const z of q.segs) {
        const seg = { ...z, x0: L.segs.length ? x : margin, xt: L.segs.length ? x + S * .7 : margin, x1: x + w1 * z.bars.length };
        L.segs.push(seg);
        for (const b of z.bars) {
          L.bars.push({ b, x, w: w1, seg });
          L.t1 = b.t1;
          x += w1;
        }
      }
      let base = bell + S * 3;
      for (const v of voices) {
        base += S * 2.5 + S2 * 3;
        const k = sc.voices.indexOf(v), from = L.segs.find((z) => z.sec.voices.includes(v));
        L.staves.push({
          voice: v, k, low: base, x: from.x0, name: from.xt,
          fresh: from.sec.voice === v && !lines.some((z) => z.staves.some((u) => u.voice === v))
        });
      }
      L.low = base;
      L.h = base + S * 3.4 - y;
      for (const { b, x: bx } of L.bars) for (const m of b.marks) L.marks.push(place(L, m, bx, w1));
      L.marks = L.marks.filter(Boolean).sort((p, q2) => p.t - q2.t);
      // two chords close together share one name, or the words would run into each other
      let named = -1e9;
      for (const q of L.marks) {
        if (q.kind !== 'chord' || q.n < 3) continue;
        if (q.x - named < Math.max(11, S * 1.35) * 4.6) q.unnamed = true; else named = q.x;
      }
      lines.push(L);
      y += L.h;
    }
    return { lines, S, narrow, margin, type, height: y + (narrow ? 160 : 200) };
  }
  function place(L, m, x, w) {
    const { S, S2 } = L, px = x + S * 1.7 + m.u * (w - S * 2.2);
    if (m.voice >= 0) { // a voice of the choir, on the stave it brought with it
      const st = L.staves.find((q) => q.k === m.voice); if (!st) return null;
      return {
        ...m, x: px, y: st.low - m.pitch * S2 / 2, s: S2 * (m.kind === 'part' ? .8 : 1.15),
        len: Math.max(0, m.d * w - S2 * 1.5), ink: VOICE_INK[m.voice % VOICE_INK.length]
      };
    }
    if (m.kind === 'part') return null;
    const low = L.bell + S * 3, o = { ...m, x: px, y: low - m.pitch * S / 2, s: S * (m.v < .5 ? .78 : 1), len: 0, ink: INK };
    if (m.kind === 'voice') { o.ink = '#83663f'; o.s = S * .78; o.y -= S * 2.3; }      // somebody humming, before there is a choir
    if (m.kind === 'star') o.y = L.bell - S * 3.1;
    if (m.kind === 'blot') o.y = low - S * 1.2;
    if (m.kind === 'hush') o.y = low - S * 1.5;
    if (m.kind === 'chord') {
      o.y = low - S * .1 * m.pitch;
      o.x += S * 1.5;
    }
    return o;
  }

  // ------------------------------------------------------------------ ink
  function text(G, str, x, y, size, { ink = INK, italic = false, align = 'left', alpha = 1, face = FELL } = {}) {
    G.font = `${italic ? 'italic ' : ''}400 ${size}px ${face}`;
    G.fillStyle = ink;
    G.textAlign = align;
    G.textBaseline = 'alphabetic';
    G.globalAlpha = alpha;
    G.fillText(str, x, y);
    G.globalAlpha = 1;
  }
  /** The size at which a line of words fits between two margins, if the wished for one is too large. */
  function fits(G, str, size, side, italic = false) {
    G.font = `${italic ? 'italic ' : ''}400 ${size}px ${FELL}`;
    return size * Math.min(1, (W - side * 2) / G.measureText(str).width);
  }
  /** Staves, bar lines, clef and titles of one line, written from the left as far as `reach`. */
  function ruling(G, L, reach, grow = 1) {
    const { S, S2 } = L, r = Math.min(L.x1, reach),
      staves = [
        { top: L.bell, s: S, ink: INK, x: L.x0 },
        ...L.staves.map((q) => ({ top: q.low - S2 * 3, s: S2, ink: VOICE_INK[q.k % VOICE_INK.length], x: q.x }))
      ];
    if (r <= L.x0) return;
    const rule = (x, w, deep = true) => {
      if (x > r + .5) return;
      G.lineWidth = w;
      G.beginPath();
      const low = staves.filter((q) => q.x < x + 1);
      if (deep) {
        G.moveTo(x, L.bell);
        G.lineTo(x, low[low.length - 1].top + low[low.length - 1].s * 3);
      } else for (const q of low) {
        G.moveTo(x, q.top);
        G.lineTo(x, q.top + q.s * 3);
      }
      G.stroke();
    };
    G.lineCap = 'butt';
    for (const q of staves)
      if (q.x < r) {
        G.strokeStyle = q.ink;
        G.globalAlpha = .62;
        G.lineWidth = Math.max(.7, S * .065);
        G.beginPath();
        for (let i = 0; i < 4; i++) {
          G.moveTo(q.x, q.top + i * q.s);
          G.lineTo(r, q.top + i * q.s);
        }
        G.stroke();
      }
    G.globalAlpha = .85;
    G.strokeStyle = INK;
    const thin = Math.max(1, S * .09);
    rule(L.x0, thin);
    for (const { x } of L.bars) if (x > L.xs) rule(x, thin, false);
    // a star ends with a double bar, and one that was woken with a heavy one
    for (const z of L.segs)
      if (z.last) {
        rule(z.x1 - S * .5, thin);
        rule(z.x1, z.sec.won ? S * .3 : thin);
      } else if (z.x1 >= L.x1 - 1) rule(z.x1, thin, false);
    G.globalAlpha = grow; clef(G, L.x0 + S * 1.5, L.bell, S);
    for (const q of L.staves) {
      const c = CHOIR.find((z) => z.id === q.voice);
      if (c && q.x < r)
        text(G, q.fresh ? c.name.replace('The ', '') : `${c.name.split(' ').pop().slice(0, 4)}.`, q.name + S * .3,
          q.low - S2 * 3 - S * .45, Math.max(12, S * 1.12) * (sheet?.type || 1),
          { ink: VOICE_INK[q.k % VOICE_INK.length], italic: true, alpha: grow });
    }
    for (const z of L.segs)
      if (z.first && z.xt < r) title(G, L, z, grow === 1 ? 1 : ease((r - z.xt) / (S * 12)));
    G.globalAlpha = 1;
  }
  function title(G, L, z, a) {
    const st = z.sec, wide = z.x1 - z.xt - L.S * 1.5;
    if (!st.name) return;
    const lit = st.won && !st.coda && st.kind !== 'cradle';
    let big = L.S * (sheet?.narrow ? 2.5 : 2.2) * (sheet?.type || 1);
    G.font = `400 ${big}px ${FELL}`;
    let w = G.measureText(st.name).width;
    const most = wide - (lit ? big : 0);
    if (w > most) {
      big *= most / w;
      w = most;
    }
    const y = L.y + L.S * 2.4 * Math.max(1, (sheet?.type || 1) * .95);
    text(G, st.name, z.xt, y, big, { ink: RUBRIC, alpha: a });
    if (lit) {
      G.globalAlpha = a;
      B.starAt(G, z.xt + w + big * .6, y - big * .3, big * .36, INK, 8);
      G.globalAlpha = 1;
    }
  }
  function clef(G, x, y, S) { // the bell that opens the staff, with its rope
    G.save();
    G.translate(x, y + S * 1.5);
    G.scale(S * .05, S * .05);
    G.lineWidth = 2.6;
    G.lineCap = 'round';
    G.strokeStyle = INK;
    G.fillStyle = '#d9a441';
    const b = new Path2D('M0-52c-1.500 0-2.200 1-2.400 2C-10-48-12.500-40-13-30c-.3 6-2 9-5.500 12.500h37C15-21 13.300-24 13-30 12.500-40 10-48 2.400-50c-.2-1-.9-2-2.400-2Z');
    G.fill(b);
    G.stroke(b);
    G.stroke(new Path2D('M-14-26c9 2.500 19 2.500 28 0M0-17.500V34c0 12-16 12-16 2 0-7 9-8 10-2M0 0c14-4 22 4 18 14-4 9-18 8-18-2'));
    G.beginPath();
    G.arc(0, -11, 3.6, 0, TAU);
    G.fill();
    G.stroke();
    G.restore();
  }
  /** One mark. age: seconds since it sounded, or Infinity once it is dry. */
  function ink(G, m, age) {
    const k = ease(age / RISE), wet = age < 1.4 ? 1 - age / 1.4 : 0; if (k <= 0) return; const { s } = m;
    G.save(); G.globalAlpha = k;
    if (m.kind === 'part') { // the choir's part: a small head, and a line for as long as it is held
      G.strokeStyle = G.fillStyle = m.ink;
      G.globalAlpha = k * .72;
      G.beginPath();
      G.moveTo(m.x, m.y - s * .5);
      G.lineTo(m.x + s * .42, m.y);
      G.lineTo(m.x, m.y + s * .5);
      G.lineTo(m.x - s * .42, m.y);
      G.closePath();
      G.fill();
      if (m.d > .3) {
        G.lineWidth = Math.max(1, s * .22);
        G.globalAlpha = k * .4;
        G.beginPath();
        G.moveTo(m.x + s * .7, m.y);
        G.lineTo(m.x + s * .7 + m.len * clamp01(age / .9), m.y);
        G.stroke();
      }
    } else if (m.kind === 'blot') {
      G.translate(m.x, m.y);
      const q = mix(.35, 1, ease(age / .22));
      G.scale(q, q);
      B.drawBlot(G, 0, 0, s, m.n, m.t);
    }
    else {
      const pop = m.kind === 'rest' ? 1 : 1 + .28 * Math.sin(clamp01(age / RISE) * Math.PI);
      G.translate(m.x, m.y);
      G.scale(pop, pop);
      const c = m.kind === 'rest' ? MOSS : m.ink; if (m.kind === 'rest') G.globalAlpha = k * .75;
      B.drawNote(G, m.kind, 0, 0, s, { n: m.n, ink: c, stem: m.kind === 'chord' ? 3 : m.kind === 'voice' ? 2.5 : 2.7 });
      if (m.kind === 'voice' && m.d > .3) {
        G.lineCap = 'round';
        G.strokeStyle = c;
        G.globalAlpha = k * .55;
        G.lineWidth = Math.max(1, s * .16);
        G.beginPath();
        G.moveTo(s * .8, 0);
        G.quadraticCurveTo(s * .8 + m.len * .5, s * .7, s * .8 + m.len * clamp01(age / .9), 0);
        G.stroke();
      }
      if (m.kind === 'chord' && m.n > 2 && !m.unnamed) {
        G.globalAlpha = k;
        text(G, B.CHORD_NAMES[Math.min(5, m.n)], s * 1.3, s * 1.55, Math.max(11, s * 1.35),
          { ink: '#8d5f14', italic: true, alpha: k });
      }
    }
    G.restore();
    if (wet > 0 && age !== Infinity && !isCalm() && m.kind !== 'rest' && m.kind !== 'blot'
      && m.kind !== 'part') { // the gold is still bright
      const r = s * (m.kind === 'chord' ? 3 + m.n : 2.6), q = G.createRadialGradient(m.x, m.y - s, 0, m.x, m.y - s, r * 1.5);
      q.addColorStop(0, `rgba(255,214,120,${.6 * wet})`);
      q.addColorStop(1, 'rgba(255,205,110,0)');
      G.save();
      G.globalCompositeOperation = 'multiply';
      G.fillStyle = q;
      G.fillRect(m.x - r * 1.5, m.y - s - r * 1.5, r * 3, r * 3);
      G.restore();
    }
  }
  /** The dry part of a line is kept as a picture, so only wet ink is drawn each frame. */
  function dry(L, now) {
    const pad = 34, all = now >= L.t1 + 1.5 || (ended && now >= L.t0);
    if (!L.cache) {
      const c = B.makeCanvas(W * R, (L.h + pad * 2) * R), G = c.getContext('2d');
      G.setTransform(R, 0, 0, R, 0, (pad - L.y) * R);
      L.cache = { c, G, pad };
      L.inked = 0;
      L.ruled = false;
    }
    const { G } = L.cache; if (!L.ruled && reachOf(L, now) >= L.x1) { ruling(G, L, Infinity); L.ruled = true; }
    while (L.ruled && L.inked < L.marks.length && (all || now - L.marks[L.inked].t > 1.5)) ink(G, L.marks[L.inked++], Infinity);
    return L.cache;
  }
  /** How far the pen has ruled this line: always a little ahead of the light. */
  const reachOf = (L, now) => (isCalm()
    ? (now >= L.t0 - 3 ? Infinity : 0)
    : now < L.t0 - 1.1
      ? 0
      : L.x0 + (L.x1 - L.x0) * ease((now - L.t0 + 1.1) / Math.max(1.6, Math.min(3.2, (L.t1 - L.t0) * .7))) + .6);

  /** The point of light: where on the page the music is. */
  function light(now) {
    const { lines } = sheet;
    let i = 0;
    while (i < lines.length - 1 && now >= lines[i + 1].t0) i++;
    const L = lines[i], N = lines[i + 1];
    const at = (Q, t) => {
      let j = 0;
      while (j < Q.bars.length - 1 && t >= Q.bars[j + 1].b.t0) j++;
      const { b, x, w } = Q.bars[j];
      return x + Q.S * 1.7 + clamp01((t - b.t0) / (b.t1 - b.t0)) * (w - Q.S * 2.2);
    };
    const p = { x: at(L, now), y: L.bell + L.S * 1.5, L, i };
    const m = L.marks.filter((q) => q.voice < 0 && q.kind !== 'part');
    let a = null, b = null;
    for (const q of m) {
      if (q.t <= now) a = q;
      else {
        b = q;
        break;
      }
    }
    if (a || b) {
      const ya = (a || b).y, yb = (b || a).y, u = a && b ? clamp01((now - a.t) / Math.max(.05, b.t - a.t)) : 0;
      p.y = mix(p.y, mix(ya, yb, ease(u)), .55) - (isCalm() ? 0 : Math.sin(u * Math.PI) * L.S * .7);
    }
    if (N && !isCalm()) {
      const lead = Math.min(.55, (N.t0 - L.t0) * .2), u = clamp01((now - (N.t0 - lead)) / lead);
      if (u > 0) {
        const e = ease(u);
        p.x = mix(p.x, N.xs, e);
        p.y = mix(p.y, N.bell + N.S * 1.5, e) - Math.sin(u * Math.PI) * 24;
        p.jump = u;
      }
    }
    return p;
  }

  // ------------------------------------------------------------------ the frame
  function heading(G, y) {
    const cx = W / 2, n = sheet.narrow, k = sheet.type, big = (n ? 31 : 52) * Math.min(1.15, k),
      bell = BELL_BY_ID?.[run?.bell]?.name || 'Bellwether', name = `What the ${bell} sang`, cross = 52 + 12 * k;
    text(G, name, cx, y + (n ? 74 : 98) * Math.min(1.1, k), fits(G, name, big, cross), { align: 'center' });
    const day = run?.daily
      ? `The voyage of ${DATE(`${dayOf(run.daily)}T12:00:00`)}`
      : `${DIFFICULTY[run?.difficulty]?.name || ''} voyage, chart ${run?.seed ?? ''}`;
    text(G, day, cx, y + (n ? 102 : 134) * Math.min(1.15, k), fits(G, day, (n ? 17 : 22) * k, 18, true),
      { align: 'center', italic: true, ink: SEPIA });
    const q = y + (n ? 122 : 160) * Math.min(1.15, k), w = Math.min(150, W * .28);
    G.strokeStyle = '#8d5f14';
    G.lineWidth = 1;
    G.beginPath();
    G.moveTo(cx - w, q);
    G.lineTo(cx - 16, q);
    G.moveTo(cx + 16, q);
    G.lineTo(cx + w, q);
    G.stroke();
    B.starAt(G, cx, q, 8, INK, 8);
  }
  function closing(G, y, now) {
    if (now < score.seconds - 3) return;
    const a = isCalm() ? 1 : ease((now - score.seconds + 3) / 2), n = sheet.narrow, k = sheet.type;
    const at = sum?.at ? `at ${sum.at}.` : '', size = (n ? 19 : 26) * k,
      first = sum?.won
        ? 'Here the Unsung joined in.'
        : run?.over?.how === 'left' ? 'Here the ship turned for home.' : `Here the bell fell quiet${at ? ',' : '.'}`;
    let lines = [first];
    if (/,$/.test(first)) // the place goes on a line of its own where there is no room beside
      lines = fits(G, `${first} ${at}`, size, 24, true) < size ? [first, at] : [`${first} ${at}`];
    G.save();
    G.globalAlpha = a;
    if (sum?.won) B.starAt(G, W / 2, y + 16, n ? 17 : 22, INK, 12);
    G.restore();
    lines.forEach((s, i) => text(G, s, W / 2, y + (sum?.won ? 72 : 44) + (i - (lines.length - 1) / 2) * size * 1.3,
      fits(G, s, size, 24, true), { align: 'center', italic: true, ink: SEPIA, alpha: a }));
  }
  let sheetPaint = null;
  /** The vellum itself. It travels with the music, so the page seems to be drawn past, not repainted. */
  function leather(y) {
    if (!sheetPaint) {
      const t = B.vellumTile(), c = B.makeCanvas(t.width, t.height);
      c.getContext('2d').drawImage(t, 0, 0);
      sheetPaint = g.createPattern(c, 'repeat');
    }     // a copy the graphics card can keep
    sheetPaint.setTransform(new DOMMatrix().translate(0, y).scale(1.2)); g.fillStyle = sheetPaint; g.fillRect(0, 0, W, H);
  }
  /** Browned edges and a ruled border, kept as one picture that does not move. */
  function edges() {
    if (!backdrop) {
      const c = backdrop = B.makeCanvas(W * R, H * R), G = c.getContext('2d');
      G.scale(R, R);
      const q = G.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .56);
      q.addColorStop(0, 'rgba(255,250,230,0)');
      q.addColorStop(.55, 'rgba(180,135,70,.03)');
      q.addColorStop(1, 'rgba(92,56,20,.44)');
      G.fillStyle = q;
      G.fillRect(0, 0, W, H);
      G.strokeStyle = 'rgba(74,48,22,.6)';
      const m = W < 640 ? 7 : 14;
      G.lineWidth = 1.2;
      G.strokeRect(m, m, W - m * 2, H - m * 2);
      G.lineWidth = .6;
      G.strokeRect(m + 4, m + 4, W - m * 2 - 8, H - m * 2 - 8);
      for (const [x, y] of [[m + 2, m + 2], [W - m - 2, m + 2], [m + 2, H - m - 2], [W - m - 2, H - m - 2]])
        B.starAt(G, x, y, W < 640 ? 5 : 9, INK, 8);
    }
    g.drawImage(backdrop, 0, 0, W, H);
  }
  function pageOf(L) { // calm: whole lines to a page, as in a bound score
    const pages = sheet.pages ||= (() => {
      const out = [];
      let top = 0, room = H - 96;
      sheet.lines.forEach((l) => {
        const start = out.length ? top : 0;
        if (!out.length) out.push(top = 0);
        else if (l.y + l.h - start > room) out.push(top = l.y - 18);
      });
      return out;
    })();
    let p = 0; for (const y of pages) if (L.y + 1 >= y) p = y; return p;
  }
  const limit = () => Math.max(0, sheet.height - H + 60);
  function draw(dt) {
    if (!sheet) return blankPage(); const now = T, p = light(now), calm = isCalm(), free = performance.now() < handUntil;
    if (!free) {
      const want = Math.min(limit(),
        calm
          ? pageOf(p.L)
          : ended
            ? limit()
            : Math.max(0,
              now < .1 ? 0 : (p.jump ? mix(p.L.y, sheet.lines[p.i + 1].y, ease(p.jump)) : p.L.y) + p.L.h * .5 - (H - 80) * .47));
      if (calm)
        scroll = want;
      else {
        const w = 2.6;
        speed += ((want - scroll) * w * w - speed * 2 * w) * dt;
        scroll += speed * dt;
      }
    }
    // paper that travels with the music
    leather(-scroll);
    g.save(); g.translate(0, -scroll); if (scroll < 260) heading(g, 0);
    for (const L of sheet.lines) {
      if (L.y > scroll + H + 60 || L.y + L.h < scroll - 60) {
        if (L.cache && Math.abs(L.y - scroll) > H * 2.5) L.cache = null;
        continue;
      }
      const reach = ended ? Infinity : reachOf(L, now); if (reach <= 0) continue;
      const c = dry(L, now);
      if (!L.ruled) ruling(g, L, reach, ease((now - L.t0 + 1.1) / .7));
      g.drawImage(c.c, 0, L.y - c.pad, W, L.h + c.pad * 2);
      for (let i = L.inked; i < L.marks.length; i++) {
        const m = L.marks[i], age = calm ? (now >= m.t ? 9 : -1) : now - m.t;
        if (age < 0) break;
        ink(g, m, age);
      }
    }
    closing(g, sheet.height - (sheet.narrow ? 138 : 170), now);
    if (!ended || !calm) { if (!ended) glow(p, calm); dust(dt, calm); }
    g.restore(); edges();
    line.style.transform = `scaleX(${clamp01(now / score.seconds).toFixed(4)})`;
  }
  function glow(p, calm) {
    const r = sheet.S * (calm ? 2.2 : 3.6 + Math.sin(T * 5) * .25);
    let q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    q.addColorStop(0, 'rgba(255,250,225,.98)');
    q.addColorStop(.16, 'rgba(255,226,140,.85)');
    q.addColorStop(.45, 'rgba(236,178,70,.3)');
    q.addColorStop(1, 'rgba(230,170,60,0)');
    g.fillStyle = q;
    g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    g.save();
    g.translate(p.x, p.y);
    B.starPath(g, 4, sheet.S * 1.1, sheet.S * .16);
    g.fillStyle = '#fffbea';
    g.fill();
    g.restore();
  }
  let sparkAt = 0;
  function dust(dt, calm) { // flecks of leaf that did not stick
    if (calm) return; if (sparkAt > T) sparkAt = T;
    for (const L of sheet.lines)
      for (const m of L.marks)
        if (m.t > sparkAt && m.t <= T && m.kind !== 'rest' && m.kind !== 'part' && m.kind !== 'blot' && sparks.length < 160) {
          const n = m.kind === 'chord' ? 6 + m.n * 4 : m.kind === 'star' ? 8 : 3;
          for (let i = 0; i < n; i++) {
            const a = Math.random() * TAU, v = 18 + Math.random() * 70;
            sparks.push({
              x: m.x, y: m.y - m.s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, a: 1, r: .8 + Math.random() * 2.2,
              w: Math.random() * 6
            });
          }
        }
    sparkAt = T; sparks = sparks.filter((s) => s.a > 0); for (const s of sparks) {
      s.vy += 46 * dt;
      s.vx *= 1 - dt * 1.6;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.a -= dt * .75;
      s.w += dt * 7;
      const f = Math.abs(Math.cos(s.w));
      g.globalAlpha = clamp01(s.a * 1.5);
      g.fillStyle = f > .7 ? '#fff0b8' : '#c98f2e';
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.w * .4);
      g.fillRect(-s.r, -s.r * f, s.r * 2, s.r * 2 * f + .3);
      g.restore();
    } g.globalAlpha = 1;
  }
  function blankPage() {
    leather(0); edges();
    const s = Math.min(30, W / 17) * Math.min(1.1, settings.text || 1);
    text(g, 'Too short a song to write down.', W / 2, H * .42, s, { align: 'center' });
    text(g, 'Ring three bars, and it will have something to sing.', W / 2, H * .42 + s * 1.5, s * .68,
      { align: 'center', italic: true, ink: SEPIA });
  }

  function frame(t) {
    if (!opened) return; raf = requestAnimationFrame(frame); const dt = Math.min(.1, Math.max(0, (t - last) / 1000)); last = t;
    if (playing) {
      let a = NaN; try { a = handle ? handle.now() : NaN; } catch { /* no music, then */ }
      if (Number.isFinite(a) && a !== heard.t) heard = { t: a, at: t };
      const live = Number.isFinite(a) && t - heard.at < 700 && a > 0;
      if (live) {
        const off = a - T;
        T = Math.abs(off) > .3 ? a : T + Math.max(0, dt + off * .12);
      } else if (!handle || t - heard.at > 700) T += dt;      // silence: our own clock carries on
      if (T >= score.seconds) finish();
    }
    // a page at rest is not painted again and again
    if (playing || stale || sparks.length || Math.abs(speed) > .4 || t < handUntil || (ended && !isCalm() && t - endedAt < 4000)) {
      stale = false;
      try {
        draw(dt);
      } catch (e) {
        console.warn(e);
      }
    }
  }

  // ------------------------------------------------------------------ playing
  let endedAt = 0;
  function keys() {
    const on = playing;
    playKey.querySelector('b').textContent = on ? 'Pause' : ended ? 'Play again' : 'Play';
    playKey.querySelector('i').innerHTML = icon(on ? 'pause' : ended ? 'repeat' : 'play');
    againKey.hidden = ended || !score;
    playKey.hidden = !score;
    keepKey.hidden = !score;
    clock.hidden = !score;
    playKey.classList.toggle('main', !ended); keepKey.classList.toggle('main', ended); el.classList.toggle('playing', on);
  }
  function hush() { const x = handle; handle = null; try { x?.stop?.(); } catch { /* already quiet */ } }
  function start() {
    if (!score) return;
    hush();
    T = 0;
    sparkAt = 0;
    sparks = [];
    ended = false;
    speed = 0;
    scroll = 0;
    handUntil = 0;
    heard = { t: -1, at: performance.now() };
    for (const L of sheet?.lines || []) L.cache = null;
    try {
      audio?.unlock?.();
      handle = audio?.playSong?.(song) || null;
    } catch (e) {
      console.warn('The song could not be played.', e);
      handle = null;
    }
    playing = true; stale = true; keys(); say('The song begins.');
  }
  function toggle() {
    if (!score) return; if (ended) { start(); return; } if (!playing && !handle && T === 0) { start(); return; }
    playing = !playing;
    heard.at = performance.now();
    try {
      playing ? handle?.resume?.() : handle?.pause?.();
    } catch {
      handle = null;
    }
    stale = true;
    keys();
    say(playing ? 'Playing.' : 'Paused.');
  }
  function finish() {
    T = score.seconds;
    playing = false;
    ended = true;
    endedAt = performance.now();
    stale = true;
    keys();
    say('The song is over. You can keep a poster of it.');
    if (!el.contains(document.activeElement) || document.activeElement === againKey)
      keepKey.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ the poster
  async function showPoster() {
    if (!score || !plate.hidden) return; if (playing) toggle(); const mine = voyage;
    const pic = h('div', { class: 'posterpic' }, h('p', { class: 'fine' }, 'Pulling a print…')),
      msg = h('p', { class: 'fine', role: 'status' }),
      save = button('star', 'Save the picture', () => keep(), 'main'), share = button('ring', 'Share', () => pass()),
      back = button('back', 'Back to the score', () => hidePoster());
    share.hidden = true;
    save.disabled = true;
    plate.replaceChildren(pic,
      h('div', { class: 'posterside' }, h('h1', null, 'A print of your voyage'),
        h('p', null, 'The road you sailed, the bell you sailed in, and every note, engraved round it. No two are alike.'),
        h('div', { html: flourish() }), h('div', { class: 'posterkeys' }, save, share, back), msg));
    plate.hidden = false; canvas.inert = dock.inert = shut.inert = true; back.focus({ preventScroll: true });
    if (!poster) {
      await new Promise((r) => setTimeout(r, 60));
      try {
        poster = await makeSouvenir(run, sum, song);
      } catch (e) {
        console.warn('No poster.', e);
      }
    }
    if (mine !== voyage || plate.hidden) return;
    if (!poster) { pic.replaceChildren(h('p', { class: 'fine' }, 'The press jammed. Go back and try again.')); return; }
    posterUrl ||= URL.createObjectURL(poster);
    pic.replaceChildren(h('img',
      {
        src: posterUrl,
        alt: `A poster of the voyage: the stars you visited joined in gold, with the score of the song engraved round them. ${sum?.won ? 'The Unsung sings.' : `It ended at ${sum?.at || 'a far star'}.`}`
      }));
    const name = souvenirName(run); save.disabled = false; if (document.activeElement === back) save.focus({ preventScroll: true });
    const file = typeof File === 'function' ? new File([poster], name, { type: 'image/png' }) : null;
    let can = false;
    try {
      can = !!(file && navigator.canShare?.({ files: [file] }));
    } catch { /* no sharing here */ }
    share.hidden = !can;
    function keep() {
      const a = h('a', { href: posterUrl, download: name });
      document.body.append(a);
      a.click();
      a.remove();
      msg.textContent = 'Saved with your downloads.';
      audio?.ui?.('seal');
    }
    async function pass() {
      try {
        await navigator.share({ files: [file], title: 'Bellwether' });
      } catch (e) {
        if (e?.name !== 'AbortError')
          msg.textContent = 'It could not be shared from here. You can still save it.';
      }
    }
  }
  function hidePoster() {
    if (plate.hidden) return false;
    plate.hidden = true;
    plate.replaceChildren();
    canvas.inert = dock.inert = shut.inert = false;
    keepKey.focus({ preventScroll: true });
    return true;
  }
  function dropPoster() { if (posterUrl) URL.revokeObjectURL(posterUrl); posterUrl = ''; poster = null; }

  // ------------------------------------------------------------------ opening and closing
  let hushed = [];
  function open(r, s) {
    if (opened) close(true);
    run = r;
    sum = s || {};
    opened = true;
    voyage++;
    song = score = sheet = null;
    T = 0;
    ended = playing = false;
    scroll = speed = 0;
    sparks = [];
    dropPoster();
    lastFocus = document.activeElement;
    if (!el.isConnected) (document.getElementById('ui') || document.body).append(el);
    el.hidden = false;
    plate.hidden = true;
    canvas.inert = dock.inert = shut.inert = false;
    hushed = [...(el.parentNode?.children || [])].filter((e) => e !== el && !e.inert);
    for (const e of hushed) e.inert = true;      // one page at a time
    requestAnimationFrame(() => el.classList.add('on'));
    addEventListener('keydown', onKey, true);
    addEventListener('bw-back', onBack, true);
    addEventListener('resize', onSize);
    document.addEventListener('visibilitychange', onHide);
    layout(); keys(); shut.focus({ preventScroll: true }); audio?.ui?.('page'); const mine = voyage;
    const ready = (compose ? Promise.resolve(compose) : import('./song.js').then((m) => m.composeSong)).then(async (fn) => {
      await B.facesReady(900);
      if (mine !== voyage || !opened) return;
      song = fn(run);
      score = B.readSong(song);
      canvas.setAttribute('aria-label',
        score ? `An engraved score: ${score.sections.map((q) => q.name).join(', ')}.` : 'An empty sheet.');
      layout();
      if (score) {
        start();
        playKey.focus({ preventScroll: true });
      } else {
        keys();
        say('Too short a song to write down. Ring three bars, and it will have something to sing.');
      }
    })
      .catch((e) => { console.warn('The song could not be written down.', e); score = null; if (opened) { layout(); keys(); } });
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); return ready;
  }
  function close(quiet) {
    if (!opened) return false;
    opened = false;
    voyage++;
    cancelAnimationFrame(raf);
    hush();
    playing = false;
    dropPoster();
    sheet = null;
    el.classList.remove('on');
    for (const e of hushed) e.inert = false;
    hushed = [];
    removeEventListener('keydown', onKey, true);
    removeEventListener('bw-back', onBack, true);
    removeEventListener('resize', onSize);
    document.removeEventListener('visibilitychange', onHide);
    if (quiet !== true) {
      audio?.ui?.('close');
      setTimeout(() => {
        if (!opened) el.remove();
      }, 320);
      lastFocus?.focus?.({ preventScroll: true });
      act?.songClosed?.();
    }
    return true;
  }
  function onKey(e) {
    const k = e.key;
    if (k === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!hidePoster()) close();
      return;
    }
    if (!plate.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' && !/^(BUTTON|INPUT)$/.test(document.activeElement?.tagName)) {
      e.preventDefault();
      toggle();
    } else if (k === 'r' || k === 'R')
      start();
    else if (k === 'p' || k === 'P')
      toggle();
    else if (!playing && sheet && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(k)) {
      e.preventDefault();
      by(k === 'Home'
        ? -1e6
        : k === 'End' ? 1e6 : (k.endsWith('Down') ? 1 : -1) * (k.startsWith('Page') || isCalm() ? H * .8 : 90));
    } else return;
    e.stopPropagation();
  }
  function onBack(e) { e.stopImmediatePropagation(); if (!hidePoster()) close(); }
  function onSize() {
    const at = scroll / Math.max(1, sheet?.height || 1);
    layout();
    if (sheet) scroll = Math.min(limit(), at * sheet.height);
  }
  function onHide() { if (document.hidden && playing) toggle(); }
  /** Turn the score by hand. While it plays, it finds its place again after a few seconds. */
  function by(d) {
    if (!sheet) return;
    scroll = Math.max(0, Math.min(limit(), scroll + d));
    speed = 0;
    handUntil = performance.now() + (playing ? 3500 : 1e9);
    stale = true;
  }
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); by(e.deltaY); }, { passive: false }); let grab = null;
  canvas.addEventListener('pointerdown', (e) => {
    grab = { y: e.clientY, moved: false };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const d = grab.y - e.clientY;
    if (grab.moved || Math.abs(d) > 6) {
      grab.moved = true;
      by(d);
      grab.y = e.clientY;
    }
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { grab = null; });

  return {
    open, close, el, get playing() { return playing; }, get isOpen() { return opened; }, toggle, start,
    /** For tests: jump to a moment without sound. */ seek(t) {
      hush();
      playing = false;
      ended = t >= score.seconds;
      T = Math.min(t, score.seconds);
      sparkAt = T;
      for (const L of sheet.lines) L.cache = null;
      const c = light(T);
      scroll = isCalm() ? pageOf(c.L) : Math.min(limit(), Math.max(0, ended ? limit() : c.L.y + c.L.h * .5 - (H - 80) * .47));
      speed = 0;
      stale = true;
      keys();
    }, get time() {
      return T;
    }, get score() {
      return score;
    }
  };
}

/** A daily voyage is known by its date, however it was handed over. */
const dayOf = (d) => String(d?.date || d).slice(0, 10);
