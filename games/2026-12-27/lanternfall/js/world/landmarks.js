// Landmarks: one giant thing in a room that you remember it by. Each hollow has a file in landmarks/<hollow id>.js exporting build functions by name; landmarks/common.js serves
// them all. A room asks for one with  landmark: 'bell'  or  landmark: { use: 'bell', at: [0, .4, 0], size: 1.2, ... }.  See THE KIT below for what a build function is given.
import * as THREE from '../../vendor/three.module.min.js';
import { rng, clamp } from '../core/noise.js'; import { lookOf } from '../render/terrain.js';
import * as common from './landmarks/common.js'; import * as geode from './landmarks/geode.js'; import * as nave from './landmarks/nave.js'; import * as kiln from './landmarks/kiln.js'; import * as rime from './landmarks/rime.js';
import * as heart from './landmarks/heart.js'; import * as orrery from './landmarks/orrery.js'; import * as garden from './landmarks/garden.js'; import * as shatter from './landmarks/shatter.js';
const LIB = { geode, nave, kiln, rime, heart, orrery, garden, shatter };
const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), hex = a => a.map(v => (+v).toFixed(3)).join();
export function createLandmarks(G) {
  const gfx = G.gfx, live = [], mats = new Map(), S = { time: 0, beat: 0, bass: 0, dist: 0, near: 0 };
  const mat = (key, make) => { let m = mats.get(key); if (!m) mats.set(key, m = make()); return m; };
  // ready-made surfaces, shared by every landmark that asks for the same one
  const stone = (a, b, { rough = .8, scale = 1 } = {}) => mat('stone' + hex([...a, ...b, rough, scale]), () => gfx.gMaterial({ name: 'lm-stone', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec3 uA,uB; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...a), uB: new THREE.Color(...b), uK: new THREE.Vector2(rough, scale) }, surface: /* glsl */`
vec3 P=vPos*uK.y;float g=vfbm(P*.55),f=vnoise(P*3.1),c=vnoise(P*11.);vec3 n=s.normal;s.albedo=mix(uA,uB,smoothstep(.25,.7,g+(f-.5)*.35))*(.62+.5*f+.2*c);s.albedo*=1.-.5*smoothstep(.06,.0,abs(vnoise(P*.9+5.)-.5));s.rough=uK.x-.15*c;s.normal=normalize(n+(vec3(f,vnoise(P*3.1+9.),vnoise(P*3.1+4.))-.5)*.45);` }));
  const metal = (base = [.78, .50, .20], patina = [.08, .26, .22], { age = .5, rough = .28 } = {}) => mat('metal' + hex([...base, ...patina, age, rough]), () => gfx.gMaterial({ name: 'lm-metal', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec3 uA,uB; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...base), uB: new THREE.Color(...patina), uK: new THREE.Vector2(age, rough) }, surface: /* glsl */`
vec3 P=vPos,n=s.normal;float g=vfbm(vObj*.7+vSeed*9.),f=vnoise(vObj*7.),drip=vnoise(vec3(vObj.x*1.7,vObj.y*.18,vObj.z*1.7)+3.);float dirt=smoothstep(.40,.68,g*.75+drip*.35+uK.x*.45-.28+(f-.5)*.2);s.albedo=mix(uA*(.6+.5*f),uB*(.6+.8*g),dirt);s.metal=1.-dirt*.92;s.rough=mix(uK.y+.14*(f-.5),.86,dirt);s.normal=normalize(n+(vec3(f,vnoise(vObj*7.+5.),vnoise(vObj*7.+11.))-.5)*.14);` }));
  // light with a skin: uOn (0..1+) is one uniform for each key, so give things that light separately their own key
  const glow = (color, power = 2, key = '') => mat('glow' + hex([...color, power]) + key, () => gfx.gMaterial({ name: 'lm-glow', uniformsGLSL: 'uniform vec3 uA; uniform vec2 uK;', uniforms: { uA: new THREE.Color(...color), uK: new THREE.Vector2(power, 1) }, surface: 's.albedo=uA*.3;s.rough=.25;s.sss=.6;float e=pow(sat(dot(s.normal,V)),1.4);s.emissive=mix(uA,vec3(1.),.25*e)*uK.x*uK.y*(.35+.8*e)*(.85+.4*uBeat)*vCol;' }));

  function make(level, z, o, fn) {
    const L = { z, o, group: new THREE.Group(), fx: new THREE.Group(), solids: [], lights: [], targets: [], detail: [], own: [], far: o.far ?? 190, wide: Math.max(...z.rad) + 4, rad: o.reach ?? z.r, api: null }, at = new THREE.Vector3(...(o.at || [0, 0, 0]).map((v, a) => z.pos[a] + v * z.rad[a])), yaw = (o.yaw || 0) * Math.PI / 180, size = (o.size ?? 1) * clamp(z.r / 30, .55, 1.7);
    for (const g of [L.group, L.fx]) { g.position.copy(at); g.rotation.y = yaw; g.updateMatrixWorld(); } L.at = at; const turn = v => v.applyAxisAngle(Y, yaw), look = lookOf(z, level.palette), ray = (x, y, k, dx, dy, dz, max = 120) => { turn(V.set(x, y, k)).add(at); const t = G.world.raycast(V, turn(W.set(dx, dy, dz)).normalize(), max); return t < 0 ? max : t; };
    // ---- THE KIT ---- places are metres from the landmark's own middle (o.at in room sizes, -1..1); everything made through it is removed by itself
    const K = {
      G, THREE, gfx, level, zone: z, p: o, size, look, rnd: rng(level.seed * 7 + z.i * 331 + 5), at, mat: (key, f) => mat(level.id + ':' + o.use + ':' + key, f), stone, metal, glow,
      rock: opt => stone(look.rockA, look.rockB, opt), // stone in the colours of this room
      // adds a mesh. fx: it is made with fxMaterial (light, glass). near: only drawn within so many metres. moves: it wanders, so never cull it by its first place
      add(mesh, { fx = false, near = 0, moves = false } = {}) { (fx ? L.fx : L.group).add(mesh); if (near) L.detail.push(mesh, near); if (moves) mesh.frustumCulled = false; return mesh; },
      mesh(geo, material, opt) { return K.add(new THREE.Mesh(geo, material), opt); },
      // n copies in one draw. put(i, o) sets o.position, o.quaternion or o.rotation, o.scale; call mesh.put(put) again to move them all (allocates nothing)
      many(geo, material, n, put, opt) { const m = new THREE.InstancedMesh(geo, material, n), d = new THREE.Object3D(); m.put = f => { for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.quaternion.identity(); d.scale.set(1, 1, 1); f(i, d); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; }; m.put(put); m.computeBoundingSphere(); return K.add(m, opt); },
      // solid things: move one by changing the numbers in what is returned
      ball(x, y, k, r) { const s = { t: 0, a: turn(new THREE.Vector3(x, y, k)).add(at), r }; L.solids.push(s); s.set = (x, y, k) => turn(s.a.set(x, y, k)).add(at); return s; },
      post(a, b, r, r2 = r) { const s = { t: 1, a: turn(new THREE.Vector3(...a)).add(at), b: turn(new THREE.Vector3(...b)).add(at), r, r2 }; L.solids.push(s); return s; },
      ring(x, y, k, R, r) { const s = { t: 2, a: turn(new THREE.Vector3(x, y, k)).add(at), R, r }; L.solids.push(s); return s; }, // lying flat
      // something to shoot. hit(amount, point, target) is your answer; with hp it breaks once and calls broken()
      target(x, y, k, radius, { hp = 0, hit, broken } = {}) { const t = { pos: turn(new THREE.Vector3(x, y, k)).add(at), radius, alive: true, kind: 'prop', prop: true, landmark: true, hp0: hp, left: hp, hit(amount, point, dir, kind) { if (!t.alive) return 'absorb'; hit?.(amount, point, t, dir, kind); if (hp && (t.left -= amount) <= 0) { t.alive = false; broken?.(t); return 'dead'; } return hp ? 'hurt' : 'armor'; } }; L.targets.push(t); G.targets.push(t); return t; },
      // a light that burns while anyone can see it (power 1 = a room lamp); change .power, .pos, .color freely
      light(x, y, k, color, power = 1, r = 34, shadow = false) { const l = { pos: turn(new THREE.Vector3(x, y, k)).add(at), color: new THREE.Color(...color), power, r, shadow }; L.lights.push(l); return l; },
      fill(x, y, k, color, amount = .4) { gfx.addGlow(turn(V.set(x, y, k)).add(at), new THREE.Color(...color), amount); },
      floor: (x = 0, k = 0, y = 0) => y - ray(x, y, k, 0, -1, 0), roof: (x = 0, k = 0, y = 0) => y + ray(x, y, k, 0, 1, 0), wall: (dx, dz, y = 0) => ray(0, y, 0, dx, 0, dz),
      // metres from a place to the nearest flight line: keep solid things 7 m or more off it
      lane(x, y, k) { turn(V.set(x, y, k)).add(at); let b = 1e9; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) { const p = e.pts[i - 1], q = e.pts[i], ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], t = clamp(((V.x - p[0]) * ax + (V.y - p[1]) * ay + (V.z - p[2]) * az) / (ax * ax + ay * ay + az * az)); b = Math.min(b, Math.hypot(V.x - p[0] - ax * t, V.y - p[1] - ay * t, V.z - p[2] - az * t)); } return b; },
      world: (x, y, k, out = new THREE.Vector3()) => turn(out.set(x, y, k)).add(at), sound: (name, gain = 1, rate = 1) => G.audio.play(name, { pos: at, gain, rate })
    };
    L.api = fn(K, o) || {}; for (const g of [L.group, L.fx]) g.traverse(m => { m.updateMatrixWorld(); if (m.geometry && !m.geometry.shared) L.own.push(m); }); gfx.gScene.add(L.group); gfx.fScene.add(L.fx); live.push(L);
  }
  function drop(L) { try { L.api.dispose?.(); } catch (e) { console.error('landmark ' + L.o.use, e); } gfx.gScene.remove(L.group); gfx.fScene.remove(L.fx); for (const m of L.own) { m.geometry.dispose(); m.dispose?.(); } for (const t of L.targets) { t.alive = false; const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); } }
  // Pushes a ball out of whatever is solid
  function solid(p, r, vel) {
    for (let n = 0; n < live.length; n++) { const L = live[n]; if (Math.abs(p.x - L.at.x) > L.rad * 1.6 + 20 || Math.abs(p.z - L.at.z) > L.rad * 1.6 + 20) continue; for (let i = 0; i < L.solids.length; i++) { const s = L.solids[i]; if (s.off) continue; let x = p.x - s.a.x, y = p.y - s.a.y, z = p.z - s.a.z, R = s.r + r;
      if (s.t === 1) { const ax = s.b.x - s.a.x, ay = s.b.y - s.a.y, az = s.b.z - s.a.z, t = clamp((x * ax + y * ay + z * az) / (ax * ax + ay * ay + az * az + 1e-6)); x -= ax * t; y -= ay * t; z -= az * t; R = s.r + (s.r2 - s.r) * t + r; } else if (s.t === 2) { const h = Math.hypot(x, z) || 1e-3, k = 1 - s.R / h; x *= k; z *= k; }
      const d2 = x * x + y * y + z * z; if (d2 >= R * R || d2 < 1e-8) continue; const d = Math.sqrt(d2), k = (R - d) / d; p.x += x * k; p.y += y * k; p.z += z * k; if (vel) { const v = (vel.x * x + vel.y * y + vel.z * z) / d; if (v < 0) { const q = v * 1.2 / d; vel.x -= x * q; vel.y -= y * q; vel.z -= z * q; } } } }
  }
  // Lights are asked for every drawn frame; what is far off is not drawn at all
  gfx.preRender.push(() => { if (!live.length || G.level !== gfx.level) return; const c = gfx.camera.position; for (const L of live) { const d = L.at.distanceTo(c), on = d < L.far + L.rad && (!G.world.sight || G.world.sight.sees(L.z.pos[0], L.z.pos[1], L.z.pos[2], L.wide)); L.group.visible = L.fx.visible = on; if (!on) continue; for (let i = 0; i < L.detail.length; i += 2) L.detail[i].visible = d < L.detail[i + 1] + L.rad; const k = clamp((L.far + L.rad - d) / 50) * 200; for (const l of L.lights) if (l.power > .001) gfx.addLight(l.pos, l.color, l.power * k, l.r, l.shadow && d < 90); } });
  return {
    live, solid, list: id => Object.keys({ ...common, ...LIB[id] }),
    load(level) { for (const z of level.zones || []) for (const o of z.landmark || []) { const fn = LIB[level.id]?.[o.use] || common[o.use]; if (!fn) { console.warn('no landmark called ' + o.use + ' in landmarks/' + level.id + '.js'); continue; } try { make(level, z, o, fn); } catch (e) { console.error('landmark ' + o.use, e); } } if (live.length) G.colliders.push(solid); },
    update(dt) { const c = gfx.camera.position, U = gfx.U; for (const L of live) { S.dist = L.at.distanceTo(c); if (S.dist > L.far + L.rad) continue; S.time = gfx.time; S.beat = U.uBeat.value; S.bass = U.uBass.value; S.near = clamp(1 - (S.dist - L.rad) / 90); L.api.update?.(dt, S); } },
    reset() { for (const L of live) drop(L); live.length = 0; }
  };
}
