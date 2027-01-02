// What the Nocturne does to the sky, and what the night does to her: the course of the sun while she fights (nobody else moves it then), the last light that climbs the bridge until the strings catch fire, the cloud that comes to help, and the lights in the dark that are not the pilot's.
//   go(to, seconds): the sun crosses over to that height, evenly · e: where it stands · line(x, z): up to what height the ground's own shade reaches there · top(x, z): up to what height the shade of the bridge lies there, the blue river; -99 beside it · river(z): x of its middle there
//   climb(on): the fire on the strings runs along with the line · catch_(): they burn at the top, for a while · sing(i): string i sounds and glows by itself
//   cloud(p, s): the nearest cloud comes and stands before the sun for whoever is at p (p is followed), s seconds
//   lights: hunt(on) begins to look out for them; best(from, pilot, younger than) -> { pos, kind 'lamp' | 'string' | 'fire', i, ref } or null; read(l): it has been read, and nobody reads the same page twice
import { THREE, V3, clamp, damp, smooth } from './warden-kit.js';
const FIRE = new THREE.Color(1, .36, .09), EMBER = [1, .42, .10], GOLD = new THREE.Color(1, .64, .26), UP = V3(0, 1, 0), A = V3(), B = V3(), RIM = 66, CREST = 89, FAR = 135, NEAR = 13, OWN = 17; // where the bridge stands (z) and how high; metres: how far she sees a light, how near the pilot it is his, how near her it was meant for her
const wide = y => 31 - 13 * smooth(60, 88, y); // half the bridge's width at that height, as its shade falls (measured)
export const createNight = kit => {
  const G = kit.G, L = Array.from({ length: 14 }, () => ({ pos: V3(), kind: '', i: -1, ref: null, left: 0, age: 0 })), dry = [0, 0, 0, 0], done = new WeakSet(), heat = [0, 0, 0, 0], veil = { c: null, was: {}, t: 0, s: 0, p: null, k: 0 }; let level = null, from = 9.6, to = 9.6, t = 0, s = 0, up = false, burn = 0, hunting = false, ear = 0, look = 0, spark = 0;
  const calm = () => !!G.save.settings.reducedFlash, S = () => G.strings;
  const put = (p, kind, i, ref, left) => { let q = L.find(l => l.left > 0 && l.kind === kind && (kind === 'string' ? l.i === i : l.ref === ref && ref)); q ||= L.find(l => l.left <= 0); if (!q) return; if (q.left <= 0 || q.kind !== kind) q.age = 0; q.pos.copy(p); q.kind = kind; q.i = i; q.ref = ref; q.left = left; };
  // a string that sounds is a light as well: it can be read by where it is nearest to the open air over the hill
  G.events.on('string', ({ i } = {}) => { if (!hunting || !(i >= 0) || dry[i] > 0 || !S()) return; spot(i, G.player.pos, A); put(A, 'string', i, null, 5); });
  const hear = e => { if (e.kind === 'blast') put(e.pos, 'fire', -1, null, 3.2); };
  // where on string i somebody who is at p would look
  function spot(i, p, o) { let bt = .5, bd = 1e9; for (let k = 0; k <= 10; k++) { const q = .38 + k * .034; S().pos(i, q, o); const d = o.distanceToSquared(p); if (d < bd) { bd = d; bt = q; } } return S().pos(i, bt, o); }
  const N = {
    get e() { return G.open?.hour ?? 9.6; }, get night() { return N.e < -2; }, get moving() { return s > 0; },
    load(l) { N.reset(); level = l; },
    go(h, seconds) { from = N.e; to = h; t = 0; s = seconds; if (!seconds) G.open?.setHour?.(h); },
    line(x, z) { const D = G.open?.passes?.U?.uDusk?.value; return !D || N.e < -1 ? 999 : D.z + (x * D.x + z * D.y) * D.w; },
    top(x, z) { const q = G.open?.sun; if (!q || N.e < .3 || q.z < .1 || z > RIM - 8) return -99; const d = (RIM - z) / q.z, bx = Math.abs(x + q.x * d); for (let y = CREST; y > 50; y -= 3) if (wide(y) > bx) return y - q.y * d; return bx < 32 ? 50 - q.y * d : -99; },
    river(z) { const q = G.open?.sun; return q && q.z > .1 ? -q.x * (RIM - z) / q.z : 66; }, // the middle of it
    climb(on) { up = on; if (!on) burn = 0; },
    catch_() { up = false; burn = 9; if (!S()) return; for (let i = 0; i < 4; i++) { heat[i] = 1; if (!calm()) for (let k = 0; k < 3; k++) { S().pos(i, .02 + k * .05, A); G.fx.sparks?.(A, UP, 14, { color: EMBER, speed: 11, spread: 1, life: 1.4, size: .06, grav: .1 }); } } S().sound(0, .55); S().sound(3, .35); },
    sing(i, p) { const q = S(); if (!q) { put(A.set(20, 52, -78), 'string', i, null, 7); return; } dry[i] = 0; q.sound(i, 1); heat[i] = 1; burn = Math.max(burn, 6.5); spot(i, p || A.set(60, 50, -90), A); put(A, 'string', i, null, 7); if (!calm()) G.fx.sparks?.(A, UP, 26, { color: EMBER, speed: 12, spread: 1, life: 1.2, size: .06, grav: .1 }); },
    // the string that lies nearest to p and has something left to read
    nearest(p) { let b = 1, bd = 1e9; for (let i = 0; i < 4; i++) { if (dry[i] > 0) continue; if (S()) S().pos(i, .5, A); else A.set(0, 50, -80); const d = A.distanceToSquared(p) + i; if (d < bd) { bd = d; b = i; } } return b; },
    cloud(p, seconds) {
      const all = G.open?.clouds; if (!all?.length || veil.c || N.e < .5) return false; const own = G.director.chimes?.length ? all.filter(c => !(c.hold > 0)) : all; if (!own.length) return false; let c = own[0], bd = 1e9; for (const q of own) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; c = q; } }
      veil.c = c; veil.was = { x: c.x, z: c.z, y: c.y, rx: c.rx, rz: c.rz, th: c.th, hold: c.hold }; veil.p = p; veil.t = 0; veil.s = seconds; return true;
    },
    dry: i => dry[i] > 0,
    get clouding() { return !!veil.c; },
    hunt(on) { hunting = on; ear = G.noise?.n ?? 0; if (!on) for (const l of L) l.left = 0; }, get hunting() { return hunting; },
    best(p, pilot, young = 1e9) {
      let b = null, bd = FAR; for (const l of L) { if (l.left <= 0 || l.age > young || l.pos.distanceTo(pilot) < NEAR || l.kind === 'fire' && l.pos.distanceTo(p) < OWN || Math.hypot(l.pos.x - 84, l.pos.z + 100) > 150) continue; const d = l.pos.distanceTo(p) - (l.kind === 'lamp' ? 20 : 0); if (d < bd) { A.copy(l.pos).y += 2.5; if (!G.world.clear(p, A, .2)) continue; bd = d; b = l; } } return b;
    },
    // is it still there to be read by? a bang is gone soon, but whoever has seen it comes and looks
    alive: l => !!l && (l.kind !== 'lamp' || !!l.ref && !l.ref.dying && G.weapons.lamps.includes(l.ref)),
    read(l) { if (!l) return; if (l.kind === 'lamp' && l.ref) { done.add(l.ref); if (!l.ref.dying) l.ref.dying = .6; } if (l.i >= 0) dry[l.i] = 9; l.left = 0; },
    update(dt) {
      if (!level) return; const O = G.open; if (s > 0) { t = Math.min(s, t + dt); O?.setHour?.(from + (to - from) * t / s); if (t >= s) s = 0; }
      for (let i = 0; i < 4; i++) dry[i] = Math.max(0, dry[i] - dt); fire(dt); drift(dt);
      if (!hunting) return; for (const l of L) if (l.left > 0) { l.age += dt; if (l.kind !== 'lamp') l.left -= dt; } if (G.noise && G.noise.n !== ear) ear = G.noise.read(ear, hear);
      if ((look -= dt) < 0) { look = .2; for (const l of L) if (l.kind === 'lamp' && l.left > 0 && !N.alive(l)) l.left = 0; for (const q of G.weapons.lamps || []) if (!q.dying && !done.has(q) && (q.stuck || q.age > 1.1)) put(q.pos, 'lamp', -1, q, 1); }
    },
    reset() { if (veil.c) home(); s = 0; up = false; burn = 0; N.hunt(false); for (let i = 0; i < 4; i++) { dry[i] = 0; if (heat[i] > 0) { heat[i] = 0; S()?.light?.(i, 0); } } level = null; }
  };
  // The last light runs along the strings before it leaves them. Where it is they glow, and sparks go up
  function fire(dt) {
    burn = Math.max(0, burn - dt); const q = S(); if (!q) return; const most = calm() ? .5 : 1; spark -= dt; for (let i = 0; i < 4; i++) {
      let want = 0; if (up) { q.pos(i, 0, A); q.pos(i, 1, B); const a = A.y - N.line(A.x, A.z), b = B.y - N.line(B.x, B.z), k = b >= 0 ? 1 : a <= 0 ? 0 : a / (a - b); /* so far down from the bridge there is still light on it */ want = k > 0 ? .16 + .50 * (1 - k) ** 2 : (.62 + .38 * smooth(1.2, 0, N.e)) * (.88 + .12 * Math.sin(G.time * 8 + i * 2) * Math.sin(G.time * 5.3 + i)) * most; /* the last of it catches in them, and they go on burning */ if (k <= 0) { q.pos(i, .03, A); G.gfx.addLight(A, FIRE, 60 * want, 34); if (spark < 0 && !calm()) { spark = .12; q.pos(i, .02 + .3 * ((G.time * 3.7) % 1), A); G.fx.sparks?.(A, UP, 3, { color: EMBER, speed: 6, spread: .9, life: 1.3, size: .05, grav: .1 }); } } if (k > 0 && k < 1) { q.pos(i, k, A); G.gfx.addLight(A, FIRE, 34 * most, 20); if (spark < 0 && !calm() && i === (G.time * 7 | 0) % 4) { spark = .09; G.fx.sparks?.(A, UP, 3, { color: EMBER, speed: 6, spread: .9, life: 1.1, size: .05, grav: .15 }); } } } else if (burn > 0) want = heat[i] * smooth(0, 3, burn) * (.86 + .14 * Math.sin(G.time * 9 + i * 2) * Math.sin(G.time * 5.3 + i)) * most;
      const now = q.lit?.getComponent?.(i) ?? 0; if (want > 0) { q.light(i, damp(now, want, 6, dt)); if (!up && burn > 0 && heat[i] > .5) { q.pos(i, .5, A); G.gfx.addLight(A, GOLD, 120 * want, 60); q.pos(i, .25, A); G.gfx.addLight(A, GOLD, 70 * want, 46); } heat[i] = Math.max(heat[i], .01); } else if (heat[i] > 0) { heat[i] = 0; q.light(i, 0); if (now > 0) q.lit?.setComponent?.(i, now); /* and now it dies away by itself */ }
    }
  }
  // A cloud comes from the side, stands between the sun and her, and goes on its way
  function drift(dt) {
    const v = veil, c = v.c; if (!c) return; v.t += dt; const q = G.open.sun, y = Math.max(q.y, .06), IN = 3.2, k = smooth(0, IN, v.t) * (1 - smooth(IN + v.s, IN + v.s + 3, v.t)), side = (1 - k) * (v.t < IN + 1 ? 150 : -150), h = 16; if (v.t > IN + v.s + 3 || N.e < .4) { home(); return; }
    c.hold = 1; c.y = v.p.y + h; c.rx = 34; c.rz = 30; c.th = 13; c.x = v.p.x + q.x / y * h + q.z * side; c.z = v.p.z + q.z / y * h - q.x * side;
  }
  function home() { const c = veil.c, w = veil.was; if (c) { Object.assign(c, w); if (w.y == null) c.y = undefined; } veil.c = null; veil.p = null; }
  return N;
};
