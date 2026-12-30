// Page-side view of the cave: collision queries, edits, chunk meshes and the 3D texture the shaders trace against.
import * as THREE from '../../vendor/three.module.min.js';
import { Field } from './field.js'; import { Land, OpenField } from './land.js'; import { Sight } from './sight.js';
import { clamp, seedNoise } from '../core/noise.js';
const T = new THREE.Vector3(), W = new THREE.Vector3();
export class World {
  constructor(gfx) { this.gfx = gfx; this.group = new THREE.Group(); this.chunks = new Map(); this.level = null; this.onEdit = []; this.pending = []; this.scars = []; this.points = new Float32Array(0); this.editsInFlight = 0; }
  build(level, onProgress) {
    this.dispose(); this.level = level; this.scars.length = 0; this.editsInFlight = 0; this.pending.length = 0;
    return new Promise((res, rej) => {
      const w = this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      w.onerror = e => rej(new Error('World builder: ' + (e.message || 'could not start')));
      w.onmessage = e => {
        if (this.worker !== w) return; const m = e.data;
        if (m.type === 'progress') onProgress?.(m.text, m.p);
        else if (m.type === 'chunk') this.setChunk(m);
        else if (m.type === 'edited') this.editsInFlight--;
        else if (m.type === 'ready') {
          this.points = m.points; seedNoise(level.seed); this.land = m.open ? new Land(m.open.grid) : null; this.field = m.open ? new OpenField(level.n, level.vox, level.origin, m.field, null, this.land) : new Field(level.n, level.vox, level.origin, m.field); this.opened = m.open || null; if (level.open?.core) this.field.core = level.open.core; this.sight = new Sight(this.field); this.setProtect(level.protect);
          this.gfx.setVolume(this.field, level); res(this);
        }
      };
      w.postMessage({ type: 'build', level: JSON.parse(JSON.stringify({ n: level.n, vox: level.vox, origin: level.origin, prims: level.prims, clear: level.clear, seed: level.seed, sculpt: level.sculpt, sculptAmp: level.sculptAmp, start: level.start, scatter: level.scatter, zones: level.zones?.map(z => ({ id: z.id, i: z.i, pos: z.pos, rad: z.rad, r: z.r, boxy: z.boxy, form: z.form, between: z.between })), tunnel: level.tunnel, land: level.land })) });
    });
  }
  setChunk(m) {
    let c = this.chunks.get(m.key);
    if (m.empty) { if (c) { if (c.block) { c.block.stale = true; c.block.list.delete(c); } this.group.remove(c); c.geometry.dispose(); this.chunks.delete(m.key); } return; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 4, true)); g.setAttribute('aData', new THREE.BufferAttribute(m.dat, 4, true)); g.setIndex(new THREE.BufferAttribute(m.ind, 1)); g.computeBoundingSphere();
    if (c) { c.geometry.dispose(); c.geometry = g; } else { c = new THREE.Mesh(g, this.gfx.terrainMaterial); c.matrixAutoUpdate = false; c.cell = m.key.split(',').map(Number); c.far = false; this.chunks.set(m.key, c); this.group.add(c); } c.full = m.full; if (c.block) c.block.stale = true; if (m.full < m.ind.length) c.geometry.setDrawRange(c.far ? m.full : 0, c.far ? m.ind.length - m.full : m.full);
  }
  setProtect(list) { this.field.protect = list || []; this.worker.postMessage({ type: 'protect', list: this.field.protect }); }
  // Metres to rock at a point (negative inside rock)
  sd(x, y, z) { return this.field ? this.field.sample(x, y, z) : 1e3; }
  normal(p, out = new THREE.Vector3()) { const h = this.level.vox * .8, f = this.field; out.set(f.sample(p.x + h, p.y, p.z) - f.sample(p.x - h, p.y, p.z), f.sample(p.x, p.y + h, p.z) - f.sample(p.x, p.y - h, p.z), f.sample(p.x, p.y, p.z + h) - f.sample(p.x, p.y, p.z - h)); return out.lengthSq() < 1e-9 ? out.set(0, 1, 0) : out.normalize(); }
  // The same, but landmarks count too (landmarks.js sets `things`): for whatever must be reached, seen or hit
  air(x, y, z) { const s = this.sd(x, y, z); return this.things ? Math.min(s, this.things(x, y, z)) : s; }
  // Sphere-traces a ray. Returns the distance travelled, or -1 when nothing was hit within max. `pad` is the ray's thickness; `all` counts landmarks as well as rock.
  raycast(o, d, max = 400, pad = 0, all = false) { let t = 0; for (let i = 0; i < 160 && t < max; i++) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, s = (all ? this.air(x, y, z) : this.field.sample(x, y, z)) - pad; if (s < .06) return t; t += Math.max(s * .9, .08); } return -1; }
  // True when nothing solid lies between two points
  clear(a, b, pad = 0, all = false) { T.subVectors(b, a); const L = T.length(); if (L < .01) return true; T.multiplyScalar(1 / L); return this.raycast(a, T, L, pad, all) < 0; }
  // Pushes a sphere out of the rock. Returns how deep it was (0 = no contact); `n` receives the surface normal.
  collide(p, r, n = T) { const s = this.field.sample(p.x, p.y, p.z); if (s >= r) return 0; this.normal(p, n); p.addScaledVector(n, r - s); return r - s; }
  // Blasts a hole. opts: heat 0..1 (how brightly the new rock glows), rough. Returns cubic metres removed.
  carve(p, r, opts = {}) { return this.edit({ x: p.x, y: p.y, z: p.z, r, rough: opts.rough }, opts.heat ?? 1); }
  // Grows rock (never on top of the player: callers check)
  fill(p, r, opts = {}) { return this.edit({ x: p.x, y: p.y, z: p.z, r, rough: opts.rough, fill: 1 }, opts.heat ?? 0); }
  // Grows a crystal spire from a to b (Vector3), r thick at the root
  spire(a, b, r) { return this.edit({ a: [a.x, a.y, a.z], b: [b.x, b.y, b.z], r, x: b.x, y: b.y, z: b.z, fill: 1 }, 0); }
  edit(op, heat) {
    const b = this.field.edit(op); if (!b) return 0; this.pending.push(op); this.gfx.updateVolume(b.lo, b.hi); this.sight?.open(b.lo, b.hi);
    if (heat > 0) { this.scars.push({ x: op.x, y: op.y, z: op.z, r: op.r, t: this.gfx.time, heat }); if (this.scars.length > 24) this.scars.shift(); }
    for (const f of this.onEdit) f(op, b); return b.volume;
  }
  update() { if (this.pending.length && this.editsInFlight < 2) { this.editsInFlight++; this.worker.postMessage({ type: 'edit', ops: this.pending.splice(0) }); } }
  // Before each drawn frame: leave out the rock the camera cannot see past other rock
  look(eye) { const S = this.sight; if (!S) return; if (this.land) this.thin(eye); const was = S.at; S.look(eye); if (S.at === was && !S.all && this.chunkN === this.chunks.size) return; this.chunkN = this.chunks.size; for (const c of this.chunks.values()) { c.seen = S.chunk(...c.cell); if (!this.land) c.visible = c.seen; } }
  // Open ground: chunks far off are drawn from their short list, and where a whole block of 2 x 2 columns is far off, as one piece. The two distances lie apart so that none flickers
  thin(eye) {
    const near = this.gfx.quality === 'low' ? 78 : this.gfx.quality === 'medium' ? 125 : 190, B = this.blocks ||= new Map(); for (const b of B.values()) { b.far = true; b.seen = false; }
    for (const c of this.chunks.values()) {
      const g = c.geometry, n = g.index.count, s = g.boundingSphere, d = Math.hypot(s.center.x - eye.x, s.center.y - eye.y, s.center.z - eye.z) - 38, far = d > (c.far ? near - 14 : near); if (far !== c.far) { c.far = far; if (c.full < n) g.setDrawRange(far ? c.full : 0, far ? n - c.full : c.full); }
      let b = c.block; if (!b) { const k = (c.cell[0] >> 1) + ',' + (c.cell[2] >> 1); b = B.get(k); if (!b) B.set(k, b = { list: new Set(), mesh: null, stale: true, far: true, seen: false }); c.block = b; b.list.add(c); } if (!far) b.far = false; if (c.seen !== false) b.seen = true;
    }
    let budget = this.joined ? 1 : 99; this.joined = true; for (const b of B.values()) { if (b.far && b.stale && budget > 0) { budget--; this.join(b); } const on = b.far && !b.stale && !!b.mesh; if (b.mesh) b.mesh.visible = on && b.seen; for (const c of b.list) c.visible = !on && c.seen !== false; }
  }
  // The short lists of one block in one geometry, with only the corners they use
  join(b) {
    b.stale = false; let n = 0, m = 0; for (const c of b.list) { const g = c.geometry, all = g.index.count; m += c.full < all ? all - c.full : all; } const pos = new Float32Array(m * 3), nor = new Int8Array(m * 4), dat = new Uint8Array(m * 4), ind = new Uint32Array(m); let q = 0;
    for (const c of b.list) { const g = c.geometry, I = g.index.array, P = g.attributes.position.array, N = g.attributes.normal.array, A = g.attributes.aData.array, to = new Int32Array(P.length / 3).fill(-1); for (let i = c.full < I.length ? c.full : 0; i < I.length; i++) { const v = I[i]; if (to[v] < 0) { to[v] = n; for (let k = 0; k < 3; k++) pos[n * 3 + k] = P[v * 3 + k]; for (let k = 0; k < 4; k++) { nor[n * 4 + k] = N[v * 4 + k]; dat[n * 4 + k] = A[v * 4 + k]; } n++; } ind[q++] = to[v]; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 4), 4, true)); g.setAttribute('aData', new THREE.BufferAttribute(dat.slice(0, n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(ind, 1)); g.computeBoundingSphere(); if (b.mesh) { b.mesh.geometry.dispose(); b.mesh.geometry = g; } else { b.mesh = new THREE.Mesh(g, this.gfx.terrainMaterial); b.mesh.matrixAutoUpdate = false; this.group.add(b.mesh); }
  }
  sees(p, r) { return !this.sight || this.sight.sees(p.x, p.y, p.z, r); }
  // ---- navigation: the level graph's tunnel centre lines ----
  nearestNode(p) { let b = null, bd = 1e9; for (const n of this.level.nodeList) { const d = Math.hypot(p.x - n.pos[0], p.y - n.pos[1], p.z - n.pos[2]) - n.r * .6; if (d < bd) { bd = d; b = n; } } return b; }
  // Waypoints from one place to another along the tunnels. `open(edge)` may forbid an edge (a shut gate).
  route(from, to, open = () => true) {
    const near = p => { let best = { d: 1e9 }; for (const e of this.level.edges) for (let i = 0; i < e.pts.length; i++) { const q = e.pts[i], d = Math.hypot(p.x - q[0], p.y - q[1], p.z - q[2]); if (d < best.d - .01 && (open(e) || d < best.d - 30)) best = { d, e, i }; } return best; };
    // From inside a tunnel of your own making, the nearest waypoint may be behind rock: take the nearest one in plain view instead
    const seen = p => { const b = near(p); if (!b.e || b.d < 4 || this.clear(p, W.set(...b.e.pts[b.i]), .4)) return b; const L = []; for (const e of this.level.edges) if (open(e)) for (let i = 0; i < e.pts.length; i++) { const q = e.pts[i], d = Math.hypot(p.x - q[0], p.y - q[1], p.z - q[2]); if (d < 90) L.push({ d, e, i }); } L.sort((x, y) => x.d - y.d); for (let k = 0, n = 0; k < L.length && n < 40; k += 1 + (k >> 3), n++) if (this.clear(p, W.set(...L[k].e.pts[L[k].i]), .4)) return L[k]; return b; };
    const A = seen(from), B = near(to), V = q => new THREE.Vector3(...q), out = []; if (!A.e || !B.e) return [to.clone()];
    if (A.e === B.e) { const s = A.i <= B.i ? 1 : -1; for (let i = A.i; i !== B.i + s; i += s) out.push(V(A.e.pts[i])); out.push(to.clone()); return out; }
    const cum = (e, i, id) => { let L = 0; if (id === e.a) for (let k = i; k > 0; k--) L += Math.hypot(...e.pts[k].map((v, a) => v - e.pts[k - 1][a])); else for (let k = i; k < e.pts.length - 1; k++) L += Math.hypot(...e.pts[k].map((v, a) => v - e.pts[k + 1][a])); return L; };
    const dist = {}, prev = {}, Q = new Set(this.level.nodeList.map(n => n.id)); for (const id of Q) dist[id] = 1e9; dist[A.e.a] = cum(A.e, A.i, A.e.a); dist[A.e.b] = cum(A.e, A.i, A.e.b);
    while (Q.size) { let u = null; for (const id of Q) if (u === null || dist[id] < dist[u]) u = id; Q.delete(u); if (dist[u] > 1e8) break; for (const e of this.level.nodes[u].links) { if (!open(e)) continue; const v = e.a === u ? e.b : e.a, d = dist[u] + e.len; if (d < dist[v]) { dist[v] = d; prev[v] = { u, e }; } } }
    const ea = dist[B.e.a] + cum(B.e, B.i, B.e.a), eb = dist[B.e.b] + cum(B.e, B.i, B.e.b); let end = ea < eb ? B.e.a : B.e.b; const chain = []; for (let id = end; prev[id]; id = prev[id].u) chain.unshift({ id, ...prev[id] }); const first = chain.length ? chain[0].u : end;
    const push = (e, i0, toId) => { if (toId === e.a) for (let i = i0; i >= 0; i--) out.push(V(e.pts[i])); else for (let i = i0; i < e.pts.length; i++) out.push(V(e.pts[i])); };
    push(A.e, A.i, first); for (const c of chain) push(c.e, c.e.a === c.u ? 0 : c.e.pts.length - 1, c.id);
    if (end === B.e.a) for (let i = 0; i <= B.i; i++) out.push(V(B.e.pts[i])); else for (let i = B.e.pts.length - 1; i >= B.i; i--) out.push(V(B.e.pts[i])); out.push(to.clone()); return out;
  }
  // A free spot near a point with at least `room` metres to the nearest rock or landmark
  freeSpot(c, spread, room = 5, rand = Math.random) { const p = new THREE.Vector3(); for (let i = 0; i < 40; i++) { p.set(c.x + (rand() * 2 - 1) * spread, c.y + (rand() * 2 - 1) * spread * .7, c.z + (rand() * 2 - 1) * spread); if (this.sd(p.x, p.y, p.z) > room && (!this.things || this.things(p.x, p.y, p.z) > room * .7)) return p; } return p.copy(c); }
  dispose() { this.worker?.terminate(); this.worker = null; this.sight = null; this.land = this.opened = null; for (const b of this.blocks?.values() || []) if (b.mesh) { this.group.remove(b.mesh); b.mesh.geometry.dispose(); } this.blocks = null; this.joined = false; for (const c of this.chunks.values()) { this.group.remove(c); c.geometry.dispose(); } this.chunks.clear(); }
}
