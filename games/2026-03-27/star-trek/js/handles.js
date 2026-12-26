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
  // Four strokes with one of them lit: which beat it comes on, in a shape nobody can take for a number of hits left.
  const clock = (b) => `<span class="when">${[0, 1, 2, 3].map((k) => `<i${k === b ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const EYE = '<svg class="eye" viewBox="0 0 24 12" aria-hidden="true"><path d="M2 3c5 6 15 6 20 0M6.500 7.500 5 10.500M12 8.500V12M17.500 7.500 19 10.500"/></svg>';
  const moment = (m) => (m.live || m.scrubbing ? m.state.barTick : null);
  function partMark(p, t) {
    if (t != null) { let open = false; for (let i = 0; i < p.open.length; i += 2) if (t >= p.open[i] && t < p.open[i + 1]) open = true; return open ? '<span class="opens now">open</span>' : `<span class="opens">${EYE}</span>`; }
    return `<span class="opens">${p.needRest >= 0 ? icon('rest') : p.needChord > 1 ? icon('chord') : ''}${p.beats?.length ? `<small>on</small>${p.beats.map((b) => `<b>${b + 1}</b>`).join('')}` : EYE}</span>`;
  }
  let shownTags = [];
  function tag(id, k, cls, html) {
    let t = pool.get(id); if (!t) { t = spare.pop() || h('div', { class: 'tag' }); pool.set(id, t); tags.append(t); t._k = ''; t._dx = t._dy = 0; }
    if (t._k !== k) { t._k = k; t.className = 'tag ' + cls; t.innerHTML = html + '<i class="lead"></i>'; t._w = 0; t._far = undefined; } t._seen = true; shownTags.push(t); return t;
  }
  function drawTags(m) {
    shownTags = []; const small = innerWidth < 760 || innerHeight < 520, t = moment(m); let any = false; if (m.future) for (const q of m.state.mutes) if (q.hp > 0 && (m.future.get(q.id) ?? q.hp) < q.hp) { any = true; break; }
    if (m.tags) for (const q of m.state.mutes) {
      if (q.hp <= 0) continue;
      if (q.boss) {
        for (const p of q.parts || []) {
          if (p.hp <= 0) continue; const end = m.future ? m.future.get(p.id) ?? p.hp : p.hp, mark = partMark(p, t), key = `${p.hp}|${end}|${mark}`, e = tag(p.id, key, `part${/ now/.test(mark) ? ' open' : ''}`, `<span class="hp">${p.hp}${end < p.hp ? `<u>${Math.max(0, end)}</u>` : ''}</span>${mark}`);
          const c = at(p.x, p.z, 0), f = at(p.x, p.z, p.r * .9); e._ax = c.x; e._ay = c.y + Math.max(16, (c.y - f.y) * .9) + (small ? 18 : 24); e._behind = c.behind;
        }
        continue;
      }
      const after = m.future ? m.future.get(q.id) : undefined, end = after === undefined ? q.hp : Math.max(0, after), acts = m.intents ? q.intent?.acts || [] : [], act = acts[0], hot = m.hover === q.id;
      const e = tag(q.id, `${q.hp}|${end}|${act ? act.kind + acts.map((a) => a.beat) : ''}|${q.elite}|${hot}|${any}`, `${q.elite ? 'elite ' : ''}${end <= 0 ? 'doomed ' : ''}${hot ? 'hover ' : ''}${any && end === q.hp && !hot ? 'spared' : ''}`,
        `${act ? `<span class="act">${icon(act.kind)}${acts.length > 1 ? `<span class="when">${[0, 1, 2, 3].map((k) => `<i${acts.some((a) => a.beat === k) ? ' class="on"' : ''}></i>`).join('')}</span>` : clock(act.beat)}</span>` : ''}<span class="hp">${q.hp}${end < q.hp ? `<u>${end}</u>` : ''}</span>`);
      const a = m.view?.unlockAnchor?.(q.id), p = a ? stage.project(a.x, a.y, a.z) : at(q.x, q.z, q.r * 1.800 + 1); e._ax = p.x; e._ay = p.y; e._behind = p.behind;
    }
    for (const e of shownTags) if (!e._w) { e._w = e.offsetWidth || 40; e._h = e.offsetHeight || 24; }
    // Tags that would lie on each other step apart, up to forty pixels, and keep a thread to what they belong to.
    const T = shownTags, floor = small ? 30 : 58; for (const e of T) { e._x = e._ax; e._y = Math.max(e._ay, floor + e._h); }
    for (let k = 0; k < 7; k++) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i], b = T[j], ox = (a._w + b._w) / 2 + 3 - Math.abs(a._x - b._x), oy = (a._h + b._h) / 2 + 3 - Math.abs(a._y - b._y); if (ox <= 0 || oy <= 0) continue;
      if (oy < ox) { const s = (a._y < b._y || (a._y === b._y && i < j) ? 1 : -1) * oy / 2; a._y -= s; b._y += s; } else { const s = (a._x < b._x ? 1 : -1) * ox / 2; a._x -= s; b._x += s; }
    }
    for (const e of T) {
      const tx = clamp(e._x - e._ax, -40, 40), ty = clamp(e._y - e._ay, -40, 40 + Math.max(0, floor + e._h - e._ay)); e._dx += (tx - e._dx) * .22; e._dy += (ty - e._dy) * .22;
      e.style.transform = `translate(${(e._ax + e._dx).toFixed(1)}px,${(e._ay + e._dy).toFixed(1)}px) translate(-50%,-100%)`; e.style.visibility = e._behind || e._ay < -12 || e._ax < -20 || e._ax > innerWidth + 20 ? 'hidden' : '';
      const l = Math.hypot(e._dx, e._dy), far = l > 13, lead = e.lastChild; if (far !== !!e._far) { e._far = far; lead.style.opacity = far ? 1 : 0; } if (far) { lead.style.height = l.toFixed(0) + 'px'; lead.style.transform = `rotate(${(Math.atan2(-e._dx, e._dy) * 57.300).toFixed(0)}deg)`; }
    }
    for (const [id, e] of pool) { if (!e._seen) { e.remove(); pool.delete(id); spare.push(e); } e._seen = false; }
  }
  let live = 0, recent = []; const sums = new Map();
  return {
    svg, tags, floats, spots, update,
    /** A word that rises from a place in the sky. */
    float(x, z, text, cls = '', y = 6) {
      if (live > 16) return null; const p = at(x, z, y); if (p.behind) return null; live++;
      // Words that would land on each other take turns upward.
      const now = performance.now(), wide = 14 + text.length * 7; recent = recent.filter((r) => now - r.t < 900); for (let i = 0; i < 6 && recent.some((r) => Math.abs(r.x - p.x) < r.w + wide && Math.abs(r.y - p.y) < 27); i++) p.y -= 28; if (p.y < 34) p.y = 34 + recent.length * 28; recent.push({ x: p.x, y: p.y, w: wide, t: now });
      const e = h('span', { class: 'float ' + cls, style: { left: clamp(p.x, 30, innerWidth - 30) + 'px', top: clamp(p.y, 30, innerHeight - 30) + 'px' } }, text); floats.append(e); e._off = () => { if (e.isConnected) live--; e.remove(); }; e._t = setTimeout(e._off, 1500); return e;
    },
    /** What one of them has taken from one chord, all its waves together: a single word that grows as they land. */
    strike(id, x, z, n, dmg) {
      const now = performance.now(), name = chordName(n); let r = sums.get(id);
      if (n > 1 && r && r.e.isConnected && now - r.t < 1700) { r.sum += dmg; for (const a of r.e.getAnimations?.() || []) a.currentTime = 90; } else { const e = this.float(x, z, String(dmg), 'plain'); if (!e) return 0; r = { e, sum: dmg + (n > 1 && r && now - r.t < 1700 ? r.sum : 0) }; sums.set(id, r); }
      r.t = now; r.e.textContent = n > 1 ? `${name.charAt(0).toUpperCase()}${name.slice(1)} ${r.sum}` : String(r.sum); if (n > 1) r.e.className = `float chord c${Math.min(5, n)}`; clearTimeout(r.e._t); r.e._t = setTimeout(r.e._off, n > 2 ? 1900 : 1500); return r.sum;
    },
    /** Is this point on the ship or its gold ring? extra is in pixels. */
    onShip(px, py, extra = 8) {
      const o = spots.at, a = spots.ship, b = spots.top; if (!o || !a) return false; const p = stage.pick(px, py), unit = SHIP_RING / Math.max(8, Math.abs(at(o.x + SHIP_RING * Math.cos(stage.rig.now?.yaw || 0), o.z - SHIP_RING * Math.sin(stage.rig.now?.yaw || 0)).x - a.x));
      if (p && Math.hypot(p.x - o.x, p.z - o.z) < SHIP_RING + extra * unit) return true;
      const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(a.x + dx * k - px, a.y + dy * k - py) < 20 + extra;
    },
    clear() { sums.clear(); for (const [, t] of pool) { t.remove(); spare.push(t); } pool.clear(); svg.style.display = 'none'; floats.textContent = ''; live = 0; },
  };
}
