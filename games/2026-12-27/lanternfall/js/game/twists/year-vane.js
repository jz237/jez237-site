// The vanes of the year: a ring of four pictures (flake, blossom, sun, leaf) on a post, and a pointer. One draw for all of them. Where they may stand is decided here too.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, rng } from '../../core/noise.js';
import { Mesher, at, box, ball, torus, rod, lathe, sheet } from '../warden-kit.js';
import { inView } from '../../world/props-batch.js';
import { shorter } from '../../world/coarse.js'; import { say, SHUT } from '../signs-say.js';
const VANE = say('fire', 'Turns the season', { who: 'task' });
const TAU = Math.PI * 2, V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
// The light of each season, for whoever paints with it
export const TINT = [[.50, .78, 1], [1, .50, .72], [1, .76, .22], [1, .34, .08]].map(c => new THREE.Color(...c));
export const RADIUS = 2.6, DROP = 3.75, MOST = 14; // ring; from its middle to the top of the post
const BRASS = 0, POST = 1, ARM = 2, TIP = 3, PICTURE = 4, FIELD = 5;
function geometry() {
  const m = new Mesher(), R = RADIUS; m.add(torus(R, .15, 8, 56), BRASS, 1); m.add(torus(R - .62, .045, 5, 48), BRASS, 0); m.add(torus(.44, .07, 6, 24), BRASS, 0); m.add(ball(.24, 12, 8), BRASS, 0);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; m.add(rod([Math.cos(a) * .44, Math.sin(a) * .44, 0], [Math.cos(a) * (R - .1), Math.sin(a) * (R - .1), 0], .035, .028, 5), BRASS, 0); } // spokes
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 2 - k * Math.PI / 2, x = Math.cos(a) * R, y = Math.sin(a) * R, on = (g, q = null) => { if (q) g.applyMatrix4(q); m.add(g, PICTURE, k, at(x, y, 0, 0, 0, 0, 1.28, 1.28, 1.2)); };
    m.add(new THREE.CylinderGeometry(1.02, 1.02, .16, 28).rotateX(Math.PI / 2), FIELD, k, at(x, y, 0)); m.add(torus(1.05, .11, 8, 32), BRASS, 1, at(x, y, 0)); for (let j = 0; j < 12; j++) { const b = j / 12 * TAU; m.add(ball(.045, 6, 4), BRASS, 0, at(x + Math.cos(b) * 1.20, y + Math.sin(b) * 1.20, 0)); }
    if (k === 0) { for (let j = 0; j < 6; j++) { const b = j / 6 * TAU, q = at(0, 0, 0, 0, 0, b); on(box(.075, .62, .30).translate(0, .31, 0), q); for (const s of [-1, 1]) for (const h of [.30, .46]) on(box(.055, .22 - h * .16, .27).translate(0, .09, 0), q.clone().multiply(at(0, h, 0, 0, 0, s * .95))); } on(new THREE.CylinderGeometry(.13, .13, .32, 6).rotateX(Math.PI / 2)); }
    if (k === 1) { for (let j = 0; j < 5; j++) { const b = j / 5 * TAU; on(ball(.25, 10, 7), at(Math.sin(b) * .335, Math.cos(b) * .335, 0, 0, 0, -b, .92, 1.12, .62)); } on(ball(.15, 10, 7), at(0, 0, 0, 0, 0, 0, 1, 1, 1.4)); }
    if (k === 2) { on(ball(.29, 14, 9), at(0, 0, 0, 0, 0, 0, 1, 1, .72)); for (let j = 0; j < 12; j++) on(new THREE.ConeGeometry(.075, j % 2 ? .22 : .32, 4).translate(0, (j % 2 ? .22 : .32) / 2 + .33, 0), at(0, 0, 0, 0, 0, j / 12 * TAU, 1, 1, 1.9)); }
    if (k === 3) { for (const s of [-1, 1]) on(sheet((u, v) => { const w = Math.sin(Math.pow(v, .8) * Math.PI) * (.34 + .07 * Math.sin(v * 21)); return [(u - .5) * 2 * w, v * 1.16 - .56, s * (.17 - Math.abs(u - .5) * .16)]; }, 6, 14, s), at(0, 0, 0, 0, 0, -.5)); on(rod([0, -.72, 0], [0, .55, 0], .032, .012, 5), at(0, 0, .0, 0, 0, -.5, 1, 1, 6)); }
  }
  // the pointer: a feathered arrow with a lamp for a point, turning about the middle
  const arrow = s => sheet((u, v) => [(u - .5) * 2 * .52 * (1 - v), .84 + v * .74 - .22 * (1 - Math.abs(u - .5) * 2) * (1 - v), s * (.13 - Math.abs(u - .5) * .20)], 4, 3, s); m.add(rod([0, -1.28, 0], [0, 1.1, 0], .10, .085, 8), ARM, 0); for (const s of [-1, 1]) m.add(arrow(s), ARM, 1, at(0, 0, s * .14)); m.add(ball(.17, 12, 8), TIP, 1, at(0, .74, .0, 0, 0, 0, 1, 1.5, 1)); m.add(torus(.21, .04, 5, 20), ARM, 0, at(0, .74, 0, Math.PI / 2)); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) m.add(box(.44 - j * .03, .075, .05), ARM, 1, at(s * .19, -1.18 + j * .16, 0, 0, 0, s * .75)); m.add(ball(.10, 8, 6), TIP, .5, at(0, 0, .26)); m.add(ball(.10, 8, 6), TIP, .5, at(0, 0, -.26));
  // the post: y counts from its far end, q says how far along it a corner lies. It wears a twist of ribbon and a collar
  m.add(new THREE.CylinderGeometry(.17, .24, 1, 10, 6).translate(0, .5, 0), POST, 1); for (const s of [-1, 1]) m.add(rod([s * 1.15, 1.72, 0], [0, -.05, 0], .06, .08, 6), POST, 0); m.add(torus(.30, .09, 6, 20), POST, 0, at(0, .02, 0, Math.PI / 2)); m.add(lathe([[1.05, -.25], [1.0, .02], [.72, .16], [.48, .22], [.30, .55], [.22, .62]], 12), POST, 2); m.add(torus(.33, .07, 6, 20), POST, 2, at(0, .66, 0, Math.PI / 2)); return m.build();
}
function material(gfx) {
  return gfx.gMaterial({
    name: 'year-vane', side: THREE.DoubleSide, attributes: 'in vec2 aK; in vec4 aI,aJ;', varyings: 'vec2 vK; vec4 vI; vec3 vL;', uniformsGLSL: 'uniform vec3 uT[4];', uniforms: { uT: { value: TINT.map(c => new THREE.Vector3(c.r, c.g, c.b)) } },
    // aI: angle of the pointer, season, length of the post, which way it goes (-1 down). aJ: how ready it is, how lately it was struck, sway
    vertex: /* glsl */`
vK=aK; vI=vec4(aI.y,aJ.x,aJ.y,aJ.z); vL=pos; float k=aK.x;
if(k>1.5&&k<3.5){float c=cos(aI.x),e=sin(aI.x);pos.xy=vec2(pos.x*c+pos.y*e,pos.y*c-pos.x*e);nrm.xy=vec2(nrm.x*c+nrm.y*e,nrm.y*c-nrm.x*e);}
if(k>.5&&k<1.5){float L=aI.z;if(aK.y<.5)pos.y=-${DROP}+pos.y;else if(aK.y<1.5){float y=pos.y;pos.y=-${DROP}-(1.-y)*L;vL.y=y*L;}else pos.y=-${DROP}-L+pos.y;if(aI.w>0.){pos.y=-pos.y;nrm.y=-nrm.y;}}`,
    surface: /* glsl */`
vec3 n=s.normal,p=vL;float k=vK.x,g=vnoise(p*2.3+vSeed*9.),f=vnoise(p*9.),now=1.-smoothstep(.2,.8,abs(vI.x-vK.y));vec3 cur=mix(uT[int(vI.x+.5)],vec3(1.),.10);
if(k<.5||k>1.5&&k<2.5){float w=smoothstep(.35,.7,g+(f-.5)*.4+.2);s.albedo=mix(vec3(.16,.14,.08),vec3(.90,.62,.24),w);s.metal=.35+.6*w;s.rough=mix(.6,.24,w)+.08*f;s.normal=normalize(n+(vec3(f,vnoise(p*9.+4.),vnoise(p*9.+8.))-.5)*.12);if(k>1.5){s.albedo=mix(vec3(.05,.03,.06),vec3(.62,.07,.05),step(.5,vK.y));s.metal=.1;s.rough=.25;s.emissive+=cur*(.12+.30*vI.y)*step(.5,vK.y);}s.emissive+=cur*vI.z*.35;}
else if(k<1.5){float gr=vnoise(vec3(p.x*9.,p.y*1.1,p.z*9.)),rib=smoothstep(.42,.5,abs(fract(p.y*.62+atan(p.z,p.x)/6.28318)-.5));bool wood=vK.y>.5&&vK.y<1.5;s.albedo=wood?mix(mix(vec3(.13,.085,.05),vec3(.34,.24,.15),gr),vec3(.42,.10,.07),rib*.85):mix(vec3(.10,.10,.11),vec3(.70,.50,.22),smoothstep(.4,.7,g+.25));s.metal=wood?0.:.6;s.rough=wood?.72:.40;s.normal=normalize(n+(vec3(gr,f,vnoise(p*7.+2.))-.5)*.22);}
else if(k<3.5){s.albedo=vec3(.2);s.rough=.2;s.emissive+=cur*(1.6+3.6*vI.y+4.*vI.z)*vK.y*(.8+.35*uBeat);}
else if(k<4.5){vec3 c=uT[int(vK.y+.5)];s.albedo=mix(mix(c*.4,vec3(.62,.54,.38),.45)*.55,c*.8+.1,now);s.rough=.34;s.metal=.25*(1.-now);s.emissive+=mix(c,vec3(1.),.25)*now*(2.6+1.4*uBeat+5.*vI.z)*(.55+.45*sat(dot(n,V)));}
else{vec3 c=uT[int(vK.y+.5)];float r=length(p.xy-vec2(0.));s.albedo=mix(vec3(.035,.045,.075),c*c*.16+.01,.5);s.rough=.14;s.emissive+=c*c*now*(.38+.22*uBeat+.8*vI.z);s.emissive+=c*.012;}` });
}
export function createVanes(G) {
  const gfx = G.gfx, L = []; let mesh = null, near = null, solidOn = false;
  // Two copies of the same shape: the whole one, and a plainer one for vanes farther off than 36 m
  let far = null; const FAR = 36, FM = new THREE.Matrix4(), FS = new THREE.Vector3();
  function build() {
    const g = geometry(), mat = material(gfx), make = q => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); q.setAttribute('aI', a); q.setAttribute('aJ', b); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); const m = new THREE.InstancedMesh(q, mat, MOST); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.keep = true; gfx.gScene.add(m); return { m, I: a, J: b, n: 0 }; };
    const q = shorter(g, .30); near = make(g); far = q ? make(q) : near; mesh = near.m;
  }
  // Solid: the post, and the ring as a wheel one cannot fly through
  const solid = (p, r, v) => {
    for (const o of L) { const dx = p.x - o.pos.x, dy = p.y - o.pos.y, dz = p.z - o.pos.z; if (dx * dx + dz * dz > (RADIUS + 1.2 + r) ** 2) continue; let nx = 0, ny = 0, nz = 0, d = 1e9, R = 0; const e = dy * o.sign, h = clamp(e, DROP, DROP + o.len); // along the post
      { const y = dy - h * o.sign, q = Math.hypot(dx, y, dz); if (q < d) { d = q; nx = dx; ny = y; nz = dz; R = .32; } }
      { const z = dx * o.dir.x + dz * o.dir.z, x = dx * o.dir.z - dz * o.dir.x, q = Math.hypot(x, dy), c = Math.min(1, (RADIUS + .7) / (q || 1)), ax = x - x * c, ay = dy - dy * c, l = Math.hypot(ax, ay, z); if (l - .3 < d - R) { d = l; R = .3; nx = ax * o.dir.z + z * o.dir.x; nz = -ax * o.dir.x + z * o.dir.z; ny = ay; } }
      const deep = R + r - d; if (deep <= 0 || d < 1e-4) continue; nx /= d; ny /= d; nz /= d; p.x += nx * deep; p.y += ny * deep; p.z += nz * deep; const k = v.x * nx + v.y * ny + v.z * nz; if (k < 0) { v.x -= nx * k * 1.2; v.y -= ny * k * 1.2; v.z -= nz * k * 1.2; } }
  };
  const api = {
    list: L, TINT,
    // pos: the middle of the ring. dir: level, the way it faces. foot: where the post ends. onHit(vane, point) when it is shot, and it gives back 'worked' or 'absorb'. rests(vane): would a shot do nothing now? It makes the sign. byHand: a thumb on the glass does not fire at it by itself (ui/touch.js), the pilot chooses
    hang({ pos, dir, foot, zone, k = 0, onHit, rests }) {
      if (!mesh) build(); if (L.length >= MOST) return null; const o = { pos: pos.clone(), dir: dir.clone().setY(0).normalize(), len: Math.max(.6, Math.abs(foot.y - pos.y) - DROP), sign: foot.y > pos.y ? 1 : -1, zone, k, turn: k, vel: 0, ready: 1, struck: 0, last: -99, m: new THREE.Matrix4(), t: null };
      N.crossVectors(UP, o.dir).normalize(); o.m.makeBasis(N, UP, o.dir).setPosition(o.pos); o.t = { pos: o.pos, radius: RADIUS + .75, alive: true, kind: 'prop', vane: o, byHand: true, says: () => (rests ? rests(o) : G.time - o.last < 5) ? SHUT : VANE, hit: (n, at) => { const was = o.last; return onHit?.(o, at) || (o.last !== was ? 'worked' : 'absorb'); } }; L.push(o); G.targets.push(o.t); if (!solidOn) { solidOn = true; G.colliders.push(solid); } return o;
    },
    // Takes the vane to season k; the pointer always goes round with the sun
    point(o, k) { const now = ((Math.round(o.turn) % 4) + 4) % 4; o.turn = Math.round(o.turn) + ((k - now + 4) % 4 || 0); o.k = k; },
    draw(dt, time) {
      if (!mesh) return; near.n = far.n = 0; for (const o of L) {
        const to = o.turn; o.at ??= to; if (dt > 0) { o.vel += ((to - o.at) * 90 - o.vel * 9) * Math.min(dt, .03); o.at += o.vel * Math.min(dt, .03); } o.struck = Math.max(0, o.struck - dt * 1.5); o.ready = damp(o.ready, time - o.last > 5 ? 1 : 0, 6, dt); if (!inView(o.pos, RADIUS + 1.4 + o.len)) continue;
        const c = TINT[o.k], d = o.pos.distanceTo(gfx.camera.position), D = d > FAR ? far : near, I = D.I, J = D.J, n = D.n++, e = n * 4; { const k = 1 + .4 * clamp((d - FAR) / 40); D.m.setMatrixAt(n, FM.copy(o.m).scale(FS.set(k, k, k))); } /* far away it stands a little larger than it is, so that it can be read */ I.array[e] = o.at * Math.PI / 2; I.array[e + 1] = o.k; I.array[e + 2] = o.len; I.array[e + 3] = o.sign; J.array[e] = o.ready; J.array[e + 1] = o.struck; if (d < 120) { V.copy(o.pos).addScaledVector(o.dir, 4.2); V.y += o.sign; gfx.addLight(V, c, (14 + 12 * o.ready + 160 * o.struck) * clamp((120 - d) / 30), 13 + 10 * o.struck); }
      } for (let i = 0; i < 2; i++) { const D = i ? far : near; D.m.count = D.n; D.m.visible = D.n > 0; if (D.n) D.m.instanceMatrix.needsUpdate = D.I.needsUpdate = D.J.needsUpdate = true; }
    },
    clear() { for (const o of L) { o.t.alive = false; const i = G.targets.indexOf(o.t); if (i >= 0) G.targets.splice(i, 1); } L.length = 0; const i = G.colliders.indexOf(solid); if (i >= 0) G.colliders.splice(i, 1); solidOn = false; if (mesh) { near.m.count = far.m.count = 0; near.m.visible = far.m.visible = false; } }
  }; return api;
}
// ---------- where a vane may stand ----------
// A place on the floor (or, if there is none, under the roof) well off every way through, clear of whatever the room is remembered by, that can be seen from as many of the ways in as possible
export function seat(G, level, z, lines, keep, rnd) {
  const P = G.world.points, c = new THREE.Vector3(...z.pos), all = []; const line = p => { let b = 1e9; for (const [q, w] of lines) { V.subVectors(w, q); const L = V.lengthSq() || 1, t = clamp(W.subVectors(p, q).dot(V) / L), d = Math.hypot(p.x - q.x - V.x * t, p.y - q.y - V.y * t, p.z - q.z - V.z * t); if (d < b) b = d; } return b; }, near = lines.flatMap(([a, b]) => [a, b]).filter(p => p.distanceTo(c) < z.r * 1.15);
  for (let i = 0; i < P.length; i += 8) { const x = (P[i] - c.x) / z.rad[0], y = (P[i + 1] - c.y) / z.rad[1], w = (P[i + 2] - c.z) / z.rad[2]; if (x * x + y * y + w * w < 1.5 && Math.abs(P[i + 4]) > .55) all.push(i); }
  let best = null, bs = -1e9; const foot = new THREE.Vector3(), top = new THREE.Vector3(), mid = new THREE.Vector3(), liquid = level.liquid;
  for (let n = 0; n < 260 && all.length; n++) {
    const i = all[Math.floor(rnd() * all.length)], sign = P[i + 4] > 0 ? -1 : 1; foot.set(P[i], P[i + 1], P[i + 2]); if (liquid && foot.y < liquid.y + 1) continue; const len = 1.6 + rnd() * 6.5; top.copy(foot); top.y -= sign * (len + DROP); const L = line(top); if (L < 7.2 + RADIUS) continue; mid.copy(foot).lerp(top, .45); if (line(mid) < 7.6 || line(foot) < 7) continue;
    if (keep.some(([q, d]) => top.distanceTo(q) < d + 3 || foot.distanceTo(q) < d + 1)) continue; if (G.world.air(top.x, top.y, top.z) < RADIUS + 1.5 || G.world.air(mid.x, mid.y, mid.z) < .8) continue; let ok = true; for (const e of level.edges) if (e.pts.some(p => Math.hypot(p[0] - top.x, p[1] - top.y, p[2] - top.z) < 8)) { ok = false; break; } if (!ok) continue;
    let seen = 0; for (const q of near) if (G.world.clear(q, top, 0, true)) seen++; const share = near.length ? seen / near.length : .5, s = share * 40 - Math.abs(L - 15) * .55 - (sign > 0 ? 9 : 0) - top.distanceTo(c) * .12; if (s > bs && share > .15) { bs = s; best = { foot: foot.clone(), pos: top.clone(), line: L, seen: share }; }
  }
  if (!best) return null; let to = c, bd = 1e9; for (const q of near) { const d = q.distanceTo(best.pos); if (d < bd && d > 5) { bd = d; to = q; } } best.dir = new THREE.Vector3().subVectors(to, best.pos).lerp(W.subVectors(c, best.pos), .4).setY(0); if (best.dir.lengthSq() < .1) best.dir.set(1, 0, 0); best.dir.normalize(); return best;
}
