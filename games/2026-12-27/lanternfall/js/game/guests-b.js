// Two more rules of a night. The stroke: every 24 seconds four ticks, and then every machine stands still for three. Lost property: a suitcase in every room, and what is in it is yours until the next one.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, rng } from '../core/noise.js'; import { say, PLAIN } from './signs-say.js';
import { Batch } from '../world/props-batch.js';
import { siteKit } from './sites/kit.js';
import { lanes } from './guests-a.js';
import { LAMPS, HEAVIES } from './night-deal.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), N = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Y = v3(0, 1, 0), X = v3(1, 0, 0), S = v3(), GOLD = new THREE.Color(1, .74, .34), PALE = new THREE.Color(1, .92, .74);

const CASE = say('fire', 'Shoot it open', { who: 'task' });

// ---- the stroke ----
const EVERY = 24, TICKS = 4, STILL = 3, FIRST = EVERY - STILL - TICKS, NONE = .0005; // not quite nothing, so that nobody divides by it
export function createStroke(G) {
  const kit = siteKit(G), R = { idle: 0, still: false, t: 0, pace: 1, struck: 0, turns: 0 }, woken = new Set(), held = []; let k = 0, was = -1;
  const on = () => G.state === 'play' && ['chimes', 'gate'].includes(G.director.phase) && !G.director.atDoors;
  // While they stand, the first blow on each counts double and wakes that one alone
  const hold = e => { if (e.friend || e.standing) return; const hit = e.hit; e.standing = true; held.push(e); e.stroke = hit; e.hit = (n, p, d, kind) => { let2go(e); woken.add(e); R.idle = 0; R.struck++; G.fx.ring(e.pos, null, GOLD, e.r * 5, .4); G.fx.sparks(p || e.pos, null, 12, { color: GOLD, speed: 14, life: .5 }); G.audio.play('esc-tick', { pos: e.pos, gain: .7, rate: 1.4 }); return hit(n * 2, p, d, kind); }; };
  const let2go = e => { if (!e.standing) return; e.hit = e.stroke; e.standing = false; e.stroke = null; };
  const free = () => { for (const e of held) let2go(e); held.length = 0; woken.clear(); R.still = false; R.pace = 1; };
  R.load = () => { free(); R.t = 8; R.idle = R.struck = R.turns = 0; was = -1; k = 0; }; R.reset = free;
  R.update = dt => {
    if (!on()) { if (R.still) free(); k = 0; return; } R.t += dt; R.idle += dt; const T = R.t % EVERY, n = T < FIRST ? -1 : T < FIRST + TICKS ? Math.floor(T - FIRST) : TICKS;
    if (n !== was) { was = n; if (n >= 0 && n < TICKS) G.audio.play('esc-tick', { gain: .55 + n * .1, rate: 1 + n * .04 }); else if (n === TICKS) { R.still = true; R.turns++; R.pace = NONE; G.audio.play('esc-strike', { gain: .9 }); G.gfx.wave(G.player.pos, GOLD, { speed: 90, life: 1.4, strength: G.save.settings.reducedFlash ? .3 : 1, wide: 5 }); for (const e of G.enemies.list || []) hold(e); G.events.emit('guest-rule', { id: 'orrery', what: 'still' }); } else if (R.still) { free(); G.audio.play('esc-tick', { gain: .5, rate: .8 }); } }
    // whoever has been struck awake moves on alone, while the clock of the others stands
    if (R.still && dt > 0) { for (const e of G.enemies.list) if (!e.standing && !woken.has(e)) hold(e); let any = false; for (const e of woken) if (e.alive) any = true; else woken.delete(e); if (any) alone(dt); }
    k = damp(k, R.still ? 1 : n >= 0 ? .45 : 0, R.still ? 14 : 6, dt); if (k < .02) return; const part = R.still ? 1 : (n + clamp(T - FIRST - n) * .999) / TICKS, eye = G.gfx.camera.position; let c = 0;
    for (const e of G.enemies.list || []) { if (c > 23 || e.friend || R.still && !e.standing || !e.drawn) continue; const d = e.pos.distanceTo(eye); if (d > 120) continue; c++; V.subVectors(eye, e.pos).normalize(); kit.hoop(e.pos, V, e.r * 1.55 + .3, R.still ? .07 : .035, GOLD, (R.still ? 2.6 : 1.1) * k * clamp((120 - d) / 30), { fill: part, ticks: 12, empty: R.still ? 1 : .10, turn: Math.PI / 2 }); if (R.still && c < 9) G.gfx.addLight(e.pos, GOLD, 26 * k, 10 + e.r * 2); }
  };
  // The machines' own module is run a second time for these few only
  function alone(dt) { const E = G.enemies, all = E.list, few = [...woken], art = E.art, begin = art.begin, end = art.end, n0 = few.length; art.begin = art.end = () => {}; E.list = few; try { E.update(dt); } finally { E.list = all; art.begin = begin; art.end = end; } for (let i = n0; i < few.length; i++) all.push(few[i]); for (let i = all.length - 1; i >= 0; i--) if (!all[i].alive) all.splice(i, 1); }
  return R;
}

// ---- lost property ----
export function createCases(G) {
  const gfx = G.gfx, R = { list: [], idle: 0, opened: 0, mine: null }; let base = null, lid = null;
  // two halves of a case that lies on its back: the lower one with its strap, and the lid that turns about the far edge. aK: leather, strap, brass, lining
  function geo(top) {
    const P = [], NR = [], C = [], K = [], box = (x, y, z, w, h, d, c, k) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); P.push(...g.attributes.position.array); NR.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { C.push(...c); K.push(k); } g.dispose(); };
    const H = [.30, .13, .055], D = [.12, .055, .030], L = [.42, .12, .10], h = top ? .34 : .66, T = .09, y = top ? h / 2 : h / 2; // hide, dark hide, lining
    box(0, top ? h - T / 2 : T / 2, 0, 3.2, T, 2.1, H, 0); for (const s of [-1, 1]) { box(s * (1.6 - T / 2), y, 0, T, h, 2.1, H, 0); box(0, y, s * (1.05 - T / 2), 3.2, h, T, H, 0); } box(0, top ? h - T - .02 : T + .02, 0, 3.02, .02, 1.92, L, 3);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(a * 1.45, top ? h - .13 : .13, b * .92, .36, .30, .32, D, 0); // corners
    for (const a of [-.85, .85]) { box(a, top ? h + .012 : -.0, 0, .22, .05, 2.16, D, 1); box(a, y, 1.065, .22, h, .05, D, 1); box(a, y, -1.065, .22, h, .05, D, 1); if (top) box(a, .02, 1.12, .34, .22, .08, [1, .66, .28], 2); }
    if (!top) { box(-.34, .40, 1.14, .07, .10, .16, [1, .66, .28], 2); box(.34, .40, 1.14, .07, .10, .16, [1, .66, .28], 2); box(0, .40, 1.24, .76, .10, .10, D, 0); }
    if (top) box(-.05, h + .012, .32, .74, .012, .46, [.80, .74, .58], 0); // a label nobody can read any more
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', NR, 3); f('uv', new Array(P.length / 3 * 2).fill(0), 2); f('color', C, 3); f('aK', K, 1); if (top) g.translate(0, 0, 1.05); return g;
  }
  function make() {
    if (base) return; const m = gfx.gMaterial({ name: 'lost-case', defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aI; in float aK;', varyings: 'float vK;vec4 vI;', vertex: 'vK=aK;vI=aI;', surface: /* glsl */`int K=int(vK+.5); float n=vnoise(vObj*7.),g=vnoise(vObj*34.),w=vnoise(vObj*1.6+vI.z*9.); s.albedo=vCol*(K==0?mix(vec3(1.),vec3(.62,.80,1.05),step(.5,fract(vI.z*3.7))):vec3(1.))*(.62+.55*n)*(.8+.35*g); s.rough=.52+.25*g; s.albedo=mix(s.albedo,s.albedo*1.9+.02,smoothstep(.62,.85,w)*.6*(K==0?1.:0.)); if(K==2){s.metal=1.;s.rough=.28+.2*g;s.emissive=vCol*(.25+vI.y)*(.8+.2*sin(uTime*3.+vI.z*6.));} if(K==1)s.emissive=vec3(1.,.55,.20)*vI.y*.30*(.6+.4*sin(uTime*3.+vI.z*6.)); if(K==3){s.albedo=vCol*(.7+.4*n);s.emissive=vec3(1.,.72,.38)*vI.x*.55;}` });
    base = new Batch(gfx.gScene, geo(false), m, 12, 150); lid = new Batch(gfx.gScene, geo(true), m, 12, 150);
  }
  gfx.preRender.push(() => { if (!base || !R.list.length) return; const E = gfx.camera.position; base.cull(E); lid.cull(E); });
  R.reset = () => { base?.clear(); lid?.clear(); for (const c of R.list) { c.t.alive = false; const i = G.targets.indexOf(c.t); if (i >= 0) G.targets.splice(i, 1); } R.list.length = 0; const j = G.colliders.indexOf(solid); if (j >= 0) G.colliders.splice(j, 1); R.mine = null; };
  // A dry flat place on the floor of this room, clear of the ways and of what stands there
  function floor(n, h) {
    const c = v3(...n.pos), L = G.level.liquid; let best = null, bs = -1e9; for (let i = 0; i < 60; i++) { const a = h() * 6.283, r = (.15 + .6 * Math.sqrt(h())) * n.r; V.set(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); if (G.world.air(V.x, V.y, V.z) < 2.5) continue; const d = G.world.raycast(V, W.set(0, -1, 0), 60); if (d < 3) continue; V.y -= d; if (L && V.y < L.y + 1) continue; G.world.normal(V, N); if (N.y < .72) continue; let flat = 9; for (let q = 0; q < 6; q++) { const u = q * 1.047, y = G.world.raycast(S.set(V.x + Math.cos(u) * 2, V.y + 3, V.z + Math.sin(u) * 2), W, 9); flat = Math.min(flat, y < 0 ? -9 : 1.5 - Math.abs(y - 3)); } if (flat < 0) continue; S.set(V.x, V.y + 2.6, V.z); if (G.world.air(S.x, S.y, S.z) < 1.9) continue; const w = lanes(G, S); if (w < 5) continue; if (G.level.chimes.some(q => Math.hypot(q.pos[0] - V.x, q.pos[2] - V.z) < 10) || G.level.wells.some(q => Math.hypot(q.pos[0] - V.x, q.pos[2] - V.z) < 8)) continue; const s = N.y * 8 + flat * 3 + Math.min(w, 11) * .4 - r / n.r * 4; if (s > bs) { bs = s; best = { p: V.clone(), n: N.clone() }; } }
    return best;
  }
  R.load = level => {
    make(); R.idle = R.opened = 0; const h = rng((level.seed ^ 0xCA5E) >>> 0), have = new Set((level.spec.night?.lent || []).concat(['pulse', 'darts', 'lamp'])), bag = [...LAMPS, ...HEAVIES].filter(id => !have.has(id) && G.weapons.kit.def(id)); const toStart = n => Math.hypot(n.pos[0] - level.start.pos[0], n.pos[1] - level.start.pos[1], n.pos[2] - level.start.pos[2]);
    for (const n of level.nodeList.filter(n => ['hub', 'chime', 'well', 'cache'].includes(n.role)).sort((a, b) => toStart(a) - toStart(b))) {
      if (!bag.length) break; const f = floor(n, h); if (!f) continue; const id = bag.splice(Math.floor(h() * bag.length), 1)[0], c = { id, room: n.id, pos: f.p, open: 0, want: 0, jolt: 0, yaw: h() * 6.283, seed: h(), q: new THREE.Quaternion(), given: false };
      c.q.setFromUnitVectors(Y, f.n).multiply(Q.setFromAxisAngle(Y, c.yaw)); c.mid = f.p.clone().addScaledVector(f.n, 1.1); c.a = base.add({ m: new THREE.Matrix4(), x: c.mid.x, y: c.mid.y, z: c.mid.z, rad: 4, i: [0, .5, c.seed, 0], hide: false }); c.b = lid.add({ m: new THREE.Matrix4(), x: c.mid.x, y: c.mid.y, z: c.mid.z, rad: 5, i: [0, .5, c.seed, 0], hide: false });
      c.t = { pos: c.mid, radius: 2.5, alive: true, kind: 'prop', minor: true, byHand: true, says: () => c.want ? PLAIN : CASE, hit: () => { if (c.want) return 'absorb'; c.want = 1; c.jolt = 1; G.audio.play('case-open', { pos: c.mid }); G.audio.play('chime-hit', { pos: c.mid, gain: .4, rate: .8 }); G.fx.dust?.(c.mid, Y, 2, 3); return 'dead'; } }; G.targets.push(c.t); R.list.push(c);
    } if (R.list.length) G.colliders.push(solid);
  };
  function solid(p, r, vel) { for (const c of R.list) { const d = p.distanceToSquared(c.mid), R0 = 1.7 + r; if (d >= R0 * R0 || d < 1e-6) continue; const l = Math.sqrt(d); N.copy(p).sub(c.mid).multiplyScalar(1 / l); p.addScaledVector(N, R0 - l); if (vel) { const v = vel.dot(N); if (v < 0) vel.addScaledVector(N, -v * 1.2); } } }
  // It is yours: the one before it goes back to wherever such things wait
  function give(c) {
    const A = G.weapons, w = A.kit.def(c.id); if (!w) return; const own = w.unlocked && R.mine !== c.id; /* on a night of one's own it may be one of the pilot's: that is filled, and nobody takes it away again */ if (R.mine && R.mine !== c.id) { const o = A.kit.def(R.mine), was = A.current().id === o.id || A.currentAlt().id === o.id; if (o) { o.unlocked = false; if (o.max) o.ammo = 0; if (was) A.select(o.max ? 'darts' : 'pulse'); } } c.given = true; R.mine = own ? null : c.id; R.opened++; R.idle = 0; w.unlocked = false; A.unlock(c.id, true); A.select(c.id);
    G.events.emit('guest-rule', { id: 'nightline', what: c.id }); G.events.emit('toast', { text: w.name, sub: own ? '' : 'It is yours till the next suitcase.', tone: 'good', time: 5 }); G.audio.play('pickup-big', { pos: c.mid }); G.fx.burst(c.mid, w.color, 26, 11, { life: 1 }); G.fx.ring(c.mid, Y, w.color, 9, .7);
  }
  R.update = dt => {
    R.idle += dt; const eye = gfx.camera.position, t = gfx.time;
    for (const c of R.list) {
      c.open = damp(c.open, c.want, 5, dt); c.jolt *= Math.exp(-4 * dt); if (c.want && !c.given && c.open > .55) give(c); const d = c.pos.distanceTo(eye); if (d > 170) continue; const sh = Math.sin(t * 40) * .05 * c.jolt, s = 1.35; S.setScalar(s); V.copy(c.pos); V.y += sh; c.a.m.compose(V, c.q, S);
      W.set(0, .66 * s, -1.05 * s).applyQuaternion(c.q).add(V); Q.copy(c.q).multiply(Q2.setFromAxisAngle(X, -c.open * 1.95)); c.b.m.compose(W, Q, S); const lit = c.given ? .12 : .75; c.a.i[0] = c.b.i[0] = c.open * (c.given ? 1.6 : 2.6); c.a.i[1] = c.b.i[1] = lit;
      if (d < 90) { const w = G.weapons.kit.def(c.id); gfx.addLight(V.copy(c.mid).addScaledVector(Y, .8), c.given ? PALE : c.open > .1 ? w.color : GOLD, c.given ? 14 : 26 + 90 * c.open, 13); }
    }
  }; return R;
}
