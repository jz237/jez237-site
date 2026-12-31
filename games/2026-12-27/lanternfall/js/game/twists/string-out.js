// The first flight out of the crack into the light, and the two swells that show what shade does. twists/daylight.js makes it and calls load(level), update(dt), reset(). It draws nothing of its own: it says when.
// G.twists.current.out. What others may ask: at (s since the ship came out, -1: not yet) · taught (the lesson has been watched) · busy (one of the scenes below is under way: nobody else should borrow a cloud or the great bird now)
//   look: seconds left of the first look. Nobody asks anything of the pilot in it, and nobody hurts him (director.js, daylight.js)
//   the slot      the air in it hums louder the nearer the light is, and the eye opens; over the rim it closes again in two seconds
//   the bird      as large as the ship, comes past from behind, flies through the heart in the bridge and away along the strings
//   the gust      runs over the wood from the left and reaches the lowest string, which sounds; sixty birds go up from it
//   the lesson    two swells graze in the sun. As soon as both have been looked at for a second a cloud goes over them: they fold up and lie down. It goes on, and they get up. Again every 25 s until somebody has watched it for three
//   the purse     beside the crack a dark hand holds the shadow of the bird, and the bird cannot get away; then it does. Once in a flight, before the first chime
// Nobody loses the stick or the view. In a second flight there is no waiting: the same things come, one after the other, sooner
import * as THREE from '../../../vendor/three.module.min.js';
import { TYPES } from '../enemy-minds.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { reducedMotion } from '../../ui/dom.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), M4 = new THREE.Matrix4(), DOWN = new THREE.Vector3(0, -1, 0), SAND = [.62, .50, .36], back = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const SLOT = [-52, 158, 15, 44] /* x, z, half sizes */, HEART = [0, 40, 70], WAIT = { bird: 1.6, gust: 5.6, lesson: 14 }, SOON = { bird: .8, gust: 3.4, lesson: 6 }, AGAIN = 25, WATCH = 3, LOOK = 15, PACE = 9, BIG = 3.8, HIGH = 11, LAMP = new THREE.Color(1, .80, .46), MEADOW = [[-37.5, 52], [-37.5, 47], [-37, 44]] /* the wood left of the bridge: straight on from the rim, and in the sun */, HELD = 15 /* so high over the ground does the bird hang: lower, and whoever has the sun behind him sees bird and hand in one place */, PURSE = [[-27, 121, 1, -.7, 1.3], [-84, 44, -1, .5, -1.4], [-134, 100, -1, .9, -1.2]]; // where the hand lies in wait (all in the sun), from which side it comes, and where the bird flies off to
export function createStringOut(G) {
  const S = { at: -1, taught: false, get look() { return level && S.at >= 0 ? Math.max(0, (when === WAIT ? LOOK : LOOK * .4) - S.at) : 0; }, get busy() { return !!cloud || purse.on; }, purse: null, pair: [], watched: 0, rounds: 0, show: 0 }, open = () => G.open, spot = new THREE.Vector3(), across = new THREE.Vector3(1, 0, 0), purse = { on: false, done: false, t: 0, asked: 0, n: 0, from: 1, bird: null, at: new THREE.Vector3(), yaw: 0, look: 0 };
  S.purse = purse; let level = null, when = WAIT, expo = 1, mine = false, hum = false, did = 0, front = -1, wind = null, chirp = null, cloud = null, lead = 0, seen = 0, rest = 0, far = 0, tuft = 0;
  const flashy = () => !G.save.settings.reducedFlash, calm = () => reducedMotion.matches || G.save.settings.reducedMotion;
  G.events.on('first-place', () => { if (level && G.level === level && S.at < 0 && G.player.pos.distanceTo(V.set(...level.start.pos)) > 60) out(); }); // the director may say it early, while the ship is still in the hall: then the ship is asked, in update
  function out() { S.at = 0; const T = G.twists.current; if (T) T.quiet = Math.max(T.quiet, S.look); for (const e of G.enemies.list || []) if (e.awake && !e.friend && !e.T.open && !e.fixed) G.enemies.rest(e); /* whoever came up after the ship out of the hall lets go of it */ if (flashy()) { expo = Math.max(expo, 1.55); mine = true; } }

  // ---- the slot
  const inSlot = p => Math.abs(p.x - SLOT[0]) < SLOT[2] && Math.abs(p.z - SLOT[1]) < SLOT[3] ? smooth(-26, 16, p.y) : 0;
  function slot(dt) {
    const k = S.at < 0 ? inSlot(G.player.pos) : 0; if (k > .12 && !hum && S.at < 0) { hum = true; G.audio.play('rim-air', { gain: .9 }); } if (k <= 0) hum = false;
    const to = S.at >= 0 || !flashy() ? 1 : 1 + .30 * k; if (!mine && to === 1) return; expo = S.at >= 0 ? 1 + (expo - 1) * Math.exp(-1.9 * dt) : damp(expo, to, 3, dt); mine = Math.abs(expo - 1) > .004; if (!mine) expo = 1; G.gfx.post.exposure = expo;
  }
  // ---- the bird that comes past, and shows the eye the way: over the wood, through the heart, along the strings
  const spaced = (p, n) => new THREE.CatmullRomCurve3(p.map(q => q.isVector3 ? q : new THREE.Vector3(...q)), false, 'centripetal').getSpacedPoints(n);
  function pass() {
    const B = G.places?.birds, P = G.player; if (!B?.fly) return; const w = open().land ? P.pos : V.set(0, 0, 0), g = [];
    if (P.pos.z > 84 && P.pos.y < 70) { // from behind the left shoulder
      V.copy(P.fwd).setY(0).normalize(); W.set(-V.z, 0, V.x); const at = (r, u, f) => new THREE.Vector3(w.x + W.x * r + V.x * f, w.y + u, w.z + W.z * r + V.z * f); g.push(at(-15, 2, -16), at(-10, .5, 6), at(-4.5, -1, 20)); X.set(HEART[0], HEART[1], HEART[2]); g.push(X.clone().lerp(g[2], .42).add(V.set(0, 1.5, 0)), HEART, [9, 47, 34], [11, 58, -30], [2, 60, -130], [-24, 74, -230], [-90, 104, -330]);
    } else { const f = X.copy(P.fwd).setY(0).normalize(), r = W.set(-f.z, 0, f.x), at = (a, u, b) => new THREE.Vector3().copy(P.pos).addScaledVector(r, a).addScaledVector(f, b).add(V.set(0, u, 0)); g.push(at(-16, 1, -20), at(-11, 0, 8), at(0, 2, 30), at(20, 14, 90), at(30, 50, 190), at(20, 90, 330)); }
    const p = spaced(g, 30); B.fly(p, Math.max(9, new THREE.CatmullRomCurve3(p).getLength() / 24)); G.audio.play('string-birds', { pos: p[2], gain: .45, rate: .7 });
  }
  // ---- the gust, from the left over the wood to the lowest string
  function gust(dt) {
    if (front < 0) return; front += dt * 46; const U = open().passes?.U?.uGust, x = -150 + front, k = smooth(0, 30, front) * smooth(260, 150, front); if (U && U.value.w < k * .55) { U.value.x = .96; U.value.y = -.28; U.value.w = k * .55; } wind?.set?.({ gain: .85 * k });
    for (let i = 0; i < 2 && (tuft += dt * 26) > 1; i++) { tuft -= 1; V.set(x + (Math.random() - .5) * 14, 60, 96 - Math.random() * 190 - x * .28); const h = G.world.raycast(V, DOWN, 90); if (h < 0 || V.distanceToSquared(G.player.pos) > 48000) continue; V.y += .8 - h; W.set(.8, .35, -.2).normalize(); G.fx.dust?.(V, W, 1.7, 1, SAND); }
    if (did < 3 && x > -10) { did = 3; G.strings?.sound?.(0, 1); if (!calm()) G.player.trauma = Math.max(G.player.trauma, .20 * (G.save.settings.shake ?? 1)); G.strings?.light?.(0, .7); glowT = 1; }
    if (did === 3 && x > 4) { did = 4; G.places?.birds?.rise?.(1); G.audio.play('string-birds', { pos: X.set(0, 74, 10), gain: 1 }); } if (front > 260) { front = -1; wind?.stop?.(1.5); wind = null; }
  }
  let glowT = 0;

  // ---- the lesson. A swell of its own kind: it never takes part in anything, unless it is shot at, and then it is one like the others
  const KIND = Object.assign(Object.create(TYPES.swell), {
    wake: 0, patrol: e => { e.want.set(0, 0, 0); return true; },
    pose(e, C, dt) { // drawn out and breathing while it grazes; folded flat and lying on its end plate when it sleeps. It goes down in three clacks like a deck chair
      const f = e.fold, s = f < 1 ? f : 1, q = s * 3, step = Math.min(3, Math.floor(q) + back(clamp((q % 1) * 1.7))) / 3, k = s >= 1 ? 1 : s <= 0 ? 0 : clamp(step, 0, 1.05), br = .5 + .5 * Math.sin(e.a.clock * 1.25 + e.seed * 6), nod = Math.sin(e.a.clock * .62 + e.seed * 9);
      const tip = smooth(.45, 1, k), wide = lerp(.86 + .30 * br, .15 + .012 * Math.sin(e.a.clock * .9), Math.min(1, k)); e.model ||= new THREE.Matrix4(); e.model.makeRotationZ(lerp(.10 * nod, 1.5, tip)); e.model.multiply(M4.makeRotationX(lerp(.16 + .16 * Math.sin(e.a.clock * .4 + e.seed), 0, tip))); e.model.multiply(M4.makeScale(wide, 1.0 + .05 * (1 - br), 1.0 + .05 * (1 - br))); e.a.open = 1.5 * (1 - k); e.shrink = .9 * k; e.radius = e.r * .9;
    },
    glow(e, C, dt, d) { const k = (1 - Math.min(1, e.fold * 1.2)) * e.a.form; // in the sun a lamp of paper that breathes, in the shade a burnt out one: the light goes first, and then it folds
      const br = .85 + .15 * Math.sin(e.a.clock * 1.25 + e.seed * 6), n = Math.min(1, e.fold * 1.6) * e.a.form; if (k > .01) { C.G.gfx.addLight(e.pos, LAMP, 70 * k * br, 26); C.art.glint(e.pos, 2.5 * e.scale, LAMP, .55 * k * br, 0, 0, 2.2, e.seed); C.art.glint(e.pos, 1.0 * e.scale, LAMP, 1.3 * k * br, 0, 0, 2.2, e.seed); }
      if (n > .02) { C.art.darkness(e.pos, 1.05 * e.scale, .62 * n, e.seed); C.art.darkness(V.copy(e.pos).setY(e.low + .8), 1.5 * e.scale, .30 * n, e.seed + .4); } return true; },
    struck(e, C, o) { loose(e); return TYPES.swell.struck(e, C, o); }
  });
  function loose(e) { const i = S.pair.indexOf(e); if (i >= 0) S.pair.splice(i, 1); e.T = TYPES.swell; e.fixed = false; e.slim = true; e.shrink = 0; e.home.copy(e.pos); shy.push(e); for (const o of S.pair) o.fright = 6; if (cloud) letGo(); }
  const shy = [];
  function put(p, wide = 7.5, deep = 3.5) {
    clear(); spot.copy(p); X.copy(p).sub(G.player.pos).setY(0); if (X.lengthSq() < 1) X.set(0, 0, -1); X.normalize(); across.set(-X.z, 0, X.x); // from left to right, as the pilot sees it
    for (const s of [-1, 1]) { V.copy(p).addScaledVector(across, wide * s).addScaledVector(X, deep * s); const h = floor(V.x, V.z); if (h == null) continue; const e = G.enemies.spawn('swell', V.setY(h + HIGH), { fixed: true, home: V }); if (!e) continue; e.T = KIND; e.scale = BIG; e.r = e.radius = KIND.r * BIG; e.fold = 0; e.dark = 0; e.dmg = .4; e.low = h; e.side = s; e.root = new THREE.Vector3(V.x, 0, V.z); e.heading.copy(across).multiplyScalar(-1).addScaledVector(X, -.5 * s).normalize(); e.a.form = 0; e.clack = 0; S.pair.push(e); }
  }
  function clear() { for (const e of S.pair) { e.alive = false; for (const L of [G.enemies.list, G.targets]) { const i = L.indexOf(e); if (i >= 0) L.splice(i, 1); } } S.pair.length = 0; if (cloud) letGo(); }
  const floor = (x, z) => { X2.set(x, 86, z); const h = G.world.raycast(X2, DOWN, 130, 0); return h < 0 ? null : 86 - h; }, X2 = new THREE.Vector3(), RED = new THREE.Color(1, .10, .07);
  const lit = p => (G.twists.current?.sun || open().sunAt)(p);
  // A level place in the sun, well in sight, where nothing else goes about. eye: from where it is to be seen, dir: along which way
  function choose(eye, dir) {
    let best = null, bw = 1e9; const a0 = Math.atan2(dir.x, dir.z); for (const d of [50, 56, 62, 44]) for (const a of [0, .16, -.16, .32, -.32, .5, -.5]) {
      const x = eye.x + Math.sin(a0 + a) * d, z = eye.z + Math.cos(a0 + a) * d, y = floor(x, z); if (y == null || y > eye.y + 12 || y < eye.y - 46) continue; const u = Math.cos(a0 + a) * 9, v = -Math.sin(a0 + a) * 9, y1 = floor(x + u, z + v), y2 = floor(x - u, z - v); if (y1 == null || y2 == null || Math.abs(y1 - y) > 5 || Math.abs(y2 - y) > 5) continue;
      V.set(x, y + HIGH, z); if (G.world.sd(x, y + HIGH, z) < 5 || !G.world.clear(eye, V, .6)) continue; let w = Math.abs(a) * 40 + Math.abs(d - 50) * .4 + Math.abs(y1 - y2) * 2; if (lit(V) < .7) w += 60; V.set(x + u, y1 + HIGH, z + v); if (lit(V) < .7) w += 60; V.set(x - u, y2 + HIGH, z - v); if (lit(V) < .7) w += 60; if (G.enemies.count(V, 45)) w += 90; for (const c of G.level.chimes || []) if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 40) w += 90;
      if (w < bw) { bw = w; best = (best || new THREE.Vector3()).set(x, y, z); }
    } return bw < 85 ? best : null;
  }
  // Where in the window? 1: in its middle half
  function sight(p) { const c = G.gfx.camera; V.copy(p).applyMatrix4(c.matrixWorldInverse); if (V.z > -4) return 0; const t = Math.tan(c.fov * Math.PI / 360), x = Math.abs(V.x / (-V.z * t * c.aspect)), y = Math.abs(V.y / (-V.z * t)); return x < .58 && y < .58 ? 1 : x < .95 && y < .95 ? .5 : 0; }
  // One of the clouds that nobody is looking at is taken for it: its body hangs far off over the way to the sun, its shade is what matters
  function call() {
    const L = open().clouds, s = open().sun, y = Math.max(s.y, .07); let best = null, bd = -1; for (const c of L) { if (c.hold > 0 || c.y != null) continue; const d = Math.hypot(c.x - G.player.pos.x, c.z - G.player.pos.z); X.set(c.x + s.x / y * 165, 165, c.z + s.z / y * 165); if (d < 70 || sight(X) > 0) continue; if (d > bd) { bd = d; best = c; } } if (!best) return false;
    cloud = best; cloud.was = [cloud.rx, cloud.rz]; cloud.rx = 40; cloud.rz = 32; lead = -92; S.show = 0; S.rounds++; return true;
  }
  function letGo() { if (!cloud) return; cloud.hold = 0; [cloud.rx, cloud.rz] = cloud.was; cloud = null; rest = AGAIN; chirp?.stop?.(1.2); chirp = null; }
  function lesson(dt) {
    for (let i = shy.length - 1; i >= 0; i--) { const e = shy[i]; e.scale = damp(e.scale, TYPES.swell.size, 3.2, dt); e.r = TYPES.swell.r * e.scale; if (!e.alive || Math.abs(e.scale - TYPES.swell.size) < .02) shy.splice(i, 1); }
    const P = G.player, D = G.director; if (!S.pair.length) { if (S.taught || D.phase !== 'chimes' || (far -= dt) > 0) return; far = 2; if (S.at >= 0 && S.at < 3) return; const p = choose(P.pos, X.copy(P.fwd).setY(0).normalize()); if (p && open().out(p) < -20) put(p); return; }
    let mid = 0, sees = 0, dark = 0; for (const e of S.pair) {
      const v = lit(e.pos); e.awake = false; e.state = 'patrol'; e.aware = 0; e.dark = v < .45 ? Math.min(1, e.dark + dt / (e.side < 0 ? .35 : .7)) : Math.max(0, e.dark - dt / (e.side < 0 ? 1.0 : 1.5)); const to = e.dark >= 1 ? 1 : e.dark <= 0 ? 0 : e.goal ?? 0; e.goal = to; const was = e.fold; e.fold = clamp(e.fold + Math.sign(to - e.fold) * dt / (to ? 1.25 : 1.6)); if (e.fright > 0) e.fright -= dt;
      const c = Math.floor(e.fold * 3); if (to && c > e.clack) { G.audio.play('purse-snip', { pos: e.pos, gain: .6, rate: .7 + .1 * c }); } if (!to && was >= 1 && e.fold < 1) G.audio.play('swell-fill', { pos: e.pos, gain: .5, rate: .8 }); e.clack = c; if (to && e.sink >= 1 && !e.down) { e.down = true; G.audio.play('settle', { pos: e.pos, gain: .8 }); G.fx.dust?.(X.copy(e.pos).setY(e.low + .3), Y, 2, 5, SAND); } if (e.sink < .5) e.down = false;
      // it goes a few steps to and fro over the wood, and the wood is not level
      const go = 1 - smooth(0, .3, e.fold); e.sink = clamp((e.sink || 0) + (e.fold > .6 ? dt / 1.5 : e.fold < .5 ? -dt / 2.2 : 0)); e.way = (e.way || e.seed * 6) + dt * .22 * go; const o = Math.sin(e.way) * 2.5; X.copy(e.root).addScaledVector(across, o); const h = floor(X.x, X.z); if (h != null) e.low = damp(e.low, h, 3, dt); e.anchor.set(X.x, e.low + lerp(HIGH + .6 * Math.sin(e.a.clock * .8 + e.seed * 9), .95, e.sink ** 1.6), X.z);
      const q = sight(e.pos); if (q === 1) mid++; if (q) sees++; dark = Math.max(dark, e.fold);
    }
    // the cloud comes from the left, goes over them and on
    if (cloud) {
      lead += PACE * dt; const s = open().sun, y = Math.max(s.y, .07), h = spot.y + 5; X.copy(spot).addScaledVector(across, lead).addScaledVector(s, -h / y); cloud.x = X.x; cloud.z = X.z; cloud.hold = 1; if (dark > .25 && sees) { S.watched += dt; if (S.watched >= WATCH) S.taught = true; }
      const over = smooth(56, 26, Math.abs(lead)); if (over > .02 && !chirp) chirp = G.audio.loop('shade-crickets', { gain: 0, pos: spot }); chirp?.set?.({ gain: over, pos: X.copy(spot).addScaledVector(across, lead) }); if (lead > 100) letGo(); return;
    }
    rest -= dt; seen = mid >= S.pair.length && S.at > when.lesson && D.phase === 'chimes' && !purse.on ? seen + dt : Math.max(0, seen - dt * 2); let away = P.pos.distanceTo(spot); if (seen > 1 && rest <= 0 && !S.taught && away < 150 && S.pair.every(e => e.fold < .1) && call()) { seen = 0; S.watched = 0; }
    // gone by, or the light has moved on: they are where the pilot is, or nowhere
    if (away > 170 && !sees || S.taught && away > 130 && !sees) { far = far > 0 ? far - dt : 0; if ((tuck += dt) > 6) { clear(); far = 6; tuck = 0; } } else tuck = 0;
  }
  let tuck = 0;

  // ---- the hand on the shadow
  function hold(dt) {
    const P = G.player, D = G.director, B = G.places?.birds, H = G.shadows; if (purse.done) return; if (D.phase !== 'chimes' || (G.enemies.purse?.holds || 0) > 0) { purse.done = !purse.on; if (!purse.on) return; }
    if (!purse.on) {
      if (S.at < when.lesson + 2 || cloud || !B?.fly || !H?.lay || B.bird?.on || D.chimes.some(c => c.state === 'waking' || c.site?.busy && c.state === 'asleep') || (purse.look -= dt) > 0) return; purse.look = .3; purse.asked++; const Q = stage(P); if (Q) start(Q, Q[5]); return;
    }
    purse.t += dt; const t = purse.t, b = purse.bird, held = t > 3 && t < 7.2; if (!b?.on && t > 4) { purse.on = false; purse.done = true; return; }
    if (b?.on) { // its shadow (it throws its own, string-lives.js), and on it the hand. Where the shadow is held the bird can only beat its wings
      if (H.of(b.pos, V) > 0 && t < 3) purse.at.copy(V); const shut = smooth(2.1, 2.9, t) * (1 - smooth(7.0, 7.25, t)), k = smooth(1.2, 2.2, t) * (1 - smooth(7.3, 8.6, t)); X.copy(purse.at); X.x += purse.from * (12 * (1 - smooth(1.2, 2.6, t)) + 14 * smooth(7.3, 8.6, t)); if (k > .01) { const w = purse.yaw + (held ? .05 * Math.sin(t * 11) : 0); G.enemies.purse?.show(X, W.set(Math.sin(w), 0, Math.cos(w)), { k: .99 * k, shut, heat: .02 + .02 * shut, size: 2.6 }); }
      // a tent of five threads from the finger ends to the bird, tight each time it beats, parted when it gets away: enemy-minds-m.js draws them (tie)
const S1 = G.enemies.purse, on = smooth(2.6, 3.0, t) * (1 - smooth(7.02, 7.12, t)); if (on > .02 && S1?.tie) { S1.tie.a.copy(purse.at); S1.tie.b.copy(b.pos); S1.tie.t = t; S1.tie.k = on; } if (k > .01) { X.copy(purse.at).setY(purse.at.y + .8); G.gfx.addLight(X, RED, .5 * shut, 8); }
    }
    const cue = (n, at, fn) => { if (purse.n === n && t >= at) { purse.n++; fn(); } }; cue(0, 2.5, () => G.audio.play('purse-snip', { pos: purse.at, gain: .9 })); for (let i = 1; i < 4; i++) cue(i, 2.6 + i * 1.1, () => G.audio.play('purse-tug', { pos: b.pos, gain: .55, rate: 1 + i * .06 })); cue(4, 7.05, () => { G.audio.play('string-cut', { pos: b.pos, gain: .9 }); G.audio.play('string-birds', { pos: b.pos, gain: .5, rate: .8 }); G.fx.dust?.(X.copy(purse.at), Y, 1.6, 4, SAND); }); if (t > 14) { purse.on = false; purse.done = true; }
  }
  // A piece of level ground in the sun, in the middle of the window and no farther off than one can make out a bird: beside the crack if the pilot is there, else wherever the way leads
  function stage(P) {
    const L = PURSE.map(q => q.slice()); const a0 = Math.atan2(P.fwd.x, P.fwd.z), go = P.vel.length() * 1.6; for (const d of [30, 38, 24, 46]) for (const a of [0, .16, -.16, .3, -.3, .42, -.42]) L.push([P.pos.x + Math.sin(a0 + a) * (d + go), P.pos.z + Math.cos(a0 + a) * (d + go), 1, .9 * Math.sin(a0), .9 * Math.cos(a0)]);
    for (const q of L) { X.set(q[0], P.pos.y, q[1]); if (X.distanceTo(P.pos) > 50 + go) continue; const y = floor(q[0], q[1]); if (y == null || y > P.pos.y - 3 || y < P.pos.y - 40) continue; X.set(q[0], y + HELD, q[1]); const d = X.distanceTo(P.pos); if (d < 20 || d > 52 + go || sight(X) !== 1 || lit(W.copy(X)) < .8 || lit(W.setY(y + 1)) < .8 || G.world.sd(X.x, X.y, X.z) < 7.5 || !G.world.clear(P.pos, X, .5) || open().out(X) > -20) continue; let flat = true; for (const [u, v] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) { const h = floor(q[0] + u, q[1] + v); if (h == null || Math.abs(h - y) > 2.6) flat = false; } if (!flat) continue; if (purse.asked < 80) { /* its shadow, and with it the hand, has to lie on level ground too, and in sight. Whoever finds no such place in half a minute sees it where it may be */ W.copy(open().sun).negate(); const h = G.world.raycast(X, W, 110); if (h < 0) continue; W.multiplyScalar(h).add(X); if (Math.abs(W.y - y) > 4 || !sight(W) || G.enemies.list.some(e => e.alive && (e.pos.distanceTo(W) < 15 || e.pos.distanceTo(X.setY(y + HELD)) < 13))) continue; } W.set(q[0] - 46, y + 24, q[1] + 22); if (!G.world.clear(W, X, .5)) continue; q[5] = y; return q; }
    return null;
  }
  function start([x, z, from, ex, ez], y) {
    const T = 14, n = 56, L = [], a = (t0, p0, t1, p1, t, e = q => q) => p0 + (p1 - p0) * e(clamp((t - t0) / (t1 - t0))), ease = q => 1 - (1 - q) ** 2; // where it is at each quarter of a second
    for (let i = 0; i <= n; i++) { const t = i / n * T, h = t > 2.6 && t < 7.1 ? 1 : 0, up = Math.max(0, t - 7.1); L.push(new THREE.Vector3(a(0, x - 46, 2.6, x, t, ease) + h * .8 * Math.sin(t * 5.1) + up * up * ex, y + a(0, 27, 2.6, HELD, t, ease) + h * (1.1 * Math.abs(Math.sin(t * 3.4)) + .1) + up * 3 + up * up * 1.5, a(0, z + 22, 2.6, z, t, ease) + h * .5 * Math.sin(t * 6.3) + up * up * ez)); }
    purse.bird = G.places.birds.fly(L, T, 5); purse.on = true; purse.t = 0; purse.n = 0; purse.at.set(x, y, z); purse.from = from; purse.yaw = -from * Math.PI / 2;
  }

  // The first look belongs to nobody's words. What a bell or the light wants to say before the first sentence has been read is not said yet: they ask again for as long as it is true where the pilot is (the sites and daylight.js). (Whoever stays in the hall, where the pegs of the side are, hears it there after half a minute.)
  const LATER = ['mended', 'page', 'cloud', 'seen', 'shade']; let inside = 0;
  function hushed(dt) {
    if (when !== WAIT || !G.words?.drop) return; if (S.at < 0) inside += dt; if (S.at > 24 || S.at < 0 && inside > 30) return; for (const k of LATER) G.words.drop(k);
  }
  S.load = l => { S.reset(); level = l; when = G.words?.told?.('inside') ? SOON : WAIT; const p = MEADOW.map(q => new THREE.Vector3(q[0], floor(...q) ?? -99, q[1])).find(q => q.y > -20 && [-4, 0, 4].every(o => lit(V.set(q.x + o, q.y + HIGH, q.z)) > .7)) || new THREE.Vector3(MEADOW[0][0], floor(...MEADOW[0]) ?? 3, MEADOW[0][1]), q = G.player.pos.clone(); G.player.pos.set(-52, 30, 112); put(p, 4.6, 2); G.player.pos.copy(q); };
  S.update = dt => {
    if (!level || dt <= 0) return; const P = G.player; if (S.at < 0) { if (P.pos.y > 15 && open().skyAt(P.pos) > .8 || P.pos.y > -8 && open().skyAt(P.pos) > .7 && (Math.abs(P.pos.x - SLOT[0]) > 26 || Math.abs(P.pos.z - SLOT[1]) > 52)) out(); /* over the rim, or by one of the other ways */ } else S.at += dt; slot(dt); hushed(dt);
    if (S.at >= 0 && did < 4 && !G.arrive.waiting) { if (did === 0 && S.at > when.bird) { did = 1; pass(); } if (did === 1 && S.at > when.gust) { did = 2; front = 0; wind = G.audio.loop('meadow-wind', { gain: 0 }); } } if (glowT > 0) { glowT = Math.max(0, glowT - dt / 6); G.strings?.light?.(0, .7 * glowT); } gust(dt); if (P.alive) { lesson(dt); hold(dt); }
  };
  S.reset = () => { if (level) { clear(); if (mine) G.gfx.post.exposure = 1; } shy.length = 0; level = null; S.at = -1; S.taught = mine = hum = false; S.watched = S.rounds = did = seen = rest = far = tuck = glowT = tuft = 0; expo = 1; front = -1; wind?.stop?.(.3); chirp?.stop?.(.3); wind = chirp = cloud = null; inside = 0; purse.on = purse.done = false; purse.t = purse.asked = 0; purse.bird = null; purse.look = 0; };
  return S;
}
