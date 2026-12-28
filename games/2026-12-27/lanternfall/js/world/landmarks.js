// Landmarks: one giant thing in a room that you remember it by. Each hollow has a file in landmarks/<hollow id>.js exporting build functions by name; landmarks/common.js serves
// them all. A room asks for one with  landmark: 'bell'  or  landmark: { use: 'bell', at: [0, .4, 0], size: 1.2, ... }.  See THE KIT below for what a build function is given.
import * as THREE from '../../vendor/three.module.min.js';
import { rng, clamp } from '../core/noise.js'; import { lookOf } from '../render/terrain.js'; import { Thin } from './thin.js'; import { Batch } from './props-batch.js';
import * as common from './landmarks/common.js'; import * as geode from './landmarks/geode.js'; import * as nave from './landmarks/nave.js'; import * as kiln from './landmarks/kiln.js'; import * as rime from './landmarks/rime.js';
import * as heart from './landmarks/heart.js'; import * as orrery from './landmarks/orrery.js'; import * as garden from './landmarks/garden.js'; import * as shatter from './landmarks/shatter.js'; import * as stair from './landmarks/stair.js'; import * as firstbell from './landmarks/firstbell.js';
const LIB = { geode, nave, kiln, rime, heart, orrery, garden, shatter, stair, firstbell };
const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), hex = a => a.map(v => (+v).toFixed(3)).join();
// Metres from a place to the nearest of these flight lines
const toLine = (lines, x, y, z) => { let b = 1e9; for (const [p, q] of lines) { const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], t = clamp(((x - p[0]) * ax + (y - p[1]) * ay + (z - p[2]) * az) / (ax * ax + ay * ay + az * az)), dx = x - p[0] - ax * t, dy = y - p[1] - ay * t, dz = z - p[2] - az * t, d = dx * dx + dy * dy + dz * dz; if (d < b) b = d; } return Math.sqrt(b); };
const linesOf = level => level.edges.flatMap(e => e.pts.slice(1).map((q, i) => [e.pts[i], q]));
// Balls along one solid, from the middle o: x, y, z, r
function balls(s, o) { const L = []; if (s.t === 2) { const n = Math.max(8, Math.ceil(s.R * 3)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; L.push([s.a.x - o.x + Math.cos(a) * s.R, s.a.y - o.y, s.a.z - o.z + Math.sin(a) * s.R, s.r]); } return L; } const n = s.t ? Math.max(1, Math.ceil(s.a.distanceTo(s.b) / 2)) : 0; for (let i = 0; i <= n; i++) { const t = n ? i / n : 0, b = s.b || s.a; L.push([s.a.x + (b.x - s.a.x) * t - o.x, s.a.y + (b.y - s.a.y) * t - o.y, s.a.z + (b.z - s.a.z) * t - o.z, n ? s.r + (s.r2 - s.r) * t : s.r]); } return L; }
export function createLandmarks(G) {
  const gfx = G.gfx, live = [], mats = new Map(), S = { time: 0, beat: 0, bass: 0, dist: 0, near: 0 };
  const mat = (key, make) => { let m = mats.get(key); if (!m) mats.set(key, m = make()); return m; };
  // A landmark's own material outlives it, but the numbers it is driven by belong to the landmark that is being built: hand them over once per building, or on a second visit they would stand still. Pictures are kept.
  const kept = (key, make, fresh) => { const m = mats.get(key); if (!m) { fresh.add(key); return mat(key, make); } if (fresh.has(key)) return m; fresh.add(key); const n = make(), a = m.uniforms, b = n.uniforms; if (a && b) for (const k in b) if (a[k] && b[k] !== a[k]) { if (b[k].value?.isTexture) { if (b[k].value !== a[k].value) b[k].value.dispose(); } else a[k] = b[k]; } n.dispose(); return m; };
  // ready-made surfaces, shared by every landmark that asks for the same one
  const stone = (a, b, { rough = .8, scale = 1 } = {}) => mat('stone' + hex([...a, ...b, rough, scale]), () => gfx.gMaterial({ name: 'lm-stone', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec3 uA,uB; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...a), uB: new THREE.Color(...b), uK: new THREE.Vector2(rough, scale) }, surface: /* glsl */`
vec3 P=vPos*uK.y;float g=vfbm(P*.55),f=vnoise(P*3.1),c=vnoise(P*11.);vec3 n=s.normal;s.albedo=mix(uA,uB,smoothstep(.25,.7,g+(f-.5)*.35))*(.62+.5*f+.2*c);s.albedo*=1.-.5*smoothstep(.06,.0,abs(vnoise(P*.9+5.)-.5));s.rough=uK.x-.15*c;s.normal=normalize(n+(vec3(f,vnoise(P*3.1+9.),vnoise(P*3.1+4.))-.5)*.45);` }));
  const metal = (base = [.78, .50, .20], patina = [.08, .26, .22], { age = .5, rough = .28 } = {}) => mat('metal' + hex([...base, ...patina, age, rough]), () => gfx.gMaterial({ name: 'lm-metal', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec3 uA,uB; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...base), uB: new THREE.Color(...patina), uK: new THREE.Vector2(age, rough) }, surface: /* glsl */`
vec3 P=vPos,n=s.normal;float g=vfbm(vObj*.7+vSeed*9.),f=vnoise(vObj*7.),drip=vnoise(vec3(vObj.x*1.7,vObj.y*.18,vObj.z*1.7)+3.);float dirt=smoothstep(.40,.68,g*.75+drip*.35+uK.x*.45-.28+(f-.5)*.2);s.albedo=mix(uA*(.6+.5*f),uB*(.6+.8*g),dirt);s.metal=1.-dirt*.92;s.rough=mix(uK.y+.14*(f-.5),.86,dirt);s.normal=normalize(n+(vec3(f,vnoise(vObj*7.+5.),vnoise(vObj*7.+11.))-.5)*.14);` }));
  // light with a skin: uOn (0..1+) is one uniform for each key, so give things that light separately their own key
  const glow = (color, power = 2, key = '') => mat('glow' + hex([...color, power]) + key, () => gfx.gMaterial({ name: 'lm-glow', uniformsGLSL: 'uniform vec3 uA; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...color), uK: new THREE.Vector2(power, 1) }, surface: 's.albedo=uA*.3;s.rough=.25;s.sss=.6;float e=pow(sat(dot(s.normal,V)),1.4);s.emissive=mix(uA,vec3(1.),.25*e)*uK.x*uK.y*(.35+.8*e)*(.85+.4*uBeat)*vCol;' }));

  function make(level, z, o, fn) {
    const L = { z, o, group: new THREE.Group(), fx: new THREE.Group(), solids: [], lights: [], targets: [], detail: [], own: [], fills: [], thin: [], fresh: new Set(), far: o.far ?? 190, wide: Math.max(...z.rad) + 4, rad: o.reach ?? z.r, api: null }, at = new THREE.Vector3(...(o.at || [0, 0, 0]).map((v, a) => z.pos[a] + v * z.rad[a])), yaw = (o.yaw || 0) * Math.PI / 180, size = (o.size ?? 1) * clamp(z.r / 30, .55, 1.7);
    for (const g of [L.group, L.fx]) { g.position.copy(at); g.rotation.y = yaw; g.updateMatrixWorld(); } L.at = at; const turn = v => v.applyAxisAngle(Y, yaw), look = lookOf(z, level.palette), ray = (x, y, k, dx, dy, dz, max = 120) => { turn(V.set(x, y, k)).add(at); const t = G.world.raycast(V, turn(W.set(dx, dy, dz)).normalize(), max); return t < 0 ? max : t; };
    // ---- THE KIT ---- places are metres from the landmark's own middle (o.at in room sizes, -1..1); everything made through it is removed by itself
    const K = {
      G, THREE, gfx, level, zone: z, p: o, size, look, rnd: rng(level.seed * 7 + z.i * 331 + 5), at, mat: (key, f) => kept(level.id + ':' + o.use + ':' + key, f, L.fresh), stone, metal, glow,
      rock: opt => stone(look.rockA, look.rockB, opt), // stone in the colours of this room
      // adds a mesh. fx: it is made with fxMaterial (light, glass). near: only drawn within so many metres. moves: it wanders, so never cull it by its first place
      add(mesh, { fx = false, near = 0, moves = false } = {}) { (fx ? L.fx : L.group).add(mesh); if (near) L.detail.push(mesh, near); if (moves) mesh.frustumCulled = false; return mesh; },
      mesh(geo, material, opt) { return K.add(new THREE.Mesh(geo, material), opt); },
      // n copies in one draw. put(i, o) sets o.position, o.quaternion or o.rotation, o.scale; call mesh.put(put) again to move them all (allocates nothing). low: a coarser geometry for far away. thin: send only the ones in view though they move (never for pieces the shader carries metres away)
      many(geo, material, n, put, opt) { const m = new THREE.InstancedMesh(geo, material, n), d = new THREE.Object3D(); m.put = f => { for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.quaternion.identity(); d.scale.set(1, 1, 1); f(i, d); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; }; m.put(put); m.computeBoundingSphere(); if (!opt?.fx && (!opt?.moves || opt.thin)) L.thin.push(new Thin(m, opt?.low)); return K.add(m, opt); },
      // solid things: move one by changing the numbers in what is returned
      ball(x, y, k, r) { const s = { t: 0, a: turn(new THREE.Vector3(x, y, k)).add(at), r }; L.solids.push(s); s.set = (x, y, k) => turn(s.a.set(x, y, k)).add(at); return s; },
      post(a, b, r, r2 = r) { const s = { t: 1, a: turn(new THREE.Vector3(...a)).add(at), b: turn(new THREE.Vector3(...b)).add(at), r, r2 }; L.solids.push(s); return s; },
      ring(x, y, k, R, r) { const s = { t: 2, a: turn(new THREE.Vector3(x, y, k)).add(at), R, r }; L.solids.push(s); return s; }, // lying flat
      // something to shoot. hit(amount, point, target) is your answer; with hp it breaks once and calls broken()
      target(x, y, k, radius, { hp = 0, hit, broken } = {}) { const t = { pos: turn(new THREE.Vector3(x, y, k)).add(at), radius, alive: true, kind: 'prop', prop: true, landmark: true, hp0: hp, left: hp, hit(amount, point, dir, kind) { if (!t.alive) return 'absorb'; hit?.(amount, point, t, dir, kind); if (hp && (t.left -= amount) <= 0) { t.alive = false; broken?.(t); return 'dead'; } return hp ? 'hurt' : 'armor'; } }; L.targets.push(t); G.targets.push(t); return t; },
      // a light that burns while anyone can see it (power 1 = a room lamp); change .power, .pos, .color freely
      light(x, y, k, color, power = 1, r = 34, shadow = false) { const l = { pos: turn(new THREE.Vector3(x, y, k)).add(at), color: new THREE.Color(...color), power, r, shadow }; L.lights.push(l); return l; },
      fill(x, y, k, color, amount = .4) { L.fills.push([turn(new THREE.Vector3(x, y, k)).add(at), new THREE.Color(...color), amount]); },
      floor: (x = 0, k = 0, y = 0) => y - ray(x, y, k, 0, -1, 0), roof: (x = 0, k = 0, y = 0) => y + ray(x, y, k, 0, 1, 0), wall: (dx, dz, y = 0) => ray(0, y, 0, dx, 0, dz),
      // metres from a place to the nearest flight line: keep solid things 7 m or more off it
      lane(x, y, k) { turn(V.set(x, y, k)).add(at); let b = 1e9; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) { const p = e.pts[i - 1], q = e.pts[i], ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], t = clamp(((V.x - p[0]) * ax + (V.y - p[1]) * ay + (V.z - p[2]) * az) / (ax * ax + ay * ay + az * az)); b = Math.min(b, Math.hypot(V.x - p[0] - ax * t, V.y - p[1] - ay * t, V.z - p[2] - az * t)); } return b; },
      world: (x, y, k, out = new THREE.Vector3()) => turn(out.set(x, y, k)).add(at), sound: (name, gain = 1, rate = 1) => G.audio.play(name, { pos: at, gain, rate })
    };
    L.api = fn(K, o) || {}; for (const g of [L.group, L.fx]) g.traverse(m => { m.updateMatrixWorld(); if (m.geometry && !m.geometry.shared) L.own.push(m); }); gfx.gScene.add(L.group); gfx.fScene.add(L.fx); live.push(L); return L;
  }
  const settle = L => { for (const f of L.fills) gfx.addGlow(...f); L.fills.length = 0; };
  // A fathom deals rooms to places they were not laid out for, so a flight line may run through a landmark. Then it is turned about its room, pushed outward or made smaller until the way is free, and built again with the
  // lamps of the room turned along with it (landmarks load before props and rooms, which read both); whatever still stands in the way after that lets ships through.
  const FREE = 6.5, room = (L, lines) => { let m = 99; for (const s of L.solids) if (!s.off) for (const b of balls(s, L.at)) m = Math.min(m, toLine(lines, b[0] + L.at.x, b[1] + L.at.y, b[2] + L.at.z) - b[3]); return m; };
  function berth(level, z, o, L, lines) {
    const near = lines.filter(q => Math.min(Math.hypot(...q[0].map((v, a) => v - z.pos[a])), Math.hypot(...q[1].map((v, a) => v - z.pos[a]))) < z.r + 45), pts = L.solids.filter(s => !s.off).flatMap(s => balls(s, L.at)), at = (o.at || [0, 0, 0]).map((v, a) => v * z.rad[a]), off = Math.hypot(at[0], at[2]) > 1, court = z.role === 'chime' || z.role === 'well' ? 4.5 : -99;
    const free = (x, y, k, a, s, floor) => { const c = Math.cos(a), n = Math.sin(a); let m = 99; for (const b of pts) { const X = x + (b[0] * c + b[2] * n) * s, Y = y + b[1] * s, Z = k + (b[2] * c - b[0] * n) * s; m = Math.min(m, toLine(near, X + z.pos[0], Y + z.pos[1], Z + z.pos[2]) - b[3] * s, Math.hypot(X, Y, Z) - b[3] * s - court); if (m <= floor) return -99; } return m; };
    let best = null, bs = Math.min(FREE, free(...at, 0, 1, -99)) * 2 + 1.5;
    for (const s of [1, .85, .72, .6]) for (const p of off ? [1, 1.15, 1.3] : [1]) { if (Math.hypot(at[0], at[2]) * p > Math.min(z.rad[0], z.rad[2]) * .82 && p > 1) continue; for (let i = 0; i < 24; i++) { if (z.boxy && i % 6) continue; const a = i / 24 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), x = (at[0] * c + at[2] * n) * p, k = (at[2] * c - at[0] * n) * p; for (const t of off ? [0, a, a + .8, a - .8, a + 1.57, a - 1.57] : [a]) { const cost = (1 - s) * 12 + (p - 1) * 6 + (i ? .3 : 0) + (off && t ? .4 : 0), f = free(x, at[1], k, t, s, (bs + cost) / 2); if (f === -99) continue; const v = Math.min(FREE, f) * 2 - cost; if (v > bs) { bs = v; best = { a, o: { ...o, at: [x / z.rad[0], o.at?.[1] || 0, k / z.rad[2]], yaw: (o.yaw || 0) + t * 180 / Math.PI, size: (o.size ?? 1) * s } }; } } } }
    return best;
  }
  // The stone of a fathom's room may have grown over a place beside its middle: then the landmark is set down where there is most room, as far out
  function ground(z, o) {
    if (!o.at) return o; const x = o.at[0] * z.rad[0], y = o.at[1] * z.rad[1], k = o.at[2] * z.rad[2], off = Math.hypot(x, k); if (off < 4 || off > z.r * 1.3) return o;
    const open = (x, k) => { V.set(z.pos[0] + x, z.pos[1] + y, z.pos[2] + k); const s = G.world.sd(V.x, V.y, V.z); if (s < 1) return s; const far = d => { const t = G.world.raycast(V, W.set(0, d, 0), 60); return t < 0 ? 60 : t; }; return Math.min(s, 6) + Math.min(far(1) + far(-1), 36) / 6; };
    const was = open(x, k); if (was > 6) return o; let best = o, b = was + 1; for (let i = 1; i < 24; i++) for (const p of [1, .8]) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), u = (x * c + k * n) * p, w = (k * c - x * n) * p, q = open(u, w); if (q > b + .01) { b = q; best = { ...o, at: [u / z.rad[0], o.at[1], w / z.rad[2]], yaw: (o.yaw || 0) + (o.aims ? 0 : a * 180 / Math.PI) }; } } return best;
  }
  function put(level, z, o, fn, lines) {
    if (lines && !level.spec.slices) { const g = ground(z, o); if (g !== o) o = z.landmark[z.landmark.indexOf(o)] = g; } let L = make(level, z, o, fn); if (!lines) return settle(L); if (z.role !== 'start' && z.role !== 'exit' && room(L, lines) < 5.5) { const b = berth(level, z, o, L, lines); if (b) { live.pop(); drop(L); L = make(level, z, b.o, fn); z.landmark[z.landmark.indexOf(o)] = b.o; if (z.light && z.landmark.length === 1) { const c = Math.cos(b.a), s = Math.sin(b.a), rot = v => [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; z.light = z.light.map(l => ({ ...l, ...(l.at && { at: rot(l.at) }), ...(l.dir && { dir: rot(l.dir) }) })); } } }
    for (const s of L.solids) if (!s.off && balls(s, L.at).some(b => toLine(lines, b[0] + L.at.x, b[1] + L.at.y, b[2] + L.at.z) - b[3] < 2.6)) s.off = true; settle(L);
  }
  function drop(L) { try { L.api.dispose?.(); } catch (e) { console.error('landmark ' + L.o.use, e); } gfx.gScene.remove(L.group); gfx.fScene.remove(L.fx); for (const m of L.own) { m.geometry.dispose(); m.dispose?.(); } for (const t of L.targets) { t.alive = false; const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); } }
  // The box round every solid piece and round them all, taken anew each step (pieces may move) and half a metre wide of it: most places are nowhere near a post
  let tick = 0;
  function fence(L) {
    const S = L.solids, n = S.length; if (L.fenceT === tick && L.fenceN === n) return L.fence; L.fenceT = tick; L.fenceN = n; const F = L.fence?.length === n * 6 + 6 ? L.fence : L.fence = new Float64Array(n * 6 + 6); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0, j = 6; i < n; i++, j += 6) { const s = S[i], a = s.a, r = s.r + .5, w = s.t === 2 ? r + s.R : r; let ax = a.x - w, bx = a.x + w, ay = a.y - r, by = a.y + r, az = a.z - w, bz = a.z + w; if (s.t === 1) { const b = s.b, q = s.r2 + .5; ax = Math.min(ax, b.x - q); bx = Math.max(bx, b.x + q); ay = Math.min(ay, b.y - q); by = Math.max(by, b.y + q); az = Math.min(az, b.z - q); bz = Math.max(bz, b.z + q); }
      F[j] = ax; F[j + 1] = bx; F[j + 2] = ay; F[j + 3] = by; F[j + 4] = az; F[j + 5] = bz; x0 = Math.min(x0, ax); x1 = Math.max(x1, bx); y0 = Math.min(y0, ay); y1 = Math.max(y1, by); z0 = Math.min(z0, az); z1 = Math.max(z1, bz); }
    F[0] = x0; F[1] = x1; F[2] = y0; F[3] = y1; F[4] = z0; F[5] = z1; return F;
  }
  const beyond = (F, j, x, y, z, r) => x < F[j] - r || x > F[j + 1] + r || y < F[j + 2] - r || y > F[j + 3] + r || z < F[j + 4] - r || z > F[j + 5] + r;
  // Pushes a ball out of whatever is solid
  function solid(p, r, vel) {
    for (let n = 0; n < live.length; n++) { const L = live[n]; if (Math.abs(p.x - L.at.x) > L.rad * 1.6 + 20 || Math.abs(p.z - L.at.z) > L.rad * 1.6 + 20) continue; const F = fence(L); if (beyond(F, 0, p.x, p.y, p.z, r)) continue; for (let i = 0; i < L.solids.length; i++) { if (beyond(F, i * 6 + 6, p.x, p.y, p.z, r)) continue; const s = L.solids[i]; if (s.off) continue; let x = p.x - s.a.x, y = p.y - s.a.y, z = p.z - s.a.z, R = s.r + r;
      if (s.t === 1) { const ax = s.b.x - s.a.x, ay = s.b.y - s.a.y, az = s.b.z - s.a.z, t = clamp((x * ax + y * ay + z * az) / (ax * ax + ay * ay + az * az + 1e-6)); x -= ax * t; y -= ay * t; z -= az * t; R = s.r + (s.r2 - s.r) * t + r; } else if (s.t === 2) { const h = Math.hypot(x, z) || 1e-3, k = 1 - s.R / h; x *= k; z *= k; }
      const d2 = x * x + y * y + z * z; if (d2 >= R * R || d2 < 1e-8) continue; const d = Math.sqrt(d2), k = (R - d) / d; p.x += x * k; p.y += y * k; p.z += z * k; if (vel) { const v = (vel.x * x + vel.y * y + vel.z * z) / d; if (v < 0) { const q = v * 1.2 / d; vel.x -= x * q; vel.y -= y * q; vel.z -= z * q; } } } }
  }
  // Metres from a place to the nearest solid part or thing to shoot of any landmark (negative inside one)
  function gap(X, Y, Z) {
    let b = 99; for (const L of live) { const out = Math.max(Math.abs(X - L.at.x), Math.abs(Z - L.at.z)) - L.rad * 1.6 - 20; if (out > 0) { b = Math.min(b, out + 10); continue; }
      const F = fence(L), n = beyond(F, 0, X, Y, Z, b) ? 0 : L.solids.length; for (let i = 0; i < n; i++) { if (beyond(F, i * 6 + 6, X, Y, Z, b)) continue; const s = L.solids[i]; if (s.off) continue; let x = X - s.a.x, y = Y - s.a.y, z = Z - s.a.z, R = s.r; if (s.t === 1) { const ax = s.b.x - s.a.x, ay = s.b.y - s.a.y, az = s.b.z - s.a.z, t = clamp((x * ax + y * ay + z * az) / (ax * ax + ay * ay + az * az + 1e-6)); x -= ax * t; y -= ay * t; z -= az * t; R += (s.r2 - s.r) * t; } else if (s.t === 2) { const h = Math.hypot(x, z) || 1e-3, k = 1 - s.R / h; x *= k; z *= k; } b = Math.min(b, Math.sqrt(x * x + y * y + z * z) - R); }
      for (const t of L.targets) if (t.alive) b = Math.min(b, Math.hypot(X - t.pos.x, Y - t.pos.y, Z - t.pos.z) - t.radius * .8); } return b;
  }
  // Lights are asked for every drawn frame; what is far off is not drawn at all
  gfx.preRender.push(dt => { if (!live.length || G.level !== gfx.level) return; const c = gfx.camera.position; gfx.camera.updateMatrixWorld(); Batch.view(gfx.camera, G.world.sight, gfx.q.near); /* this runs before the props set it */ for (const L of live) { const d = L.at.distanceTo(c), on = d < L.far + L.rad && (!G.world.sight || G.world.sight.sees(L.z.pos[0], L.z.pos[1], L.z.pos[2], L.wide)); L.group.visible = L.fx.visible = on; L.lit = gfx.reset ? +on : clamp((L.lit || 0) + (on ? dt : -dt) * 4); /* its lamps come and go gently, for they may reach a wall that is in view */ if (!on && !L.lit) continue; if (on) for (let i = 0; i < L.detail.length; i += 2) L.detail[i].visible = d < L.detail[i + 1] + L.rad; if (on) for (const t of L.thin) if (t.mesh.visible) t.cull(gfx.camera); const k = clamp((L.far + L.rad - d) / 50) * 200 * L.lit; for (const l of L.lights) if (l.power > .001) gfx.addLight(l.pos, l.color, l.power * k, l.r, l.shadow && d < 90); } });
  return {
    live, solid, list: id => Object.keys({ ...common, ...LIB[id] }),
    async load(level, rest) { const lines = level.spec.fathom ? linesOf(level) : null; for (const z of level.zones || []) for (const o of z.landmark || []) { const fn = LIB[level.id]?.[o.use] || common[o.use]; if (!fn) { console.warn('no landmark called ' + o.use + ' in landmarks/' + level.id + '.js'); continue; } try { put(level, z, o, fn, lines); } catch (e) { console.error('landmark ' + o.use, e); } if (rest && await rest()) return; } if (live.length) { G.colliders.push(solid); G.world.things = gap; } },
    update(dt) { tick++; const c = gfx.camera.position, U = gfx.U; for (const L of live) { S.dist = L.at.distanceTo(c); if (S.dist > L.far + L.rad) continue; S.time = gfx.time; S.beat = U.uBeat.value; S.bass = U.uBass.value; S.near = clamp(1 - (S.dist - L.rad) / 90); L.api.update?.(dt, S); } },
    reset() { for (const L of live) drop(L); live.length = 0; G.world.things = null; }
  };
}
