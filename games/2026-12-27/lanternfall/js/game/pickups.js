// Pick-ups: cells of light, hull patches, ammunition, relic weapons in their beams, shards, and the lost lights you bring home.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js'; import { say, PLAIN } from './signs-say.js';
const FLY_IN = say('none', 'Fly in');
import { Models, build, flat, MIX, GLOW, RIB, shapes } from './weapons.js';
import { relics as RELICS_A } from './arms-primary.js';
import { relics as RELICS_B } from './arms-alt.js';
import { relics as RELICS_C } from './arms-far.js';
import { relics as RELICS_D } from './friend.js';
import { relics as RELICS_E } from './arms-night-glass.js';
import { relics as RELICS_F } from './arms-night-voice.js';
import { relics as RELICS_G } from './arms-night-hand.js';
import { relics as RELICS_H } from './arms-night-shade.js';
import { setting } from './tempers.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), A = v3(), B = v3(), C = v3(), N = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
const col = (r, g, b) => new THREE.Color(r, g, b), cone = (r, h, n = 6) => flat(new THREE.ConeGeometry(r, h, n)), torus = (R, r, a = 6, b = 28) => new THREE.TorusGeometry(R, r, a, b), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), oct = r => flat(new THREE.OctahedronGeometry(r, 0)), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const ringOf = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));

// ---- shapes: each kind must read at a glance by its outline alone ----
const MODEL = {
  // a little lantern: burning crystal between two caps
  light: () => build([[oct(.26), MIX.glow, [0, 0, 0], [0, 0, 0], [1, 1.75, 1]], [cyl(.34, .24, .14, 6), MIX.brass, [0, .56, 0]], [cyl(.24, .34, .14, 6), MIX.brass, [0, -.56, 0]], [cone(.16, .20, 6), MIX.brass, [0, .72, 0]], [torus(.36, .025, 5, 24), MIX.brass, [0, 0, 0], [H, 0, 0]], ...ringOf(3, a => [cyl(.024, .024, 1.1, 5), MIX.steel, [Math.sin(a) * .34, 0, Math.cos(a) * .34]])]),
  // a hexagonal plate ring round a solid cross
  hull: () => build([[box(.24, .78, .24), MIX.glow], [box(.78, .24, .24), MIX.glow], [box(.24, .24, .5), MIX.glow], ...ringOf(6, a => [box(.52, .12, .34), MIX.steel, [Math.sin(a) * .70, Math.cos(a) * .70, 0], [0, 0, -a]]), ...ringOf(6, a => [ico(.09), MIX.brass, [Math.sin(a + TAU / 12) * .80, Math.cos(a + TAU / 12) * .80, 0]])]),
  // three darts strapped together
  dart: () => { const P = []; for (const a of [0, TAU / 3, TAU * 2 / 3]) { const x = Math.sin(a) * .23, z = Math.cos(a) * .23; P.push([cone(.13, .60, 5), MIX.glow, [x, .52, z]], [cyl(.13, .09, .56, 8), MIX.steel, [x, -.05, z]], [cone(.19, .40, 3), MIX.glint, [x, -.42, z], [0, a, 0]]); } P.push([torus(.40, .04, 6, 24), MIX.brass, [0, .10, 0], [H, 0, 0]], [torus(.40, .04, 6, 24), MIX.brass, [0, -.18, 0], [H, 0, 0]]); return build(P); },
  nova: shapes.nova,
  core: () => build([[ico(.62, 0), MIX.glint], [ico(.44, 1), MIX.glow, [0, 0, 0], [0, 0, 0], [1.25, 1.25, 1.25]]]),
  gimbal: () => build([[torus(1, .05, 6, 40), MIX.brass], [torus(1, .02, 5, 40), MIX.glow, [0, 0, .06]], ...ringOf(4, a => [ico(.11), MIX.dark, [Math.sin(a), Math.cos(a), 0]])]),
  shard: () => build([[oct(.17), MIX.glint, [0, 0, 0], [0, 0, 0], [1, 2.6, .7]], [oct(.09), MIX.glow, [.15, -.08, .02], [0, 0, -.5], [1, 2.2, .7]]]),
  // relics
  'weapon:pulse': () => build([[cone(.2, 1.1, 5), MIX.glow, [-.3, 0, 0]], [cone(.2, 1.1, 5), MIX.glow, [.3, 0, 0]], [box(.9, .2, .3), MIX.brass, [0, -.4, 0]]]),
  'weapon:prism': () => build([[flat(new THREE.CylinderGeometry(.62, .62, 1.15, 3)), MIX.glint, [0, 0, 0], [H, 0, 0]], [flat(new THREE.CylinderGeometry(.66, .66, .08, 3)), MIX.brass, [0, 0, .60], [H, 0, 0]], [flat(new THREE.CylinderGeometry(.66, .66, .08, 3)), MIX.brass, [0, 0, -.60], [H, 0, 0]], [cyl(.05, .05, 1.5, 6), MIX.glow, [0, 0, 0], [H, 0, 0]]]),
  'weapon:auger': () => { const P = [[cone(.42, 1.5, 9), MIX.steel, [0, .22, 0]], [cyl(.46, .36, .34, 9), MIX.brass, [0, -.68, 0]], [ico(.12), MIX.glow, [0, 1.0, 0]]]; for (let i = 0; i < 22; i++) { const t = i / 22, a = t * TAU * 2.6, r = .46 * (1 - t) + .05, y = -.5 + t * 1.42; P.push([box(.26, .07, .12), i % 2 ? MIX.brass : MIX.glow, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, .35]]); } return build(P); },
  'weapon:arc': () => { const P = [[cyl(.10, .12, .7, 8), MIX.dark, [0, -.15, 0]], [ico(.26, 1), MIX.glow, [0, .62, 0]], [cyl(.45, .55, .14, 8), MIX.brass, [0, -.6, 0]]]; for (let i = 0; i < 5; i++) P.push([torus(.40 - i * .045, .045, 6, 24), i % 2 ? MIX.glow : MIX.brass, [0, -.42 + i * .17, 0], [H, 0, 0]]); for (const s of [-1, 1]) P.push([cone(.07, .55, 5), MIX.steel, [s * .52, .42, 0], [0, 0, s * -.35]], [ico(.08), MIX.glow, [s * .62, .70, 0]], [cyl(.045, .045, .8, 5), MIX.brass, [s * .47, -.12, 0]]); return build(P); },
  'weapon:darts': () => MODEL.dart(), 'weapon:nova': shapes.nova, 'weapon:lamp': shapes.lamp,
  'weapon:singularity': () => build([[new THREE.IcosahedronGeometry(.42, 3), MIX.dark], [torus(.72, .03, 5, 40), MIX.glow, [0, 0, 0], [1.2, .2, 0]], [torus(.60, .06, 6, 36), MIX.brass, [0, 0, 0], [1.75, -.35, 0]], [torus(.92, .022, 5, 44), MIX.glow, [0, 0, 0], [1.45, .1, 0]]])
};
for (const [id, make] of [...Object.entries(RELICS_A), ...Object.entries(RELICS_B), ...Object.entries(RELICS_C), ...Object.entries(RELICS_D), ...[RELICS_E, RELICS_F, RELICS_G, RELICS_H].flatMap(Object.entries)]) MODEL['weapon:' + id] = make;
MODEL.temper = setting;
// tint, size, light, how far the magnet reaches, sprite size
const KIND = {
  light: { c: col(1, .60, .16), s: 1.15, l: 34, m: 9, g: 2.6, say: 'refill' }, hull: { c: col(.22, 1, .46), s: 1.1, l: 32, m: 9, g: 2.6, say: 'pickup' }, dart: { c: col(.46, 1, .88), s: 1.2, l: 30, m: 9, g: 2.5, say: 'pickup' }, nova: { c: col(1, .52, .16), s: 1.25, l: 38, m: 9, g: 2.9, say: 'pickup' },
  'well-core': { c: col(1, .70, .28), s: 1.25, l: 100, m: 9, g: 5, say: 'pickup-big' }, wisp: { c: col(1, .86, .62), s: 1, l: 42, m: 11, g: 2.6, say: 'wisp' }, shard: { c: col(.5, .9, 1), s: 1.25, l: 8, m: 9, g: 1.2, say: '' }, weapon: { c: col(1, .9, .7), s: 1.7, l: 90, m: 5, g: 4.2, say: 'pickup-big' }, temper: { c: col(1, .9, .7), s: 1.7, l: 130, m: 5, g: 5.6, say: 'pickup-big' }
};
const WEAPON_TINT = { pulse: col(.42, .84, 1), prism: col(.70, .86, 1), auger: col(1, .58, .22), arc: col(.42, .50, 1), darts: col(.46, 1, .88), nova: col(1, .50, .16), singularity: col(.66, .34, 1) }, HEAVY = { dart: { darts: 3, seedstone: 2, couplet: 1, silhouette: 1 }, nova: { nova: 1, singularity: 1, vesper: 1, seedstone: 3, stillwater: 1, couplet: 2, kinsong: 1, silhouette: 2 } } /* the Handful fills itself */, WISP = [col(1, .84, .56), col(.72, .92, 1), col(1, .74, .80), col(.80, 1, .78), col(.90, .80, 1)];

export function createPickups(G) {
  const gfx = G.gfx, P = G.player, list = [], home = [], models = {}, CAP = { light: 48, hull: 24, dart: 24, nova: 12, core: 8, gimbal: 24, shard: 130 }; for (const k in MODEL) models[k] = new Models(G, MODEL[k](), CAP[k] || 3); const pools = Object.values(models), order = []; for (const m of pools) m.least = 5;
  const K = { list, home, get wisps() { return home.length; } }; let shardTint = col(.5, .9, 1);
  // kind: light hull dart nova well-core wisp shard weapon:<id> temper:<id>
  K.drop = (kind, pos, vel) => {
    const [base, id] = kind.split(':'), d = KIND[base]; if (!d || ((base === 'weapon' || base === 'temper') && !models['weapon:' + id])) return null; if (list.length > 170) { const i = list.findIndex(p => p.kind === 'shard'); if (i >= 0) list.splice(i, 1); } const p = { kind, base, id, d, pos: v3().copy(pos), vel: v3(), home: v3().copy(pos), q: new THREE.Quaternion().setFromAxisAngle(A.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), rnd() * 6), age: 0, seed: rnd() * 20, color: base === 'weapon' || base === 'temper' ? WEAPON_TINT[id] || G.weapons.kit?.def(id)?.color || d.c : base === 'wisp' ? WISP[Math.floor(rnd() * WISP.length)] : base === 'shard' ? shardTint : d.c, pull: 0, up: null, dn: null };
    if (vel) p.vel.copy(vel); else if (base === 'shard') p.vel.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(14); list.push(p); return p;
  };
  // A box of darts or a heavy charge fits more than one weapon: it goes to whichever the pilot carries that is emptiest
  const room = w => Math.round(w.max * G.mods.get('ammo')), fits = kind => { let best = null, low = 1; for (const w of G.weapons.alts || []) { if (!HEAVY[kind][w.id] || !w.unlocked) continue; const f = w.ammo / room(w) - (w.id === (kind === 'dart' ? 'darts' : 'nova') ? .02 : 0); if (w.ammo < room(w) && f < low) { low = f; best = w; } } return best || (kind === 'nova' && !G.weapons.kit?.def('nova')?.unlocked ? G.weapons.kit?.def('nova') : null); };
  const useful = p => p.kind === 'light' ? P.light < P.lightMax - 1 : p.kind === 'hull' ? P.hull < P.hullMax - 1 : p.kind === 'dart' || p.kind === 'nova' ? !!fits(p.kind) : true;
  // ---- never out of reach ----
  // What has come to rest where the ship cannot fit (under ROOM metres of air) glides to the nearest place where it can. Light that nobody has fetched for six seconds sets out for the nearest way through the hollow
  const ROOM = 2.2, WIDE = 3, air = p => G.world.air(p.x, p.y, p.z), open = e => { const ph = G.director.phase; return e.kind === 'way' || (e.kind === 'gate' ? ph !== 'chimes' : ph === 'fall'); };
  function wideSpot(p) { let best = null, bd = 1e9; for (let R = 2; R <= 16 && !best; R += 2) for (let i = 0; i < 14; i++) { A.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(R).add(p); if (air(A) < WIDE) continue; const d = A.distanceTo(p) + (G.world.clear(p, A, .2) ? 0 : 8); if (d < bd) { bd = d; best = A.clone(); } } return best; }
  function wayNear(p) { let bd = 140 * 140, q = null; const tried = []; for (const e of G.level.edges) if (open(e)) for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], t = clamp(((p.x - a[0]) * x + (p.y - a[1]) * y + (p.z - a[2]) * z) / (x * x + y * y + z * z)); A.set(a[0] + x * t, a[1] + y * t, a[2] + z * t); const d = A.distanceToSquared(p); if (d < bd) tried.push({ d, q: A.clone() }); } tried.sort((a, b) => a.d - b.d); for (let i = 0; i < tried.length && i < 12 && !q; i++) if (G.world.clear(p, tried[i].q, 1.2, true)) q = tried[i].q; return q; }
  function within(p, dt) {
    if ((p.askT = (p.askT ?? .6 + rnd() * .5) - dt) <= 0 && !p.to) { p.askT = .5; if (p.vel.lengthSq() < 9 && air(p.pos) < ROOM) { p.to = wideSpot(p.pos); p.ghost = true; } else if (p.kind === 'light' && p.age > 6 && !p.led) { p.led = true; p.to = wayNear(p.pos); p.ghost = false; if (p.to && p.to.distanceTo(p.pos) < 5) p.to = null; } }
    if (!p.to) return; A.subVectors(p.to, p.pos); const L = A.length(); if (L < 1) { p.to = null; p.vel.multiplyScalar(.3); return; } p.vel.lerp(A.multiplyScalar(5 / L), 1 - Math.exp(-3 * dt)); if (!p.ghost && (p.stuck = p.pos.distanceTo(p.was ||= v3().copy(p.pos)) < 1 * dt ? (p.stuck || 0) + dt : 0) > 1.5) p.ghost = true; /* caught on a corner: it goes through it */ p.was?.copy(p.pos);
  }
  function take(p) {
    let gave = null; const W = G.weapons, big = p.base === 'weapon' || p.base === 'temper' || p.kind === 'well-core', ammo = p.kind === 'dart' || p.kind === 'nova'; let c = p.color; if (p.kind === 'light') P.refuel(28); else if (p.kind === 'hull') P.heal(22); else if (ammo) { gave = fits(p.kind); if (gave) { W.addAmmo?.(gave.id, HEAVY[p.kind][gave.id]); c = gave.color; } } else if (p.kind === 'well-core') { P.refuel(P.lightMax); P.heal(P.hullMax * .5); for (const a of W.alts || []) if (a.unlocked) W.addAmmo?.(a.id, 2); } else if (p.base === 'weapon') W.unlock?.(p.id); else if (p.base === 'temper') G.tempers.learn(p.id, p.pos); else if (p.kind === 'wisp') home.push({ pos: p.pos.clone(), vel: p.vel.clone(), color: c, seed: p.seed, i: home.length, age: 0 });
    if (p.d.say) G.audio.play(p.d.say, { gain: .9 }); /* shards are counted, banked and rung by the director */ const own = p.base === 'temper'; /* a second nature has its own moment: no burst over the eyes */ if (!own) W.pop?.(p.pos, c, big ? 7 : p.kind === 'shard' ? 1.7 : 3.4, big ? 1.3 : .9); G.fx.burst(p.pos, c, big ? 46 : p.kind === 'shard' ? 7 : 18, big ? 15 : 8, { life: .7 }); G.fx.flash?.(p.pos, c, own ? 110 : big ? 520 : 150, big ? 36 : 17, big ? .6 : .3); if (big) { if (!own) W.bloom?.(p.pos, c, 11, .7, 1.8); gfx.shock(p.pos, 26, .03, .6); G.fx.ring?.(p.pos, Y, c, 12, .8); P.shake(.12); } else if (p.kind === 'wisp') W.bloom?.(p.pos, c, 5, .8, 1.3);
    G.events.emit('pickup', { kind: p.kind, pos: p.pos.clone(), gave: gave?.id });
  }
  K.update = dt => {
    for (const m of pools) m.begin(); const W = G.weapons, glow = W.draw?.glow, rib = W.draw?.ribbons; if (!glow) return; const live = P.alive && G.state === 'play', t = gfx.time; order.length = 0; if (live && cages.length) opened();
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i], d = p.d; p.age += dt; A.subVectors(P.pos, p.pos); const L = A.length(); p.dist = L;
      if (live && dt > 0) { if (L < (p.base === 'weapon' || p.base === 'temper' ? 3.6 : 2.7) && p.age > .25) { take(p); list.splice(i, 1); continue; } if (L < d.m * G.mods.get('magnet') && p.age > .35 && useful(p)) { p.pull = Math.min(1, p.pull + dt * 3); A.multiplyScalar(1 / L); p.vel.lerp(A.multiplyScalar(12 + P.speed * .9 + 26 * p.pull), 1 - Math.exp(-(3 + 9 * p.pull) * dt)); } else p.pull = Math.max(0, p.pull - dt * 2); }
      if (p.kind === 'shard' && p.age > 45) { list.splice(i, 1); continue; }
      if (dt > 0) {
        if (!p.pull) { p.vel.multiplyScalar(Math.exp(-1.9 * dt)); if (p.kind === 'wisp') { A.set(Math.sin(t * .7 + p.seed) + .6 * Math.sin(t * 1.9 + p.seed * 2), Math.sin(t * .9 + p.seed * 3), Math.cos(t * .6 + p.seed * 1.7)).multiplyScalar(2.6); B.subVectors(p.home, p.pos).multiplyScalar(.5); p.vel.addScaledVector(A.add(B), dt * 1.6); if (L < 26 && live) p.vel.addScaledVector(C.subVectors(P.pos, p.pos).normalize(), dt * 5); } else if (p.base !== 'weapon' && p.base !== 'temper') within(p, dt); }
        p.pos.addScaledVector(p.vel, dt); const dep = p.to && p.ghost && !p.pull ? 0 : G.world.collide(p.pos, 1.15, N); if (dep > 0) { const into = p.vel.dot(N); if (into < 0) p.vel.addScaledVector(N, -1.5 * into); p.up = null; } if (p.vel.lengthSq() > .5 && !(p.to && p.ghost)) G.solid(p.pos, .8, p.vel); const Lq = G.level.liquid; if (Lq && p.pos.y < Lq.y + 1.4 && p.kind !== 'wisp') p.vel.y += (Lq.kind === 'melt' ? 26 : 9) * dt;
      }
      order.push(p); draw(p, L, t, dt, glow, rib);
    }
    // only the nearest dozen cast light
    order.sort((a, b) => a.dist - b.dist); for (let i = 0, n = 0; i < order.length && n < 12; i++) { const p = order[i]; if (p.dist > 120) break; if (p.kind === 'shard' && p.dist > 20) continue; n++; gfx.addLight(p.at || p.pos, p.color, p.d.l * smooth(0, .4, p.age) * (.9 + .1 * Math.sin(t * 5 + p.seed)), p.base === 'weapon' || p.base === 'temper' ? 30 : p.d.l > 100 ? 28 : p.kind === 'wisp' ? 20 : 13); }
    follow(dt, t, glow);
  };
  function draw(p, L, t, dt, glow, rib) {
    const d = p.d, grow = smooth(0, .35, p.age) * (1 + .35 * Math.exp(-p.age * 5) * Math.sin(p.age * 18)), bob = p.pull ? 0 : Math.sin(t * 1.7 + p.seed) * .22, pos = p.at ||= v3(); pos.copy(p.pos); pos.y += bob; const c = p.color, s = d.s * grow, pu = .82 + .18 * Math.sin(t * 3.4 + p.seed);
    if (p.kind === 'wisp') { wisp(pos, p.vel, c, 1, p.seed, t, glow); return; }
    if (p.kind === 'shard') { p.q.multiply(Q.setFromAxisAngle(Y, dt * 2.6)); models.shard.put(pos, p.q, s, c, .9); glow.put(GLOW.soft, pos, pos, d.g, c, .34 * pu * (p.age > 40 ? .5 + .5 * Math.sin(p.age * 20) : 1)); }
    else if (p.kind === 'well-core') { Q.setFromAxisAngle(Y, t * .8 + p.seed); models.core.put(pos, Q, s * .82, c, 1.1 * pu); for (let i = 0; i < 3; i++) { Q.setFromAxisAngle(A.set(i === 0 ? 1 : .3, i === 1 ? 1 : .2, i === 2 ? 1 : .1).normalize(), t * (.9 - i * .23) + i * 1.3 + p.seed); models.gimbal.put(pos, Q, s * (1.0 + i * .2), c, .8); } glow.put(GLOW.soft, pos, pos, d.g * pu, c, .75); motes(p, pos, c, t, glow, 5, 1.7); }
    else if (p.base === 'weapon' || p.base === 'temper') {
      const T = p.base === 'temper'; if (T) jewel(p, pos, c, s, pu, t, grow, glow, rib);
      Q.setFromAxisAngle(Y, t * .75 + p.seed); Q2.setFromAxisAngle(X, .32); models[T ? 'weapon:' + p.id : p.kind].put(pos, Q.multiply(Q2), T ? s * .78 : s, c, 1.7 * pu); if (!p.up) { const u = G.world.raycast(p.pos, Y, 24), w = G.world.raycast(p.pos, A.set(0, -1, 0), 24); p.up = v3().copy(p.pos).addScaledVector(Y, u < 0 ? 24 : u + 1); p.dn = v3().copy(p.pos).addScaledVector(Y, -(w < 0 ? 24 : w + .6)); }
      rib.put(RIB.shaft, pos, p.up, 1.9, c, 1.25 * grow, 0, p.seed); rib.put(RIB.shaft, pos, p.dn, 1.6, c, 1.25 * grow, 0, p.seed + 3); glow.put(GLOW.soft, pos, pos, d.g, c, .55); if (!T) for (let i = 0; i < 3; i++) { A.set(Math.sin(t * .5 + i * 2.1) * .35, 1, Math.cos(t * .43 + i * 2.1) * .35).normalize(); rib.put(RIB.orbit, pos, A, .07, c, 1.5, (1.35 + i * .28) * 1.4, i, (t * (.35 + i * .13)) % 1); } motes(p, pos, c, t, glow, 9, 1.5); if (p.dn && L < 70) gfx.addLight(B.copy(p.dn).addScaledVector(Y, 2), c, 45, 16);
    } else { // canisters: upright, turning
      Q.setFromAxisAngle(Y, t * 1.25 + p.seed); Q2.setFromAxisAngle(X, p.kind === 'hull' ? .12 * Math.sin(t * 1.3 + p.seed) : .26); models[p.kind].put(pos, Q.multiply(Q2), s, c, 1.15 * pu); glow.put(GLOW.soft, pos, pos, d.g * (.9 + .1 * pu), c, .62 * pu); A.set(.25, 1, .1).normalize(); if (L < 60) rib.put(RIB.orbit, pos, A, .05, c, 1.1, 1.15 * s, p.seed, (t * .6 + p.seed) % 1);
    }
    if (p.pull > .1) { B.copy(pos).addScaledVector(p.vel, -.07 * p.pull); glow.put(GLOW.bolt, B, pos, .5, c, p.pull * .7); }
  }
  // A second nature: the weapon's relic held in a setting that turns the other way, and two strands of light, its own and a white one, wound up the beam
  const PALE = col(1, .84, .58); function jewel(p, pos, c, s, pu, t, grow, glow, rib) {
    Q.setFromAxisAngle(Y, -t * .55 + p.seed); Q2.setFromAxisAngle(X, .16 * Math.sin(t * .7 + p.seed)); models.temper.put(pos, Q2.multiply(Q), s * 1.02, PALE, 1.5 * pu); glow.put(GLOW.star, pos, pos, 5.6 * grow, PALE, .55 * pu, .15, p.seed % 1); for (let i = 0; i < 2; i++) { A.set(Math.sin(t * .6 + i * 1.6) * .5, 1, Math.cos(t * .5 + i * 1.6) * .5).normalize(); rib.put(RIB.orbit, pos, A, .06, i ? PALE : c, 1.7, (2.35 + i * .3) * grow, i, (t * (.3 + i * .2)) % 1); }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 22; j++) { const f = j / 22, y = (f - .5) * 15, a = y * .62 + i * Math.PI + t * 1.5, r = (2.1 + .9 * Math.abs(y) / 7.5) * grow, k = 1 - Math.pow(Math.abs(y) / 7.5, 2), a2 = a + .43 * .5; A.set(pos.x + Math.cos(a) * r, pos.y + y, pos.z + Math.sin(a) * r); B.set(pos.x + Math.cos(a2) * r, pos.y + y + .36, pos.z + Math.sin(a2) * r); glow.put(GLOW.bolt, A, B, .20, i ? PALE : c, (i ? .8 : 1.1) * k * (.7 + .5 * Math.sin(f * 19 - t * 5))); }
  }
  // Little sparks drawn up through the beam
  function motes(p, pos, c, t, glow, n, r) { for (let i = 0; i < n; i++) { const f = (t * (.16 + (i % 3) * .05) + i * .618 + p.seed) % 1, a = i * 2.4 + t * .6, q = r * (.35 + .65 * Math.abs(Math.sin(i * 3.1))); A.set(pos.x + Math.cos(a) * q, pos.y + (f - .5) * 6, pos.z + Math.sin(a) * q); glow.put(GLOW.soft, A, A, .16, c, 1.6 * Math.sin(f * Math.PI)); } }
  // A lost light: a small flame that leans the way it drifts, with two sparks for company
  function wisp(pos, vel, c, k, seed, t, glow) { const v = vel.length(); B.set(0, -1, 0).multiplyScalar(1.5 * k).addScaledVector(vel, -Math.min(.16, 1.8 / (v + .01)) * k); A.copy(pos).add(B); glow.put(GLOW.wisp, A, pos, .85 * k, c, 1.15, 0, seed % 1); glow.put(GLOW.soft, pos, pos, 2.7 * k, c, .32); for (let i = 0; i < 2; i++) { const a = t * (2.3 + i) + seed + i * 3.1, r = (1 + .25 * i) * k; C.set(pos.x + Math.cos(a) * r, pos.y + Math.sin(a * .7 + i) * .7 * k, pos.z + Math.sin(a) * r); glow.put(GLOW.soft, C, C, .22 * k, c, 2); } }
  // Rescued lights ride along at the edge of the lantern's glow
  function follow(dt, t, glow) {
    for (let i = 0; i < home.length; i++) {
      const w = home[i]; w.age += dt; const n = Math.max(3, Math.min(home.length, 10)), a = i / n * TAU + t * .55 + w.seed * .02, r = 1 + .10 * Math.sin(t * 1.3 + w.seed); A.copy(P.pos).addScaledVector(P.fwd, 3.6 + .8 * Math.sin(t * .8 + w.seed)).addScaledVector(P.right, Math.cos(a) * 4.3 * r).addScaledVector(P.up, Math.sin(a) * 2.45 * r); const near = clamp(w.age / 1.2); B.subVectors(A, w.pos); const L = B.length(); if (L > 40) w.pos.copy(A); w.vel.lerp(B.multiplyScalar(4 + 5 * near).add(P.vel), 1 - Math.exp(-9 * dt)); w.pos.addScaledVector(w.vel, dt); if (i >= 10) continue;
      B.copy(w.vel).sub(P.vel); C.copy(w.pos).addScaledVector(B, -.05).addScaledVector(P.vel, -.012); glow.put(GLOW.wisp, C, w.pos, .16, w.color, .9, 0, w.seed % 1); glow.put(GLOW.soft, w.pos, w.pos, .42, w.color, .45); if (i < 4) gfx.addLight(w.pos, w.color, 7, 9);
    }
  }
  K.count = kind => list.reduce((s, p) => s + (p.kind === kind || p.base === kind ? 1 : 0), 0);
  // ---- the cages round the finds ---- no shot opens one, flying up to it does (world/props-set.js, within 15 m). Until then each is something to aim at, so that a shot is told so
  const cages = [], look = q => q.d < 70 ? FLY_IN : PLAIN, drop1 = i => { const t = cages[i], j = G.targets.indexOf(t); t.alive = false; if (j >= 0) G.targets.splice(j, 1); cages.splice(i, 1); };
  function opened() { for (let i = cages.length - 1; i >= 0; i--) if (P.pos.distanceToSquared(cages[i].pos) < 225) drop1(i); }
  K.load = level => { const g = level.palette.glow2; shardTint = col(.35 + g[0] * .65, .35 + g[1] * .65, .35 + g[2] * .65); for (const m of pools) { m.begin(); m.warm = 4; } while (cages.length) drop1(0); for (const c of level.caches || []) { const t = { pos: v3().fromArray(c.pos), radius: 2.6, alive: true, kind: 'prop', prop: true, name: 'Cage', says: look, hit: () => 'nothing' }; cages.push(t); G.targets.push(t); } };
  K.reset = () => { while (cages.length) drop1(0); list.length = 0; home.length = 0; order.length = 0; for (const m of pools) m.begin(); };
  return K;
}
