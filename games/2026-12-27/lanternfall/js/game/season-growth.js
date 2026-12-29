// What grows on the rock in each season: pillows of snow and icicles, blossom, wheat, fallen leaves. Four shapes, four draws at the most, every copy on a point of the rock (world.points).
// Each shape has two bodies with the same triangles: one that stands (aB.x 0) and one that hangs (1). While a room turns, the ring that runs out from the vane decides for each copy whether the old year or the new one stands there.
// Made and driven by twists/year-engine.js.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, rng } from '../core/noise.js';
import { inView } from '../world/props-batch.js';
import { outside } from '../world/zones.js';
const TAU = Math.PI * 2, V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
export const ROOMS = 14; // as many rows as the table of rooms can have, and one to spare
// ---------- the shapes ----------
// v(standing place, hanging place, its two normals, uv, facts): facts = [what it is, how far from its root 0..1, dice, how freely it moves]
class Two {
  constructor() { this.p = []; this.q = []; this.n = []; this.m = []; this.u = []; this.k = []; this.i = []; }
  v(p, q, n, m, u, k) { this.p.push(...p); this.q.push(...q); this.n.push(...n); this.m.push(...m); this.u.push(...u); this.k.push(...k); return this.p.length / 3 - 1; }
  build() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('aQ', this.q, 3); f('aM', this.m, 3); f('aK', this.k, 4); g.setIndex(this.i); return g; }
  // one petal, leaf or blade folded along its middle: from its root c along d, w wide to both sides, the fold lifted along up. Given for both bodies
  fold(A, B, k) { const P = o => { const d = o.d, s = [d[1] * o.up[2] - d[2] * o.up[1], d[2] * o.up[0] - d[0] * o.up[2], d[0] * o.up[1] - d[1] * o.up[0]], l = Math.hypot(...s) || 1; for (let i = 0; i < 3; i++) s[i] /= l; const at = (a, b, c) => [0, 1, 2].map(i => o.c[i] + d[i] * o.l * a + s[i] * o.w * b + o.up[i] * o.w * c); return { p: [at(0, 0, 0), at(.48, 1, .34), at(1, 0, o.bend || 0), at(.48, -1, .34)], n: [o.up, [0, 1, 2].map(i => o.up[i] - s[i] * .5), o.up, [0, 1, 2].map(i => o.up[i] + s[i] * .5)] }; };
    const a = P(A), b = P(B), uv = [[.5, 0], [1, .48], [.5, 1], [0, .48]], j = uv.map((u, i) => this.v(a.p[i], b.p[i], a.n[i], b.n[i], u, [k[0], k[1] + (k[4] || 0) * u[1], k[2], k[3]])); this.i.push(j[0], j[1], j[2], j[0], j[2], j[3]); }
}
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// Three pillows of snow; hanging, three icicles
function winter() {
  const s = new Two(), r = rng(41), at = [[0, 0, 1], [.78, .42, .62], [-.55, .66, .5]], hang = [[0, 0, 1], [.34, .16, .62], [-.22, .30, .46]], F = 6;
  at.forEach(([x, z, k], i) => { const [hx, hz, hk] = hang[i], rows = [[1, -.10, .17, .12, .1], [.80, .20, .12, -.34, .4], [.40, .36, .06, -.86, .75]], id = r(), ring = rows.map(([R, y, hr, hy, t]) => Array.from({ length: F }, (_, j) => { const a = j / F * TAU + i, w = 1 + .16 * Math.sin(a * 2 + i * 2.1) + .08 * Math.sin(a * 3 + i); const c = Math.cos(a), e = Math.sin(a); return s.v([x + c * R * k * w, y * k, z + e * R * k * w], [hx + c * hr * hk, hy * hk * 1.5, hz - e * hr * hk], nrm([c * (1.1 - y), .35 + y * 2.6, e * (1.1 - y)]), nrm([c, -.12, -e]), [j / F, t], [0, t, id, 0]); }));
    const top = s.v([x + .06, .42 * k, z], [hx, -1.55 * hk, hz], [0, 1, 0], [0, -1, 0], [.5, 1], [0, 1, id, 0]); for (let q = 0; q < 2; q++) for (let j = 0; j < F; j++) { const a = ring[q][j], b = ring[q][(j + 1) % F], c = ring[q + 1][j], d = ring[q + 1][(j + 1) % F]; s.i.push(a, c, b, b, c, d); } for (let j = 0; j < F; j++) s.i.push(ring[2][j], top, ring[2][(j + 1) % F]); }); return s.build();
}
// A tuft of flowers over its own leaves; hanging, a spray like a falling wave of them
function spring() {
  const s = new Two(), r = rng(7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .6, d = nrm([Math.cos(a), .75 + r() * .7, Math.sin(a)]), h = i / 6; s.fold({ c: [0, -.06, 0], d, up: nrm([-Math.cos(a) * .8, 1, -Math.sin(a) * .8]), l: .62 + r() * .34, w: .13, bend: -.6 }, { c: [Math.cos(a) * .1, .05 - h * .5, Math.sin(a) * .1], d: nrm([Math.cos(a), -.5, Math.sin(a)]), up: nrm([Math.cos(a) * .4, 1, Math.sin(a) * .4]), l: .34, w: .13, bend: -.4 }, [1, .15, r(), .5, .7]); }
  for (let i = 0; i < 15; i++) { // each blossom one leaf-shaped pair of triangles, drawn as five petals
    const a = i * 2.4, q = Math.sqrt((i + .6) / 15), R = q * .82, y = .46 + (1 - q * q) * .52 + r() * .16, d0 = nrm([Math.cos(a) * q * .9, 1, Math.sin(a) * q * .9]), sz = .27 + .09 * r(), t = i / 14, y2 = -.10 - t * 1.75, R2 = .30 * (1 - t) + .05, a2 = i * 2.1, side = v => { const x = nrm([-v[2], 0, v[0] + .01]); return x; }, x0 = side(d0), d2 = nrm([Math.cos(a2), -.35, Math.sin(a2)]), x2 = side(d2), sz2 = sz * (1.05 - .5 * t);
    s.fold({ c: [Math.cos(a) * R - x0[0] * sz, y - x0[1] * sz, Math.sin(a) * R - x0[2] * sz], d: x0, up: d0, l: sz * 2, w: sz }, { c: [Math.cos(a2) * R2 - x2[0] * sz2, y2, Math.sin(a2) * R2 - x2[2] * sz2], d: x2, up: d2, l: sz2 * 2, w: sz2 }, [2, .35 + .65 * q, r(), .8 + .2 * t]); }
  return s.build();
}
// Wheat; hanging, bundles of it drying head down
function summer() {
  const s = new Two(), r = rng(19); for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + r() * .4, q = Math.sqrt((i + .5) / 15), R = q * .78, h = 1.35 + r() * .55 - q * .22, lean = [Math.cos(a) * q * .30, 1, Math.sin(a) * q * .30], d = nrm(lean), up = nrm([Math.cos(a + 1.57), .1, Math.sin(a + 1.57)]), c = [Math.cos(a) * R, -.08, Math.sin(a) * R], R2 = q * .20, c2 = [Math.cos(a) * R2, .10, Math.sin(a) * R2], d2 = nrm([Math.cos(a) * q * .55, -1, Math.sin(a) * q * .55]), k = r();
    s.fold({ c, d, up, l: h, w: .036, bend: 1 }, { c: c2, d: d2, up, l: h * .95, w: .03, bend: 1 }, [3, 0, k, 1, .8]); const e = [0, 1, 2].map(j => c[j] + d[j] * (h - .05)), e2 = [0, 1, 2].map(j => c2[j] + d2[j] * (h * .95 - .05)), nod = nrm([d[0] + Math.cos(a) * .5, .8, d[2] + Math.sin(a) * .5]), nod2 = nrm([d2[0] * 1.3, -1, d2[2] * 1.3]);
    s.fold({ c: e, d: nod, up, l: .56, w: .125, bend: .2 }, { c: e2, d: nod2, up, l: .52, w: .115, bend: .2 }, [4, .8, k, 1, .2]); } return s.build();
}
// A drift of fallen leaves; hanging, a red creeper that still holds on
function autumn() {
  const s = new Two(), r = rng(83); for (let i = 0; i < 26; i++) { const a = i * 2.4 + r(), q = Math.sqrt((i + .4) / 26), R = q * 1.12, up = nrm([r() - .5 + Math.cos(a) * .22 * q, .9, r() - .5 + Math.sin(a) * .22 * q]), b = a + r() * 5, d = nrm([Math.cos(b), (r() - .5) * .3, Math.sin(b)]), l = .36 + r() * .26, t = i / 25, st = i % 3, a2 = st * 2.1 + t * 1.6, x = Math.cos(a2) * (.12 + .40 * t), z = Math.sin(a2) * (.12 + .40 * t), y2 = .04 - t * 1.7, o = nrm([Math.cos(a2 + r() * 1.4 - .7), .25, Math.sin(a2 + r() * 1.4 - .7)]);
    s.fold({ c: [Math.cos(a) * R, .06 + (1 - q) * .28 + r() * .07, Math.sin(a) * R], d, up, l, w: l * .46, bend: .35 }, { c: [x, y2, z], d: nrm([o[0] * .7, -1, o[2] * .7]), up: o, l: l * .95, w: l * .44, bend: .3 }, [5, .3 + .7 * q, r(), .35 + .5 * t]); } return s.build();
}
const HEAD = 'uniform vec4 uRing[14]; uniform vec4 uTurn[14]; uniform vec4 uHand,uShip; uniform float uSeason;';
// How much of this season stands at the root of a copy: 1 where the room has come to it, 0 where it has gone, and between them the ring (or, in the ring of the Old Year, the hand of a clock)
const STAND = /* glsl */`
int rm=int(aG.x+.5); vec4 ring=uRing[rm],tr=uTurn[rm]; vec3 at=(M*vec4(0.,0.,0.,1.)).xyz; float hang=step(.5,aG.y); float d=distance(at,ring.xyz)+(aG.z-.5)*5.; float on=smoothstep(0.,7.,ring.w-d);
if(uHand.x>=0.&&abs(uHand.x-aG.x)<.5){float an=atan(at.z-ring.z,at.x-ring.x)-uHand.y;an=mod(an*uHand.w,6.28318);on=smoothstep(0.,.16,uHand.z-an-(aG.z-.5)*.1);}
float a=tr.x==tr.y?(tr.x==uSeason?1.:0.):tr.y==uSeason?on:tr.x==uSeason?1.-on:0.; float grow=a*aG.w; float over=tr.y==uSeason&&tr.x!=tr.y?1.+.22*sin(a*3.1416):1.;`;
const LOOKS = [
  // snow and ice
  { name: 'grown-snow', side: THREE.FrontSide, surface: /* glsl */`
float h=vK.y,f=vnoise(vPos*7.),g=vnoise(vPos*1.7);if(vG.y<.5){s.albedo=mix(vec3(.62,.70,.82),vec3(.86,.89,.94),smoothstep(.1,.7,h+g*.3));s.rough=.62+.2*f;s.sss=.7;s.normal=normalize(s.normal+(vec3(g,f,vnoise(vPos*7.+9.))-.5)*.34);vec3 c=h33(floor(vPos*9.));s.emissive+=vec3(.7,.85,1.)*step(.955,c.x)*pow(sat(dot(normalize(c-.5),V)),16.)*.8;}
else{float fr=pow(1.-sat(dot(s.normal,V)),2.);s.albedo=mix(vec3(.34,.52,.68),vec3(.80,.90,.97),sat(fr+.35*g+smoothstep(.3,0.,h)));s.rough=.10+.12*f;s.sss=.9;s.normal=normalize(s.normal+(vec3(g,f,vnoise(vPos*5.+3.))-.5)*.26);s.emissive+=giAt(vPos)*vec3(.35,.55,.75)*(.25+.5*fr);}` },
  // blossom: five round petals with a notch, a dusted heart, on leaves of the first green
  { name: 'grown-blossom', surface: /* glsl */`
if(vK.x<1.5){float x=abs(vUv.x-.5)*2.,w=sin(pow(vUv.y,.8)*3.1416);if(x>w*.98)discard;s.albedo=mix(vec3(.13,.29,.06),vec3(.36,.56,.15),vUv.y)*(.8+.4*vK.z)*(1.-.35*smoothstep(.12,0.,x));s.rough=.6;s.sss=.8;}
else{vec2 q=vUv*2.-1.;float r=length(q),an=atan(q.y,q.x)+vK.z*6.;float p=abs(cos(an*2.5)),e=.44+.50*pow(p,.55)-.10*smoothstep(.93,1.,p);if(r>e)discard;vec3 pink=mix(vec3(.88,.46,.60),vec3(.93,.78,.83),sat(vK.z*1.3));float he=smoothstep(.24,.12,r);s.albedo=mix(mix(vec3(.80,.24,.42),pink,smoothstep(.08,.55,r)),vec3(.95,.72,.20),he*step(.45,fract(an*2.6)+.35*r));s.rough=.55;s.sss=1.;s.emissive+=s.albedo*giAt(vPos)*.30;s.normal=normalize(s.normal+(vec3(q.x,0.,q.y))*.25);}` },
  // wheat: straw below, a braided ear with its beard above
  { name: 'grown-wheat', surface: /* glsl */`
float x=abs(vUv.x-.5)*2.;if(vK.x<3.5){s.albedo=mix(vec3(.30,.26,.07),vec3(.72,.52,.18),smoothstep(.1,.8,vUv.y))*(.8+.35*vK.z);s.rough=.62;s.sss=.6;}
else{float y=vUv.y,row=fract(y*7.+step(.5,vUv.x)*.5),bead=smoothstep(1.,.55,length(vec2((x-.32)*2.1,(row-.5)*2.)));float hair=step(.62,fract(vUv.x*13.+y*1.7))*smoothstep(.98,.6,x)*step(.15,y);if(bead<.2&&hair<.5)discard;s.albedo=mix(vec3(.86,.66,.28),vec3(.80,.52,.14),bead)*(.75+.45*vK.z);s.rough=.5;s.sss=.7;s.normal=normalize(s.normal+vec3((vUv.x-.5)*.9,(row-.5)*.6,0.)*bead);}` },
  // leaves: lobed, veined, each its own rust
  { name: 'grown-leaves', surface: /* glsl */`
vec2 q=vec2((vUv.x-.5)*2.,vUv.y);float an=q.y*9.+vK.z*4.,w=sin(pow(q.y,.72)*3.1416)*(.72+.28*abs(sin(an)));if(abs(q.x)>w)discard;float mid=smoothstep(.09,.02,abs(q.x)),rib=smoothstep(.16,.02,abs(fract(q.y*6.-abs(q.x)*1.4)-.5)*.8)*.5;vec3 a=mix(vec3(.56,.11,.035),vec3(.80,.40,.07),sat(vK.z*1.5-.2));a=mix(a,vec3(.42,.20,.30),step(.86,vK.z)*.7);a=mix(a,vec3(.26,.11,.05),smoothstep(.45,.75,vnoise(vPos*6.+vK.z*9.))*.55);s.albedo=a*(1.-.35*max(mid,rib))*(.85+.3*vnoise(vPos*15.));s.rough=.66;s.sss=.75;` }
];
export function createGrowth(G) {
  const gfx = G.gfx, U = { uRing: { value: Array.from({ length: ROOMS }, () => new THREE.Vector4()) }, uTurn: { value: Array.from({ length: ROOMS }, () => new THREE.Vector4(-1, -1, 0, 0)) }, uHand: { value: new THREE.Vector4(-1, 0, 0, 1) }, uShip: { value: new THREE.Vector4() } };
  let sets = null, level = null, reach = 80, rooms = []; const LIMIT = { low: 15000, medium: 34000, high: 40000, ultra: 40000 }, MOST = 1100;
  function build() {
    sets = [winter, spring, summer, autumn].map((f, k) => {
      const g = f(), mat = gfx.gMaterial({ name: LOOKS[k].name, side: LOOKS[k].side ?? THREE.DoubleSide, attributes: 'in vec3 aQ,aM; in vec4 aK,aG;', varyings: 'vec4 vK; vec4 vG;', uniformsGLSL: HEAD, uniforms: { ...U, uSeason: k }, surface: LOOKS[k].surface,
        vertex: STAND + /* glsl */`
pos=mix(position,aQ,hang)*vec3(grow*over,grow*(.25+.75*a)*over,grow*over); nrm=mix(normal,aM,hang); vK=aK; vG=vec4(aG.xy,aG.z,a); if(grow<.02)pos=vec3(0.);`,
        world: /* glsl */`float fr=aK.w*aK.y,sz=length(M[1].xyz)*grow,wd=uSeason==3.?1.7:1.; w.xyz+=vec3(sin(uTime*1.1*wd+at.x*.21+at.z*.13),0.,cos(uTime*.9*wd+at.z*.19))*fr*sz*.055*wd+vec3(sin(uTime*3.7+at.x*1.3+aK.z*6.),.3*sin(uTime*4.3+aK.z*9.),cos(uTime*3.1+at.z))*fr*sz*.018*wd;
vec3 aw=w.xyz-uShip.xyz;float dd=length(aw);w.xyz+=aw/max(dd,.1)*smoothstep(6.5,1.5,dd)*fr*min(2.5,sz*.6);` });
      const inst = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); inst.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aG', inst); const m = new THREE.InstancedMesh(g, mat, MOST); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; m.userData.keep = true; gfx.gScene.add(m); return { mesh: m, inst, tris: g.index.count / 3, n: 0 };
    });
  }
  // ---- setting out ---- list: [{ z: zone, q: its season, i }]. Copies stand round every point, a few to each, so a floor is covered and not dotted
  // A landmark with a lining of its own in front of the rock says `bare` in its row: true, nothing grows in its room. 'roof', nothing above the middle of it. A number: only up there, that many metres round the middle, where its lining is open to the rock
  const bareOf = z => { let b = null; for (const o of [z.landmark || []].flat()) if (o.bare === true) return true; else if (o.bare) b = o.bare; return b; };
  function load(l, list) {
    if (!sets) build(); clear(); level = l; const P = G.world.points, r = rng((l.seed ^ 0x6a09) >>> 0), lines = l.edges.flatMap(e => e.pts.slice(1).map((q, i) => [e.pts[i], q])), liquid = l.liquid; rooms = list.map(o => ({ ...o, m: [], g: [], b: [], n: 0, big: Math.max(...o.z.rad) + 6, bare: bareOf(o.z) })); if (!rooms.length) return;
    const line = (x, y, z) => { let b = 1e9; for (const [p, q] of lines) { const u = q[0] - p[0], v = q[1] - p[1], w = q[2] - p[2], t = clamp(((x - p[0]) * u + (y - p[1]) * v + (z - p[2]) * w) / (u * u + v * v + w * w || 1)), d = Math.hypot(x - p[0] - u * t, y - p[1] - v * t, z - p[2] - w * t); if (d < b) b = d; } return b; };
    for (let k = 0; k < P.length; k += 8) {
      const x = P[k], y = P[k + 1], z = P[k + 2]; let R = null; for (const o of rooms) if (outside(o.z, x, y, z) < 5) { R = o; break; } if (!R || (R.bare === true || R.bare === 'roof' && y > R.z.pos[1] || R.bare > 1 && (y < R.z.pos[1] || Math.hypot(x - R.z.pos[0], z - R.z.pos[2]) > R.bare))) continue; const ny0 = P[k + 4], most = ny0 > .35 ? 3 : ny0 < -.35 ? 2 : r() < .55 ? 1 : 0;
      for (let c = 0; c < most; c++) {
        V.set(x, y, z); if (c) { N.set(P[k + 3], ny0, P[k + 5]); T.set(r() - .5, r() - .5, r() - .5).cross(N).normalize().multiplyScalar(1.6 + r() * 3.2); V.add(T).addScaledVector(N, .8); const d = G.world.sd(V.x, V.y, V.z); if (Math.abs(d) > 2.2) continue; G.world.normal(V, N); V.addScaledVector(N, -d); }
        G.world.normal(V, N); const up = N.y, hang = up < .28; if (liquid && V.y < liquid.y + .4) continue; W.copy(V).addScaledVector(N, 1.2); if (G.world.things && G.world.things(W.x, W.y, W.z) < .9) continue; if (G.world.sd(W.x, W.y, W.z) < .55) continue; const L = line(V.x, V.y, V.z); if (L < 4.5) continue;
        const big = hang ? 1.0 + r() * r() * 2.0 : .95 + r() * r() * 1.55, size = Math.min(big, L * .22), seed = r(); if (hang) { Q.identity(); if (up > -.35) V.addScaledVector(N, .16 * size); } else { T.copy(N).lerp(UP, .35).normalize(); Q.setFromUnitVectors(UP, T); } Q.multiply(Q2.setFromAxisAngle(UP, seed * 40));
        M.compose(V, Q, S.set(size, size * (.85 + .3 * r()), size)); M.toArray(R.m, R.n * 16); R.g.push(R.i, hang ? 1 : 0, seed); R.b.push(V.x, V.y, V.z, size, r()); R.n++;
      }
    }
    for (const o of rooms) { o.m = new Float32Array(o.m); o.g = new Float32Array(o.g); o.b = new Float32Array(o.b); }
  }
  // Before each drawn frame: the copies that can be seen, the smallest left out first when there are too many
  function draw(eye) {
    if (!sets || !level) return; for (const s of sets) s.n = 0; let tris = 0; const P = G.player.pos, cap = LIMIT[gfx.quality] || 34000; U.uShip.value.set(P.x, P.y, P.z, 0);
    for (const o of rooms) {
      const z = o.z.pos; if (Math.hypot(z[0] - eye.x, z[1] - eye.y, z[2] - eye.z) > reach + o.big || !inView(V.set(z[0], z[1], z[2]), o.big)) continue; const q = o.q, A = sets[q.k], B = q.t < 1 && q.from !== q.k ? sets[q.from] : null, b = o.b, m = o.m, g = o.g;
      for (let i = 0; i < o.n; i++) {
        const j = i * 5, x = b[j], y = b[j + 1], w = b[j + 2], sz = b[j + 3], dx = x - eye.x, dy = y - eye.y, dz = w - eye.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), far = reach * (.30 + .30 * b[j + 4] + .16 * sz); if (d > far || !inView(V.set(x, y, w), sz * 1.6)) continue; const fade = Math.min(1, (far - d) / (far * .16), Math.max(.03, (d - 1.2 - sz * .3) / 2.4)); // nothing stands in one's face
        for (let two = B ? 2 : 1; two--;) { const s = two ? B : A; if (s.n >= MOST) continue; const D = s.mesh.instanceMatrix.array, I = s.inst.array, n = s.n++, u = n * 16, v = i * 16; for (let c = 0; c < 16; c++) D[u + c] = m[v + c]; const e = n * 4, h = i * 3; I[e] = g[h]; I[e + 1] = g[h + 1]; I[e + 2] = g[h + 2]; I[e + 3] = fade; tris += s.tris; }
      }
    }
    for (const s of sets) { const m = s.mesh; m.count = s.n; m.visible = s.n > 0; if (s.n) { const a = m.instanceMatrix, b = s.inst; a.clearUpdateRanges(); a.addUpdateRange(0, s.n * 16); a.needsUpdate = true; b.clearUpdateRanges(); b.addUpdateRange(0, s.n * 4); b.needsUpdate = true; } }
    reach = tris > cap ? Math.max(24, reach * .955) : tris < cap * .8 ? Math.min(gfx.quality === 'low' ? 75 : 105, reach * 1.012) : reach;
  }
  function clear() { rooms = []; level = null; reach = 60; U.uHand.value.set(-1, 0, 0, 1); for (const t of U.uTurn.value) t.set(-1, -1, 0, 0); for (const r of U.uRing.value) r.set(0, 0, 0, 0); if (sets) for (const s of sets) { s.mesh.count = 0; s.mesh.visible = false; } }
  return { U, load, draw, update() { }, reset: clear, get rooms() { return rooms; }, get count() { return sets ? sets.map(s => s.n) : []; }, get tris() { return sets ? sets.reduce((a, s) => a + s.n * s.tris, 0) : 0; } };
}
