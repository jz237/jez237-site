// What gives light in the Covered House: one standard lamp in each room, bagged, that a ring of sound lights for good, and the thin line of lamplight round every door. The furniture under the sheets is made here as well, for it is turned from the same wood.
// createLamps(G, cloth) -> { list, load(level), update(dt), reset(), light(lamp, soft) }: soft lights without a sound (the way home)
// A lamp: { pos foot, head, room, s size, lit 0..1, on }. chair(), clock(), wares(gfx): shapes and stuff for hearing-cloth.js; front is +z, the floor is y 0
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, smooth, rng } from '../../core/noise.js';
import { outside } from '../../world/zones.js'; import { inView } from '../../world/props-batch.js'; import { freeStand } from '../sites/kit2.js';
import { Mesher, lathe, tube, torus, ball, sheet, at } from '../warden-kit.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), TAU = Math.PI * 2, { sin, cos, abs, sign, pow, PI } = Math;
export const WOOD = 0, STUFF = 1, BRASS = 2, DIAL = 3, SHADE = 4, GOLD = 5, BULB = 6; const MAX = 12, KEEP = 14, LAMPLIGHT = new THREE.Color(1, .74, .40);
// A cushion: a ball pulled towards a box. e: 1 a ball, .3 nearly a box
export function pillow(x, y, z, a, b, c, e = .38, nu = 14, nv = 9, bow = 0) { const p = (v, k) => sign(v) * pow(abs(v), k); return sheet((u, v) => { const t = u * TAU, f = (v - .5) * PI, cf = p(cos(f), e), X = p(cos(t), e) * cf; return [x + a * X, y + b * p(sin(f), e), z - c * p(sin(t), e) * cf + bow * X * X]; }, nu, nv, 1); }
export function chair() {
  const m = new Mesher(), leg = [[0, 0], [.10, 0], [.12, .06], [.07, .16], [.13, .30], [.15, .42], [.09, .52]];
  m.add(pillow(0, .82, .05, 1.28, .32, 1.14, .30, 16, 7), STUFF, 0); m.add(pillow(0, 1.26, .18, 1.02, .24, 1.05, .45, 16, 7), STUFF, 1); // frame and seat cushion
  m.add(sheet((u, v) => { const t = u * TAU, f = (v - .5) * PI, q = (a, k) => sign(a) * pow(abs(a), k), c = q(cos(f), .35), x = q(cos(t), .4) * c, y = q(sin(f), .5), up = (y + 1) / 2; return [x * (1.08 + .10 * up), 1.0 + up * (2.35 + .16 * cos(x * 1.5)), -1.02 - up * .30 - q(sin(t), .5) * c * (.24 + .05 * sin(up * PI))]; }, 18, 12, 1), STUFF, 2);
  for (const s of [-1, 1]) { m.add(sheet((u, v) => { const t = u * TAU, f = (v - .5) * PI, q = (a, k) => sign(a) * pow(abs(a), k), c = q(cos(f), .5), z = q(sin(t), .6) * c, up = q(sin(f), .6); return [s * (1.15 + .05 * up) + q(cos(t), .6) * c * .13, 2.35 + up * .86, -.72 - .12 * up - z * (.48 - .12 * up)]; }, 10, 8, 1), STUFF, 2); // the wings
    m.add(pillow(s * 1.24, 1.30, .08, .22, .58, 1.10, .35, 12, 7), STUFF, 0); m.add(new THREE.CylinderGeometry(.30, .30, 2.1, 12, 1).rotateX(PI / 2).translate(s * 1.27, 1.82, .10), STUFF, 0); m.add(torus(.21, .035, 5, 16).translate(s * 1.27, 1.82, 1.16), WOOD, .6); m.add(ball(.09, 8, 6).translate(s * 1.27, 1.82, 1.17), BRASS); }
  for (const x of [-1, 1]) for (const z of [-.95, .95]) m.add(lathe(leg, 9).translate(x, 0, z), WOOD, .5);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j % 2 ? 1 : 0); i++) { const x = (i - (j % 2 ? .5 : 1)) * .58, up = .30 + j * .24; m.add(ball(.055, 6, 4).translate(x, 1.0 + up * 2.4, -.72 - up * .30 + .02), BRASS); }
  m.add(tube([[-1.02, 1.5, .1], [-1.0, 1.5, 1.05], [0, 1.52, 1.22], [1.0, 1.5, 1.05], [1.02, 1.5, .1]], .035, 20, 5), WOOD, .3); return m.build();
}
export function clock() {
  const m = new Mesher(); m.add(pillow(0, .22, 0, .98, .22, .66, .22, 12, 5), WOOD, .3); m.add(pillow(0, 1.0, 0, .84, .66, .54, .18, 12, 6), WOOD, .5); m.add(pillow(0, 2.98, -.02, .62, 1.42, .42, .16, 12, 7), WOOD, .4); m.add(pillow(0, 1.70, 0, .90, .10, .60, .3, 12, 5), WOOD, .8); m.add(pillow(0, 4.40, 0, .90, .10, .60, .3, 12, 5), WOOD, .8);
  // the hood: a box with an arch, two little pillars and three finials
  m.add(sheet((u, v) => { const a = (u * 1.36 - .18) * PI, x = u < .13 || u > .87 ? sign(.5 - u) * .84 : cos(a) * .84, y = u < .13 ? 4.45 + u / .13 * .9 : u > .87 ? 4.45 + (1 - u) / .13 * .9 : 5.35 + sin(Math.max(0, Math.min(PI, a))) * .55; return [x, y, .52 - v * 1.04]; }, 26, 2, 1), WOOD, .4);
  m.add(sheet((u, v) => { const x = (u * 2 - 1) * .84, t = 5.35 + Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)) * .55; return [x, 4.45 + v * (t - 4.45), .50]; }, 18, 3, 1), WOOD, .7); m.add(sheet((u, v) => [Math.cos(u * TAU) * v * .60, 5.16 + Math.sin(u * TAU) * v * .60, .535], 32, 3, 1), DIAL); m.add(torus(.61, .045, 6, 32).translate(0, 5.16, .54), BRASS);
  for (const s of [-1, 1]) { m.add(lathe([[.09, 0], [.07, .1], [.055, .5], [.07, .9], [.10, 1.0]], 8).translate(s * .78, 4.50, .56), BRASS); m.add(lathe([[.05, 0], [.12, .10], [.05, .2], [.11, .34], [0, .62]], 9).translate(s * .74, 5.42, .30), BRASS); } m.add(lathe([[.05, 0], [.14, .12], [.05, .24], [.13, .42], [0, .80]], 10).translate(0, 5.86, .20), BRASS);
  m.add(sheet((u, v) => [(u * 2 - 1) * .34, 2.0 + v * 1.95 + (v > .8 ? .1 * (1 - (u * 2 - 1) ** 2) : 0), .425], 6, 6, 1), DIAL, 1); m.add(sheet((u, v) => [cos(u * TAU) * v * .22, 2.42 + sin(u * TAU) * v * .22, .47], 16, 2, 1), BRASS); m.add(tube([[-.36, 2.0, .43], [-.36, 3.95, .43], [0, 4.10, .43], [.36, 3.95, .43], [.36, 2.0, .43], [-.36, 2.0, .43]], .035, 30, 5), BRASS); return m.build();
}
// Standard lamp, seven and a half high: a dished foot, a turned stem, a pleated shade with a fringe, and a gold drop on a chain that says: here
function lamp() {
  const m = new Mesher(); for (let i = 0; i < 3; i++) m.add(ball(.16, 8, 6), BRASS, 0, at(cos(i * TAU / 3) * .72, .13, sin(i * TAU / 3) * .72)); m.add(lathe([[0, .20], [.86, .20], [.92, .28], [.80, .38], [.52, .44], [.30, .60], [.16, .86], [.12, 1.05]], 20), WOOD, .5);
  m.add(lathe([[.12, 1.05], [.20, 1.18], [.11, 1.34], [.13, 1.6], [.16, 2.1], [.12, 2.7], [.09, 2.9], [.22, 3.04], [.22, 3.14], [.09, 3.28], [.10, 3.6], [.13, 4.2], [.10, 4.9], [.07, 5.2], [.15, 5.32], [.06, 5.46], [.045, 5.9]], 10), WOOD, .7); m.add(torus(.17, .04, 5, 14).rotateX(PI / 2).translate(0, 1.18, 0), BRASS); m.add(torus(.24, .035, 5, 14).rotateX(PI / 2).translate(0, 3.09, 0), BRASS);
  const shade = (u, v) => { const a = u * TAU, pl = 1 + .035 * cos(a * 20), r = (1.52 - .92 * pow(v, .72)) * pl * (1 + .05 * abs(cos(a * 4)) * (1 - v)); return [cos(a) * r, 5.62 + 1.62 * v + .10 * abs(cos(a * 4)) * (1 - v), -sin(a) * r]; }; m.add(sheet(shade, 80, 6, 1), SHADE, 0);
  m.add(sheet((u, v) => { const a = u * TAU, r = 1.60 - .02 * v, t = u * 72, j = .5 + .5 * cos(t * TAU / 2); return [cos(a) * r, 5.72 + .10 * abs(cos(a * 4)) - v * (.30 + .10 * j), -sin(a) * r]; }, 72, 1, -1), SHADE, 1); m.add(lathe([[.60, 7.20], [.66, 7.27], [.60, 7.34], [.10, 7.38], [.06, 7.5], [.12, 7.6], [0, 7.8]], 16), BRASS); m.add(ball(.24, 10, 8).translate(0, 6.15, 0), BULB);
  m.add(tube([[.42, 5.75, .10], [.43, 5.0, .10], [.42, 4.55, .10]], .018, 6, 4), BRASS); m.add(lathe([[0, 4.05], [.10, 4.12], [.13, 4.24], [.07, 4.40], [.03, 4.56]], 9).translate(.42, 0, .10), GOLD); return m.build();
}
export function wares(gfx, lit) {
  return gfx.gMaterial({ name: lit ? 'house-lamp' : 'house-ware', side: THREE.DoubleSide, attributes: 'in vec2 aK;' + (lit ? 'in vec2 aLit;' : ''), varyings: 'vec2 vK; vec2 vL;', vertex: `vK=aK;vL=${lit ? 'aLit' : 'vec2(0.)'};`, surface: /* glsl */`
float k=vK.x,q=vK.y,die=vSeed; vec3 P=vObj; float g=vfbm(P*vec3(2.,.5,2.)+die*9.),f=vnoise(P*9.);
if(k<.5){float ring=.5+.5*sin((P.x*2.1+P.z*1.3+g*3.4)*7.+P.y*.6);s.albedo=mix(vec3(.052,.026,.016),vec3(.115,.050,.024),ring*.6+.3*g)*(.8+.5*q);s.rough=.26+.2*f;s.normal=normalize(s.normal+(vec3(f,vnoise(P*9.+5.),vnoise(P*9.+9.))-.5)*.05);}
else if(k<1.5){vec3 c=vCol;vec2 w=vec2(atan(P.z,P.x)*3.,P.y*2.2);float d=0.;{vec2 c2=vec2(P.x,P.y+P.z*.7)*1.55;vec2 i=floor(c2);vec2 h=fract(c2)-.5;float r=length(h*vec2(1.,.8)),a=atan(h.y,h.x);d=smoothstep(.36,.31,r+.06*sin(a*5.+i.x*2.));d-=.55*smoothstep(.16,.12,r);}s.albedo=mix(c,c*c*.30+vec3(.62,.50,.28)*.55,d*.55)*(.80+.35*g);s.rough=.80;s.sss=.2;float nv=sat(dot(s.normal,V));s.albedo+=c*.25*pow(1.-nv,3.);}
else if(k<2.5){s.albedo=mix(vec3(.86,.60,.22),vec3(.30,.22,.10),smoothstep(.5,.75,g+.2*f));s.metal=.9;s.rough=.24+.2*f;}
else if(k<3.5){if(q<.5){vec2 p=vec2(P.x,P.y-5.16)/.60;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(.70,.66,.54);float hr=abs(fract(a/6.28318*12.+.5)-.5)*2.;float nm=smoothstep(.70,.74,r)*smoothstep(.93,.90,r)*smoothstep(.30,.16,hr);nm=max(nm,smoothstep(.02,.0,abs(r-.62))*.6);float h1=smoothstep(.045,.02,abs(p.x*.5-p.y*.866*-.2+.02))*0.;vec2 A=vec2(.42,.60),B=vec2(-.44,.16);float t1=clamp(dot(p,A)/dot(A,A),0.,1.),t2=clamp(dot(p,B)/dot(B,B),0.,1.);h1=max(smoothstep(.045,.02,length(p-A*t1)),smoothstep(.055,.03,length(p-B*t2)));s.albedo=mix(c,vec3(.05,.05,.09),max(nm,h1));s.rough=.35;}else{s.albedo=vec3(.030,.028,.036);s.rough=.08;}}
else if(k<4.5){float on=vL.x;vec3 c=vCol;float up=sat((P.y-5.6)/1.6);s.albedo=q<.5?c*(.75+.4*g):vec3(.70,.55,.22);s.rough=.75;s.sss=.8;float a=atan(P.z,P.x),rib=.80+.20*cos(a*20.);if(q<.5)s.emissive+=mix(vec3(1.,.66,.30),c*1.6,.45)*on*(1.55*exp(-pow(abs(up-.30)*1.9,2.))+.18)*rib;else s.emissive+=vec3(1.,.62,.22)*on*.30;}
else if(k<5.5){float nv=sat(dot(s.normal,V));s.albedo=vec3(.95,.66,.22);s.metal=.4;s.rough=.25;s.emissive+=vec3(1.,.70,.26)*(1.1+.9*nv)*(1.+.25*sin(uTime*1.7+die*9.));}
else{s.albedo=vec3(.6,.55,.45);s.emissive+=vec3(1.,.78,.45)*vL.x*3.2;}` });
}
// ---- the lines round the doors ---- where a passage opens into a room its mouth is felt out with rays, and a thread of light is laid round it, brightest along the sill
function doors(G, level) {
  const p = [], t = [], u = [], ix = [], out = [], w = G.world, D = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), N = 30; let v0 = 0;
  for (const e of level.edges) for (const end of [e.a, e.b]) {
    const z = (level.zones || []).find(q => q.id === end); if (!z) continue; const L = end === e.a ? e.pts : e.pts.slice().reverse(); let hit = null; for (let i = 1; i < L.length && !hit; i++) { const a = L[i - 1], b = L[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))); for (let k = 1; k <= n; k++) { const s = k / n; V.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s); if (outside(z, V.x, V.y, V.z) > 1.2) { hit = V.clone(); D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); break; } } }
    if (!hit) continue; const other = (level.zones || []).some(q => q !== z && !q.between && outside(q, hit.x, hit.y, hit.z) < 0); if (other) continue;
    // the narrowest place within a few metres is the door
    let best = null, bw = 1e9; for (let k = 0; k <= 8; k += 2) { W.copy(hit).addScaledVector(D, k); if (w.sd(W.x, W.y, W.z) < 1) continue; X.crossVectors(UP, D); if (X.lengthSq() < .05) X.set(1, 0, 0); X.normalize(); Y.crossVectors(D, X).normalize(); const r = []; let sum = 0, bad = 0; for (let i = 0; i < N; i++) { const a = i / N * TAU; V.copy(X).multiplyScalar(cos(a)).addScaledVector(Y, sin(a)); const h = w.raycast(W, V, 26); if (h < 0) bad++; r.push(h < 0 ? 14 : Math.min(h, 16)); sum += r[i]; } if (bad > 6) continue; if (sum + k * 2 < bw) { bw = sum + k * 2; best = { c: W.clone(), r, X: X.clone(), Y: Y.clone() }; } }
    if (!best || bw / N > 13) continue; const R = best.r.map((x, i) => { const a = best.r[(i + N - 1) % N], b = best.r[(i + 1) % N]; return Math.max(1.5, Math.min(x, (a + b) / 2 + .8) - .22); }), P = R.map((r, i) => best.c.clone().addScaledVector(best.X, cos(i / N * TAU) * r).addScaledVector(best.Y, sin(i / N * TAU) * r));
    const o = v0; for (let i = 0; i <= N; i++) { const a = P[(i + N - 1) % N], b = P[i % N], c = P[(i + 1) % N], low = smooth(.2, -.75, sin(i / N * TAU)); V.subVectors(c, a).normalize(); for (const s of [-1, 1]) { p.push(b.x, b.y, b.z); t.push(V.x, V.y, V.z); u.push(s, .28 + .72 * low); v0++; } } for (let i = 0; i < N; i++) { const q = o + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } out.push({ pos: best.c, sill: P[Math.round(N * .75) % N], room: z });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(t, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return { g, out };
}
export function createLamps(G, cloth) {
  const gfx = G.gfx, list = [], seen = () => G.save.progress.seen; let mesh = null, aLit = null, door = null, level = null, todo = null, rnd = Math.random;
  const doorMat = () => gfx.fxMaterial({ name: 'door-line', vertexHead: 'float dW;', vertex: 'vec3 wp=(modelMatrix*vec4(pos,1.)).xyz,ev=uEye-wp;float dd=length(ev);dW=.24+dd*.0045;vec3 sd=normalize(cross(nrm,ev)+1e-5);pos+=sd*uv.x*dW+ev/max(dd,.01)*.25;vCol=vec3(uv.y,dW,dd);', uniforms: { uAll: 1 }, uniformsGLSL: 'uniform float uAll;',
    fragment: 'float x=abs(vUv.x),w=vCol.y,core=smoothstep(.16+.0011*vCol.z/w,.04,x),halo=pow(1.-x,3.);float k=vUv.y*uAll*smoothstep(150.,95.,vCol.z)*smoothstep(1.5,7.,vCol.z);float br=.86+.14*vnoise(vPos*.8+vec3(0.,uTime*.35,0.));c=vec4(vec3(1.,.70,.30)*(core*2.0+halo*.32)*k*br,0.);' });
  function build() {
    const g = lamp(); aLit = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2); aLit.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aLit', aLit); mesh = new THREE.InstancedMesh(g, wares(gfx, true), MAX); mesh.setColorAt(0, LAMPLIGHT); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.userData.keep = true; gfx.gScene.add(mesh);
  }
  const HUES = [.99, .09, .58, .36, .78, .13, .48, .95];
  function stand() { // one a frame, before anything else is set out
    if (!todo?.length) return; const z = todo.pop(), s = clamp(z.r / 30, .75, 1.25); const f = freeStand(G, level, z.id, 1.35 * s, { lane: 8, tall: 8.4 * s, near: [z.r * .30, Math.max(z.rad[0], z.rad[2]) * .92], not: cloth.list.map(q => ({ pos: q.at, r: q.R })) }); if (!f) return;
    const l = { pos: f.pos.clone(), head: f.pos.clone().setY(f.pos.y + 6.2 * s), yaw: f.yaw, room: z, s, on: false, lit: 0, tint: new THREE.Color().setHSL(HUES[z.i % HUES.length], .80, .34), bag: null }; list.push(l); l.bag = cloth.hang({ at: f.pos.clone(), yaw: f.yaw + .4, R: 1.62 * s, H: 8.0 * s, back: 7.0 * s, front: 6.9 * s, L: 5.6 * s, floor: 0, floorY: 0, room: z, lamp: true });
  }
  const T = {
    list, get doors() { return door?.userData.at || []; },
    light(l, soft) {
      if (l.on) return; l.on = true; l.soft = !!soft; cloth.drop(l.bag, true); if (soft) return; G.audio.play('lamp-lit', { pos: l.head, gain: .8 }); G.hear?.keep(l.head, KEEP); G.player.refuel(20); G.events.emit('lamp-lit', { pos: l.head, room: l.room.id });
      const s = seen(); if (s && !G.demo && !s['house-lamp']) { s['house-lamp'] = 1; G.events.emit('toast', { text: 'A lamp remembers you', sub: '', tone: 'info', time: 5 }); }
    },
    load(l) { T.reset(); level = l; if (!mesh) build(); rnd = rng((l.seed ^ 0x1a3b) >>> 0); void rnd; const S = l.start.pos; todo = (l.zones || []).filter(z => !z.between && z.role !== 'warden' && l.nodes[z.id]).sort((a, b) => Math.hypot(b.pos[0] - S[0], b.pos[2] - S[2]) - Math.hypot(a.pos[0] - S[0], a.pos[2] - S[2])).slice(-MAX); const d = doors(G, l); door = new THREE.Mesh(d.g, T.mat ||= doorMat()); door.frustumCulled = false; door.renderOrder = 2; door.userData.keep = true; door.userData.at = d.out; gfx.fScene.add(door); },
    get busy() { return !!todo?.length; },
    update(dt) {
      if (!level) return; stand(); const E = G.player.pos; for (const l of list) {
        if (!l.on && G.hear) { const o = G.hear.reach(l.head, 2 * l.s); if (o && o.tag !== 'machine' && o.tag !== 'home') T.light(l, G.twists?.current?.home?.on); }
        l.lit = damp(l.lit, l.on ? 1 : 0, l.soft ? .9 : 2.4, dt);
      }
    },
    reset() { list.length = 0; todo = null; level = null; if (mesh) { mesh.count = 0; mesh.visible = false; } if (door) { gfx.fScene.remove(door); door.geometry.dispose(); door = null; } }
  };
  gfx.preRender.push(() => {
    if (!mesh) return; if (!level || G.level !== level) { mesh.count = 0; mesh.visible = false; return; } const E = gfx.camera.position; let n = 0;
    for (const l of list) { const d = l.head.distanceTo(E); if (l.lit > .01 && d < 130) { const fl = .96 + .04 * sin(gfx.time * 9 + l.s * 40) * sin(gfx.time * 3.7); gfx.addLight(l.head, LAMPLIGHT, 95 * l.lit * fl * clamp((130 - d) / 25), 26 * l.s); } if (d > 140 || !inView(l.head, 7 * l.s)) continue; Q.setFromAxisAngle(UP, l.yaw); M.compose(l.pos, Q, V.setScalar(l.s)); mesh.setMatrixAt(n, M); mesh.setColorAt(n, l.tint); aLit.setXY(n, l.lit, 0); n++; }
    mesh.count = n; mesh.visible = n > 0; if (n) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = aLit.needsUpdate = true;
  });
  return T;
}
