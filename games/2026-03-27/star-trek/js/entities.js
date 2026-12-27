// The battle, drawn: the ship, the Mute, gongstones and chimes, every blow and every plan. This file ties the models, the
// effects and the pen to the state of the simulation; it never changes that state.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, gridLine, seeded } from './noise.js';
import { BAR_TICKS, RING, SHROUD_R, partOpen, traceLine } from './sim.js';
import { createShip } from './shipmodel.js';
import { createMutes, FORM } from './mutemodel.js';
import { createFx } from './fx.js';
import { createComet } from './comet.js';
import { createPen, createPreview, INK } from './overlay3d.js';
import { takeStage } from './atlas3d.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, attribute, mix, smoothstep, clamp, max, dot, length, normalize, sin, cos, atan, fract, floor, select, pow, reflect, positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, color, varying } = TSL;
// Gongstones: a holed standing stone with a bronze plate hung in the hole. Chimes: a little gilt frame of tubes that
// loses two tubes for every bar it has left to live.
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);

const tag = (g, kind, part = 0) => { const n = g.attributes.position.count, a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = kind; a[i * 2 + 1] = part; } g.setAttribute('tag', new THREE.BufferAttribute(a, 2)); g.deleteAttribute('uv'); return g; };
const move = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
function stoneGeometry(q) {
  const d = q === 'low' ? .5 : q === 'medium' ? .75 : 1, rnd = seeded(12), G = [], ph = Array.from({ length: 9 }, () => rnd() * TAU);
  const t = new THREE.TorusGeometry(1.0, .46, Math.round(22 * d), Math.round(64 * d)), p = t.attributes.position;       // facing +x after the turn
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(y, x), r = Math.hypot(x, y), chip = Math.sin(a * 3 + ph[0]) * .09 + Math.sin(a * 5 + ph[1]) * .06 + Math.sin(a * 11 + z * 6 + ph[2]) * .025 + Math.sin(a * 2 + ph[3]) * .06, k = 1 + (r - .8) * chip * 1.6; x *= k * .96; y = y * k * 1.12; z *= 1.02 + Math.sin(a * 4 + ph[4]) * .16; const f = .1; x = x + Math.round(x / f) * f * .0; p.setXYZ(i, x, y, z); }
  t.computeVertexNormals(); G.push(tag(move(t, 0, 0, 0, 0, Math.PI / 2, 0), 0));
  const plate = new THREE.LatheGeometry([[0, .17], [.12, .16], [.16, .1], [.34, .1], [.38, .05], [.5, .045], [.53, .075], [.56, .04], [.62, -.02], [.6, -.06], [0, -.02]].map(v => new THREE.Vector2(v[0], v[1])), Math.round(56 * d)); G.push(tag(move(plate, 0, 0, 0, 0, 0, -Math.PI / 2), 1));
  for (const s of [-1, 1]) { const c = new THREE.CylinderGeometry(.022, .022, .4, 6); G.push(tag(move(c, 0, .68, s * .28, s * -.42, 0, 0), 2)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .4, s = .13 + rnd() * .16, g = new THREE.IcosahedronGeometry(s, 0); G.push(tag(move(g.index ? g : withIndex(g), Math.cos(a) * .55, -1.75 - rnd() * .7, Math.sin(a) * .55, rnd() * 3, rnd() * 3, 0), 0, 0)); }
  return THREE.mergeGeometries(G.map(withIndex), false);
}
function withIndex(g) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g; }
function chimeGeometry() {
  const G = [], ring = new THREE.TorusGeometry(.95, .075, 8, 40); G.push(tag(move(ring, 0, .8, 0, Math.PI / 2, 0, 0), 2)); G.push(tag(move(new THREE.TorusGeometry(.45, .05, 6, 28), 0, 1.45, 0, Math.PI / 2, 0, 0), 2));
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, c = new THREE.CylinderGeometry(.03, .03, .92, 6); c.translate(0, .46, 0); c.rotateX(.65); c.rotateY(-a + Math.PI / 2 * 3); c.translate(Math.cos(a) * .95, .8, Math.sin(a) * .95); G.push(tag(c, 2)); }
  const top = new THREE.SphereGeometry(.14, 12, 9); G.push(tag(move(top, 0, 1.62, 0), 2));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5, L = [1.7, 1.25, 1.95, 1.4, 1.1, 1.55][i], c = new THREE.CylinderGeometry(.13, .13, L, 12); G.push(tag(move(c, Math.cos(a) * .72, .72 - L / 2, Math.sin(a) * .72), 1, [0, 3, 1, 4, 2, 5][i] + 1)); }
  return THREE.mergeGeometries(G.map(withIndex), false);
}

export function createStones(stage, { quality = stage.quality } = {}) {
  const group = new THREE.Group(), time = stage.env.timeUniform, CAP = 24; group.name = 'stones';
  const mat = new THREE.NodeMaterial(); mat.name = 'stones'; mat.side = THREE.DoubleSide;
  const vP = varying(vec3(0), 'vStoneP'), vN = varying(vec3(0), 'vStoneN'), vW = varying(vec3(0), 'vStoneW'), vT = varying(vec2(0), 'vStoneT'), vS = varying(vec4(0), 'vStoneS');
  mat.vertexNode = Fn(() => { // q0: x y z scale, q1: heading, glow 0..1, silence 0..1, tubes left, q2: age since rung, ghost, hover, seed
    const a = attribute('q0', 'vec4'), b = attribute('q1', 'vec4'), c = attribute('q2', 'vec4'), t = attribute('tag', 'vec2'), p = positionGeometry.toVar(), n = attribute('normal', 'vec3').toVar(), ring = exp2(c.x.mul(-2.4)).mul(b.y);
    const plate = select(t.x.sub(1).abs().lessThan(.5), float(1), float(0)), sway = sin(c.x.mul(17)).mul(ring).mul(.32).mul(plate).add(sin(time.mul(1.1).add(c.w.mul(20)).add(t.y)).mul(.03).mul(plate)); const cs = cos(sway), sn = sin(sway); p.assign(vec3(p.x.mul(cs).sub(p.y.sub(.7).mul(sn)), p.y.sub(.7).mul(cs).add(p.x.mul(sn)).add(.7), p.z));
    p.mulAssign(select(t.y.greaterThan(b.w.add(.5)), float(0), float(1))); vP.assign(positionGeometry); vT.assign(t); vS.assign(vec4(ring, b.z, c.y, c.z));
    const ch = cos(b.x), sh = sin(b.x), tl = float(.42), ct = cos(tl), st = sin(tl), tilt = v => vec3(v.x.mul(ct).sub(v.y.mul(st)), v.x.mul(st).add(v.y.mul(ct)), v.z), turn = v => vec3(v.x.mul(ch).sub(v.z.mul(sh)), v.y, v.x.mul(sh).add(v.z.mul(ch)));
    const w = turn(tilt(p.mul(a.w))).add(a.xyz); vN.assign(turn(tilt(n))); vW.assign(w); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(w, 1))); })();
  function exp2(x) { return TSL.exp(x); }
  mat.fragmentNode = Fn(() => {
    const V0 = normalize(cameraPosition.sub(vW)), p = vP.toVar(), k = vT.x, is = i => select(k.sub(i).abs().lessThan(.5), float(1), float(0)), n1 = fbm(p.mul(4.2), 5).toVar(), n2 = noise4(p.mul(13)).add(noise4(p.mul(31)).mul(.5)).toVar(), N = normalize(vN).toVar(); N.assign(N.mul(dot(N, V0).sign())); N.assign(normalize(N.add(vec3(n2.r, n2.g, n2.r.sub(n2.g)).mul(is(0).mul(.34).add(.05)))));
    const L = normalize(vec3(-.7, .62, .34)), nl = max(dot(N, L), 0), H = normalize(L.add(V0)), R = reflect(V0.negate(), N), sky = stage.env.skySample(normalize(vec3(R.x, R.y.abs().add(.1), R.z)));
    // Stone: grey-blue, lichened, cut all round with old staves that fill with light when it sings.
    const r = length(p.yz).toVar(), an = atan(p.z, p.y), stone = mix(color('#2b2f3f'), color('#8b8577'), clamp(n1.mul(.6).add(n2.g.mul(.2)).add(.45), 0, 1)).toVar(); stone.assign(mix(stone, color('#5f8a72'), smoothstep(.1, .3, noise4(p.mul(2.1).add(5)).r.add(n2.r.mul(.4))).mul(.55)));
    const groove = max(max(smoothstep(.17, .1, fract(r.sub(.72).mul(9.1)).sub(.5).abs()).mul(smoothstep(.80, .84, r)).mul(smoothstep(1.34, 1.28, r)), smoothstep(.12, .06, fract(an.mul(24 / TAU)).sub(.5).abs()).mul(smoothstep(.03, .02, r.sub(1.06).abs()))), 0).mul(is(0));
    stone.mulAssign(groove.mul(.6).oneMinus()); const st = stone.mul(nl.mul(1.15).add(.2)).mul(gridLine(p.x.add(p.y).mul(9), 1).mul(smoothstep(.5, .05, nl)).mul(.35).oneMinus());
    const spec = pow(max(dot(N, H), 0), 40).mul(1.6), gold = select(k.greaterThan(1.5), color('#e0a040'), mix(color('#8a5524'), color('#e2a548'), clamp(n1.add(.6), 0, 1))), metal = gold.mul(nl.mul(.8).add(.22)).add(gold.mul(sky).mul(1.6)).add(color('#ffe3b0').mul(spec)).toVar(); metal.mulAssign(gridLine(r.mul(17), 1).mul(is(1)).mul(.35).oneMinus());
    const col = mix(st, metal, is(0).oneMinus()).toVar(), ring = vS.x; col.addAssign(color('#7f9cff').mul(pow(max(dot(N, V0), 0).oneMinus(), 3)).mul(.2));
    // Silenced: bound in strips of blank paper, its colour gone.
    const q = vS.y, lum = dot(col, vec3(.3, .6, .1)); col.assign(mix(col, vec3(lum).mul(vec3(.62, .66, .8)), q.mul(.85))); const wind = (d, f) => smoothstep(.17, .15, fract(dot(p, d).mul(f).add(.2)).sub(.5).abs()), wrap = max(wind(vec3(.1, .9, .35), 1.15), wind(vec3(-.1, .5, -.85), .95)).mul(q); col.assign(mix(col, color('#efe5cf').mul(nl.mul(.8).add(.25)), wrap));
    const live = q.oneMinus(), idle = sin(time.mul(1.3).add(p.y.mul(2))).mul(.12).add(.42); col.addAssign(color('#ffb347').mul(groove.mul(ring.mul(3.6).add(idle)).add(is(0).oneMinus().mul(ring).mul(gold.r.add(.4)).mul(1.5))).mul(live)); col.addAssign(color('#ffd98a').mul(vS.w).mul(pow(max(dot(N, V0), 0).oneMinus(), 1.6)).mul(1.1));
    const sc = TSL.screenCoordinate; TSL.If(vS.z.greaterThan(.01), () => { TSL.Discard(fract(sc.x.add(sc.y).mul(.22)).greaterThan(float(1).sub(vS.z.mul(.6)))); });
    return vec4(col, 1); })();
  const mk = (g, name) => { const ig = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); ig.setIndex(g.index); const b = new THREE.InstancedInterleavedBuffer(new Float32Array(CAP * 12), 12, 1); b.setUsage(THREE.DynamicDrawUsage);['q0', 'q1', 'q2'].forEach((k, i) => ig.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); ig.instanceCount = 1; const m = new THREE.Mesh(ig, mat); m.name = name; m.frustumCulled = false; m.visible = false; group.add(m); return { m, g: ig, b, n: 0 }; };
  const pools = { stone: mk(stoneGeometry(quality), 'gongstones'), chime: mk(chimeGeometry(), 'chimes') };
  return {
    object3d: group,
    begin() { pools.stone.n = pools.chime.n = 0; },
    put(kind, { x, y, z, scale, heading = 0, glow = 0, silence = 0, bars = 9, age = 9, ghost = 0, hover = 0, seed = 0 }) { const p = pools[kind] || pools.stone; if (p.n >= CAP) return; const a = p.b.array, o = p.n++ * 12; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = scale; a[o + 4] = heading; a[o + 5] = glow; a[o + 6] = silence; a[o + 7] = kind === 'chime' ? bars : 9; a[o + 8] = age; a[o + 9] = ghost; a[o + 10] = hover; a[o + 11] = seed; },
    end() { for (const k in pools) { const p = pools[k]; p.m.visible = p.n > 0; if (p.n) { p.g.instanceCount = p.n; p.b.needsUpdate = true; } } },
    dispose() { for (const k in pools) pools[k].g.dispose(); mat.dispose(); },
  };
}

// ---- the battle view ---------------------------------------------------------------------------------------------------
const SHIP_K = 1.3, SHIP_Y = 2.7, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turnTo = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-k * dt));
/** Which model a Mute wears, and which its parts wear. */
const bodyOf = m => m.type === 'caesura' ? (m.phaseN >= 2 ? 'breath' : 'caesura') : m.type === 'unsung' ? (m.phaseN >= 3 ? 'verse' : m.phaseN === 2 ? 'listener' : 'unsung') : m.type;
const partModel = m => m.type === 'caesura' ? 'leaf' : 'mask', soloPart = m => m.boss && m.parts && m.parts.length === 1 && m.parts[0].dist === 0;

export function createBattleView(stage) {
  const root = new THREE.Group(); root.name = 'battle'; let quality = stage.quality;
  const ship = createShip(stage, { quality }), mutes = createMutes(stage), stones = createStones(stage, { quality }), fx = createFx(stage, { quality }), preview = createPreview(stage, mutes, { shipScale: SHIP_K, shipY: SHIP_Y }), marks = createPen(stage, { segs: 60, arcs: 130, glyphs: 40, order: 10 }), comet = createComet(stage, fx);
  ship.setScale(SHIP_K); root.add(ship.object3d, mutes.object3d, stones.object3d, fx.object3d, preview.object3d, marks.object3d, comet.object3d);
  let on = false, base = null, st = null, hover = null, tick = 0, clock = 0, head = 0, lastKill = [30, 0], lastFlare = -9, lastTick = 0, scrubbing = false, met = false, acting = false;
  const recs = new Map(), glow = new Map(), v3 = new THREE.Vector3(), calm = () => stage.reducedMotion ? .35 : 1;

  function rec(id, model, x, z, r, born) { let q = recs.get(id); if (!q || q.model !== model) { q = { id, model, x, z, r, y: FORM[model]?.y ?? 5, heading: 0, life: born ? 0 : met ? 1 : .02, act: 0, open: 0, crack: 0, flash: 0, kick: 0, seed: (id * .6180339) % 1, idle: (id * .37) % 1, hop: 0, heard: 0, chord: 0, elite: false, alive: true, seen: 0, boss: false }; recs.set(id, q); } return q; }
  /** How far a Mute is into the blow it is about to strike: 0 at rest, 1 on the beat. */
  function strikeOf(m, bt, playing) {
    const acts = m.intent && m.intent.acts; if (!acts || !acts.length) return 0; let k = playing ? 0 : .32 + .1 * Math.sin(clock * 2.1 + m.id);
    if (playing) for (const a of acts) { if (a.unlessHeld && m.held) continue; const d = a.beat * 60 - bt; k = Math.max(k, d > 0 ? Math.pow(clamp01(1 - d / 52), 1.7) : clamp01(1 + d / 26)); } return k;
  }
  function actOf(m, s, bt, playing) {
    const h = s.ship; switch (m.type) {
      case 'mote': return clamp01(1.25 - (Math.hypot(m.x - h.x, m.z - h.z) - 6) / 26) * .85;
      case 'glutton': { const g = m.intent && m.intent.kind === 'eat' ? m.intent : null; return g ? clamp01(1.2 - (Math.hypot(g.x - m.x, g.z - m.z) - m.r) / 20) : .1; }
      case 'mirrorling': { let k = .12; for (const w of s.waves) if (w.src === 'echo' && w.srcId === m.id) k = Math.max(k, clamp01(1 - (s.tick - w.tick0) / 40)); return k; }
      case 'eaves': return playing && s.tick < (m.leap || 0) ? 1 : 0;
      case 'snuffer': { if (s.tick < (m.back || 0)) return 0; const d = Math.hypot(m.x, m.z) - s.star.r - m.r - 1.2; return clamp01(1 - d / 15); }
      case 'shroud': return .45 + .25 * Math.sin(clock * .8 + m.id); default: return strikeOf(m, bt, playing);
    }
  }
  /** When in the bar a boss part can be touched, allowing for the plan being looked at. */
  function openNow(m, p, bt, playing) { if (playing) return partOpen(m, p, bt) ? 1 : 0; const t = preview.tick; if (t === null) return .25; const held = preview.sim?.events.some(e => e.t === 'held' && e.id === m.id && e.bt <= t); if (p.needRest >= 0 && !held) return 0; for (let i = 0; i < p.open.length; i += 2) if (t >= p.open[i] && t < p.open[i + 1]) return .85; return 0; }

  /** Which way the ear is cocked: at what it last heard, or while the bar is being written, at the first toll in the plan. */
  function listening(m, playing) {
    if (!playing && preview.active) for (const e of preview.sim.events) if (e.t === 'leap' && e.id === m.id) return Math.atan2(e.z - m.z, e.x - m.x);
    return playing || s0(m) ? m.heading : m.intent?.angle ?? m.heading;
  }
  const s0 = m => Math.abs(m.vx) + Math.abs(m.vz) > .5;
  /** A ring going by: every paper ear shivers as the front crosses it. */
  function hears(s, x, z, t) {
    for (const w of s.waves) {
      if (w.team !== 'bell') continue; const r = w.speed * (t - w.tick0) / 60;
      if (r > 1 && r < w.maxR && Math.abs(Math.hypot(x - w.x, z - w.z) - r) < 3.2) return true;
    }
    return false;
  }

  function track(s, a, dt) {
    const playing = s.phase === 'play', bt = s.barTick + a, jump = Math.abs(s.tick + a - lastTick) > 14, fast = jump ? 60 : 1; lastTick = s.tick + a; for (const q of recs.values()) q.alive = false;
    for (const m of s.mutes) {
      const live = m.hp > 0, x = m.x + (playing ? (m.x - m.px) * a : 0), z = m.z + (playing ? (m.z - m.pz) * a : 0), solo = soloPart(m), q = rec(m.id, bodyOf(m), x, z, m.r, m.born === s.bar && s.bar > 0); q.alive = live; q.elite = m.elite; q.boss = m.boss; q.mute = m; q.part = solo ? m.parts[0] : null;
      if (live) { q.x = x; q.z = z; } q.r = ease(q.r, solo ? m.parts[0].r : m.boss ? (m.type === 'unsung' ? 8.5 : 7) : m.r, 6, dt); const line = m.intent && m.intent.kind === 'line';
      const want = m.type === 'mirrorling' || m.boss ? Math.atan2(s.ship.z - z, s.ship.x - x) : line ? m.intent.angle : m.type === 'eaves' ? listening(m, playing) : m.type === 'snuffer' ? Math.atan2(-z, -x) : m.heading; q.heading = q.life < .1 || jump ? want : turnTo(q.heading, want, m.boss ? 1.6 : 7, dt);
      q.act = ease(q.act, m.boss ? strikeOf(m, bt, playing) : actOf(m, s, bt, playing), (m.type === 'eaves' ? 13 : m.type === 'snuffer' ? 7 : 16) * fast, dt); if (m.type === 'eaves') { const left = playing ? (m.leap || 0) - s.tick - a : 0; q.hop = ease(q.hop, left > 9 ? 1 : 0, 9 * fast, dt); if (playing && hears(s, x, z, s.tick + a)) q.heard = 1; q.heard *= Math.exp(-dt * 4.5); } q.crack = ease(q.crack, 1 - m.hp / m.hpMax, 5 * fast, dt); q.open = ease(q.open, solo ? openNow(m, m.parts[0], bt, playing) : 0, 9 * fast, dt);
      if (m.boss && m.parts && !solo) for (const p of m.parts) { const up = p.hp > 0 && live, k = rec(p.id, partModel(m), p.x, p.z, p.r, false); k.alive = up; k.boss = true; k.mute = m; k.part = p; k.elite = false; if (up) { k.x = p.x + (playing ? (p.x - p.px) * a : 0); k.z = p.z + (playing ? (p.z - p.pz) * a : 0); } k.r = p.r; k.heading = Math.atan2(k.z - z, k.x - x); k.act = ease(k.act, q.act, 10 * fast, dt); k.open = ease(k.open, openNow(m, p, bt, playing), 9 * fast, dt); k.crack = ease(k.crack, 1 - p.hp / p.hpMax, 5 * fast, dt); }
    }
    for (const q of recs.values()) { q.life = q.alive ? Math.min(1, q.life + dt * (jump ? 60 : q.boss ? .75 : 1.5)) : q.life - dt * (jump ? 60 : q.boss ? .55 : 1.05); q.flash *= Math.exp(-dt * 6); q.kick *= Math.exp(-dt * 5); q.idle += dt * (q.model === 'mote' ? .55 : q.model === 'needle' ? .3 : q.model === 'snuffer' ? .16 + (q.mute ? Math.hypot(q.mute.vx, q.mute.vz) * .075 : 0) : .17) * calm(); if (q.life <= 0 && !q.alive) recs.delete(q.id); }
  }

  function drawEntities(s) {
    mutes.begin(); for (const q of recs.values()) { const f = FORM[q.model]; if (!f) continue; const big = q.elite ? 1.2 : 1, up = q.kick; q.y = f.y * big + Math.sin(q.idle * TAU + q.seed * 9) * .35 * calm(); const shiver = q.heard > .02 ? Math.sin(clock * 74 + q.id) * q.heard * calm() : 0; mutes.put(q.model, { x: q.x, z: q.z, y: q.y + up * 1.2 + q.hop * 2.6, heading: q.heading + shiver * .07, scale: q.r * f.k * (1 + up * .16), idle: q.idle, act: q.act, life: Math.max(0, q.life), crack: q.crack, flash: q.flash, seed: q.seed, open: q.open, hover: hover === q.id || (q.part && q.mute && hover === q.mute.id) ? 1 : 0, elite: q.elite, pitch: shiver * .1 - q.hop * .16 }); }
    let few = 0; for (const m of s.mutes) if (m.hp > 0) few++; few = few <= 4;          // in a crowd the dotted courses say it better
    if (preview.active && !scrubbing) for (const m of s.mutes) if (m.hp > 0 && !m.boss && (few || hover === m.id)) { const p = preview.at(m.id), q = recs.get(m.id); if (!p || !q || Math.hypot(p[0] - m.x, p[1] - m.z) < m.r * .9) continue; mutes.put(q.model, { x: p[0], z: p[1], y: q.y, heading: q.heading, scale: q.r * FORM[q.model].k, idle: q.idle, act: q.act, life: 1, ghost: 1, seed: q.seed, elite: m.elite, dark: 0 }); }
    mutes.end();
    stones.begin(); for (const g of s.gongs) { let q = glow.get(g.id); if (!q) glow.set(g.id, q = { up: 0 }); q.up = Math.min(1, q.up + .04); q.quiet = ease(q.quiet || 0, tick < g.silencedUntil ? 1 : 0, 6, 1 / 60); const chime = g.kind === 'chime'; stones.put(chime ? 'chime' : 'stone', { x: g.x, z: g.z, y: chime ? 3.4 : 2.4, scale: g.r * (chime ? 1.05 : 1) * (1 - Math.pow(1 - q.up, 3)), heading: chime ? clock * .15 : Math.atan2(stage.camera.position.z - g.z, stage.camera.position.x - g.x) + ((g.id * .618) % 1 - .5) * .9, glow: 1, silence: q.quiet, bars: Math.min(6, (g.barsLeft || 3) * 2), age: Math.max(0, (tick - g.lastRing) / 60), hover: hover === g.id ? 1 : 0, seed: (g.id * .37) % 1 }); } stones.end();
  }

  const within = (p, t) => { for (let i = 0; i < p.open.length; i += 2) if (t >= p.open[i] && t < p.open[i + 1]) return true; return false; }, heldBy = (m, t) => m.held || !!preview.sim?.events.some(e => e.t === 'held' && e.id === m.id && e.bt <= t);
  function drawMarks(s) {
    marks.begin(); const plan = s === base && s.phase === 'plan', loss = preview.active ? preview.loss : null, t = plan && preview.active ? preview.tick : s.phase === 'play' ? s.barTick : null;
    // Every dial: one tooth for one blow it can still take.
    const dial = (x, z, r, hp, max, key, c, a) => { const n = Math.min(max, 26), k = n / max, l = plan && loss ? loss.get(key) : null; marks.arc(x, z, r, { a0: -Math.PI / 2, a1: Math.PI * 1.5, w: l && l.dmg ? .46 : .3, style: 4, n, stay: Math.max(0, Math.round((hp - (l ? l.dmg : 0)) * k)), now: Math.max(1, Math.round(hp * k)), way: 0, c, a: l && l.dmg ? 1 : a, y: .5 }); };
    for (const m of s.mutes) {
      if (m.hp <= 0) continue; const q = recs.get(m.id), x = q ? q.x : m.x, z = q ? q.z : m.z, over = hover === m.id;
      if (!m.boss) { dial(x, z, m.r * 1.35 + 1.5, m.hp, m.hpMax, m.id, INK.bone, over ? .95 : .42); if (m.type === 'shroud') marks.arc(x, z, m.elite ? 24 : SHROUD_R, { style: 2, w: .16, c: INK.bone, a: over ? .8 : .36, run: .4 }); }
      else for (const p of m.parts || []) { if (p.hp <= 0) continue; const k = recs.get(p.id) || q, px = k ? k.x : p.x, pz = k ? k.z : p.z, R = p.r * 1.3 + 1.6; dial(px, pz, R, p.hp, p.hpMax, p.id, INK.bone, .8);
        // One turn of the outer ring is one bar; the gold spans are when it can be touched.
        marks.arc(px, pz, R + 1.7, { w: .05, c: INK.slate, a: .5 }); for (let i = 0; i < p.open.length; i += 2) marks.arc(px, pz, R + 1.7, { a0: -Math.PI / 2 + p.open[i] / BAR_TICKS * TAU, a1: -Math.PI / 2 + Math.min(BAR_TICKS, p.open[i + 1]) / BAR_TICKS * TAU, w: .3, c: p.needRest >= 0 && !m.held ? INK.slate : INK.hot, a: .9 }); if (t !== null) { const an = -Math.PI / 2 + Math.min(1, t / BAR_TICKS) * TAU; marks.line(px + Math.cos(an) * (R + .8), pz + Math.sin(an) * (R + .8), px + Math.cos(an) * (R + 2.8), pz + Math.sin(an) * (R + 2.8), { w: .16, c: INK.bone, a: 1 }); }
        // At the moment being looked at: a bright ring if it can be touched, a closed eye if not. The tag beside it (handles.js) names its beats.
        const openAt = t !== null && !(plan && p.needRest >= 0 && !heldBy(m, t)) && within(p, t);
        if (p.needRest >= 0 && !m.held) marks.glyph('rest', px, .7, pz + R + 4.2, { size: 4, px: 17, c: INK.slate, a: .9 });
        if (t !== null) { if (openAt) marks.arc(px, pz, R + .2, { w: .5, c: INK.hot, a: .95, y: .6 }); else marks.glyph('shut', px, partModel(m) === 'mask' ? 11 : 8, pz, { size: 4.6, px: 22, c: INK.slate, a: .95 }); } }
      if ((over || plan) && m.intent) { const it = m.intent; if (it.kind === 'eat') marks.line(x, z, it.x, it.z, { style: 1, w: .15, c: INK.bone, a: over ? .85 : .4 });
        if (over) for (const a of it.acts || []) { if (a.kind === 'line') { const l = traceLine(s, a); marks.line(l.x0, l.z0, l.x1, l.z1, { w: RING.lineHalf, style: 4, c: INK.harm, a: .9, run: 9 }); } else marks.arc(a.x ?? x, a.z ?? z, a.R || it.R || 60, { style: 3, w: .2, c: INK.harm, a: .7 }); }
        if (over && it.kind === 'echo') marks.arc(x, z, it.R, { style: 3, w: .2, c: INK.harm, a: .55 }); }
    }
    // A chime can feed the star once in its life: it carries a small star until it has, and a struck-out one after.
    if (plan && !s.star.lit) for (const g of s.gongs) if (g.kind === 'chime') { const spent = g.fedBar >= 0; marks.glyph('star', g.x, .8, g.z + 5.8, { size: 4, px: 20, c: spent ? INK.slate : INK.hot, a: spent ? .85 : 1 }); if (spent) marks.line(g.x - 2.6, g.z + 7.5, g.x + 2.6, g.z + 4.1, { w: .34, c: INK.bone, a: 1, y: .9 }); }
    const h = s.ship, full = h.hullMax || 10, end = plan && preview.sim ? preview.sim.summary.hullEnd : h.hull, lo = Math.min(end, h.hull), hi = Math.max(end, h.hull); marks.arc(ship.state.x, ship.state.z, 10.2, { a0: -Math.PI / 2, a1: Math.PI * 1.5, w: .4, style: 4, n: Math.min(24, full), stay: Math.max(0, Math.round(lo * Math.min(24, full) / full)), now: Math.round(hi * Math.min(24, full) / full), way: end > h.hull ? 2 : 1, c: h.hull <= 3 ? INK.harm : hover === 'ship' ? INK.hot : INK.gold, a: hover === 'ship' ? 1 : .85, y: .5 }); if (hover === 'ship') marks.arc(ship.state.x, ship.state.z, 11.4, { w: .16, c: INK.hot, a: .8, y: .5 });
    if (plan) for (const a of s.arrivals) { const d = a.bar - s.bar; if (d < 1 || d > 2) continue; const l = Math.hypot(a.x, a.z) || 1, k = d === 1 ? 1 : .5, x = a.x / l * 97, z = a.z / l * 97; marks.arc(x, z, a.elite ? 4.6 : 3.6, { style: 3, w: .16, c: INK.bone, a: .8 * k }); marks.glyph('arrive', x, .7, z, { size: 3.6, px: 15, c: INK.bone, a: k }); marks.glyph('arrow', x - a.x / l * 6, .7, z - a.z / l * 6, { size: 2.4, px: 10, c: INK.bone, a: k, flat: Math.atan2(-a.z, -a.x) }); }
    marks.end();
  }

  // A boss on stage before the battle has begun, for the film of its arrival. fold(i) is 0 folded .. 1 whole: 0 the body, 1.. its parts.
  const offStage = () => { if (!acting) return; acting = false; mutes.begin(); mutes.end(); comet.object3d.visible = false; marks.object3d.visible = preview.object3d.visible = stones.object3d.visible = true; root.visible = on; ship.object3d.visible = on; };
  stage.boss = {
    of: s => s?.mutes?.find(m => m.boss && m.hp > 0) || null,
    show(m, fold, { act = 0, flash = 0, open = 0, rise = 0, dt = 1 / 60 } = {}) {
      acting = met = true; clock += dt; root.visible = true; comet.object3d.visible = false; ship.object3d.visible = marks.object3d.visible = preview.object3d.visible = stones.object3d.visible = false; const n = bodyOf(m), f = FORM[n], r = m.type === 'unsung' ? 8.5 : 7, idle = m.id * .37 % 1 + clock * .17 * calm(), seed = m.id * .6180339 % 1; mutes.begin();
      mutes.put(n, { x: m.x, z: m.z, y: f.y + rise + Math.sin(idle * TAU + seed * 9) * .35 * calm(), heading: Math.atan2(62 - m.z, -m.x), scale: r * f.k, idle, act, life: fold(0), flash, seed });
      if (!soloPart(m)) for (let i = 0; i < m.parts.length; i++) { const p = m.parts[i], l = fold(i + 1), q = FORM[partModel(m)]; mutes.put(partModel(m), { x: p.x, z: p.z, y: q.y + rise * .5, heading: Math.atan2(p.z - m.z, p.x - m.x), scale: p.r * q.k, idle: idle + i * .13, act, life: l, flash: Math.max(0, 1 - Math.abs(l - .5) * 4) * .7, open, seed: p.id * .6180339 % 1 }); }
      mutes.end(); fx.update(dt);
    },
    scraps(x, y, z, n = 14, v = 14) { for (let i = 0; i < n; i++) { const a = i / n * TAU + i; fx.scrap(x, y, z, Math.cos(a) * v, 3 + (i % 5) * 1.6, Math.sin(a) * v, 1.3 + (i % 3) * .3, .4); } fx.burst(x, y, z, 40, v, { life: 1.1 }); },
    /** Off again. The battle that follows finds it already whole. */
    hide: offStage,
  };
  /** Several can fall to one chord: their windows do not stand in each other's light. */
  let paneAt = -9, paneX = 0, paneZ = 0; const openWindows = e => { if (clock - paneAt < .5 && Math.hypot(e.x - paneX, e.z - paneZ) < 13) return false; paneAt = clock; paneX = e.x; paneZ = e.z; return true; };
  const view = {
    object3d: root, ship, mutes, fx, preview, marks, comet,
    /** Which ship is sailed. begin() reads it from the battle; this is for looking at them. */
    setBell(id) { ship.setBell(id); preview.setBell(ship.kind); },
    begin(state) { takeStage(null); offStage(); on = true; base = st = state; root.visible = true; ship.object3d.visible = true; recs.clear(); glow.clear(); fx.clear(); comet.clear(); view.setBell(state.loadout?.bell || 'bellwether'); hover = null; preview.show(state, null, null); head = state.ship.heading; tick = lastTick = state.tick; ship.setScale(SHIP_K).place(state.ship.x, SHIP_Y, state.ship.z, head); ship.windup(0); ship.setHull(state.ship.hull / state.ship.hullMax, 0); view.sync(state, 0, 1 / 60); met = false; },
    /** state as it should look, alpha the fraction of a tick past it. Works for a replayed or scrubbed state too. */
    sync(state, alpha, dt) {
      if (!on) return; st = state; const a = alpha > 1 ? alpha - Math.floor(alpha) : alpha || 0, h = state.ship, playing = state.phase === 'play'; tick = state.tick + a; clock += dt; scrubbing = preview.active && state !== base;
      if (stage.quality !== quality) { quality = stage.quality; ship.setQuality(quality); fx.setQuality(quality); }
      const x = h.x + (playing ? (h.x - h.px) * a : 0), z = h.z + (playing ? (h.z - h.pz) * a : 0), was = head; head = scrubbing ? h.heading : turnTo(head, h.heading, 9, dt); ship.place(x, SHIP_Y, z, head); ship.motion(h.vx, h.vz, dt > 0 && !scrubbing ? Math.max(-2, Math.min(2, Math.atan2(Math.sin(head - was), Math.cos(head - was)) / dt)) : 0); ship.setHull(h.hull / h.hullMax);
      let w = 0; if (playing && state.plan) for (let i = 0; i < 4; i++) { const q = state.plan.slots[i], d = i * 60 - state.barTick - a; if (q && q.type === 'toll' && d > 0 && d < 26) w = Math.max(w, 1 - d / 26); } ship.windup(w);
      preview.hold(scrubbing ? state.barTick : held); preview.quiet(scrubbing); track(state, a, dt); comet.sync(state, a, dt, { playing, live: !scrubbing, calm: calm() }); const q2 = state.star2; if (q2) { const an = q2.a + (playing ? q2.w * a / 60 : 0); stage.env.setStar2?.(Math.cos(an) * q2.d, Math.sin(an) * q2.d, Math.min(1, state.star.kindle / (state.star.need || 1))); } fx.setWaves(state.waves, tick, playing || scrubbing ? 1 : .3); drawEntities(state); drawMarks(state);
    },
    event(e) {
      if (!on || !e) return; const q = e.id ? recs.get(e.part || e.id) : null, h = st.ship, R = Math.random;
      switch (e.t) {
        case 'toll': { ship.strike(e.power); fx.burst(e.x, SHIP_Y + 1, e.z, 46 + 20 * e.power, 20, { flat: true, up: .12, life: .9, size: .24 }); break; }
        case 'lance': { const p = e.points.map(v => [v[0], v[1]]); fx.string(p, { y: SHIP_Y + .6 }); ship.hum(.5); for (let i = 1; i < p.length; i++) fx.burst(p[i][0], 3, p[i][1], 14, 10, { life: .7 }); break; }
        case 'chime': fx.burst(e.x, 3, e.z, 40, 9, { life: 1 }); break;
        case 'gong': case 'planet': { const w = e.wave; fx.burst(w.x, 3, w.z, 42, 14, { flat: true, up: .3, life: .9, size: .22 }); break; }
        case 'glint': case 'reflect': fx.burst(e.x, 3, e.z, 26, 12, { life: .6 }); if (q) q.flash = .8; break;
        case 'hit': if (q) { q.chord = e.chord; q.flash = e.shut ? .35 : 1; q.kick = e.shut ? .2 : .7; } if (e.shut) { fx.seal(e.x, 1, e.z, 6, .8, 0, 3); break; } if (e.chord >= 2) { const n = Math.min(5, e.chord); fx.seal(e.x, .9, e.z, 6 + n * 3.4, 1.15 + n * .24, n, 0); fx.burst(e.x, 3, e.z, 40 + n * 30, 12 + n * 5, { life: .9 + n * .14, size: .2 + n * .02 }); stage.rig.punch(0, { x: e.x, z: e.z });
          if (n >= 3 && clock - lastFlare > .35) { // three or more rings through one place: the loudest thing there is
            lastFlare = clock; const c = calm(); fx.seal(e.x, 1.4, e.z, (24 + n * 9) * (.6 + .4 * c), .85 + n * .16, n, 4); stage.env.shock(e.x, e.z, { power: .7 + n * .14, speed: 62, maxR: 34 + n * 10, team: 'bell', trail: .6 }); fx.burst(e.x, 2, e.z, 50 + n * 26, 34 + n * 6, { flat: true, up: .16, life: 1 + n * .1, size: .22 + n * .02, drag: 2.2 }); } } else fx.burst(e.x, 3, e.z, 34, 12, { life: .8 }); break;
        case 'kill': { // as loud as the chord that did it: a sigh, a folding out, then a window for three, four, and the whole choir
          lastKill[0] = e.x; lastKill[1] = e.z; const n = Math.min(5, e.chord || 1), r = q ? q.r : 3, grand = e.elite || n >= 3, y = q ? q.y * .7 : 3;
          if (n < 2 && !e.elite) fx.sigh(e.x, y, e.z, r); else fx.unfold(e.x, 3, e.z, r, n < 3 ? .55 : .5 + n * .1);
          if (n >= 3 && openWindows(e)) fx.window(e.x, e.z, n, [20, 26, 36][n - 3] * (stage.reducedMotion ? .85 : 1), [1.0, 1.2, 1.55][n - 3]);
          stage.env.shock(e.x, e.z, { power: grand ? .75 : n < 2 ? .28 : .5, speed: 44, maxR: grand ? 34 : n < 2 ? 15 : 24, team: 'bell', trail: .5 }); break; }
        case 'kindle': fx.feed(lastKill[0], lastKill[1], 26 + 16 * (e.add || 1), st.star.r); break;
        case 'ignite': fx.burst(0, 6, 0, 500, 60, { life: 2, size: .4, spread: st.star.r }); break;
        case 'hurt': ship.hurt(.45 + .25 * e.dmg); fx.seal(ship.state.x, SHIP_Y + 1.4, ship.state.z, 8 + e.dmg * 1.6, 1, 0, 1); fx.burst(ship.state.x, SHIP_Y + 1, ship.state.z, 60, 15, { hue: 1, life: .9 }); break;
        case 'mend': ship.heal(); fx.seal(ship.state.x, 1, ship.state.z, 11, 1.6, 0, 2); fx.burst(ship.state.x, 2, ship.state.z, 60, 6, { hue: 2, life: 1.8, fall: 3, spread: 5 }); break;
        case 'blocked': case 'sheltered': fx.seal(e.x, 1, e.z, 8, .9, 0, 3); break;
        case 'silenced': fx.seal(e.x, 1, e.z, 5.5, .9, 0, 3); for (let i = 0; i < 6; i++) fx.scrap(e.x, 3, e.z, (R() - .5) * 9, 2 + R() * 5, (R() - .5) * 9, 1.2, .35); break;
        case 'muteRing': if (q) { q.kick = .8; q.act = 1; } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fx.scrap(e.x, 3, e.z, Math.cos(a) * 14, 2 + R() * 4, Math.sin(a) * 14, .9, .32); } break;
        case 'line': fx.cut(e.x0, e.z0, e.x1, e.z1, { w: RING.lineHalf }); if (q) { q.kick = .6; q.act = 1; } break;
        case 'eat': glow.delete(e.gong); if (q) { q.kick = 1; q.act = 1; } for (let i = 0; i < 12; i++) fx.scrap(e.x, 2, e.z, (R() - .5) * 14, 3 + R() * 6, (R() - .5) * 14, 1.3, .4); break;
        case 'spit': fx.burst(e.x, 3, e.z, 50, 12); break;
        case 'bite': if (q) q.kick = 1; for (let i = 0; i < 6; i++) fx.scrap(e.x, 4, e.z, (R() - .5) * 12, 2 + R() * 6, (R() - .5) * 12, 1, .3); break;
        case 'crash': case 'clash': if (q) q.kick = .8; fx.burst(e.x, 2.5, e.z, 50, 14, { hue: 3, life: .9 }); break;
        case 'bump': ship.hurt(.25); fx.burst(e.x, 1.5, e.z, 26, 9, { life: .7 }); break;
        case 'spawn': for (let i = 0; i < 8; i++) fx.scrap(e.x, 3, e.z, (R() - .5) * 8, 2 + R() * 4, (R() - .5) * 8, 1.1, .35); break;
        case 'phase': { const b = q || { x: 0, z: 0 }; fx.unfold(b.x, 6, b.z, 9); stage.env.shock(b.x, b.z, { power: 1.6, speed: 52, maxR: 70, team: 'mute' }); break; }
        case 'held': { const b = q; if (b) fx.seal(b.x, 1, b.z, 15, 1.6, 0, 2); break; }
        case 'leap': if (q) {
          q.kick = .55; const l = Math.hypot(e.x - q.x, e.z - q.z) || 1;
          for (let i = 0; i < 5; i++) fx.scrap(q.x, 1.5, q.z, -(e.x - q.x) / l * (6 + R() * 8) + (R() - .5) * 7, 1 + R() * 4, -(e.z - q.z) / l * (6 + R() * 8) + (R() - .5) * 7, .9, .28);
        }
        break;
        case 'comet': stage.env.shock(e.x0, e.z0, { power: .8, speed: 40, maxR: 34, team: 'bell', trail: .8 });
        fx.burst(e.x0, 4, e.z0, 70, 18, { life: 1.2, hue: 1 }); break;
        case 'cometHit': { fx.seal(e.x, 1.2, e.z, 11, .9, 0, 1); fx.burst(e.x, 3, e.z, 90, 26, { flat: true, up: .3, hue: 1, life: .9, size: .28 }); fx.burst(e.x, 3, e.z, 70, 17, { life: 1.2, size: .28 }); for (let i = 0; i < 9; i++) fx.scrap(e.x, 3, e.z, (R() - .5) * 22, 3 + R() * 8, (R() - .5) * 22, 1.2, .38); const b = e.id ? recs.get(e.id) : null; if (b) { b.kick = 1; b.flash = 1; } stage.rig.punch(0, { x: e.x, z: e.z }); break; }
        case 'snuff': if (e.id) {
          if (q) { q.kick = .9; q.act = 1; }
          fx.pinch(q ? q.x : 9, 8, q ? q.z : 0, e.lost || 1, st.star.r);
          fx.seal(0, 1, 0, st.star.r * 1.7, 1.1, 0, 1); break;
        }
        fx.burst(0, 4, 0, 60, 10, { hue: 3, life: 1.4, fall: 2, spread: st.star.r }); break;
        case 'fade': { const g = st.gongs.find(v => v.id === e.id); if (g) fx.burst(g.x, 3, g.z, 30, 5, { life: 1.4 }); glow.delete(e.id); break; }
        case 'lastLight': ship.flash(1); fx.seal(h.x, 1, h.z, 15, 2, 0, 2); break;
        case 'vigil': case 'refrain': ship.hum(.9); ship.flash(.4); break; case 'pressure': fx.burst(h.x, 6, h.z, 40, 9, { hue: 3, life: 1.2, fall: -7 }); break;
        default: break;
      }
    },
    end() { on = false; root.visible = false; ship.object3d.visible = false; preview.show(st, null, null); recs.clear(); glow.clear(); fx.setWaves([], 0); fx.clear(); comet.clear(); stage.env.setStar2?.(); base = null; },
    /** sim from simulateBar and the plan behind it; null puts the pen down. */
    showPreview(sim, plan) { if (!on && sim) return; preview.show(base || st, sim, plan); },
    /** Where the numbered beats and their sounds stand on the page, for whatever must not cover them. */
    beatSpots: () => preview.spots(),
    /** The lowest line on the page that the beats may reach: the top of the sentence. */
    setFloor(y) { preview.floor = y; },
    /** Hold the ghosts at a tick of the bar, or null to let them play. */
    setGhostTime(t) { held = t; }, get ghostTick() { return preview.tick; },
    setHover(id) { hover = id; },
    pickEntity(px, py) {
      if (!on || !st) return null; let best = null, bd = 1; const e = stage.camera.matrixWorld.elements;
      const t = (kind, id, x, y, z, r) => { const p = stage.project(x, y, z); if (p.behind) return; const q = stage.project(x + e[0] * r, y, z + e[2] * r), R = Math.max(18, Math.hypot(q.x - p.x, q.y - p.y) * 1.15), d = Math.hypot(p.x - px, p.y - py) / R; if (d < bd) { bd = d; best = { kind, id }; } };
      for (const m of st.mutes) if (m.hp > 0) { const q = recs.get(m.id), y = q ? q.y : 3; t('mute', m.id, m.x, y, m.z, m.r * (m.boss ? 2.2 : 1.6)); if (m.boss && m.parts) for (const p of m.parts) if (p.hp > 0) t('mute', m.id, p.x, 4, p.z, p.r * 1.4); }
      for (const g of st.gongs) t('gong', g.id, g.x, 2.6, g.z, g.r * 1.4); if (best) return best; t('ship', 0, ship.state.x, 3, ship.state.z, 8); if (best) return best; for (const p of st.planets) t('planet', p.id, p.x, 0, p.z, p.r); t('star', 0, 0, 0, 0, st.star.r); return best;
    },
    unlockAnchor(id) { const q = recs.get(id); if (q) return v3.set(q.x, q.y + q.r * (q.model === 'needle' || q.model === 'mote' ? 1.1 : 1.65) + 1.2, q.z); const g = st && st.gongs.find(o => o.id === id); if (g) return v3.set(g.x, g.r * 1.6 + 4, g.z); if (id === 'ship') return v3.set(ship.state.x, 14, ship.state.z); return null; },
    get active() { return on; },
    dispose() { layer.dispose(); },
  };
  let held = null; const layer = { object3d: root, update(dt, t) { if (!on) return; ship.update(dt, t); fx.update(dt); preview.update(dt); }, dispose() { ship.dispose(); mutes.dispose(); stones.dispose(); fx.dispose(); preview.dispose(); marks.dispose(); comet.dispose(); } };
  root.visible = false; ship.object3d.visible = false; stage.add(layer); return view;
}
