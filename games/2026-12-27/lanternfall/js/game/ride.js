// The way home as a ride (spec.home === 'ride'): no clock, no tide, the wind at your back, the seasons turning in every room as you come to it, and twenty-four rings of leaves. The rings do not take the shortest way: where a room is wide enough they
// lead once round it, past everything there is to see. Whoever follows them is about half a minute on the road. Whoever does not is shown the straight way, and loses nothing.
// G.ride.on is true from the warden's end to the way out. It is a module of its own (main.js): load, update, reset are called like any other's. Nothing in it can be lost.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, rng } from '../core/noise.js';
import { inView } from '../world/props-batch.js';
import { outside } from '../world/zones.js';
import { reducedMotion } from '../ui/dom.js';
import { yearEngine } from './twists/year-engine.js';
import { TINT } from './twists/year-vane.js'; import { NEAR_LEAF } from '../world/landmarks/almanac-near-leaves.js';
const RINGS = 24, LEAVES = 46, WIND = .94, LONG = 560, R0 = 5.2, NOTE = [0, 2, 4, 7, 9]; const V = new THREE.Vector3(), W = new THREE.Vector3(), A = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), C = new THREE.Color();
// A wreath: leaves laid one over the other round a hoop of bent twigs
function wreath() {
  const r = rng(24), p = [], n = [], u = [], k = [], ix = [], put = (a, nn, uv, f) => { p.push(...a); n.push(...nn); u.push(...uv); k.push(...f); return p.length / 3 - 1; };
  for (let i = 0; i < LEAVES; i++) { const a = (i + r() * .6) / LEAVES * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), out = (r() - .5) * 1.5, z = (r() - .5) * .7, l = .85 + r() * .5, w = l * .34, d = [-sa + ca * out * .7, ca + sa * out * .7, z], m = Math.hypot(...d); for (let j = 0; j < 3; j++) d[j] /= m; const up = [ca * z * .8, sa * z * .8, i % 2 ? 1 : -1], s = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]], q = Math.hypot(...s); for (let j = 0; j < 3; j++) s[j] /= q; const c = [ca * (1 + out * .05), sa * (1 + out * .05), z * .08], id = r(), at = (x, y, h) => [c[0] + (d[0] * x * l + s[0] * y * w + up[0] * h * w) / R0, c[1] + (d[1] * x * l + s[1] * y * w + up[1] * h * w) / R0, c[2] + (d[2] * x * l + s[2] * y * w + up[2] * h * w) / R0]; const j = [put(at(-.1, 0, 0), up, [.5, 0], [id, a, 0, 0]), put(at(.42, 1, .35), up, [1, .48], [id, a, 0, 0]), put(at(.95, 0, -.2), up, [.5, 1], [id, a, 0, 0]), put(at(.42, -1, .35), up, [0, .48], [id, a, 0, 0])]; ix.push(j[0], j[1], j[2], j[0], j[2], j[3]); }
  const N = 40; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; for (let j = 0; j < 5; j++) { const b = j / 5 * Math.PI * 2 + a * 6, q = .10 / R0; put([Math.cos(a) * (1 + Math.cos(b) * q), Math.sin(a) * (1 + Math.cos(b) * q), Math.sin(b) * q], [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], [i / N, j / 5], [0, a, 1, 0]); if (i < N) { const o = p.length / 3 - 1, e = o - j + (j + 1) % 5; ix.push(o, e, o + 5, e, e + 5, o + 5); } } }
  const g = new THREE.BufferGeometry(); for (const [name, a, c] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['aK', k, 4]]) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), c)); g.setIndex(ix); return g;
}
export function createRide(G) {
  const gfx = G.gfx, R = { on: false, level: null, taken: 0, rings: [], get total() { return RINGS; } }, E = yearEngine(G); let mesh = null, I = null, turned = null, last = null, trailT = 0, windL = null, held = 0, want = false, way = [], len = [], me = 0, next = 0; const calm = () => G.save.settings.reducedFlash || reducedMotion.matches;
  const wants = l => l.spec.home === 'ride';
  function build() {
    const g = wreath(); g.setAttribute('aI', I = new THREE.InstancedBufferAttribute(new Float32Array(RINGS * 4), 4)); I.setUsage(THREE.DynamicDrawUsage);
    const mat = gfx.gMaterial({ name: 'ride-ring', side: THREE.DoubleSide, attributes: 'in vec4 aK,aI;', varyings: 'vec4 vK; vec4 vI;', uniformsGLSL: 'uniform vec3 uT[4];', uniforms: { uT: { value: TINT.map(c => new THREE.Vector3(c.r, c.g, c.b)) } }, // aI: season, how long ago it was flown through (0..1), how awake, dice
      vertexHead: /* glsl */`${NEAR_LEAF} mat2 spun(){float sp=uTime*.22+aI.w*6.;return mat2(cos(sp),sin(sp),-sin(sp),cos(sp));}
vec3 blown(vec3 p){float b=aI.y;p.xy=spun()*p.xy;if(b>0.){vec2 d=normalize(p.xy+1e-4);float f=1.-pow(1.-b,2.5);p.xy+=d*f*(.35+aK.x*1.5);p.z+=(fract(aK.x*7.3)-.25)*f*3.2;p.y-=b*b*.5;}return p*smoothstep(0.,.6,aI.z)*(1.+.02*sin(uTime*2.+aK.y*3.));}`,
      vertex: /* glsl */`vK=aK;vI=aI;pos=blown(pos);nrm.xy=spun()*nrm.xy;vec3 mid=blown(vec3(cos(aK.y),sin(aK.y),0.));pos=mix(mid,pos,nearLeaf((M*vec4(mid,1.)).xyz,.24));if(aI.y>0.&&aK.z>.5)pos=vec3(0.);`,
      surface: /* glsl */`int k=int(vI.x+.5);vec3 t=uT[k],a;if(vK.z>.5){a=mix(vec3(.16,.09,.05),vec3(.36,.23,.13),vnoise(vPos*8.));s.rough=.8;}
else{vec2 q=vec2((vUv.x-.5)*2.,vUv.y);float w=sin(pow(q.y,.74)*3.1416)*(k==3?.72+.28*abs(sin(q.y*9.)):.95);if(abs(q.x)>w||vI.y>.55+.4*vK.x)discard;float mid=smoothstep(.10,.02,abs(q.x));vec3 u=k==0?vec3(.80,.87,.95):k==1?mix(vec3(.36,.62,.16),vec3(.94,.66,.76),step(.45,vK.x)):k==2?mix(vec3(.26,.40,.09),vec3(.92,.68,.20),step(.4,vK.x)):mix(vec3(.60,.12,.04),vec3(.90,.46,.09),vK.x);a=u*(1.-.3*mid);s.rough=.55;s.sss=.9;s.emissive+=t*(.16+.18*uBeat+.35*pow(.5+.5*sin(vK.y*3.-uTime*2.4),4.)+1.6*vI.y*(1.-vI.y))*vI.z;}s.albedo=a;` });
    mesh = new THREE.InstancedMesh(g, mat, RINGS); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.userData.keep = true; gfx.gScene.add(mesh);
  }
  // The road: the way itself, and in the widest rooms a turn round the middle, there where nothing stands in it
  const free = p => { const q = G.world.sd(p.x, p.y, p.z); if (q < R0 + .6) return false; for (const f of G.colliders) { A.copy(p); f(A, 4.2, W.set(0, 0, 0)); if (A.distanceToSquared(p) > .01) return false; } return true; };
  function round(z, a, b, more) {
    const c = z.pos, ax = a.x - c[0], az = a.z - c[2], bx = b.x - c[0], bz = b.z - c[2], ta = Math.atan2(az, ax), tb = Math.atan2(bz, bx), ra = Math.hypot(ax, az), rb = Math.hypot(bx, bz), straight = a.distanceTo(b), T = Math.PI * 2; let best = null, bs = 1e9;
    for (const way of [1, -1]) for (const turn of [0, 1]) for (const k of [.40, .48, .56, .64]) for (const lift of [-.15, 0] /* round the trunk under the crowns, never up among the leaves */) {
      const sw = way * ((((tb - ta) * way) % T + T) % T + turn * T); if (Math.abs(sw) < 2.6 || Math.abs(sw) > 9.9) continue; const n = Math.ceil(Math.abs(sw) / .16), L = []; let bad = 0, l = 0; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.min(1, Math.min(t, 1 - t) * 5) * Math.PI / 2), an = ta + sw * t, q = new THREE.Vector3(c[0] + Math.cos(an) * ((1 - w) * (ra + (rb - ra) * t) + w * k * z.rad[0]), a.y + (b.y - a.y) * (t * t * (3 - 2 * t)) + z.rad[1] * (lift * w + .10 * Math.sin(t * T)), c[2] + Math.sin(an) * ((1 - w) * (ra + (rb - ra) * t) + w * k * z.rad[2])); if (i) l += q.distanceTo(L[i - 1]); L.push(q); if (w > .5 && !free(q)) bad++; }
      const s = bad * 90 + Math.abs(l - straight - more); if (bad <= n * .08 && s < bs) { bs = s; best = { L, more: l - straight }; } }
    return best;
  }
  function road() {
    const D = G.director, L = D.fallLen, P = []; let more = LONG - L; for (let s = 0; s < L; s += 4) P.push(D.fallAt(s, new THREE.Vector3())); P.push(D.fallAt(L, new THREE.Vector3())); const seen = []; for (const z of R.level.zones) { if (z.role === 'warden' || z.role === 'exit' || Math.min(z.rad[0], z.rad[2]) < 26) continue; let a = -1, b = -1; for (let i = 0; i < P.length; i++) if (outside(z, P[i].x, P[i].y, P[i].z) < -3) { if (a < 0) a = i; b = i; } if (a > 0 && b < P.length - 2 && b - a > 8) seen.push({ z, a, b }); }
    seen.sort((x, y) => Math.min(y.z.rad[0], y.z.rad[2]) - Math.min(x.z.rad[0], x.z.rad[2])); const put = []; for (const q of seen) { if (more < 60) break; const t = round(q.z, P[q.a], P[q.b], Math.min(more, 330)); if (t && t.more > 25) { put.push({ ...q, L: t.L }); more -= t.more; } }
    put.sort((x, y) => y.a - x.a); for (const q of put) P.splice(q.a, q.b - q.a + 1, ...q.L); for (let k = 0; k < 3; k++) for (let i = 1; i < P.length - 1; i++) { V.copy(P[i - 1]).add(P[i + 1]).multiplyScalar(.5); W.copy(P[i]).lerp(V, .5); if (G.world.sd(W.x, W.y, W.z) > R0) P[i].copy(W); }
    way = P; len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1])); me = 0; next = 0; R.length = len[len.length - 1]; R.turns = put.length;
  }
  const at = (s, o) => { s = clamp(s, 0, len[len.length - 1]); let a = 0, b = len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] <= s) a = m; else b = m; } return o.lerpVectors(way[a], way[b], clamp((s - len[a]) / (len[b] - len[a] || 1))); };
  // how far along the road one is. It crosses itself, so what counts is the stretch one was on, unless that is far away
  const where = p => { let b = 1e9, s = me; for (let i = 0; i < way.length; i++) { const d = way[i].distanceTo(p) + (Math.abs(len[i] - me) > 45 ? 26 : 0); if (d < b) { b = d; s = len[i]; } } me = s; return b; };
  // The rings hang on it evenly, where there is room for them, and turned the way one flies
  function lay() {
    R.rings = []; R.taken = 0; if (!(G.director.fallLen > 60)) { way = []; return; } road(); const L = R.length, s0 = 26, s1 = L - 16; for (let i = 0; i < RINGS; i++) { const s = s0 + (s1 - s0) * i / (RINGS - 1), p = at(s, new THREE.Vector3()), d = at(s + 5, W).clone().sub(at(s - 5, V)).normalize(); if (d.lengthSq() < .5) d.set(0, 0, 1); for (let t = 0; t < 5; t++) { const q = G.world.sd(p.x, p.y, p.z); if (q > R0 + 1.4) break; G.world.normal(p, A); A.addScaledVector(d, -A.dot(d)); p.addScaledVector(A, Math.min(1.2, (R0 + 1.4 - q) * .5)); } const r = clamp(G.world.sd(p.x, p.y, p.z) - .8, 3.6, R0), q = new THREE.Quaternion().setFromUnitVectors(Z, d); R.rings.push({ p, d, r, q, s, t: 0, hit: false, up: 0, side: 1, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r, r)), seed: (i * .381) % 1 }); }
    const P = G.player.pos; for (const o of R.rings) o.side = V.subVectors(P, o.p).dot(o.d);
  }
  G.events.on('fall-start', () => { want = !!R.level && wants(R.level); if (want) { R.on = true; turned = new Set(); last = null; lay(); held = G.time; } });
  R.load = level => { R.level = level; R.on = false; want = false; if (wants(level)) { if (!mesh) build(); E.load(level); } };
  const seasonAt = o => { let b = null, bd = 1e9; for (const r of E.rooms) { const d = outside(r.z, o.p.x, o.p.y, o.p.z); if (d < bd) { bd = d; b = r; } } return b ? b.q.k : 3; };
  function take(o) {
    o.hit = true; o.t = 1e-3; const n = R.taken++, P = G.player, k = seasonAt(o); G.director.addScore(200, o.p, 'Leaves'); P.boost = Math.min(1, P.boost + .08); P.refuel(12); G.audio.play('climb-note', { gain: .7, rate: Math.pow(2, (NOTE[n % 5] + 12 * (Math.floor(n / 5) % 2)) / 12) }); G.fx.burst(o.p, C.copy(TINT[k]), calm() ? 8 : 20, 10, { size: .07, life: 1.2 }); if (!calm()) gfx.shock(o.p, 12, .014, .45); G.events.emit('ride-ring', { n: R.taken, of: RINGS }); if (R.taken === RINGS) { G.director.addScore(2400, o.p, 'Every leaf'); G.audio.play('siege-done', { gain: .6 }); }
  }
  R.update = dt => {
    if (R.level && wants(R.level) && !(R.level.spec.twist === 'year')) E.update(dt); if (!R.on) return; const D = G.director, P = G.player; if (D.phase !== 'fall') { R.on = false; return; } if (dt <= 0) return;
    P.invuln = Math.max(P.invuln, .4); // nothing on this road can hurt
    if (!way.length) { P.slow = 1; return; } const off = where(P.pos); at(me + 12, A).sub(P.pos); const l = A.length(); if (l > 1) A.multiplyScalar(1 / l); const on = P.vel.dot(A); P.slow = P.boosting ? 1 : WIND; // no hurry: the ship drifts as leaves do, unless one wants to be home
    // the next ring is what the lights point at, as long as one is on the road
    while (next < RINGS && R.rings[next].s < me - 3) next++; const go = off < 30 && R.rings[next]; if (go) { D.objective.pos.copy(go.p).addScaledVector(go.d, 3); D.objective.text = 'Follow the wreaths. There is no hurry'; }
    if (!windL) windL = G.audio.loop('climb-wind', { gain: 0 }); windL.set({ gain: .12 + .25 * clamp(on / 40) }); if (on > -2 && off < 22) P.vel.addScaledVector(A, 1.6 * 2.35 * dt);
    // each room begins to turn as you come to its door, from where you come in
    for (const r of E.rooms) { if (turned.has(r.id)) continue; const o = outside(r.z, P.pos.x, P.pos.y, P.pos.z); if (o > 7 || o < -3 && !last && r.z.role !== 'warden') continue; turned.add(r.id); if (r.z.role === 'warden' && G.time - held < 2) { turned.delete(r.id); continue; } last = r; V.copy(P.pos).addScaledVector(P.vel, .25); E.turn(r.id, null, { from: V }); }
    for (const o of R.rings) { o.up = Math.min(1, o.up + dt * (G.time - held > o.s * .012 ? 1.2 : 0)); if (o.t > 0) { o.t = Math.min(1, o.t + dt / 1.4); continue; } V.subVectors(P.pos, o.p); const side = V.dot(o.d); if (side >= 0 !== o.side >= 0) { V.addScaledVector(o.d, -side); if (V.length() < o.r + .9 && Math.abs(side) < 6) take(o); } o.side = side; }
  };
  gfx.preRender.push(() => {
    if (!mesh) return; if (!R.on || G.level !== R.level) { mesh.count = 0; mesh.visible = false; return; } let n = 0; const e = gfx.camera.position; for (const o of R.rings) { if (o.t >= 1 || o.up <= 0 || o.p.distanceTo(e) > 190 || !inView(o.p, o.r * (1 + o.t))) continue; const k = seasonAt(o); mesh.setMatrixAt(n, o.m); I.setXYZW(n, k, o.t, o.up, o.seed); n++; const d = o.p.distanceTo(e); if (d < 70) gfx.addLight(o.p, TINT[k], (20 + 90 * o.t * (1 - o.t)) * o.up * clamp((70 - d) / 20), 11); } mesh.count = n; mesh.visible = n > 0; if (n) mesh.instanceMatrix.needsUpdate = I.needsUpdate = true;
  });
  R.reset = () => { R.on = false; R.level = null; R.rings = []; way = []; len = []; R.taken = 0; want = false; last = turned = null; windL?.stop?.(.3); windL = null; if (mesh) { mesh.count = 0; mesh.visible = false; } E.reset(); };
  return R;
}
