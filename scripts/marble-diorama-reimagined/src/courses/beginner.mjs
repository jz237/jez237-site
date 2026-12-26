// Clockwork Orchard (classic: Beginner). A copper-leafed orchard grown on the running movement of a giant pocket watch.
// Reading order: crown terrace > apple gallery > the minute hand > pendulum bridge > orchard terrace > escapement >
// three wheels of the going train > the rivals' dial > lift > mainspring barrel (goal).
import { CourseBuilder } from '../sim/builder.mjs';
import { TAU, lerp, smooth } from '../sim/math.mjs';

export const BEAT = 60 / 124; // the whole mechanism runs in time with the music
// The hand lies along the path for well over six seconds (13 units: enough without any hurry), swings crosswise for a short
// moment and comes back, so nobody waits long. It first swings into line just as a quick marble arrives, `start` seconds after the flag.
export const HAND = { x: 41, y: 25, z: 15.7, cycle: 24 * BEAT, swing: 1.4, rest: 2.4, start: 5.2, half: 6.5 };
/** Seconds since the hand last began to swing into line: from swing on it lies still along the path, until cycle - 2 * swing - rest after that. */
export const handTime = (t) => (((t - HAND.start) % HAND.cycle) + HAND.cycle) % HAND.cycle;
export const PENDULUM = { x: 18.5, z: 27, y: 22, arm: 9, period: 10 * BEAT, amp: 0.52 };
export const TICK = { period: 6 * BEAT, pause: 0.37 };
// The going train. Each wheel really meshes: neighbours turn opposite ways at speeds set by their tooth counts.
export const PLANTERS = [[45.1, 25, 0.5], [10.8, 22, 23.5], [36.9, 25, 23.9], [65.6, 13.3, 38.5]];
const W = 0.46;
export const WHEELS = [
  { id: 'wheel1', x: 32.1, y: 16.25, z: 44.5, r: 5, teeth: 30, speed: W },
  { id: 'wheel2', x: 39.6, y: 14.9, z: 48.1, r: 4.5, teeth: 27, speed: -W * 30 / 27 },
  { id: 'wheel3', x: 47.4, y: 13.55, z: 44.6, r: 5, teeth: 30, speed: W },
];
export const LIFT = { x: 59, z: 65.1, top: 10.5, low: 6.5, period: 10 * BEAT };
export const BOWL = { x: 48.2, z: 65.1, y: 6.5, R: 4.6, half: 6.3, bottom: 3.6 };

export default function beginner() {
  const b = new CourseBuilder({
    id: 'beginner', name: 'Clockwork Orchard', classic: 'Beginner', theme: 'clockwork', music: 'clockwork',
    blurb: 'Someone planted apple trees in a pocket watch and wound it up. Mind the pendulum.',
    time: 84, grace: 19, par: { gold: 44, silver: 55, bronze: 66 }, spawn: [3, 31, 4], spawn2: [3, 31, 5.8], baseY: null, thick: 1.5, killY: 0.4, camera: { dist: 40, pitch: 41 },
  });
  const tower = { base: 0 };
  // Rectangle whose far edge bulges into a half-ellipse. dir is the side that bulges: w, e, n or s.
  const apse = ({ x, z, w, d, y, bulge, dir, ...o }) => {
    const arc = (t) => bulge * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), P = { w: (u, v) => [lerp(x - arc(v), x + w, u), y, z + v * d], e: (u, v) => [lerp(x, x + w + arc(v), u), y, z + v * d], n: (u, v) => [x + u * w, y, lerp(z - arc(u), z + d, v)], s: (u, v) => [x + u * w, y, lerp(z, z + d + arc(u), v)] }[dir];
    const lr = dir === 'w' || dir === 'e'; b.patch({ nu: lr ? 6 : 40, nv: lr ? 40 : 6, size: lr ? [w + bulge * 0.8, d] : [w, d + bulge * 0.8], ...o, f: P }); return (t, inset = 0.16) => { const p = { w: P(0, t), e: P(1, t), n: P(t, 0), s: P(t, 1) }[dir], c = [x + w / 2, y, z + d / 2], l = Math.hypot(p[0] - c[0], p[2] - c[2]); return [p[0] + ((c[0] - p[0]) / l) * inset, y, p[2] + ((c[2] - p[2]) / l) * inset]; };
  };
  const arcRail = (edge, n = 24) => b.rail({ pts: Array.from({ length: n + 1 }, (_, k) => edge(0.5 - 0.5 * Math.cos((k / n) * Math.PI))) });
  // Rectangle with a round bite out of one side, so that it hugs a round lift or bowl.
  const bite = ({ x, z, w, d, y, side, cx, cz, r, ...o }) => b.patch({ size: [w, d], nu: side === 's' ? 24 : 4, nv: side === 'e' ? 24 : 4, ...o, f: (u, v) => { const px = x + u * w, pz = z + v * d; if (side === 's') return [px, y, lerp(z, Math.min(z + d, cz - Math.sqrt(Math.max(0, r * r - (px - cx) ** 2))), v)]; return [lerp(x, cx - Math.sqrt(Math.max(0, r * r - (pz - cz) ** 2)), u), y, pz]; } });

  // 1. The winding crown: a railed apse at the very top
  const crown = apse({ x: 1, z: 0, w: 8, d: 8, y: 30, bulge: 3.4, dir: 'w', ...tower }); arcRail(crown);
  b.rail({ pts: [[1, 30, 0.16], [8.84, 30, 0.16]] }); b.rail({ pts: [[1, 30, 7.84], [8.84, 30, 7.84]] });
  b.ramp({ x: 9, z: 1, w: 8, d: 6, y0: 30, y1: 27.5 });
  // 2. Apple gallery
  b.flat({ x: 17, z: 0, w: 12, d: 8, y: 27.5, mat: 'floor2', thick: 2.2 }); b.edge({ x: 17, z: 0, w: 12, d: 8, y: 27.5, sides: 'n' }); b.edge({ x: 17, z: 0, w: 12, d: 8, y: 27.5, sides: 's' });
  for (const [x, z, y = 0] of [[22, 2.6], [22, 3.5], [22, 4.4], [22, 5.3], [22.78, 3.05], [22.78, 3.95], [22.78, 4.85], [22.3, 3.05, 0.72], [22.3, 3.95, 0.72], [22.3, 4.85, 0.72]]) b.prop({ shape: { type: 'ball', r: 0.42 }, pos: [x, 27.5 + 0.43 + y, z], yaw: x * 90 + z * 70, density: 0.12, mat: 'accent', look: 'apple' });
  // 3. Down to the minute-hand terrace
  b.ramp({ x: 29, z: 1.5, w: 7.5, d: 5, y0: 27.5, y1: 25 });
  b.flat({ x: 36.5, z: -1, w: 10, d: 10, y: 25, ...tower }); b.edge({ x: 36.5, z: -1, w: 10, d: 10, y: 25, sides: 'ne' }); b.rail({ pts: [[36.66, 25, 6.8], [36.66, 25, 8.84], [38.7, 25, 8.84]] }); b.rail({ pts: [[43.3, 25, 8.84], [46.34, 25, 8.84]] });
  // 4. The minute hand: a bridge that turns a quarter, and soon another quarter
  const H = HAND; b.mover({ id: 'hand', shape: { type: 'bar', len: H.half * 2, w: 3.1, h: 0.44 }, pos: [H.x, H.y - 0.22, H.z], mat: 'metal', look: 'hand', motion: [H.start, H.start - H.swing - H.rest].map((at, k) => ({ type: 'step', axis: 'y', steps: 4, period: H.cycle, move: H.swing / H.cycle, phase: 1 - k - at / H.cycle })) });
  b.mover({ id: 'handHub', shape: { type: 'cyl', r: 2.3, h: 0.44 }, pos: [H.x, H.y - 0.22, H.z], mat: 'metal', look: 'empty' }); b.disc({ cx: H.x, cz: H.z, r: 2.26, hole: 1.96, y: H.y + 0.05, mat: 'accent', side: null, nv: 80, collide: false }); // the ring marks the hub, which never moves: a place to stop half way
  // 5. Moss terrace, with a way down to the left (safe) and a way over the pistons (not safe)
  b.flat({ x: 35.5, z: 22.4, w: 11, d: 8.6, y: 25, mat: 'floor2', ...tower }); b.edge({ x: 35.5, z: 22.4, w: 11, d: 8.6, y: 25, sides: 'e' }); b.rail({ pts: [[35.66, 25, 22.56], [38.7, 25, 22.56]] }); b.rail({ pts: [[43.3, 25, 22.56], [46.34, 25, 22.56]] }); b.rail({ pts: [[35.66, 25, 30.84], [40.4, 25, 30.84]] }); b.rail({ pts: [[44.6, 25, 30.84], [46.34, 25, 30.84]] });
  b.ramp({ x: 26, z: 24.4, w: 9.5, d: 5.2, y0: 22, y1: 25 });
  // 6. Pendulum bridge
  const P = PENDULUM; b.flat({ x: 12.4, z: 24.4, w: 13.6, d: 5.2, y: 22 });
  for (const z of [24.56, 29.44]) { b.rail({ pts: [[12.4, 22, z], [14.4, 22, z]] }); b.rail({ pts: [[22.6, 22, z], [25.8, 22, z]] }); }
  b.mover({ id: 'pendulum', shape: { type: 'hammer', r: 1.15, h: 1.3, arm: P.arm }, pos: [P.x, P.y + 0.16 + P.arm + 0.72, P.z], mat: 'metal', look: 'pendulum', motion: { type: 'swing', axis: 'x', amp: P.amp, period: P.period } });
  // 7. Orchard terrace: a breather, a checkpoint, and a wind-up jack in the box minding a jewel
  const orch = apse({ x: 1.4, z: 22, w: 11, d: 11, y: 22, bulge: 2.6, dir: 'w', mat: 'floor2', ...tower }); arcRail(orch); b.rail({ pts: [[1.4, 22, 22.16], [12.24, 22, 22.16], [12.24, 22, 24.2]] }); b.rail({ pts: [[12.24, 22, 29.8], [12.24, 22, 32.84], [10.5, 22, 32.84]] }); b.rail({ pts: [[1.4, 22, 32.84], [3.3, 22, 32.84]] });
  b.checkpoint({ box: { x: 0, y: 21.5, z: 22, w: 11.4, h: 3, d: 11 }, spawn: [9.5, 22.6, 27] });
  b.actor({ kind: 'hopper', path: [[3.6, 22, 24.4], [2.4, 22, 27], [3.6, 22, 29.8], [2.4, 22, 27]], loop: true, hop: 2 * BEAT, height: 1.7 });
  // 8. Banked sweep round the barrel arbor
  b.ramp({ x: 3.5, z: 33, w: 6.6, d: 7, y0: 22, y1: 18.6, dir: 'z' });
  b.curve({ cx: 13.2, cz: 40, r0: 3.1, r1: 9.7, a0: 180, a1: 90, y0: 18.6, y1: 16.5, bank: 1.7, ...tower });
  // 9. The escapement: ruby pallets tick up and down, one lane at a time
  b.flat({ x: 13.2, z: 43.1, w: 14, d: 6.6, y: 16.5, ...tower }); b.rail({ pts: [[13.2, 16.5, 43.26], [22.95, 16.5, 43.26]] }); b.rail({ pts: [[25.25, 16.5, 43.26], [27.1, 16.5, 43.26]] }); b.edge({ x: 13.2, z: 43.1, w: 14, d: 6.6, y: 16.5, sides: 's' }); // both rails reach the rim of the chute: a pocket there once held marbles fast
  for (const [k, x] of [[0, 16.6], [1, 20.6]]) for (const lane of [0, 1]) b.mover({ id: `pallet${k}${lane}`, shape: { type: 'box', size: [0.85, 1.3, 2.85] }, pos: [x, 16.5 - 0.71, 44.8 + lane * 3.2], mat: 'accent', look: 'pallet', motion: { type: 'slide', by: [0, 1.4, 0], period: TICK.period, pause: TICK.pause, phase: lane * 0.5 - k * 0.27 + 1 } });
  // the escape wheel and its anchor stand behind the track and tick with the pallets (drawn only, nothing to hit)
  b.mover({ id: 'escape', ghost: true, shape: { type: 'cyl', r: 2.7, h: 0.4 }, pos: [18.6, 18.9, 41.6], mat: 'metal', look: 'escape', motion: { type: 'step', axis: 'z', steps: -30, period: TICK.period / 2, move: 0.3, phase: 0.2 } });
  b.mover({ id: 'anchor', ghost: true, shape: { type: 'cyl', r: 1, h: 0.4 }, pos: [18.6, 22.1, 41.6], mat: 'accent', look: 'anchor', motion: { type: 'swing', axis: 'z', amp: 0.13, period: TICK.period } });
  // Shortcut: from the moss terrace over two pumping pistons into the fusee chute, straight to the escapement's far side
  b.mover({ id: 'piston1', shape: { type: 'cyl', r: 1.55, h: 5 }, pos: [42.3, 24.2 - 2.5, 32.75], mat: 'metal', look: 'piston', motion: { type: 'sine', by: [0, 0.7, 0], period: 8 * BEAT } });
  b.mover({ id: 'piston2', shape: { type: 'cyl', r: 1.55, h: 5 }, pos: [39.6, 23.3 - 2.5, 34.9], mat: 'metal', look: 'piston', motion: { type: 'sine', by: [0, 0.7, 0], period: 8 * BEAT, phase: 0.5 } });
  b.channel({ pts: [[38, 22.35, 35.85], [35.4, 21.7, 37.2], [31, 20.3, 38.2], [27.2, 18.5, 38.4], [24.6, 17.3, 40], [24.1, 16.5, 43.1]], r: 1.15 });
  // 10. Set piece: across the running movement
  for (const g of WHEELS) b.mover({ id: g.id, shape: { type: 'gear', r: g.r, h: 0.6, teeth: g.teeth }, pos: [g.x, g.y - 0.3, g.z], mat: 'metal', look: 'wheel', motion: { type: 'spin', axis: 'y', speed: g.speed } });
  // 11. The rivals' dial: open on the right, so that a rival can be tricked over the edge
  b.flat({ x: 52.6, z: 37, w: 14.4, d: 14.4, y: 13.3, ...tower }); b.edge({ x: 52.6, z: 37, w: 14.4, d: 14.4, y: 13.3, sides: 'n' }); b.rail({ pts: [[52.76, 13.3, 37.16], [52.76, 13.3, 41]] }); b.rail({ pts: [[52.76, 13.3, 48.4], [52.76, 13.3, 51.24], [55.8, 13.3, 51.24]] }); b.rail({ pts: [[62.2, 13.3, 51.24], [64.4, 13.3, 51.24]] });
  b.checkpoint({ box: { x: 52.8, y: 12.8, z: 40, w: 4, h: 3, d: 9 }, spawn: [54.4, 13.9, 45] });
  for (const [x, z] of [[58.4, 42.6], [62.2, 47]]) b.mover({ shape: { type: 'cyl', r: 0.85, h: 1.5 }, pos: [x, 13.3 + 0.72, z], mat: 'wall', look: 'jewel' });
  b.actor({ kind: 'steelie', pos: [63.4, 13.9, 41.2], area: { x: 52.8, z: 37.2, w: 14, d: 13.6 }, speed: 5.6, shove: 3.4 });
  // 12. Down to the lift, which sinks into the barrel bridge
  b.ramp({ x: 56, z: 51.4, w: 6, d: 7, y0: 13.3, y1: 10.5, dir: 'z' });
  const L = LIFT; bite({ x: 54.6, z: 58.4, w: 8.8, d: 4.5, y: L.top, side: 's', cx: L.x, cz: L.z, r: 2.75 + 0.1, mat: 'floor2', ...tower });
  for (const [x, y, z] of PLANTERS) b.mover({ shape: { type: 'cyl', r: 0.9, h: 0.9 }, pos: [x, y + 0.45, z], mat: 'wall', look: 'planter' });
  return finish(b, bite);
}

function finish(b, bite) {
  const L = LIFT, B = BOWL;
  b.edge({ x: 54.6, z: 58.4, w: 8.8, d: 4.5, y: L.top, sides: 'we' });
  b.mover({ id: 'lift', shape: { type: 'cyl', r: 2.75, h: 1 }, pos: [L.x, L.top - 0.5, L.z], mat: 'metal', look: 'lift', motion: { type: 'slide', by: [0, L.low - L.top, 0], period: L.period, pause: 0.22 } });
  bite({ x: B.x + B.half, z: L.z - 2.1, w: L.x - B.x - B.half, d: 4.2, y: L.low, side: 'e', cx: L.x, cz: L.z, r: 2.85, ...{ base: 0 } }); for (const z of [L.z - 1.94, L.z + 1.94]) b.rail({ pts: [[B.x + B.half, L.low, z], [56.7, L.low, z]] });
  // 13. Goal: the mainspring barrel, a round drain in a square bridge
  const sq = (a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)); return [c * k, s * k]; };
  b.patch({ nu: 1, nv: 64, size: [B.half - B.R, TAU * B.R], skirts: [0, 1, 0, 0], uv: (u, v, p) => [p[0], p[2]], base: 0, f: (u, v) => { const a = v * TAU, o = sq(a), r = lerp(1, 0, u); return [B.x + Math.cos(a) * B.R * r + o[0] * B.half * u, B.y, B.z + Math.sin(a) * B.R * r + o[1] * B.half * u]; } });
  b.funnel({ cx: B.x, cz: B.z, R: B.R, r: 1.05, yTop: B.y, yBottom: B.bottom });
  b.goal({ box: { x: B.x - 1.3, y: B.bottom - 2.2, z: B.z - 1.3, w: 2.6, h: 2.6, d: 2.6 }, look: 'barrel' });
  route(b);
  // the title camera frames the whole watch, not just the track inside it
  return { ...b.build(), bounds: { min: [-9, -9, -7], max: [75, 31, 77] } };
}

function route(b) {
  const B = BOWL;
  const at = (s, id) => s.movers.find((o) => o.m.id === id), frac = (x) => ((x % 1) + 1) % 1;
  const aligned = (from, to) => (s) => { const x = handTime(s.t); return x > from && x < to; };
  const swing = (lead) => (s) => { const a = (s.t + lead) / PENDULUM.period; return Math.abs(Math.sin(a * TAU)) > 0.86; };
  const low = (id, lo, hi) => (s) => { const m = at(s, id), k = m.m.motion[0], x = frac(s.t / k.period + k.phase + 0.5) - 0.5; return x > lo && x < hi; };
  b.wp([8, 30, 4], { v: 7 }).wp([17, 27.5, 4], { v: 7.5 }).wp([28, 27.5, 4], { v: 7.5 }).wp([36.5, 25, 4], { v: 6.5 })
    .wp([41, 25, 7.4], { v: 6, r: 1, gate: aligned(1.15, 4.2) }).wp([41, 25, 15.7], { v: 7.5, r: 1.4, gate: aligned(1.15, 6.3) }).wp([41, 25, 24], { v: 7.5 })
    .wp([39.5, 25, 26.6], { v: 6 }).wp([35, 25, 27], { v: 6.5 }).wp([26, 22, 27], { v: 6 }).wp([22.8, 22, 27], { v: 6, r: 0.9, gate: swing(0.55) }).wp([14, 22, 27], { v: 8 }).wp([9, 22, 27], { v: 6 })
    .wp([7, 22, 31.4], { v: 6 }).wp([6.8, 18.6, 40], { v: 7.5 }).wp([8.7, 17.6, 44.6], { v: 7.5 }).wp([12.6, 16.5, 46], { v: 5.5 })
    .wp([14.4, 16.5, 44.8], { v: 5, r: 0.8, gate: low('pallet00', -0.2, 0) }).wp([22.5, 16.5, 44.8], { v: 7 }).wp([26.6, 16.5, 44.6], { v: 6 })
    .wp([32.2, 16.2, 45], { v: 6 }).wp([39.6, 14.9, 47.6], { v: 6 }).wp([47.2, 13.5, 45], { v: 6 }).wp([54, 13.3, 45], { v: 6 })
    .wp([58.5, 13.3, 48.4], { v: 7.5 }).wp([59, 13.3, 51.6], { v: 7 }).wp([59, 10.5, 58.6], { v: 5 })
    .wp([59, 10.5, 61.4], { v: 4, r: 0.9 }) // no need to wait: a marble may simply drop down the shaft onto the lift
    .wp([59, 10.5, 65.1], { v: 4.5, r: 1.1, on: 'lift', at: [0, 0.5, 0], gate: (s, m) => at(s, 'lift').pose.p[1] < LIFT.low - 0.42 && m.p[1] < LIFT.low + 0.8 })
    .wp([55, B.y, 65.1], { v: 5 }).wp([B.x, B.bottom, B.z], { v: 4.5 });
  b.crystal([19.4, 28.4, 6.6], [2.6, 22.9, 31.2], [HAND.x + HAND.half + 0.45, 25.9, HAND.z]);
}
