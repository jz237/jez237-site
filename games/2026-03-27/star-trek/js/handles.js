// What the pen leaves on top of the sky: the helm, the aiming points, tags over the Mute, and words that float up.
import { h, clamp } from './dom.js';
import { icon } from './ink.js';
import { predictShip, CHIME_RANGE, chordName } from './sim.js';

/** The gold ring drawn round the ship. All of it is a handle. */
export const SHIP_RING = 10.2;

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, cls, parent) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); parent?.append(e); return e; };

/** The set of places the ship can reach this bar, and the course that gets nearest to a wished-for one. */
export function createHelm(state) {
  const end = (m) => { const p = predictShip(state, m); return p[p.length - 1]; }, N = 48, rim = [], grid = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, m = { x: Math.cos(a), z: Math.sin(a) }, e = end(m); rim.push(e); grid.push([m, e]); if (i % 2 === 0) for (const k of [.33, .66]) { const q = { x: m.x * k, z: m.z * k }; grid.push([q, end(q)]); } }
  const drift = end({ x: 0, z: 0 }); grid.push([{ x: 0, z: 0 }, drift]);
  return {
    rim, drift, end,
    /** The course whose end lies nearest to (x, z). A small dead zone round the drift point means "do not steer". */
    solve(x, z) {
      if (Math.hypot(x - drift[0], z - drift[1]) < 2.200) return { x: 0, z: 0 };
      let b = null, bd = 1e9; for (const [m, e] of grid) { const d = (e[0] - x) ** 2 + (e[1] - z) ** 2; if (d < bd) { bd = d; b = m; } }
      let m = { ...b }; const H = .04;
      for (let k = 0; k < 4; k++) {
        const e = end(m), ax = end({ x: m.x + H, z: m.z }), az = end({ x: m.x, z: m.z + H }), a = (ax[0] - e[0]) / H, c = (ax[1] - e[1]) / H, bb = (az[0] - e[0]) / H, d = (az[1] - e[1]) / H, D = a * d - bb * c;
        if (Math.abs(D) < 1) break; const ex = x - e[0], ez = z - e[1]; let nx = m.x + (d * ex - bb * ez) / D * .9, nz = m.z + (a * ez - c * ex) / D * .9; const l = Math.hypot(nx, nz); if (l > 1) { nx /= l; nz /= l; }
        const q = { x: nx, z: nz }, e2 = end(q), dd = (e2[0] - x) ** 2 + (e2[1] - z) ** 2; if (dd >= bd - 1e-4) break; bd = dd; m = q;
      }
      return m;
    },
  };
}

export function createHandles(stage) {
  const svg = s('svg', 'overlay'); svg.setAttribute('aria-hidden', 'true');
  const reach = s('path', 'reach', svg), range = s('path', 'range', svg), stem = s('path', 'stem', svg), hold = s('path', 'hold', svg);
  const knob = (cls, name) => { const g = s('g', 'knob ' + cls, svg); s('circle', 'halo', g).setAttribute('r', 25); s('circle', 'ringo', g).setAttribute('r', 15.500); const i = s('g', 'gl', g); i.innerHTML = name; return g; };
  const helm = knob('helm', '<path d="M-7 5 0-8 7 5 0 1.500Z"/>');
  const aims = [0, 1, 2, 3].map((i) => { const g = knob('aim', `<path d="M-9 0H-3.500M3.500 0H9M0-9V-3.500M0 3.500V9"/>`), t = s('text', '', g); t.setAttribute('y', -21); t.textContent = i + 1; g.style.display = 'none'; return g; });
  const tags = h('div', { class: 'tags', 'aria-hidden': 'true' }), floats = h('div', { class: 'floats', 'aria-hidden': 'true' }), pool = new Map(), spare = [];
  const leads = s('svg', 'leads'), under = s('path', 'under', leads), over = s('path', 'over', leads), dot = s('path', 'dots', leads); tags.append(leads);
  const at = (x, z, y = 0) => stage.project(x, y, z);
  const put = (g, p) => { g.style.display = p.behind ? 'none' : ''; g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); };
  const poly = (pts) => { let d = ''; for (const q of pts) { const p = at(q[0], q[1], .3); d += `${d ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; } return d; };
  const circ = (x, z, r) => { const a = []; for (let i = 0; i <= 48; i++) a.push([x + Math.cos(i / 24 * Math.PI) * r, z + Math.sin(i / 24 * Math.PI) * r]); return poly(a); };
  const spots = { helm: null, ship: null, top: null, at: null, aims: [null, null, null, null] };

  /** m: {state (as shown), plan, sim, helm, selected, active:'helm'|'aim'|null, show, tags, view} */
  function update(m) {
    const on = m.show && m.sim; svg.style.display = on ? '' : 'none'; spots.helm = spots.ship = spots.top = spots.at = null; spots.aims.fill(null);
    if (on) {
      const path = m.sim.shipPath, e = m.helm.end(m.plan.move), p = at(e[0], e[1]), sh = at(m.state.ship.x, m.state.ship.z), prev = at(...path[Math.max(0, path.length - 5)]);
      spots.ship = sh; spots.at = m.state.ship; spots.top = at(m.state.ship.x, m.state.ship.z, 11); spots.helm = p;
      hold.style.display = m.active === 'helm' || m.hint === 'helm' ? '' : 'none'; if (hold.style.display === '') hold.setAttribute('d', circ(m.state.ship.x, m.state.ship.z, SHIP_RING) + 'Z'); put(helm, p); const ang = Math.atan2(p.y - prev.y, p.x - prev.x) * 57.300 + 90; helm.lastChild.setAttribute('transform', `rotate(${(Math.hypot(p.x - prev.x, p.y - prev.y) > 2 ? ang : 0).toFixed(1)})`);
      helm.classList.toggle('hot', m.active === 'helm'); helm.classList.toggle('home', !!m.drawn && m.active !== 'helm' && Math.hypot(p.x - sh.x, p.y - sh.y) < 16); reach.style.display = m.active === 'helm' || m.hint === 'helm' ? '' : 'none'; if (reach.style.display === '') reach.setAttribute('d', poly(m.helm.rim) + 'Z');
      let rg = false, st = false;
      for (let i = 0; i < 4; i++) {
        const a = m.plan.slots[i], g = aims[i]; if (!a || a.type === 'toll') { g.style.display = 'none'; continue; }
        const o = path[Math.min(path.length - 1, i * 10)]; let x, z;
        if (a.type === 'lance') { const d = a.tx != null ? Math.max(9, Math.hypot(a.tx - o[0], a.tz - o[1])) : 30; x = o[0] + Math.cos(a.angle) * d; z = o[1] + Math.sin(a.angle) * d; } else { x = a.x; z = a.z; }
        const q = at(x, z), sel = m.selected === i; put(g, q); spots.aims[i] = q; g.classList.toggle('sel', sel); g.classList.toggle('chime', a.type === 'chime'); g.classList.toggle('hot', sel && m.active === 'aim');
        if (sel) { const c = at(o[0], o[1]); st = !m.drawn; stem.setAttribute('d', `M${c.x.toFixed(1)} ${c.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`); if (a.type === 'chime') { rg = true; range.setAttribute('d', circ(o[0], o[1], CHIME_RANGE)); } }
      }
      range.style.display = rg ? '' : 'none'; stem.style.display = st ? '' : 'none';
    }
    drawTags(m);
  }
  // Four strokes, with the beats it comes on lit: a shape nobody can take for a number of hits left (see beatsOf).
  const EYE = '<svg class="eye" viewBox="0 0 24 12" aria-hidden="true"><path d="M2 3c5 6 15 6 20 0M6.500 7.500 5 10.500M12 8.500V12M17.500 7.500 19 10.500"/></svg>';
  const moment = (m) => (m.live || m.scrubbing ? m.state.barTick : null);
  function partMark(p, t) {
    if (t != null) { let open = false; for (let i = 0; i < p.open.length; i += 2) if (t >= p.open[i] && t < p.open[i + 1]) open = true; return open ? '<span class="opens now">open</span>' : `<span class="opens">${EYE}</span>`; }
    return `<span class="opens">${p.needRest >= 0 ? icon('rest') : p.needChord > 1 ? icon('chord') : ''}${p.beats?.length ? `<small>on</small>${p.beats.map((b) => `<b>${b + 1}</b>`).join('')}` : EYE}</span>`;
  }
  let shownTags = [], width = 0;
  function tag(id, k, cls, html) {
    let t = pool.get(id); if (!t) { t = spare.pop() || h('div', { class: 'tag' }); pool.set(id, t); tags.append(t); t._k = ''; t._new = true; t._room = 0; }
    if (t._k !== k) { t._k = k; t.className = 'tag ' + cls; t.innerHTML = html; t._w = 0; } t._seen = true; shownTags.push(t); return t;
  }
  const beatsOf = (list) => `<span class="when">${[0, 1, 2, 3].map((k) => `<i${list.includes(k) ? ' class="on"' : ''}></i>`).join('')}</span>`;
  function drawTags(m) {
    shownTags = []; const small = stage.width < 760 || stage.height < 520, t = moment(m), alive = m.state.mutes.filter((q) => q.hp > 0); let any = false; if (m.future) for (const q of alive) if ((m.future.get(q.id) ?? q.hp) < q.hp) { any = true; break; }
    tags.classList.toggle('many', alive.length > (small ? 5 : 8));
    if (m.tags) for (const q of alive) {
      if (q.boss) {
        for (const p of q.parts || []) {
          if (p.hp <= 0) continue; const end = m.future ? m.future.get(p.id) ?? p.hp : p.hp, mark = partMark(p, t), key = `${p.hp}|${end}|${mark}`, e = tag(p.id, key, `part${/ now/.test(mark) ? ' open' : ''}`, `<span class="hp">${p.hp}${end < p.hp ? `<u>${Math.max(0, end)}</u>` : ''}</span>${mark}`);
          const c = at(p.x, p.z, 0), f = at(p.x, p.z, p.r * .9); e._ax = c.x; e._ay = c.y + Math.max(16, (c.y - f.y) * .9) + (small ? 18 : 24); e._behind = c.behind; e._foot = e._ay; e._size = 0;
        }
        continue;
      }
      const after = m.future ? m.future.get(q.id) : undefined, end = after === undefined ? q.hp : Math.max(0, after), acts = m.intents ? q.intent?.acts || [] : [], sign = m.intents && !acts.length ? m.signs?.get(q.id) : null, hot = m.hover === q.id;
      const act = acts.length ? { kind: acts[0].kind, beats: acts.map((a) => a.beat) } : sign || null;
      const e = tag(q.id, `${q.hp}|${end}|${act ? act.kind + act.beats : ''}|${q.elite}|${hot}|${any}`, `${q.elite ? 'elite ' : ''}${end <= 0 ? 'doomed ' : ''}${hot ? 'hover ' : ''}${any && end === q.hp && !hot ? 'spared' : ''}`,
        `${act ? `<span class="act ${act.kind}">${icon(act.kind)}${beatsOf(act.beats)}</span>` : ''}<span class="hp">${q.hp}${end < q.hp ? `<u>${end}</u>` : ''}</span>`);
      const a = m.view?.unlockAnchor?.(q.id), p = a ? stage.project(a.x, a.y, a.z) : at(q.x, q.z, q.r * 1.800 + 1), foot = at(q.x, q.z, 0); e._ax = p.x; e._ay = p.y; e._behind = p.behind; e._foot = foot.y; e._size = Math.max(8, (foot.y - p.y) * .55);
    }
    // While the player is aiming, a tag keeps the room its widest words have needed, so nothing shuffles as numbers change.
    for (const e of shownTags) if (!e._w) { e._w = e.offsetWidth || 40; e._h = e.offsetHeight || 24; e._room = m.live ? e._w : Math.max(e._room, e._w); }
    settle(m); draw();
    for (const [id, e] of pool) { if (!e._seen) { e.remove(); pool.delete(id); spare.push(e); } e._seen = false; }
  }

  // ------------------------------------------------------------------ finding each tag a place of its own
  // Twelve Mutes in a crowd leave no room for twelve tags right above them. Each tag looks round its Mute for the nearest
  // place that covers no other tag, not the ship, not a handle and not the words on the page; if that is not where it
  // belongs, a thread leads back to it. A tag stays where it is until it has a reason to move, so nothing trembles.
  const PLACES = [[0, 0]]; for (const d of [16, 30, 46, 64, 84, 108, 136]) for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI * 2; PLACES.push([Math.cos(a) * d * 1.45, Math.sin(a) * d]); }
  const blocks = [], page = []; let floorY = 1e9, lastSolve = 0, solveKey = '';
  const box = (x0, y0, x1, y1) => { blocks.push([x0, y0, x1, y1]); };
  const round = (p, x, up, down = x) => { if (p && !p.behind) box(p.x - x, p.y - up, p.x + x, p.y + down); };
  /** What no tag may cover: the ship, everything the hand can hold, her beats, the head of the page and the sentence. */
  function obstacles(m) {
    blocks.length = 0; const ship = m.state.ship, a = at(ship.x, ship.z), b = at(ship.x, ship.z, 11); box(a.x - 24, b.y - 4, a.x + 24, a.y + 12); for (const p of page) blocks.push(p);
    if (!m.show || !m.sim) return; round(spots.helm, 20, 20); for (const p of spots.aims) round(p, 20, 34, 20);
    for (const p of m.view?.beatSpots?.() || []) round(p, 18, 18);
  }
  const cross = (a, b) => { // do two threads cross?
    const side = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px), ax = a._ax, ay = a._ay, bx = ax + a._tx, by = ay + a._ty, cx = b._ax, cy = b._ay, dx = cx + b._tx, dy = cy + b._ty;
    return side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0;
  };
  /** How bad it would be for tag e to stand at (dx, dy) from its Mute. Covering something costs far more than any distance. */
  function price(e, dx, dy, T) {
    const w = e._room / 2 + 2, x = e._ax + dx, y = e._ay + dy, x0 = x - w, x1 = x + w, y0 = y - e._h - 1, y1 = y + 1, far = Math.hypot(dx / 1.45, dy); let c = far + Math.max(0, dy) * .5;
    if (x0 < 4) c += 900 + (4 - x0) * 9; if (x1 > stage.width - 4) c += 900 + (x1 - stage.width + 4) * 9; if (y0 < 5) c += 900 + (5 - y0) * 9; if (y1 > floorY) c += 900 + (y1 - floorY) * 9;
    const lap = (a0, b0, a1, b1) => { const ox = Math.min(x1, a1) - Math.max(x0, a0), oy = Math.min(y1, b1) - Math.max(y0, b0); return ox > 0 && oy > 0 ? ox * oy : 0; };
    for (const b of blocks) { const o = lap(b[0], b[1], b[2], b[3]); if (o) c += 420 + o * 1.4; }
    for (const q of T) {
      if (q === e || q._behind) continue; const qx = q._ax + q._tx, qy = q._ay + q._ty, qw = q._room / 2 + 2, o = lap(qx - qw, qy - q._h - 1, qx + qw, qy + 1); if (o) c += 500 + o * 2;
      if (q._size) { const k = lap(q._ax - q._size, q._ay, q._ax + q._size, q._foot); if (k) c += 10 + 34 * Math.min(1, k / (q._size * q._size)); }
    }
    return c;
  }
  function settle(m) {
    const T = shownTags, now = performance.now(), gone = Math.min(.1, (now - (settle.t || now)) / 1000); settle.t = now; if (!T.length) return; obstacles(m); if (width !== stage.width) { width = stage.width; for (const e of T) e._new = true; }
    floorY = stage.height - stage.rig.insets.bottom + 26; let moved = T.length !== solveKey; solveKey = T.length;
    for (const e of T) { if (e._new) { e._tx = e._ty = 0; moved = true; } if (moved) continue; if (Math.abs(e._ax - e._sx) + Math.abs(e._ay - e._sy) > (m.live ? 7 : 3) || e._room !== e._sr) moved = true; }
    // Handles and beats move with the hand: only a tag that is really in their way has to step aside.
    const pressed = !moved && T.some((e) => !e._behind && blocks.some((b) => { const w = e._room / 2, x = e._ax + e._tx, y = e._ay + e._ty; return Math.min(x + w, b[2]) - Math.max(x - w, b[0]) > 3 && Math.min(y, b[3]) - Math.max(y - e._h, b[1]) > 3; }));
    if ((moved || (pressed && now - lastSolve > 160)) && (now - lastSolve > (m.live ? 130 : 60) || T.some((e) => e._new))) {
      lastSolve = now; const order = T.slice().sort((a, b) => b._ay - a._ay || a._ax - b._ax);
      for (let pass = 0; pass < 4; pass++) {
        let still = true;
        for (const e of order) {
          let bx = e._tx, by = e._ty, best = price(e, bx, by, T); if (best < 1 && !bx && !by) continue; const stay = best;
          for (const [dx, dy] of PLACES) { if (Math.hypot(dx / 1.45, dy) >= best) continue; const c = price(e, dx, dy, T) + (e._new ? 0 : 9); if (c < best) { best = c; bx = dx; by = dy; } }
          if (stay - best > (e._new || stay > 400 ? .5 : 12)) { e._tx = bx; e._ty = by; still = false; }
        }
        if (still) break;
      }
      // Two threads that cross would lead the eye to the wrong Mute: let those two change places if both still fit.
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
        const a = T[i], b = T[j]; if (!(a._tx || a._ty) || !(b._tx || b._ty) || !cross(a, b)) continue; const s = [a._tx, a._ty, b._tx, b._ty], was = price(a, a._tx, a._ty, T) + price(b, b._tx, b._ty, T);
        a._tx = b._ax + s[2] - a._ax; a._ty = b._ay + s[3] - a._ay; b._tx = a._ax + s[0] - b._ax; b._ty = a._ay + s[1] - b._ay; if (price(a, a._tx, a._ty, T) + price(b, b._tx, b._ty, T) > was + 60) [a._tx, a._ty, b._tx, b._ty] = s;
      }
      for (const e of T) { e._sx = e._ax; e._sy = e._ay; e._sr = e._room; }
    }
    const k = 1 - Math.exp(-gone * 13); for (const e of T) { if (e._new) { e._dx = e._tx; e._dy = e._ty; e._new = false; } else { e._dx += (e._tx - e._dx) * k; e._dy += (e._ty - e._dy) * k; } }
  }
  const n1 = (v) => v.toFixed(1);
  function draw() {
    let d = '', dots = ''; const W = stage.width;
    for (const e of shownTags) {
      const x = e._ax + e._dx, y = e._ay + e._dy, off = e._behind || e._ay < -12 || e._ax < -20 || e._ax > W + 20 || e._ay > floorY + 60; e.style.visibility = off ? 'hidden' : '';
      // A Mute behind the words at the head of the page takes its number, and the thread to it, along.
      const dim = !off && page.some((b) => b[1] < 80 && e._ax > b[0] && e._ax < b[2] && e._ay > b[1] && e._ay < b[3]); if (e._dim !== dim) { e._dim = dim; e.style.opacity = dim ? 0 : ''; }
      e.style.transform = `translate(${n1(x)}px,${n1(y)}px) translate(-50%,-100%)`; if (off || dim) continue;
      const w = e._w / 2 - 6, tx = clamp(e._ax, x - w, x + w), ty = clamp(e._ay, y - e._h, y); if (Math.hypot(tx - e._ax, ty - e._ay) < 9) continue;
      const ay = e._ay + Math.min(5, e._size * .3); d += `M${n1(e._ax)} ${n1(ay)}L${n1(tx)} ${n1(ty)}`; dots += `M${n1(e._ax - 2.6)} ${n1(ay)}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z`;
    }
    if (leads._d !== d) { leads._d = d; under.setAttribute('d', d); over.setAttribute('d', d); dot.setAttribute('d', dots); }
  }
  // ------------------------------------------------------------------ words that rise
  let live = 0, recent = [], chord = null; const sums = new Map(), LIFT = 1.2;       // a word climbs this many times its own height while it can be read
  const SIZE = [[/c[45]/, 53, .46], [/c3/, 42, .46], [/chord|hurt|mend/, 32, .46], [/./, 21, .5]];
  /** How much of the page a word takes up when it is at its largest. */
  function measure(text, cls) { const [, px, k] = SIZE.find(([q]) => q.test(cls || 'plain')), z = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; return { w: text.length * px * k * z * .56 + 6, h: px * z }; }
  /** Put a word where it covers no other word and no number, wholly on the page and below its head. */
  function seat(p, text, cls) {
    const { w, h: tall } = measure(text, cls), x = clamp(p.x, w + 4, stage.width - w - 4), now = performance.now(), low = stage.rig.free.bottom - tall * .6;
    const top = page.reduce((y, b) => (b[1] < 80 && b[0] < x + w && b[2] > x - w ? Math.max(y, b[3]) : y), 6) + tall * LIFT; recent = recent.filter((r) => now - r.t < 1100);
    // The number of the one that is struck may be covered for a moment, others may not.
    const taken = (y) => recent.some((r) => Math.abs(r.x - x) < r.w + w && Math.abs(r.y - y) < (r.h + tall) * .55) || shownTags.some((e) => { const tx = e._ax + e._dx, ty = e._ay + e._dy - e._h / 2; return !e._behind && Math.abs(tx - x) < e._w / 2 + w && Math.abs(ty - (y - tall * .5)) < (e._h + tall) * .5 && Math.hypot(e._ax - p.x, e._ay - p.y) > 26; });
    const y0 = clamp(p.y, top, Math.max(top, low)); let y = y0; for (let i = 1; i < 15 && taken(y); i++) { const q = y0 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 15; if (q >= top && q <= low) y = q; }
    return { x, y, w, h: tall, t: now, text };
  }
  const sum = (key) => { const r = sums.get(key); return r && r.e.isConnected ? r : null; };
  return {
    svg, tags, floats, spots, update,
    /** A word that rises from a place in the sky. */
    float(x, z, text, cls = '', y = 6) {
      if (live > 16) return null; const p = at(x, z, y); if (p.behind) return null; const now = performance.now();
      if (text === 'dulled' && recent.some((r) => r.text === text && now - r.t < 500 && Math.abs(r.x - p.x) < 70)) return null;
      const s = seat(p, text, cls); recent.push(s); live++;
      const e = h('span', { class: 'float ' + cls, style: { left: s.x + 'px', top: s.y + 'px' } }, text); floats.append(e); e._off = () => { if (e.isConnected) live--; e.remove(); }; e._t = setTimeout(e._off, 1500); return e;
    },
    /** One word for several losses of the same kind that come close together: it counts them up. say(n) words it. */
    tallyUp(key, x, z, n, say, cls = '', y = 6) {
      const now = performance.now(); let r = sum(key);
      if (r && now - r.t < 900) { r.n += n; for (const a of r.e.getAnimations?.() || []) a.currentTime = 90; r.e.textContent = say(r.n); clearTimeout(r.e._t); r.e._t = setTimeout(r.e._off, 1500); } else { const e = this.float(x, z, say(n), cls, y); if (!e) return; sums.set(key, r = { e, n }); }
      r.t = now;
    },
    /** What one of them has taken from one blow. A chord gets a single word, however many it strikes: the greatest name, and all it did. */
    strike(id, x, z, n, dmg) {
      const now = performance.now();
      if (n < 2) { const r = sum(id); if (r && now - r.t < 500) { r.n += dmg; r.t = now; r.e.textContent = String(r.n); return r.n; } const e = this.float(x, z, String(dmg), 'plain'); if (e) sums.set(id, { e, n: dmg, t: now }); return dmg; }
      if (chord && (now - chord.t > 520 || now - chord.from > 1100 || !chord.e.isConnected)) chord = null;
      const c = chord || { n: 0, sum: 0, from: now, who: new Set() }, more = n > c.n; c.sum += dmg; c.who.add(id); c.t = now;
      if (more) c.n = n; const name = chordName(c.n), text = `${name.charAt(0).toUpperCase()}${name.slice(1)} ${c.sum}${c.who.size > 1 ? ` on ${c.who.size}` : ''}`, cls = `chord c${Math.min(5, c.n)}`;
      if (!chord) { c.e = this.float(x, z, text, cls); if (!c.e) return c.sum; chord = c; c.at = recent[recent.length - 1]; } else {
        // A greater one takes the word to its own place; a lesser one only adds to it.
        if (more) { recent = recent.filter((r) => r !== c.at); const s = seat(at(x, z, 6), text, cls); recent.push(c.at = s); c.e.style.left = s.x + 'px'; c.e.style.top = s.y + 'px'; c.e.className = `float ${cls}`; } else { const w = measure(text, cls).w; c.at.w = w; c.e.style.left = clamp(c.at.x, w + 4, stage.width - w - 4) + 'px'; }
        c.e.textContent = text; for (const a of c.e.getAnimations?.() || []) a.currentTime = 90;
      }
      clearTimeout(c.e._t); c.e._t = setTimeout(c.e._off, c.n > 2 ? 1900 : 1500); return c.sum;
    },
    /** Is this point on the ship or its gold ring? extra is in pixels. */
    onShip(px, py, extra = 8) {
      const o = spots.at, a = spots.ship, b = spots.top; if (!o || !a) return false; const p = stage.pick(px, py), unit = SHIP_RING / Math.max(8, Math.abs(at(o.x + SHIP_RING * Math.cos(stage.rig.now?.yaw || 0), o.z - SHIP_RING * Math.sin(stage.rig.now?.yaw || 0)).x - a.x));
      if (p && Math.hypot(p.x - o.x, p.z - o.z) < SHIP_RING + extra * unit) return true;
      const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(a.x + dx * k - px, a.y + dy * k - py) < 20 + extra;
    },
    /** The parts of the page that tags must keep off: the head's own pieces, and the sentence over the staff. */
    page(heads, foot) { page.length = 0; for (const e of heads) { const b = e.getBoundingClientRect(); if (b.width && b.height) page.push([b.left - 4, b.top - 4, b.right + 6, b.bottom + 3]); } const f = foot?.getBoundingClientRect(); if (f?.height) page.push([f.left + f.width * .16, f.top - 2, f.right - f.width * .16, f.bottom]); },
    /** A new bar: tags may take back the room they kept for the last one. */
    newBar() { for (const [, e] of pool) { e._room = 0; e._w = 0; } },
    clear() { sums.clear(); chord = null; recent = []; leads._d = null; for (const p of [under, over, dot]) p.removeAttribute('d'); for (const [, t] of pool) { t.remove(); spare.push(t); } pool.clear(); svg.style.display = 'none'; floats.textContent = ''; live = 0; },
  };
}
