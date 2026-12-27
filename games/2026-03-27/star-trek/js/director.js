// The director: where to stand while a bar plays.
//
// The whole bar is known before it is rung, so nothing here reacts. When a bar begins, a few moments worth seeing are
// chosen from it and a path past them is drawn from start to finish. A moment only says how the camera would like to
// stand; it never decides who is in the picture. For that, every step of the path is opened up just far enough to hold
// everyone who is alive, their numbers, the ship, the star, and any line or comet, on the part of the page that nothing
// covers. Then the path is walked once in secret, exactly as the camera will walk it, and mended wherever somebody would
// still have been lost. While the bar plays the camera follows it on a spring, never faster than an eye likes to be moved.
const BAR = 240, STEP = 8, N = BAR / STEP + 1, DEG = Math.PI / 180;
const BEFORE = 60, AFTER = 26;                                     // a thing is in the picture from a beat before it happens until it has sunk in
const LEAD = 24;                                                   // the camera arrives this many ticks late, so it is shown a place that far ahead
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const soft = (a, b, v) => { const k = clamp((v - a) / (b - a || 1)); return k * k * (3 - 2 * k); };
const KEYS = ['x', 'z', 'l', 'tilt', 'yaw'];                       // x, z: the ground looked at. l is the logarithm of the distance, so zooming is even
export const CROWN = 38;                                           // how tall the great ones stand
const TOP = { x: 95, z: 95, l: .95, tilt: 30, yaw: .5 };           // the fastest each may change in one second
const RIM = 97;                                                    // nothing further out than this needs to be seen
const along = (path, t) => {
  if (!path?.length) return null;
  const f = clamp(t / 6, 0, path.length - 1), i = Math.min(path.length - 1, Math.floor(f)), a = path[i], b = path[Math.min(path.length - 1, i + 1)], k = f - i;
  return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
};
const inside = (x, z) => { const k = Math.min(1, RIM / (Math.hypot(x, z) || 1)); return [x * k, z * k]; };

/**
 * director.begin(bar) as a bar is rung, update(dt, tick) every frame, settle(shot) to go back to a framing for planning,
 * yield() the moment somebody turns the sky. A shot is {x, z, r, tilt}: a circle on the arena, and how steeply to look at it.
 * Inside, a shot is a pose: the ground looked at, how far off, how steeply, and from which side.
 */
export function createDirector(stage) {
  const rig = stage.rig, at = { x: 0, z: 0, l: Math.log(240), tilt: 45, yaw: 0 }, vel = { x: 0, z: 0, l: 0, tilt: 0, yaw: 0 };
  let track = null, target = null, mode = 'off', rate = 1, finale = null, held = 0, mending = null, shown = [], arrived = null;
  const wide = () => stage.width / stage.height >= .8;
  const pose = (o) => { const p = rig.stand(o.x, o.z, o.r, o.tilt ?? rig.baseTilt, o.yaw || 0); return { x: p.x, z: p.z, l: Math.log(p.dist), tilt: p.tilt, yaw: p.yaw }; };
  const circle = (p) => rig.circle({ x: p.x, z: p.z, dist: Math.exp(p.l), tilt: p.tilt, yaw: p.yaw });

  // ------------------------------------------------------------------ who has to be in the picture
  // A place is [x, y, z, up, side, down]: a point in the sky, and the pixels to keep clear above, beside and below it.
  /** Everything that must be seen at each moment of the bar: call the result with a tick for a list of places. */
  function company({ sim, state, tall, tag = 30 }) {
    const born = new Map(), lines = [], star = state.star.r, comet = state.comet && state.comet.bar === state.bar ? state.comet : null, two = state.star2, sparks = [];
    for (const e of sim.events) { if (e.t === 'spawn') born.set(e.id, e.bt); else if (e.t === 'line') lines.push([e.bt, inside(e.x0, e.z0), inside(e.x1, e.z1)]); else if (e.t === 'kindle' && e.two) sparks.push(e.bt); }
    const mutes = []; for (const id in sim.mutePaths) {
      const m = state.mutes.find((q) => q.id === +id), path = sim.mutePaths[id], from = born.get(+id) || 0; if (!path.length) continue;
      mutes.push({ path, from, to: from + path.length * 6 >= BAR - 6 ? 1e9 : from + path.length * 6, y: tall?.(+id) || (m ? m.r * 1.65 + 6 : 11), boss: !!m?.boss, parts: m?.boss ? m.parts.filter((p) => p.hp > 0).map((p) => sim.partPaths[p.id]).filter(Boolean) : [] });
    }
    return (t) => {
      const o = along(sim.shipPath, t), out = [[o[0], 0, o[1], 0, 34, 28], [o[0], 15, o[1], 4, 20, 0], [0, 0, 0, 0, 20, 0], [0, star * 1.1, 0, 6, 0, 0]];
      for (const m of mutes) {
        if (t < m.from - 30 || t > m.to + AFTER) continue; const p = along(m.path, t - m.from);
        if (m.boss) { out.push([p[0], 0, p[1], 0, 40, 12], [p[0], CROWN, p[1], 4, 30, 0]); for (const q of m.parts) { const c = along(q, t); out.push([c[0], 0, c[1], 0, 30, 34], [c[0], 14, c[1], 0, 20, 0]); } } else out.push([p[0], 0, p[1], 0, 16, 10], [p[0], m.y, p[1], tag, 34, 0]);
      }
      for (const [bt, a, b] of lines) if (t > bt - BEFORE - 4 && t < bt + AFTER) out.push([a[0], 0, a[1], 4, 8, 4], [b[0], 0, b[1], 4, 8, 4]);
      if (comet && t > comet.bt0 - BEFORE - 4 && t < comet.bt1 + 12) { const k = clamp((t - comet.bt0) / (comet.bt1 - comet.bt0)), c = inside(mix(comet.x0, comet.x1, k), mix(comet.z0, comet.z1, k)); out.push([c[0], 0, c[1], 0, 22, 16], [c[0], 6, c[1], 10, 0, 0]); }
      if (two && sparks.some((bt) => t > bt - 30 && t < bt + AFTER)) { const a = two.a + two.w * t / 60; out.push([Math.cos(a) * two.d, 3, Math.sin(a) * two.d, 8, 20, 8]); }
      return out;
    };
  }

  // ------------------------------------------------------------------ making room for them
  /**
   * The nearest pose, no closer than this one and looking the same way, that has all of these places on the free part of
   * the page. For a given distance every place allows a span of positions along each axis; the least distance at which all
   * the spans still overlap is the answer. spare: extra pixels to keep all round.
   */
  function admit(p, places, spare = 0) {
    const b = rig.free, { ox, oy, f: F } = rig.lens, st = Math.sin(p.tilt * DEG), ct = Math.cos(p.tilt * DEG), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), n = places.length;
    const u0 = p.x * cy - p.z * sy, f0 = p.x * sy + p.z * cy; let U = u0, V = f0;
    const fits = (D) => {
      let lo = -1e9, hi = 1e9;
      for (let i = 0; i < n; i++) {
        const [x, y, z, up, , down] = places[i], f = x * sy + z * cy, c = (b.top + up + spare - oy) / F, e = (b.bottom - down - spare - oy) / F, q = D - y * st;
        hi = Math.min(hi, f - (c * q + y * ct) / Math.max(.05, st + c * ct)); lo = Math.max(lo, f - (e * q + y * ct) / (st + e * ct));
      }
      if (lo > hi) return false;
      for (const v of [clamp(f0, lo, hi), hi]) {                   // looking a little nearer stands us further back, which makes room at the sides
        let l = -1e9, r = 1e9;
        for (let i = 0; i < n; i++) {
          const [x, y, z, , side] = places[i], u = x * cy - z * sy, far = D - y * st - (x * sy + z * cy - v) * ct; if (far < 4) { l = 1; r = 0; break; }
          r = Math.min(r, u - (b.left + side + spare - ox) / F * far); l = Math.max(l, u - (b.right - side - spare - ox) / F * far);
        }
        if (l <= r) { U = clamp(u0, l, r); V = v; return true; }
      }
      return false;
    };
    const D = Math.exp(p.l); let lo = D, hi = D;
    if (!fits(D)) { do { lo = hi; hi *= 1.18; } while (hi < 900 && !fits(hi)); for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; } fits(hi); }
    return { x: U * cy + V * sy, z: V * cy - U * sy, l: Math.log(hi), tilt: p.tilt, yaw: p.yaw };
  }
  /** Is the ship behind a world from here? */
  function hidden(p, ship, worlds) {
    const D = Math.exp(p.l), st = Math.sin(p.tilt * DEG), ct = Math.cos(p.tilt * DEG), ex = p.x + Math.sin(p.yaw) * ct * D, ey = st * D, ez = p.z + Math.cos(p.yaw) * ct * D, dx = ship[0] - ex, dy = 5 - ey, dz = ship[1] - ez, L = dx * dx + dy * dy + dz * dz;
    return worlds.some((w) => { const k = ((w.x - ex) * dx - ey * dy + (w.z - ez) * dz) / L; return k > 0 && k < .985 && Math.hypot(ex + dx * k - w.x, ey + dy * k, ez + dz * k - w.z) < w.r + 2.5; });
  }
  /** A framing opened up just far enough for all of these places; the framing itself if they already fit. */
  function open(shot, places) { return circle(admit(pose(shot), places)); }

  /** One framing that holds everyone from the first tick of a bar to the last, for the camera that keeps still. */
  function hold(bar) { const who = company(bar), all = []; for (let t = 0; t <= BAR; t += STEP) all.push(...who(t)); return circle(admit(pose(bar.base), all, 6)); }

  // ------------------------------------------------------------------ choosing the moments
  /** A gentle turn toward standing behind the ship as she faces a place. It never swings right round. */
  const behind = (ship, x, z) => Math.sin(Math.atan2(ship[0] - x, ship[1] - z)) * (wide() ? .34 : .24);

  /** Everything in the bar that would be worth leaning in for, with how much it matters. */
  function moments({ sim, plan, state }) {
    const out = [], base = rig.baseTilt, low = base - (wide() ? 16 : 15), ship = (t) => along(sim.shipPath, t), hits = sim.hits.filter((h) => h.dmg > 0 && !h.shut), end = sim.summary;
    const middle = (list, o) => { let x = o[0] * .7, z = o[1] * .7, w = .7; for (const h of list) { x += h.x; z += h.z; w++; } return [x / w, z / w]; };
    // Her bell as the clapper strikes, and then the front of the ring on its way out.
    let first = true;
    for (let i = 0; i < 4; i++) {
      const a = plan.slots[i]; if (!a || a.type === 'chime') continue; const t = i * 60, o = ship(t), next = hits.filter((h) => h.bt >= t && h.bt < t + 80), f = middle(next, o);
      const yaw = behind(o, ...(next.length ? f : [0, 0])), toll = a.type === 'toll';
      const ringing = next.some((h) => h.chord > 1); out.push({
        t: t + 8, weight: first ? 3 + (ringing ? .6 : 0) : 1.4, from: 46, hold: 16, to: toll ? 84 : 58, k: .92,
        shot: (n) => { const q = ship(n), front = toll ? Math.max(0, n - t) / 60 * 38 : 0, r = Math.max(43, Math.min(88, front + 25)), g = soft(20, 85, n - t); return { x: mix(q[0] * .86 + f[0] * .14, f[0], g * .8), z: mix(q[1] * .86 + f[1] * .14, f[1], g * .8), r, tilt: mix(low, base - 5, g), yaw }; },
      }); first = false;
    }
    // A chord: come down toward the place just before it lands, with the ship still in the corner of the eye.
    const falls = [], least = wide() ? 52 : 44;
    for (const h of hits) { const q = falls.find((g) => Math.abs(g.t - h.bt) < 28 && Math.hypot(g.x - h.x, g.z - h.z) < 34); if (q) { q.n += h.dmg; q.chord = Math.max(q.chord, h.chord || 1); q.kills += h.hp <= 0; if (h.chord > 1) { q.x = mix(q.x, h.x, .35); q.z = mix(q.z, h.z, .35); q.last = h.bt; } } else falls.push({ t: h.bt, last: h.bt, x: h.x, z: h.z, n: h.dmg, chord: h.chord || 1, kills: +(h.hp <= 0) }); }
    for (const g of falls) {
      const o = ship(g.t), d = Math.hypot(g.x - o[0], g.z - o[1]); if (g.chord < 2 && !g.kills) continue; const big = g.chord > 2, near = clamp(d / 100, .14, .5);
      out.push({ t: g.t, weight: g.chord * 1.15 + g.kills * .4 + Math.min(1, g.n / 14), from: 62, hold: big ? 26 : 14, to: 52, k: big ? .95 : .7, shot: () => ({ x: mix(g.x, o[0], near), z: mix(g.z, o[1], near), r: clamp(d * (1 - near) + 15, least, 72), tilt: low + (big ? 1 : 6), yaw: behind(o, g.x, g.z) }) });
    }
    // Snuffers at the star: what they pinch out within a breath of each other is one loss, and it is worth seeing who did it.
    let pinch = null; const thief = new Set([...state.mutes, ...(state.arrivals || [])].filter((m) => m.type === 'snuffer').map((m) => m.id));
    for (const e of sim.events) if (e.t === 'snuff' && thief.has(e.id)) { if (pinch && e.bt - pinch.t < 40) pinch.lost += e.lost; else out.push(pinch = { t: e.bt, lost: e.lost, get weight() { return 2 + this.lost; }, from: 66, hold: 24, to: 50, k: .85, shot: () => ({ x: ship(e.bt)[0] * .2, z: ship(e.bt)[1] * .2, r: least + 6, tilt: low + 5, yaw: 0 }) }); }
    // Something is about to reach her.
    for (const h of sim.harm) if (h.dmg > 1) { const o = ship(h.bt), x = h.x ?? o[0], z = h.z ?? o[1], d = Math.min(60, Math.hypot(x - o[0], z - o[1])); out.push({ t: h.bt, weight: 1.5 + h.dmg * .3, from: 54, hold: 10, to: 50, k: .7, shot: () => ({ x: mix(o[0], x, .22), z: mix(o[1], z, .22), r: 44 + d * .3, tilt: low + 8, yaw: 0 }) }); }
    // The blow that ends the battle. Low, close, and we stay there.
    if (end.won) {
      const t = sim.ticks, l = hits[hits.length - 1], o = ship(t), star = end.how === 'kindle' || !l, x = star ? 0 : l.x, z = star ? 0 : l.z, tall = state.star.r, d = Math.hypot(x - o[0], z - o[1]), near = clamp(d / 100, .1, .5);
      finale = { t, star }; out.push({ t, weight: 20, from: 74, hold: 400, to: 1, k: 1, shot: () => ({ x: mix(x, o[0], near), z: mix(z, o[1], near), r: clamp(d * (1 - near) + (star ? tall + 9 : 14), star ? 36 : 28, 76), tilt: low - (wide() ? 3 : 2), yaw: behind(o, x, z) * 1.25 }) });
    }
    return out;
  }
  /** The best few of them, never so close together that the camera would have to hurry. */
  function pick(all) {
    const gap = 74 * rate, most = rate > 1.4 ? 1 : 2, kept = [];
    for (const m of all.sort((a, b) => b.weight - a.weight)) if (kept.length < most && kept.every((q) => Math.abs(q.t - m.t) >= gap)) kept.push(m);
    return kept;
  }

  // ------------------------------------------------------------------ drawing the path
  function draw(bar) {
    const { sim, state } = bar, quick = rate > 1.4 ? .72 : 1, worlds = [...state.planets, { x: 0, z: 0, r: state.star.r }], B = pose(bar.base), who = company(bar), calm = 1.35 * Math.sqrt(rate);
    shown = pick(moments(bar));
    // How the camera would like to stand, if it were alone.
    const wish = []; for (let i = 0; i < N; i++) {
      const t = i * STEP, s = { x: 0, z: 0, l: 0, tilt: 0, yaw: 0 }; let sum = 0;
      for (const m of shown) {
        const up = m.from * rate, w = soft(m.t - up, m.t - up * .2, t) * (1 - soft(m.t + m.hold, m.t + m.hold + m.to * rate, t)) * m.k * quick; if (!w) continue;
        const q = pose(m.shot(t)); q.l = Math.min(q.l, B.l); for (const k of KEYS) s[k] += q[k] * w; sum += w;
      }
      const over = Math.max(1, sum); for (const k of KEYS) s[k] = s[k] / over + B[k] * (1 - sum / over);
      while (s.tilt < rig.baseTilt + 8 && hidden(s, along(sim.shipPath, t), worlds)) s.tilt += 3;                     // look over a world, never through it
      wish.push(s);
    }
    // Which way to look is settled first; then, looking that way, how far to stand off so that everyone is in the picture.
    const look = smooth(wish, calm), near = Math.ceil(calm * 1.6), cast = Array.from({ length: N }, (_, i) => who(i * STEP));
    const raw = look.map((s, i) => { const all = []; for (const j of new Set([Math.max(0, i - near), i, Math.min(N - 1, i + near)])) all.push(...cast[j]); return admit(s, all, 6); });
    track = smooth(raw, calm).map((s, i) => ({ ...s, tilt: look[i].tilt, yaw: look[i].yaw }));
    mending = { who, left: 6 };                                    // one round a frame, so that no single frame has to wait for all of it
  }
  /** Walk the path as the camera will, and move it aside wherever somebody would be lost. True if anything was moved. */
  function mend(who, from) {
    const a = { ...at }, v = { ...vel }, eye = { ...at }, per = 60 * rate / 60, fix = track.map(() => ({ x: 0, z: 0, l: 0 })); let bad = false;
    for (let t = from, n = 0; t <= BAR; t += per, n++) {
      const to = read(t + LEAD * rate); chase(to, 6, 1 / 120, a, v); chase(to, 6, 1 / 120, a, v); for (const c of KEYS) eye[c] += (a[c] - eye[c]) * (1 - Math.exp(-PACE / 60));
      if (n % 4) continue; const q = admit(eye, who(t), 2), i = clamp(Math.round(t / STEP), 0, N - 1), f = fix[i]; if (Math.abs(q.x - eye.x) + Math.abs(q.z - eye.z) + (q.l - eye.l) * 100 < .05) continue;
      bad = true; for (const c of ['x', 'z', 'l']) { const d = q[c] - eye[c]; if (Math.abs(d) > Math.abs(f[c])) f[c] = d; }
    }
    if (!bad) return false; const wider = fix.map((_, i) => { const o = { x: 0, z: 0, l: 0 }; for (let j = -2; j <= 2; j++) { const f = fix[clamp(i + j, 0, N - 1)]; for (const c in o) if (Math.abs(f[c]) > Math.abs(o[c])) o[c] = f[c]; } return o; });
    track = track.map((s, i) => { const q = { ...s }; for (const c of ['x', 'z', 'l']) q[c] += blur(wider, i, 1, c) * 1.15; return q; }); return true;
  }
  function blur(list, i, sigma, key) {
    let v = 0, w = 0; const R = Math.ceil(sigma * 2.5);
    for (let j = -R; j <= R; j++) { const g = Math.exp(-j * j / (2 * sigma * sigma)), q = list[clamp(i + j, 0, N - 1)]; v += q[key] * g; w += g; }
    return v / w;
  }
  const smooth = (list, sigma) => list.map((_, i) => { const q = {}; for (const c of KEYS) q[c] = blur(list, i, sigma, c); return q; });
  const spot = {};
  function read(t) { const f = clamp(t / STEP, 0, N - 1), i = Math.min(N - 2, Math.floor(f)), k = f - i; for (const c of KEYS) spot[c] = mix(track[i][c], track[i + 1][c], k); return spot; }

  // ------------------------------------------------------------------ moving
  const PACE = 13;                                                 // how closely the rig follows what it is told
  /** One critically damped step toward a pose. It starts and stops gently whatever it is asked to do, and has a top speed. */
  function chase(to, w, dt, a = at, v = vel, hurry = 1) {
    for (const c of KEYS) { v[c] = clamp(v[c] + (w * w * (to[c] - a[c]) - 2 * w * v[c]) * dt, -TOP[c] * hurry, TOP[c] * hurry); a[c] += v[c] * dt; }
  }
  function show() { const c = circle(at); rig.follow(null); rig.pace = PACE; rig.framing(c.x, c.z, c.r, { tilt: c.tilt, yaw: c.yaw }); }

  return {
    get directing() { return mode === 'bar'; }, get moving() { return mode !== 'off'; }, /** For looking at the plan of a bar. */ get track() { return track; }, get moments() { return shown; },
    /**
     * bar: {state, sim, plan, speed, base, tall, tag}. base is the wide shot everything returns to, tall(id) how high the
     * number over a Mute hangs, tag how many pixels it takes.
     */
    begin(bar) { rate = bar.speed || 1; finale = null; held = 0; target = null; try { draw(bar); mode = 'bar'; } catch (e) { console.warn('The camera stays where it is.', e); track = null; mode = 'off'; } return mode === 'bar'; },
    /** Slower for a breath just before the blow that ends a battle. 1 is as it was. */
    pace(t) { if (mode !== 'bar' || !finale || rate > 1.4 || finale.star) return 1; return 1 - .55 * soft(finale.t - 26, finale.t - 8, t); },
    update(dt, tick, over = false) {
      if (mode === 'off') return; dt = Math.min(dt, .05); const half = dt / 2;
      if (mode === 'home') { chase(target, 3.6, half, at, vel, 1.15); chase(target, 3.6, half, at, vel, 1.15); show(); if (KEYS.every((c) => Math.abs(target[c] - at[c]) < (c === 'x' || c === 'z' || c === 'tilt' ? .03 : .0004) && Math.abs(vel[c]) < .05)) { mode = 'off'; arrived?.(); arrived = null; } return; }
      if (mending && (!mend(mending.who, tick) || !--mending.left)) mending = null;
      const to = read(tick + LEAD * rate); if (over) { held = Math.min(3, held + dt); to.l -= held * .035; }
      chase(to, 6, half); chase(to, 6, half); show();
    },
    /** Walk back to a framing, and say so on arrival. */
    settle(shot, then) { target = pose(shot); arrived = then || null; track = mending = null; finale = null; mode = 'home'; },
    /** Somebody has taken hold of the sky: it is theirs. */
    yield() { mode = 'off'; track = mending = null; arrived = null; for (const c of KEYS) vel[c] = 0; },
    /** Begin from a framing that something else set. */
    open, hold, from(shot) { Object.assign(at, pose(shot)); for (const c of KEYS) vel[c] = 0; },
  };
}
