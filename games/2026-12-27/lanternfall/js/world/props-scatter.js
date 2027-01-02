// What grows in each hollow: where it may stand, how big it gets, which pieces light the room, and what happens when you shoot, ram or undermine it.
import * as THREE from '../../vendor/three.module.min.js';
import { rng, clamp } from '../core/noise.js';
import { shape, shapeFar } from './props-geo.js';
import { crystalMaterial, floraMaterial, artifactMaterial, hotMaterial, plumeMaterial, roomed } from './props-mats.js'; import { locate } from './zones.js';
import { Batch, inView } from './props-batch.js';
import { LOOK } from './deep/index.js'; import { say, PLAIN } from '../game/signs-say.js';
const LIGHT_IT = say('fire', 'Light it', { who: 'task' });
const UP = new THREE.Vector3(0, 1, 0), V = () => new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), T = V(), T2 = V(), N = V();
// k shape, v variants, n how many, s [small, large] metres, y [lowest, highest] n.y of the surface it accepts, stand: normal | up (leans upright) | hang (straight down)
// r [collision radius, height] as a share of its size, hp > 0 can be shot, lamp: may light the room, near: gathers round the big pieces, wet/dry: which side of the liquid
const ECO = {
  geode: [
    { k: 'bowl', v: 2, m: 'gem', n: 18, s: [6, 14], y: [-.35, 1], gap: 28, stand: 'normal', r: [.52, .5], hp: 16, lamp: 1.3, seat: .12 },
    { k: 'cluster', v: 3, m: 'gem', n: 85, s: [4.5, 16], y: [-1, 1], gap: 12, stand: 'normal', r: [.17, .72], hp: 13, lamp: 1, pow: 1.7 },
    { k: 'cluster', v: 3, m: 'gem', n: 170, s: [1.4, 4.5], y: [-1, 1], gap: 3, near: .9, stand: 'normal', r: [.17, .6], hp: 9, pow: 1.3 },
    { k: 'druse', v: 2, m: 'gem', n: 330, s: [1.2, 6], y: [-1, 1], gap: 2.2, near: .75, stand: 'normal', dim: .6, pow: 1.5 }],
  nave: [
    { k: 'pipes', v: 3, m: 'brass', n: 20, s: [9, 19], y: [.25, 1], gap: 24, stand: 'up', r: [.30, .7], lamp: .8, seat: .06, gold: 1 },
    { k: 'rib', v: 2, m: 'brass', n: 34, s: [7, 16], y: [-.5, .75], gap: 13, stand: 'normal', r: [.05, .7], gold: 1, inward: 1 },
    { k: 'strands', v: 3, m: 'sea', n: 74, s: [5, 22], y: [-1, -.45], gap: 7, stand: 'hang', lamp: 1, pow: 1.5, far: 190 },
    { k: 'fan', v: 3, m: 'sea', n: 74, s: [2.6, 9], y: [-.5, 1], gap: 7, stand: 'normal', lamp: 1, pow: 1.7 },
    { k: 'fan', v: 3, m: 'sea', n: 90, s: [.9, 2.6], y: [-.5, 1], gap: 2.2, near: 1, stand: 'normal' },
    { k: 'polyps', v: 2, m: 'sea', n: 200, s: [.9, 3.4], y: [-.2, 1], gap: 2, near: .7, stand: 'normal', pow: 1.6 }],
  kiln: [
    { k: 'columns', v: 3, m: 'hot', n: 80, s: [6, 19], y: [.45, 1], gap: 10, stand: 'up', r: [.36, .72], pow: 1.6, dim: .9, bright: .8 },
    { k: 'columns', v: 3, m: 'hot', n: 70, s: [2.5, 6], y: [.3, 1], gap: 4, near: 1, stand: 'up', r: [.36, .72], bright: .6 },
    { k: 'vent', v: 3, m: 'hot', n: 46, s: [3, 9], y: [.5, 1], gap: 14, stand: 'up', r: [.30, .5], lamp: 1.1, plume: 1, bright: 1.1 },
    { k: 'slag', v: 3, m: 'hot', n: 90, s: [2, 12], y: [-1, -.5], gap: 5, stand: 'hang', lamp: .7, pow: 1.8, bright: 1 },
    { k: 'grate', v: 2, m: 'iron', n: 40, s: [2.2, 5], y: [.55, 1], gap: 13, stand: 'normal', lamp: .9, coals: 1, plume: .7, seat: .02 }],
  rime: [
    { k: 'sheet', v: 3, m: 'ice', n: 34, s: [5, 13], y: [-.4, 1], gap: 17, stand: 'up', r: [.22, .72], hp: 13, lamp: 1.15 },
    { k: 'icicles', v: 3, m: 'ice', n: 110, s: [2.5, 17], y: [-1, -.4], gap: 6, stand: 'hang', r: [.13, .62], hp: 9, lamp: .8, pow: 1.7, dim: .55 },
    { k: 'spars', v: 3, m: 'ice', n: 90, s: [1.6, 8], y: [-.3, 1], gap: 6, near: .5, stand: 'normal', r: [.16, .6], hp: 10, lamp: .8, pow: 1.8, dim: .7 },
    { k: 'feather', v: 3, m: 'frost', n: 230, s: [.9, 4.5], y: [-.6, 1], gap: 2.4, near: .7, stand: 'normal', pow: 1.7, dim: .6 }],
  heart: [
    { k: 'arch', v: 1, m: 'gold', n: 26, s: [9, 17], y: [.4, 1], gap: 21, stand: 'up', gold: 1, lamp: .6, r: [0, 0], seat: .02 },
    { k: 'blades', v: 3, m: 'glass', n: 90, s: [3, 14], y: [-1, 1], gap: 10, stand: 'normal', r: [.13, .75], hp: 14, lamp: 1.1, pow: 1.8, cold: 1 },
    { k: 'blades', v: 3, m: 'glass', n: 130, s: [.9, 3], y: [-1, 1], gap: 2.8, near: 1, stand: 'normal', r: [.13, .6], hp: 9, cold: 1 },
    { k: 'lantern', v: 1, m: 'gold', n: 64, s: [4.5, 9], y: [-1, -.4], gap: 13, stand: 'hang', hp: 6, wake: 1, r: [.12, .9], low: 1 }]
};
const GOLD = new THREE.Color(1, .60, .22);
export class Scatter {
  constructor(G) {
    this.G = G; this.batches = new Map(); this.mats = {}; this.items = []; this.grid = new Map(); this.lamps = []; this.targets = new Set(); this.ship = { value: new THREE.Vector4(0, -999, 0, 0) }; this.colA = new THREE.Color(); this.colB = new THREE.Color(); this.near = []; this.collide = this.collide.bind(this);
  }
  mat(id) {
    const g = this.G.gfx, make = { gem: () => crystalMaterial(g, 'gem'), ice: () => crystalMaterial(g, 'ice'), glass: () => crystalMaterial(g, 'glass'), sea: () => floraMaterial(g, 'sea', this.ship), frost: () => floraMaterial(g, 'frost', this.ship), brass: () => artifactMaterial(g, { name: 'brass', base: [.72, .45, .17], patina: [.07, .22, .19], age: .75 }), gold: () => artifactMaterial(g, { name: 'gold', base: [1, .66, .26], patina: [.16, .09, .05], age: .15 }), iron: () => artifactMaterial(g, { name: 'iron', base: [.30, .26, .24], patina: [.16, .07, .035], age: .7, stone: [.05, .046, .05] }), hot: () => hotMaterial(g), plume: () => plumeMaterial(g) };
    if (!this.mats[id] && !make[id]) { console.warn('no growing material called ' + id); id = 'gem'; } const m = this.mats[id] ||= roomed(g, make[id]()); m.uniforms.uRock?.value.setRGB(...this.level.palette.rockA); return m;
  }
  batch(k, seed, m, far) { const id = k + seed + m; let b = this.batches.get(id); if (!b) { const plume = k === 'plume'; b = new Batch(plume ? this.G.gfx.fScene : this.G.gfx.gScene, plume ? plumeGeo() : shape(k, seed), this.mat(m), 48, far || 165, plume ? null : shapeFar(k, seed)); this.batches.set(id, b); } return b; }
  load(level) {
    const G = this.G, W = G.world, P = W.points, r = rng(level.seed ^ 0xC0FFEE), eco = ECO[level.sculpt] || LOOK[level.sculpt]?.eco || ECO.geode, dens = clamp(G.gfx.q.props ?? 1, .3, 1.3), pal = level.palette; this.level = level;
    this.colA.setRGB(...pal.glow); this.colB.setRGB(...pal.glow2); for (const id in this.mats) this.mat(id);
    // shuffled surface points; each kind takes the next one that suits it
    const n = P.length / 8, order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    const segs = []; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) segs.push([e.pts[i - 1], e.pts[i]]);
    const lane = (x, y, z) => { let b = 1e9; for (const [p, q] of segs) { const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], t = clamp(((x - p[0]) * ax + (y - p[1]) * ay + (z - p[2]) * az) / (ax * ax + ay * ay + az * az)), dx = x - p[0] - ax * t, dy = y - p[1] - ay * t, dz = z - p[2] - az * t; b = Math.min(b, dx * dx + dy * dy + dz * dz); } return Math.sqrt(b); };
    const keep = [...level.chimes.map(c => [c.pos, 11]), ...level.wells.map(c => [c.pos, 9, 1]), ...level.caches.map(c => [c.pos, 6]), [level.gate?.pos, 19], [level.exitGate?.pos, 19], [level.exit.pos, 9, 1], [level.start.pos, 9]].filter(k => k[0]);
    const cell = new Map(), key = (x, y, z) => (Math.floor(x / 8) + 512) * 1048576 + (Math.floor(y / 8) + 512) * 1024 + Math.floor(z / 8) + 512, crowd = (x, y, z, gap, kind, size) => { const R = Math.ceil(gap / 8), cx = Math.floor(x / 8), cy = Math.floor(y / 8), cz = Math.floor(z / 8); for (let k = -R; k <= R; k++) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const L = cell.get((cx + i + 512) * 1048576 + (cy + j + 512) * 1024 + cz + k + 512); if (L) for (const o of L) { const d = Math.hypot(o.bx - x, o.by - y, o.bz - z); if (d < (o.k === kind ? gap : Math.min(gap, (o.size + size) * .32))) return true; } } return false; };
    // Rooms may grow things of their own: their ground is taken out of the hollow's share (all but `mix` of it) and sown first, so it is never crowded out
    const Z = level.zones || [], sown = Z.some(z => z.eco), own = Z.map(() => []); let rest = order; this.look = Z.map(z => z.look && (z.look.glow || z.look.glow2) ? { a: new THREE.Color(...(z.look.glow || pal.glow)), b: new THREE.Color(...(z.look.glow2 || pal.glow2)) } : null); this.wakes = level.sculpt === 'heart' || Z.some(z => z.eco?.list?.some(E => E.wake));
    if (sown) { let k = 0; rest = new Uint32Array(n); for (let i = 0; i < n; i++) { const o = order[i] * 8, L = locate(Z, P[o], P[o + 1], P[o + 2]), e = L.w > .35 ? Z[L.i].eco : null; if (e) own[L.i].push(order[i]); if (!e || P[o + 7] < e.mix) rest[k++] = order[i]; } rest = rest.subarray(0, k); }
    for (const z of Z) for (const l of z.landmark || []) if (l.keep) keep.push([(l.at || [0, 0, 0]).map((v, a) => z.pos[a] + v * z.rad[a]), l.keep, l.tall ? 1 : 0]);
    const big = [], beds = Z.filter(z => z.eco?.list && own[z.i].length).map(z => [z.eco.list, own[z.i], 1]); beds.push([eco, rest, rest.length / Math.max(1, n)]);
    for (const [list, order, share] of beds) { let at = 0; const n = order.length; if (n) for (const E of list) {
      const want = Math.round(E.n * dens * share); let got = 0, tries = 0; const lim = Math.min(n * 1.2, want * 160);
      while (got < want && tries++ < lim) {
        const q = order[at++ % n] * 8, x = P[q], y = P[q + 1], z = P[q + 2], nx = P[q + 3], ny = P[q + 4], nz = P[q + 5]; if (ny < E.y[0] || ny > E.y[1]) continue;
        const L = level.liquid; if (L && L.kind === 'melt' && y < L.y + .5) continue; if (L && L.kind === 'water' && E.gold && y < L.y - 9) continue;
        if (E.near && big.length && r() < E.near) { let ok = false; for (const b of big) { const d = Math.hypot(b.bx - x, b.by - y, b.bz - z); if (d < b.size * 1.05 && d > b.size * .16) { ok = true; break; } } if (!ok) { got += 0; if (tries % 3) continue; } }
        N.set(nx, ny, nz); T.set(x + nx * 1.4, y + ny * 1.4, z + nz * 1.4); const dir = E.stand === 'hang' ? T2.set(0, -1, 0) : E.stand === 'up' ? T2.copy(N).lerp(UP, .82).normalize() : T2.copy(N); const room = W.raycast(T, dir, 70); const free = room < 0 ? 70 : room;
        let size = E.s[0] + (E.s[1] - E.s[0]) * Math.pow(r(), E.pow || 1.2); size = Math.min(size, (free + 1.4) * (E.stand === 'hang' ? .66 : .52)); if (size < E.s[0] * .85) continue; if (crowd(x, y, z, E.gap * (.7 + .5 * size / E.s[1]), E.k, size)) continue;
        if (size > 1.6) { const wide = E.r ? E.r[0] * size : size * .3; if (lane(x + dir.x * size * .8, y + dir.y * size * .8, z + dir.z * size * .8) < 4.8 + wide * .8 || lane(x + dir.x * size * .4, y + dir.y * size * .4, z + dir.z * size * .4) < 4.8 + wide) continue; }
        let bad = false; for (const [p, d, col] of keep) if ((col ? Math.hypot(p[0] - x, p[2] - z) : Math.hypot(p[0] - x, p[1] - y, p[2] - z)) < d + size * .45 && (!col || Math.abs(p[1] - y) < 45)) { bad = true; break; } if (bad) continue;
        const it = this.make(E, r, x, y, z, dir, size, got); const ck = key(x, y, z); (cell.get(ck) || cell.set(ck, []).get(ck)).push(it); if (size > 3.2 && (E.lamp || E.r)) big.push(it); got++;
      }
    } }
    // the largest pieces light the rooms, well spaced, in two hues
    const cand = this.items.filter(i => i.E.lamp && i.size > 2).sort((a, b) => b.size * b.E.lamp - a.size * a.E.lamp), max = Math.round(38 + 14 * dens); for (const c of cand) { if (this.lamps.length >= max) break; if (this.lamps.some(l => Math.hypot(l.bx - c.bx, l.by - c.by, l.bz - c.bz) < 23)) continue; c.lamp = true; this.lamps.push(c); }
    for (const l of this.lamps) { let warm = 0, cool = 0; for (const o of this.lamps) if (o.hue !== undefined && Math.hypot(l.bx - o.bx, l.by - o.by, l.bz - o.bz) < 60) o.hue > .5 ? warm++ : cool++; l.hue = l.E.gold && level.sculpt === 'nave' ? 1 : l.E.gold ? 0 : warm * 1.7 < cool || (warm + cool === 0 && r() < .4) ? 1 : 0; }
    for (const i of this.items) { if (i.hue === undefined) { let b = null, bd = 50; for (const l of this.lamps) { const d = Math.hypot(l.bx - i.bx, l.by - i.by, l.bz - i.bz); if (d < bd) { bd = d; b = l; } } i.hue = i.E.wake ? 0 : i.E.gold && level.sculpt === 'nave' ? 1 : b ? (r() < .88 ? b.hue : 1 - b.hue) : r() < .35 ? 1 : 0; } this.dress(i, r); }
    for (const i of this.items) this.settle(i); G.colliders.push(this.collide);
  }
  make(E, r, x, y, z, dir, size, idx) {
    const it = { E, k: E.k, size, bx: x, by: y, bz: z, dx: dir.x, dy: dir.y, dz: dir.z, dead: false, hurt: 0, hp: E.hp ? E.hp * (.6 + size * .42) : 0, m: new THREE.Matrix4(), i: [0, 0, 0, 0], v: idx % (E.v || 1), jolt: 0, wake: 0 }; it.hp0 = it.hp; if (this.level.zones?.length) { const L = locate(this.level.zones, x, y, z); if (L.w > .4 && this.look[L.i]) { it.glowA = this.look[L.i]; it.i[3] = L.i + 1; } }
    const seat = (E.seat ?? .03) * size, yaw = r() * 6.28; if (E.stand === 'hang') Q.setFromAxisAngle(UP, yaw); else { Q.setFromUnitVectors(UP, T.copy(dir)); if (E.inward) { const lv = this.level.nodeList, c = nearest(lv, x, y, z); T.set(c[0] - x, c[1] - y, c[2] - z).applyQuaternion(Q2.copy(Q).invert()); Q.multiply(Q2.setFromAxisAngle(UP, Math.atan2(-T.z, T.x))); } else if (E.gold) { const c = nearest(this.level.nodeList, x, y, z); T.set(c[0] - x, c[1] - y, c[2] - z).applyQuaternion(Q2.copy(Q).invert()); Q.multiply(Q2.setFromAxisAngle(UP, Math.atan2(T.x, T.z))); } else Q.multiply(Q2.setFromAxisAngle(UP, yaw)); }
    it.m.compose(T.set(x - it.dx * seat, y - it.dy * seat, z - it.dz * seat), Q, N.set(size * (.92 + r() * .16), size, size * (.92 + r() * .16))); const h = E.stand === 'hang' ? .5 : .45; it.x = x + it.dx * size * h; it.y = y + it.dy * size * h; it.z = z + it.dz * size * h; it.rad = size * .78 + (E.m === 'sea' ? 4 : 0); this.items.push(it); return it;
  }
  dress(i, r) {
    const E = i.E, dim = E.dim ?? 1; i.base = i.lamp ? (E.bright || 1) * 1.15 : (E.bright ? E.bright * .75 : clamp(.18 + .05 * i.size, .2, .5) * dim); if (E.wake) i.base = .03; if (E.gold && !i.lamp && !E.wake) i.base = .22; i.i[1] = i.base; i.i[2] = clamp(i.hue + (i.hue > .5 ? -1 : 1) * r() * .10); this.batch(E.k, 11 + i.v * 7, E.m, E.far).add(i);
    if (E.coals) { const c = { ...i, m: i.m, i: [0, 1.1, i.hue, i.i[3]] }; i.sub = c; this.batch('embers', 1, 'hot').add(c); } if (E.plume && (i.lamp || i.size > 4)) { const up = i.k === 'vent' ? .50 : .1, m = new THREE.Matrix4().compose(T.set(i.bx + i.dx * i.size * up, i.by + i.dy * i.size * up, i.bz + i.dz * i.size * up), Q.setFromUnitVectors(UP, T2.set(i.dx, i.dy, i.dz)), new THREE.Vector3(i.size * .8 * E.plume, i.size * 2.2 * E.plume, 1)), c = { m, x: i.bx, y: i.by + i.size, z: i.bz, rad: i.size * 2.4, i: [0, .9, i.hue, i.i[3]] }; i.sub2 = c; this.batch('plume', 0, 'plume', 110).add(c); }
    if (i.lamp) { i.col = this.hueOf(i); i.power = (45 + i.size * 11) * E.lamp; i.reach = 17 + i.size * 1.9; i.lp = new THREE.Vector3(i.bx + i.dx * (i.size * .8 + 2.4), i.by + i.dy * (i.size * .8 + 2.4), i.bz + i.dz * (i.size * .8 + 2.4)); }
  }
  settle(i) {
    if (i.lamp) { i.glow = (.08 + i.size * .017) * i.E.lamp; this.G.gfx.addGlow(i.lp, i.col, i.glow); }
    const c = i.E.r; if (!c || !c[0] || i.size < 2.2) return; const R = c[0] * i.size; i.cr = R; i.cl = c[1] * i.size; const x0 = Math.min(i.bx, i.bx + i.dx * i.cl) - R - 3, x1 = Math.max(i.bx, i.bx + i.dx * i.cl) + R + 3, y0 = Math.min(i.by, i.by + i.dy * i.cl) - R - 3, y1 = Math.max(i.by, i.by + i.dy * i.cl) + R + 3, z0 = Math.min(i.bz, i.bz + i.dz * i.cl) - R - 3, z1 = Math.max(i.bz, i.bz + i.dz * i.cl) + R + 3;
    for (let z = Math.floor(z0 / 12); z <= Math.floor(z1 / 12); z++) for (let y = Math.floor(y0 / 12); y <= Math.floor(y1 / 12); y++) for (let x = Math.floor(x0 / 12); x <= Math.floor(x1 / 12); x++) { const k = (x + 512) * 1048576 + (y + 512) * 1024 + z + 512; let L = this.grid.get(k); if (!L) this.grid.set(k, L = []); L.push(i); }
  }
  // Solid pieces push spheres out sideways, like posts
  collide(p, r, vel) {
    const L = this.grid.get((Math.floor(p.x / 12) + 512) * 1048576 + (Math.floor(p.y / 12) + 512) * 1024 + Math.floor(p.z / 12) + 512); if (!L) return;
    for (let k = 0; k < L.length; k++) { const i = L[k]; if (i.dead) continue; const x = p.x - i.bx, y = p.y - i.by, z = p.z - i.bz, t = clamp(x * i.dx + y * i.dy + z * i.dz, 0, i.cl), dx = x - i.dx * t, dy = y - i.dy * t, dz = z - i.dz * t, R = i.cr * (1 - .45 * t / i.cl) + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-6) continue; const d = Math.sqrt(d2), s = (R - d) / d; p.x += dx * s; p.y += dy * s; p.z += dz * s; const into = vel ? -(vel.x * dx + vel.y * dy + vel.z * dz) / d : 0; if (into > 0) { if (p === this.G.player.pos && into > 19 && i.hp) i.ram = into; const q = into * 1.2 / d; vel.x += dx * q; vel.y += dy * q; vel.z += dz * q; } }
  }
  hit(i, amount, point) {
    const G = this.G; if (i.dead) return 'absorb'; if (i.E.wake) { i.jolt = 1; if (!i.on) { this.light(i); return 'worked'; } if (point) G.fx.impact?.(point, N.set(point.x - i.x, point.y - i.y, point.z - i.z).normalize(), 'glass', .3); return 'absorb'; } i.hp -= amount; i.hurt = clamp(1 - i.hp / i.hp0, 0, 1); i.jolt = 1; if (i.hp <= 0) { this.shatter(i); return 'dead'; } if (point) { N.set(point.x - i.x, point.y - i.y, point.z - i.z).normalize(); G.fx.impact?.(point, N, 'glass', .3); if (Math.random() < .5) G.fx.shards?.(point, 3, this.hueOf(i), 9); } return 'hurt';
  }
  // the heart's lanterns are never broken by a shot, a blow or a ram: it lights them, as flying past does
  light(i) { const G = this.G; i.on = true; G.audio.play('lamp', { pos: new THREE.Vector3(i.x, i.y, i.z), gain: .45, rate: 1.1 + (i.v % 3) * .12 }); i.lp = new THREE.Vector3(i.bx, i.by - i.size * .62, i.bz); i.col = GOLD; i.glow = .22; G.gfx.addGlow(i.lp, i.col, i.glow); }
  hueOf(i) { return i.E.gold || i.E.wake ? GOLD : i.hue > .5 ? i.glowA?.b || this.colB : i.glowA?.a || this.colA; }
  shatter(i, quiet) {
    const G = this.G, col = this.hueOf(i), c = T.set(i.x, i.y, i.z).clone(); this.remove(i); if (quiet) return; const s = i.size, glass = !!i.E.hp;
    if (glass) { const n = Math.min(26, 6 + Math.round(s * 2.2)); G.fx.shards?.(c, n, col, 8 + s * 1.2); if (s > 5) G.fx.shards?.(T2.set(i.bx + i.dx * s * .8, i.by + i.dy * s * .8, i.bz + i.dz * s * .8).clone(), 10, col, 10); G.fx.flash?.(c, col, 60 + s * 40, 12 + s * 2.5, .45); G.fx.burst?.(c, col, 6 + Math.round(s), 7, { size: .5 }); G.audio.play('shatter', { pos: c, gain: clamp(.35 + s * .07), rate: clamp(1.45 - s * .07, .7, 1.4) }); if (s > 6) G.gfx.shock(c, s * 1.8, .025, .5); }
    else if (i.E.m === 'sea' || i.E.m === 'frost') G.fx.burst?.(c, col, 10, 5, { size: .4 }); else G.fx.debris?.(c, Math.min(8, 2 + Math.round(s * .5)), 8, col);
    // big ones crack their neighbours
    if (glass && s > 4) for (const o of this.items) if (!o.dead && o !== i && o.hp && Math.hypot(o.x - i.x, o.y - i.y, o.z - i.z) < s * .8) { o.hp -= o.hp0 * .35; o.hurt = clamp(1 - o.hp / o.hp0, 0, .95); o.jolt = 1; if (o.hp <= 0) o.hp = 1; }
    G.events.emit('prop-broken', { pos: c, size: s, kind: i.k });
  }
  remove(i) { i.dead = i.hide = true; if (i.sub) i.sub.hide = true; if (i.sub2) i.sub2.hide = true; if (i.glow) { this.G.gfx.addGlow(i.lp, i.col, -i.glow); i.glow = 0; } if (i.t) i.t.alive = false; }
  carved({ op }) { for (const i of this.items) { if (i.dead) continue; const d = Math.hypot(i.bx - op.x, i.by - op.y, i.bz - op.z); if (d > op.r * 1.35 + 2.5) { if (op.fill || !i.hp || Math.hypot(i.x - op.x, i.y - op.y, i.z - op.z) > op.r + i.size * .3) continue; this.hit(i, op.r * 5); continue; } const s = this.G.world.sd(i.bx - i.dx * .4, i.by - i.dy * .4, i.bz - i.dz * .4); if (op.fill ? s < -Math.max(1.5, i.size * .5) : s > .55 + i.size * .03) this.shatter(i, op.fill || this.G.state === 'loading'); } }
  update(dt) {
    const G = this.G, p = G.player.pos; this.ship.value.set(p.x, p.y, p.z, G.player.speed || 0); this.t = (this.t || 0) + dt;
    for (const i of this.items) { if (i.ram && !i.dead) { const v = i.ram; i.ram = 0; this.hit(i, i.size < 4.5 ? 999 : v * 1.2, p); G.player.shake(.25); } if (i.jolt > 0) { i.jolt = Math.max(0, i.jolt - dt * 3); i.i[0] = i.hurt; } }
    // the unlit lanterns catch as you pass, and stay lit
    if (this.wakes) for (const i of this.items) if (i.E.wake && !i.dead) { if (!i.on && Math.hypot(i.x - p.x, i.y - p.y, i.z - p.z) < 25 && G.world.clear(p, T.set(i.x, i.y, i.z), 0)) this.light(i); if (i.on && i.wake < 1) i.wake = Math.min(1, i.wake + dt * 1.1); }
    if ((this.tick = (this.tick || 0) + 1) % 12 === 0) this.register();
  }
  // Only glass within reach is offered to the guns
  register() {
    const p = this.G.player.pos, A = this.G.targets; for (const i of this.items) { if (!i.hp0) continue; const d2 = (i.x - p.x) ** 2 + (i.y - p.y) ** 2 + (i.z - p.z) ** 2, want = !i.dead && d2 < 3600; if (want && !i.live) { i.t ||= { pos: new THREE.Vector3(i.x, i.y, i.z), radius: Math.max(.7, i.size * (i.k === 'bowl' ? .55 : i.k === 'icicles' ? .30 : i.k === 'lantern' ? .2 : .36)), alive: true, kind: 'crystal', prop: true, hit: (a, q) => this.hit(i, a, q) }; if (i.E.wake) i.t.says ||= () => i.on ? PLAIN : LIGHT_IT; if (i.k === 'lantern') i.t.pos.y = i.by - i.size * .62; i.live = true; A.push(i.t); } else if (!want && i.live) { i.live = false; const k = A.indexOf(i.t); if (k >= 0) A.splice(k, 1); } }
  }
  render(cam) {
    if (!this.level) return; const G = this.G, E = cam.position, L = this.near; L.length = 0; const bass = G.gfx.U.uBass.value, t = G.gfx.time;
    for (const b of this.batches.values()) b.cull(E);
    for (const i of this.items) { if (i.E.wake) { if (!i.on || i.dead) continue; i.i[1] = .03 + i.wake * (1.0 + .12 * Math.sin(t * 7 + i.bx)); const d = Math.hypot(i.lp.x - E.x, i.lp.y - E.y, i.lp.z - E.z); if (d < 85 && inView(i.lp, 14)) { i.d = d; L.push(i); } } }
    for (const i of this.lamps) { if (i.dead) continue; const d = Math.hypot(i.lp.x - E.x, i.lp.y - E.y, i.lp.z - E.z); if (d > 130 || !inView(i.lp, i.reach * .8)) continue; i.d = d; L.push(i); }
    L.sort((a, b) => a.d - b.d); for (let k = 0; k < L.length && k < 16; k++) { const i = L[k], fade = clamp((130 - i.d) / 40), flick = i.E.wake ? i.wake * (1 + .1 * Math.sin(t * 7 + i.bx)) : (1 - .8 * i.hurt) * (.86 + .30 * bass + (i.E.m === 'hot' || i.E.coals ? .16 * Math.sin(t * 5.3 + i.bx) * Math.sin(t * 3.1 + i.bz) : .05 * Math.sin(t * .8 + i.bx))); G.gfx.addLight(i.lp, i.col, (i.E.wake ? 60 : i.power) * fade * flick, i.E.wake ? 20 : i.reach, k < 4); }
  }
  reset() { for (const b of this.batches.values()) b.clear(); this.items.length = 0; this.lamps.length = 0; this.grid.clear(); this.level = null; this.near.length = 0; }
}
function nearest(list, x, y, z) { let b = null, bd = 1e9; for (const n of list) { const d = Math.hypot(n.pos[0] - x, n.pos[1] - y, n.pos[2] - z) - n.r; if (d < bd) { bd = d; b = n; } } return b.pos; }
let PG; function plumeGeo() { if (!PG) { PG = new THREE.PlaneGeometry(1, 1, 1, 6); PG.translate(0, .5, 0); } return PG; }
