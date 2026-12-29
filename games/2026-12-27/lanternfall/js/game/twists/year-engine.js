// The turning of a season, for whoever asks: the twist `year`, the Old Year, the ride home. One room at a time goes from what it is to winter, spring, summer or autumn, and a ring runs out from where it was struck.
// Nothing here compiles a shader. Rock: the row of the table of rooms. Air: the sixteen numbers of the room (z.airV) and its part of the haze. Light: the lamps of the room and what is steady in the bounce volume. Growth: season-growth.js. All of it is put back by reset.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, lerp, smooth, rng } from '../../core/noise.js';
import { MATS } from '../../render/terrain.js';
import { locate, outside } from '../../world/zones.js';
import { inView } from '../../world/props-batch.js';
import { reducedMotion } from '../../ui/dom.js';
import { SEASONS } from '../season.js';
import { createGrowth } from '../season-growth.js';
import { createVanes, TINT } from './year-vane.js'; import { createCover } from './year-cover.js';
const TAU = Math.PI * 2, V = new THREE.Vector3(), AT = { i: 0, w: 0 }, WAVE = new THREE.Color(), SPEED = 25, lum = (r, g, b) => r * .3 + g * .55 + b * .15;
// What a season makes of a room. Fog and amb are tints: how bright the air is stays the room's own affair, so a dark hollow stays dark and the daylight of the Almanac keeps its limits
const LOOK = [
  { a: [.30, .35, .42], b: [.70, .76, .84], c: [.46, .53, .62], cover: [.86, .90, .95, .94], glow: [.46, .74, 1], glow2: [.80, .92, 1], mats: ['snow', 'ice', 'pale'], own: .30, glint: 1.7, wet: .2, fog: [.74, 1.0, 1.42], amb: [.82, 1.0, 1.30], thick: 1.10, lift: [.965, 1.0, 1.045], bright: 1.15, expo: 1, haze: .55 },
  { a: [.17, .24, .11], b: [.56, .66, .40], c: [.52, .50, .36], cover: [.30, .53, .16, .88], glow: [.62, 1, .40], glow2: [1, .58, .78], mats: ['moss', 'pale', 'strata'], own: .45, glint: 1, wet: 1.2, fog: [.84, 1.03, 1.12], amb: [.98, 1.02, .97], thick: .86, lift: [1.0, 1.0, 1.0], bright: 1.25, expo: 1.02, haze: .45 },
  { a: [.40, .30, .13], b: [.64, .54, .33], c: [.58, .42, .17], cover: [.46, .43, .13, .62], glow: [1, .74, .20], glow2: [.36, .74, 1], mats: ['pale', 'gold', 'strata'], own: .45, glint: 1.2, wet: .3, fog: [.58, .98, 1.78], amb: [1.22, 1.02, .76], thick: .72, lift: [1.03, 1.0, .955], bright: 1.55, expo: 1.05, haze: .5 },
  { a: [.23, .13, .09], b: [.52, .33, .20], c: [.40, .20, .12], cover: [.56, .23, .07, .80], glow: [1, .42, .12], glow2: [.70, .36, .84], mats: ['ash', 'moss', 'strata'], own: .45, glint: .8, wet: .6, fog: [1.14, .90, 1.24], amb: [1.22, .94, .86], thick: 1.18, lift: [1.03, .99, .985], bright: 1.05, expo: 1, haze: .6 }
];
// What drifts in the air (render/motes.js): flakes, petals, gold dust, leaves
const MOTES = [
  { level: 'rime', style: 3, count: 1.25, share: .55, drift: [.45, -1.15, .25], sway: 1.1, size: .018, rare: .062, lit: 1.7, color: [.90, .96, 1], self: [.30, .62, 1], self2: [.8, .95, 1] },
  { level: 'kiln', style: 2, count: .85, share: .05, drift: [.55, -.55, .30], sway: 2.2, size: .062, rare: .020, lit: 2.0, color: [1, .62, .78], self: [.50, .80, .22], self2: [1, .45, .66] },
  { level: 'heart', style: 4, count: .9, share: .22, drift: [.10, .14, .06], sway: 1.4, size: .017, rare: .034, lit: 1.5, color: [1, .86, .55], self: [1, .66, .16], self2: [1, .80, .34] },
  { level: 'kiln', style: 2, count: .75, share: .03, drift: [2.3, -.75, 1.1], sway: 2.6, size: .092, rare: .022, lit: 2.1, color: [1, .42, .13], self: [1, .36, .06], self2: [.9, .24, .10] }
];
// The ring itself: some hundreds of flakes, petals, motes of gold or leaves that ride on its front, thickest where it is young
const SWARM = 420;
function swarm(gfx) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0;
  const mat = gfx.fxMaterial({ name: 'year-ring', ink: .5, uniformsGLSL: 'uniform vec4 uFrom; uniform vec3 uCol; uniform vec2 uKind; uniform vec4 uClock;', uniforms: { uFrom: new THREE.Vector4(), uCol: new THREE.Color(), uKind: new THREE.Vector2(), uClock: new THREE.Vector4() }, varyings: 'vec4 vE;',
    vertex: /* glsl */`
float id=float(gl_InstanceID);vec3 h=h33(vec3(id*1.37+.5,id*.731+9.1,id*.217+3.3)),e=h33(h*713.+5.);float z=1.-2.*(id+.5)/${SWARM}.,ph=id*2.39996,sr=sqrt(1.-z*z);vec3 dir=vec3(cos(ph)*sr,z*(.72+.2*h.x),sin(ph)*sr);dir=normalize(dir);
float R=uFrom.w,lag=pow(h.y,1.7)*min(R*.55,13.);float r=max(R-lag,.2);vec3 c=uFrom.xyz+dir*r;c+=vec3(sin(uTime*2.+h.x*9.),sin(uTime*1.7+h.z*9.),cos(uTime*1.9+e.y*9.))*min(1.6,.2+r*.06);c.y+=lag*(uKind.x==2.?.12:-.10);
if(uClock.w!=0.){float an=uClock.x-uClock.w*lag*.030,q=sqrt(h.x);c=uFrom.xyz+vec3(cos(an)*q*uClock.y,(h.z*1.1-.12)*uClock.z,sin(an)*q*uClock.y);c+=vec3(sin(uTime*2.+h.x*30.),sin(uTime*1.7+h.z*30.),cos(uTime*1.9+e.y*30.))*.8;}
if(uClock.w>1.5){vec3 bx=vec3(42.,30.,42.),dr=uKind.x<.5?vec3(.7,-1.9,.4):uKind.x<1.5?vec3(1.1,-1.1,.5):uKind.x<2.5?vec3(.35,.45,.25):vec3(3.4,-1.6,1.5);vec3 w=mod(h*bx+dr*uTime*(.6+.8*e.x)-uFrom.xyz,bx)-bx*.5;c=uFrom.xyz+w+vec3(sin(uTime*.9+h.x*30.),sin(uTime*.7+h.z*30.)*.5,cos(uTime*.8+e.y*30.))*(uKind.x>2.5?1.3:.8);float dd=length(w/bx);lag=mix(2.,13.5,smoothstep(.34,.5,dd))+12.*(uKind.x>2.5?smoothstep(6.,3.,length(w)):smoothstep(5.,2.5,length(w)));}
float sp=uTime*(2.+3.*e.x)*(uClock.w>1.5?.45:1.)+h.z*20.;vec3 ax=normalize(e-.5+1e-3),to=normalize(uEye-c);vec3 s1=normalize(cross(to,vec3(.01,1.,0.))),s2=cross(s1,to);if(uKind.x!=2.){vec3 t1=normalize(cross(ax,vec3(.3,1.,.2)));vec3 t2=cross(ax,t1);float co=cos(sp),si=sin(sp);s1=normalize(mix(s1,t1*co+ax*si,.55));s2=normalize(mix(s2,t2,.55));}
float sz=(uKind.x==2.?.34:uKind.x==0.?.42:.46)*(.55+.8*e.z)*(uClock.w>1.5?.88:uClock.w!=0.?1.5:min(1.,.25+r*.05));float k=smoothstep(0.,1.,uKind.y)*smoothstep(13.5,2.,lag);pos=c+(s1*position.x+s2*position.y)*sz*step(.01,k);vE=vec4(k,h.x,e.y,0.);`,
    clip: 'if(vE.x<.01)gl_Position=vec4(2.,2.,2.,1.);',
    fragment: /* glsl */`
vec2 q=vUv*2.-1.;float r=length(q),an=atan(q.y,q.x),m=0.;vec3 col=uCol;
if(uKind.x<.5){float a=abs(sin(an*3.));m=smoothstep(.16,.04,a*r)*smoothstep(1.,.8,r)+smoothstep(.10,.02,abs(r-.52))*step(.55,abs(cos(an*3.)))+smoothstep(.2,.1,r);col=mix(uCol,vec3(1.),.6);}
else if(uKind.x<1.5){float p=.44+.5*pow(abs(cos(an*2.5)),.55);m=smoothstep(p,p-.08,r);col=mix(uCol,vec3(1.,.86,.9),smoothstep(.1,.8,r)*.7+vE.y*.2);}
else if(uKind.x<2.5){m=exp(-r*r*9.)*1.5+exp(-r*3.)*.3*(1.-r);if(r>1.)discard;col=mix(uCol,vec3(1.,.95,.75),.4);}
else{float y=vUv.y,w=sin(pow(y,.75)*3.1416)*(.55+.2*abs(sin(y*11.)));m=smoothstep(w,w-.08,abs(q.x))*(.7+.3*smoothstep(.0,.08,abs(q.x)));col=mix(uCol,vec3(.75,.12,.05),vE.y*.7);}
if(m<.02)discard;vec3 L=giAt(vPos)*1.4+.10;float glow=uKind.x==2.?2.6:1.15;c.rgb=col*(L+glow*vE.x)*sat(m)*vE.x*soft(.3);c.a=(uKind.x==2.?0.:.8)*sat(m)*vE.x*soft(.3);` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; m.matrixAutoUpdate = false; gfx.fScene.add(m); return { mesh: m, g, u: mat.uniforms };
}
const engines = new WeakMap();
export function yearEngine(G) { let E = engines.get(G); if (!E) engines.set(G, E = make(G)); return E; }
function make(G) {
  const gfx = G.gfx, growth = createGrowth(G), vanes = createVanes(G), cover = createCover(G, growth.U), E = { on: false, vanes, growth, rooms: [], TINT, SEASONS, wild: false }; let level = null, table = null, flock = null, stamp = -1, hazeT = 0, shafts = null, lampsSet = false, of0 = null, turn0 = null, hum = null, wind = null, warmed = false; let fall = 0, fallK = -1, fallT = 0; const ring = { room: null, k: 0 }; let front = null, lastRow = 0; // front: the room whose rock changes along a line and not all at once (needs the last row of tRooms and uTurnA, B, C in terrain.js)
  const calm = () => G.save.settings.reducedFlash || reducedMotion.matches;
  // ---- the numbers of a room in a season ----
  function rowOf(R, k, out) {
    if (k === R.home) { out.set(R.row0); return out; } const L = LOOK[k], b = R.row0, day = R.day, m = day ? .10 : .16; const c3 = (o, a) => { for (let i = 0; i < 3; i++) out[o + i] = lerp(a[i] * (day ? 1 : .82), b[o + i], m); }; c3(0, L.a); c3(4, L.b); c3(8, L.c); for (let i = 0; i < 3; i++) out[i * 4 + 3] = MATS.indexOf(L.mats[i]);
    for (let i = 12; i < 15; i++) out[i] = b[i]; out[15] = b[15] * .3; for (let i = 0; i < 4; i++) out[16 + i] = L.cover[i] * (i < 3 && !day ? .86 : 1); for (let i = 0; i < 3; i++) { out[20 + i] = lerp(L.glow[i], b[20 + i], .12); out[24 + i] = lerp(L.glow2[i], b[24 + i], .12); } out[23] = b[23]; out[27] = b[27]; out[28] = b[28] * L.own; out[29] = L.glint; out[30] = b[30] * L.wet; out[31] = b[31] * .5; return out;
  }
  function airOf(R, k, out) {
    const a = R.air0; if (k === R.home) { out.set(a); return out; } const L = LOOK[k], H = LOOK[R.home ?? 0], own = R.home == null ? 1 : H.bright, f = lum(a[0], a[1], a[2]), m = lum(a[4], a[5], a[6]), day = a[15] > 0, b = clamp(L.bright / own, .8, 1.3); out.set(a);
    const F = day ? clamp(f * b, .10, .20) : Math.max(f * L.bright, .016), A = day ? clamp(m * b, .10, .28) : Math.max(m * L.bright * 1.25, .012); for (let i = 0; i < 3; i++) { out[i] = lerp(F * L.fog[i], a[i], .12); out[4 + i] = lerp(A * L.amb[i], a[4 + i], .12); out[7 + i] = a[7 + i] * L.lift[i] / (R.home == null ? 1 : H.lift[i]); } if (day) { out[0] = Math.min(out[0], .13); out[1] = Math.min(out[1], .19); out[2] = Math.min(out[2], .27); }
    out[3] = Math.min(a[3] * L.thick / (R.home == null ? 1 : H.thick), day ? .0024 : 1); out[10] = a[10] * L.expo / (R.home == null ? 1 : H.expo); return out;
  }
  // ---- a level ---- asked for by whoever needs it first; the others find it ready. all: every room may turn, not only those the look of the hollow was made for
  E.load = l => {
    if (level === l) return; if (level) E.reset(); level = l; E.on = true; table = gfx.terrainMaterial.uniforms.tRooms.value; lastRow = gfx.terrainMaterial.uniforms.uTurnA && table && table.image.height > (l.zones || []).length ? (l.zones || []).length * 32 : 0; const d = table?.image?.data, r = rng((l.seed ^ 0x3d1f) >>> 0); of0 = G.season.of; turn0 = G.season.turn;
    let deal = Math.floor(r() * 4); E.rooms = (l.zones || []).filter(z => !z.between).map(z => {
      const q = of0(z), next = deal = (deal + 1 + Math.floor(r() * 3)) % 4, his = z.role === 'warden' && l.warden?.kind === 'oldyear', home = G.season.home(z) ?? (l.spec.twist === 'year' || his ? null : next), k = home ?? (his ? 2 : next), o = z.i * 32, own = !!z.air; /* without the twist a room keeps its own face until somebody turns it */ q.k = q.from = k; q.t = 1; const R = { z, i: z.i, id: z.id, q, home, fresh: l.spec.twist !== 'year' && !his && G.season.home(z) == null /* nothing has grown here yet */, first: k, day: (z.air?.day ?? l.palette.day ?? 0) > 0, row0: d ? d.slice(o, o + 32) : new Float32Array(32), rowA: new Float32Array(32), rowB: new Float32Array(32), air0: null, airA: new Float32Array(16), airB: new Float32Array(16), motes0: z.motes, own, cells: null, delta: null, haze0: null, from: new THREE.Vector3(...z.pos), dur: 3, mid: .5, last: -99, at: null, kAt: 1, glow: null, vane: null, grown: [] };
      R.glow = [gfx.roomGlow.a.value[z.i + 1], gfx.roomGlow.b.value[z.i + 1]]; R.glow0 = R.glow.map(c => c.clone()); return R;
    }); G.season.live = true; G.season.of = z => of0(z); G.season.turn = (z, to) => E.turn(z, to);
    if (!flock) flock = swarm(gfx); cells(); growth.load(l, E.rooms.map(R => ({ z: R.z, q: R.q, i: R.i }))); cover.load(l, E.rooms); for (const R of E.rooms) { state(R); if (R.first !== R.home) settle(R); } lampsSet = false; stamp = -1;
  };
  const room = z => { const id = typeof z === 'number' ? level?.zones?.[z]?.id : typeof z === 'string' ? z : z?.id; for (const R of E.rooms) if (R.id === id) return R; return null; }; E.room = room;
  // The part of the haze and of the bounce volume that is this room's
  function cells() {
    const n = gfx.giN, S = gfx.giSize, o = level.origin, Z = level.zones, by = new Map(E.rooms.map(R => [R.i, R])); for (const R of E.rooms) R.list = [];
    for (const R of E.rooms) { const z = R.z, lo = [0, 1, 2].map(a => Math.max(0, Math.floor((z.pos[a] - z.rad[a] - 22 - o[a]) / S))), hi = [0, 1, 2].map(a => Math.min(n[a] - 1, Math.ceil((z.pos[a] + z.rad[a] + 22 - o[a]) / S))); for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) { const q = locate(Z, o[0] + (i + .5) * S, o[1] + (j + .5) * S, o[2] + (k + .5) * S, AT); if (q.i === z.i && q.w > .04 && by.has(q.i)) R.list.push(4 * (i + n[0] * (j + n[1] * k)), q.w); } }
    const A = gfx.airTex?.image?.data; for (const R of E.rooms) { const c = R.list.length / 2; R.cells = new Int32Array(c); R.w = new Float32Array(c); R.delta = new Float32Array(c * 3); if (A) R.haze0 = new Uint8Array(c * 4); for (let i = 0; i < c; i++) { const p = R.cells[i] = R.list[i * 2]; R.w[i] = R.list[i * 2 + 1]; if (A) for (let e = 0; e < 4; e++) R.haze0[i * 4 + e] = A[p + e]; } delete R.list; }
  }
  // ---- painting ---- k 0..1 between what was (A) and what comes (B)
  const MIX = new Float32Array(32), HA = new Float32Array(4), HB = new Float32Array(4);
  function paintRock(R, k) { const d = table?.image?.data; if (!d) return; const o = R.i * 32, a = R.rowA, b = R.rowB, at = front === R ? 1 : k; if (front !== R || k >= 1 || !R.laid) { R.laid = front === R; for (let i = 0; i < 32; i++) { d[o + i] = i === 3 || i === 7 || i === 11 ? (at >= .5 ? b : a)[i] : at >= 1 ? b[i] : a[i] + (b[i] - a[i]) * at; if (front === R) d[lastRow + i] = a[i]; } table.needsUpdate = true; } for (let g = 0; g < 2; g++) { const e = 20 + g * 4; R.glow[g].setRGB(lerp(a[e], b[e], k), lerp(a[e + 1], b[e + 1], k), lerp(a[e + 2], b[e + 2], k)); } }
  function line(R) { const u = gfx.terrainMaterial.uniforms; if (!u.uTurnA) return; if (!R || R.q.t >= 1) { u.uTurnB.value.set(-1, 0, 1, 0); u.uTurnC.value.setRGB(0, 0, 0); return; } const c = TINT[R.q.k], g = (calm() ? .35 : 1) * smooth(1, .85, R.q.t); u.uTurnA.value.set(R.from.x, R.from.y, R.from.z, R.clock ? R.q.t * (Math.PI * 2 + .2) : E.radius(R)); u.uTurnB.value.set(R.i, R.clock?.a || 0, R.clock?.dir || 1, R.clock ? 1 : 0); u.uTurnC.value.setRGB(c.r * g, c.g * g, c.b * g); }
  function paintAir(R, k) { const v = R.z.airV; if (!R.air0 || v !== R.air) return; for (let i = 0; i < 16; i++) v[i] = k >= 1 ? R.airB[i] : R.airA[i] + (R.airB[i] - R.airA[i]) * k; }
  const hazeOf = (R, k, out) => { if (k === R.home) return out; const a = R.air0, L = LOOK[k]; airOf(R, k, MIX); for (let i = 0; i < 3; i++) out[i] = MIX[i] * (R.z.air ? (R.z.air.haze ?? .9) : L.haze) * (R.day ? 1 : 1.5); out[3] = (a ? MIX[3] : level.palette.fogDensity) / .05; return out; };
  // The haze is a byte a colour, kept as its square root. A room in its own season gets its own bytes back
  function paintHaze(R, k, i0 = 0, i1 = 1e9) {
    const A = gfx.airTex?.image?.data; if (!A || !R.haze0 || !R.air0) return; const q = R.q, ha = q.from === R.home ? null : hazeOf(R, q.from, HA), hb = q.k === R.home ? null : hazeOf(R, q.k, HB), P = level.palette, n = Math.min(i1, R.cells.length), h0 = R.haze0;
    for (let i = i0; i < n; i++) { const p = R.cells[i], w = R.w[i]; for (let e = 0; e < 4; e++) { const own = h0[i * 4 + e]; if (k >= 1 && !hb || k <= 0 && !ha) { A[p + e] = own; continue; } const u = own / 255, o2 = u * u, base = e < 3 ? P.fog[e] * .5 : P.fogDensity / .05, x = ha ? base + (ha[e] - base) * w : o2, y = hb ? base + (hb[e] - base) * w : o2; A[p + e] = Math.round(255 * Math.sqrt(clamp(x + (y - x) * k))); } } if (i1 >= R.cells.length) gfx.airTex.needsUpdate = true;
  }
  // Steady light in the bounce volume takes the colour of the season; what others add or take away meanwhile is kept
  function paintBounce(R, k, i0 = 0, i1 = 1e9) {
    const D = gfx.staticData; if (!D) return; const q = R.q, a = q.from === R.home ? null : LOOK[q.from], b = q.k === R.home ? null : LOOK[q.k], n = Math.min(i1, R.cells.length), X = R.delta; const t = (L, e, l, u) => L ? lerp(u, l * (L.glow[e] * .7 + L.glow2[e] * .3) * 1.5 + .00035 * L.glow[e], .82) : u;
    for (let i = i0; i < n; i++) { const p = R.cells[i], w = R.w[i], r = D[p] - X[i * 3], g = D[p + 1] - X[i * 3 + 1], c = D[p + 2] - X[i * 3 + 2], l = Math.max(r, g, c) * .75; for (let e = 0; e < 3; e++) { const u = e ? e > 1 ? c : g : r, x = t(a, e, l, u), y = t(b, e, l, u), d = (x + (y - x) * k - u) * w; X[i * 3 + e] = d; D[p + e] = u + d; } } if (i1 >= R.cells.length) gfx.staticDirty = true;
  }
  // The painting is done once for nothing while the hollow opens, so that the first real turn is as light as the tenth. Every number is put back
  function warm(R) {
    const A = gfx.airTex?.image?.data, D = gfx.staticData, n = Math.min(CHUNK, R.cells.length); if (!R.air0 || !A || !D || !R.haze0 || !n) return; const c = R.cells.slice(0, n), h = new Uint8Array(n * 4), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { for (let e = 0; e < 4; e++) h[i * 4 + e] = A[c[i] + e]; for (let e = 0; e < 3; e++) b[i * 3 + e] = D[c[i] + e]; }
    const q = R.q, k = q.k, f = q.from, X = R.delta; R.delta = new Float32Array(X.length); for (let j = 0; j < 40; j++) { const m = j % 4 === 3 ? 1 : .13 + .21 * (j % 4); q.k = m === 1 && j % 8 === 7 ? R.home : (R.home + 1 + j % 3) % 4; q.from = m === 1 ? q.k : j % 2 ? R.home : (R.home + 3 - j % 3) % 4; paintHaze(R, m, 0, n); paintBounce(R, m, 0, n); } q.k = k; q.from = f; R.delta = X;
    for (let i = 0; i < n; i++) { for (let e = 0; e < 4; e++) A[c[i] + e] = h[i * 4 + e]; for (let e = 0; e < 3; e++) D[c[i] + e] = b[i * 3 + e]; }
  }
  // The lamps and shafts that were set out with the room
  function lampSet() {
    lampsSet = true; for (const it of G.props.scatter?.items || []) { const q = locate(level.zones, it.bx, it.by, it.bz, AT), R = q.w > .2 && E.rooms.find(r => r.i === q.i); if (R) { R.grown.push([it, it.i[3], it.glowA]); it.i[3] = R.i + 1; it.glowA = { a: R.glow[0], b: R.glow[1] }; if (it.sub) it.sub.i[3] = R.i + 1; } } // crystals and lit plants take the two colours of the room as it turns
    for (const R of E.rooms) R.lamps = []; for (const l of G.rooms.lamps) { const q = locate(level.zones, l.p.x, l.p.y, l.p.z, AT), R = E.rooms.find(r => r.i === q.i); if (R && q.w > 0) R.lamps.push({ c: l.c, c0: l.c.clone() }); }
    const m = shafts = gfx.fScene.children.find(o => o.material?.name === 'room-shaft'); if (m) { const C = m.geometry.attributes.aC, M = new THREE.Matrix4(); for (const R of E.rooms) R.beams = []; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); V.setFromMatrixPosition(M); let R = null, b = 1e9; for (const r of E.rooms) { const d = outside(r.z, V.x, V.y, V.z); if (d < b) { b = d; R = r; } } if (R && b < 40) R.beams.push([i, C.getX(i), C.getY(i), C.getZ(i)]); } }
  }
  const lampTint = (c, k, home, out) => { if (k === home) { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return; } const L = LOOK[k], l = Math.max(c[0], c[1], c[2]); for (let e = 0; e < 3; e++) out[e] = lerp(l * (k === 2 || k === 0 ? L.lift[e] * [[.72, .88, 1], 0, [1, .84, .50]][k][e] : lerp(L.glow[e], 1, .35)), c[e], .2); }, LA = [0, 0, 0], LB = [0, 0, 0], LC = [0, 0, 0];
  function paintLamps(R, k) { const q = R.q; for (const l of R.lamps || []) { LC[0] = l.c0.r; LC[1] = l.c0.g; LC[2] = l.c0.b; lampTint(LC, q.from, R.home, LA); lampTint(LC, q.k, R.home, LB); l.c.setRGB(lerp(LA[0], LB[0], k), lerp(LA[1], LB[1], k), lerp(LA[2], LB[2], k)); if (k >= 1 && q.k === R.home) l.c.copy(l.c0); }
    if (shafts && R.beams?.length) { const C = shafts.geometry.attributes.aC; for (const [i, r, g, b] of R.beams) { LC[0] = r; LC[1] = g; LC[2] = b; lampTint(LC, q.from, R.home, LA); lampTint(LC, q.k, R.home, LB); C.setXYZ(i, lerp(LA[0], LB[0], k), lerp(LA[1], LB[1], k), lerp(LA[2], LB[2], k)); } C.needsUpdate = true; } }
  function state(R) { const t = growth.U.uTurn.value[R.i], g = growth.U.uRing.value[R.i], q = R.q; if (t) { t.set(R.fresh ? -1 : q.t < 1 ? q.from : q.k, R.fresh && q.t >= 1 ? -1 : q.k, 0, 0); g.set(R.from.x, R.from.y, R.from.z, q.t < 1 ? E.radius(R) : 1e4); } if (R.clock) growth.U.uHand.value.set(R.i, R.clock.a, q.t * (TAU + .2), R.clock.dir); if (front === R) line(R); }
  E.radius = R => R.q.t * (R.reach || R.dur * SPEED);
  function settle(R) { R.q.t = 1; R.q.from = R.q.k; if (R.air0) { airOf(R, R.q.k, R.airB); paintAir(R, 1); paintHaze(R, 1); } rowOf(R, R.q.k, R.rowB); paintRock(R, 1); paintBounce(R, 1); if (lampsSet) paintLamps(R, 1); motes(R); state(R); }
  const motes = R => { R.z.motes = R.q.k === R.home ? R.motes0 : MOTES[R.q.k]; };
  // Its own copy of the air of each room, as soon as rooms.js has made it
  function breathe(R) { const v = R.z.airV; if (!v || v === R.air) return; R.shared = v; R.air0 = Float32Array.from(v); R.air = R.z.airV = Float32Array.from(v); airOf(R, R.q.from, R.airA); airOf(R, R.q.k, R.airB); paintAir(R, R.q.t < 1 ? R.k || 0 : 1); if (R.q.t >= 1 && R.q.k !== R.home) paintHaze(R, 1); }
  // ---- turning ---- to: a season, or the next one. o: { from: where the ring starts, quiet, dur: seconds, hand: true when whoever asked moves it himself with E.sweep, reach: how far a ring moved by hand goes, clock: { a: first angle, dir: 1 or -1 } for a front that goes round like the hand of a clock }
  E.turn = (z, to, o = {}) => {
    const R = room(z); if (!R || !E.on) return false; const q = R.q; if (to == null) to = (q.k + 1) % 4; else if (typeof to === 'string') to = SEASONS.indexOf(to); if (!(to >= 0 && to < 4) || to === q.k) return false;
    const d = table?.image?.data; if (q.t < 1) finish(R); if (front) { front.laid = false; const f = front; front = null; if (f.q.t < 1) paintRock(f, f.k); } if (d) R.rowA.set(d.subarray(R.i * 32, R.i * 32 + 32)); if (R.air0) { R.airA.set(R.z.airV); airOf(R, to, R.airB); } rowOf(R, to, R.rowB); q.from = q.k; q.k = to; q.t = 0; R.k = 0; R.last = G.time; R.hand = !!o.hand; R.reach = o.reach || 0; R.clock = o.clock || null; R.laid = false; R.stepT = 0; R.flip = false; R.from.copy(o.from || R.vane?.pos || V.set(...R.z.pos));
    let far = 0; const p = R.z.pos, r = R.z.rad; far = Math.hypot(Math.abs(p[0] - R.from.x) + r[0] * .75, Math.abs(p[1] - R.from.y) + r[1] * .6, Math.abs(p[2] - R.from.z) + r[2] * .75); R.dur = o.dur || clamp(far / SPEED, 2.4, 4.2); const near = clamp(R.from.distanceTo(G.gfx.camera.position) / SPEED, .35, R.dur - .9) / R.dur; R.mid = R.hand ? .5 : near; R.span = R.hand ? .5 : Math.min(.40, .85 / R.dur); motes(R); if (R.vane) vanes.point(R.vane, to); if (lastRow && o.dur !== .2) { front = R; paintRock(R, 0); } state(R);
    if (!R.hand) { ring.room = R; ring.k = to; const c = TINT[to]; WAVE.copy(c); gfx.wave(R.from, WAVE, { speed: SPEED, life: R.dur * 1.15, strength: calm() ? .5 : R.day ? 1.5 : 1.15, wide: 5 }); if (!calm()) gfx.shock(R.from, 34, .030, 1.1); if (!o.quiet) { V.copy(R.from).lerp(G.player.pos, .6); G.audio.play('season-' + SEASONS[to], { pos: V, gain: .95 }); } }
    G.season.tell(R.id, q); return true;
  };
  // For the hand of the clock: how far the change has gone, 0..1
  E.sweep = (R, t) => { if (R.q.t < 1) step(R, clamp(t)); };
  // One bite of the two volumes: first the haze, then the bounce, CHUNK cells a frame
  const CHUNK = 2600; function piece(R, k) { const n = R.cells.length, a = R.at; if (a < n) { paintHaze(R, k, a, a + CHUNK); R.at = Math.min(n, a + CHUNK); } else { paintBounce(R, k, a - n, a - n + CHUNK); R.at = a + CHUNK; if (R.at >= n * 2) R.at = null; } }
  function step(R, t) {
    const q = R.q; q.t = t; if (t >= 1) { finish(R); return; } const k = smooth(R.mid - R.span, R.mid + R.span, t); if (k !== R.k) { R.k = k; paintRock(R, k); paintAir(R, k); if (lampsSet) paintLamps(R, k); } // the two volumes go in a few steps, never both in one frame
    const n = Math.floor(k * 6); if (n !== R.stepT) { R.stepT = n; if (R.at == null) { R.at = 0; R.kAt = k; } } if (R.at != null) piece(R, R.kAt); state(R);
  }
  function finish(R) { const q = R.q; if (front === R) { line(null); front = null; } if (R.clock) growth.U.uHand.value.set(-1, 0, 0, 1); R.clock = null; R.reach = 0; q.t = 1; q.from = q.k; R.fresh = false; R.k = 1; R.hand = false; R.at = 0; R.kAt = 1; paintRock(R, 1); paintAir(R, 1); if (lampsSet) paintLamps(R, 1); state(R); G.season.tell(R.id, q); if (ring.room === R) ring.room = null; }
  // Called by everybody who drives it; only the first call of a frame counts
  E.update = dt => {
    if (!E.on || dt <= 0 || stamp === G.time) return; stamp = G.time; if (!warmed) { warmed = true; for (const R of E.rooms) breathe(R); const R = E.rooms.reduce((a, b) => b.cells.length > (a?.cells.length || 0) ? b : a, null); if (R) warm(R); } if (!lampsSet) { lampSet(); for (const R of E.rooms) if (R.q.k !== R.home) paintLamps(R, 1); }
    for (const R of E.rooms) { breathe(R); if (R.q.t < 1 && !R.hand) step(R, Math.min(1, R.q.t + dt / R.dur)); else if (R.q.t >= 1 && R.at != null) piece(R, 1); }
    // what a season sounds like where you are
    const h = G.rooms.here, R = h && room(h), k = R ? R.q.k : -1, live = G.state === 'play'; wind ||= G.audio.loop('leaf-wind', { gain: 0 }); hum ||= G.audio.loop('noon-hum', { gain: 0 }); wind.set({ gain: live && k === 3 ? .6 : live && k === 0 ? .16 : 0 }); hum.set({ gain: live && k === 2 ? .5 : 0 });
  };
  // Where a colour is wanted: the season of a room, or null
  E.hang = (R, o) => { const v = vanes.hang({ ...o, zone: R, k: R.q.k }); return v; };
  gfx.preRender.push(dt => {
    if (!E.on) return; if (G.level !== level) { if (G.level) E.reset(); return; } gfx.camera.updateMatrixWorld(); const eye = gfx.camera.position; growth.draw(eye); cover.draw(eye); vanes.draw(gfx.frozen ? 0 : dt, G.time);
    const K = E.rooms.find(q => q.clock && q.q.t < 1), R = K || ring.room; if (!R) { // between turns the same few hundred flakes come down slowly round the ship, so that a room of books or crystal shows its season too
      const h = locate(level.zones, eye.x, eye.y, eye.z, AT); let H = null; if (h.w > .15) for (const r of E.rooms) if (r.i === h.i) H = r; const k = H && H.q.t >= 1 && (H.vane || H.q.k !== H.home) ? H.q.k : -1; const df = Math.max(0, Math.min(.5, G.time - fallT)); fallT = G.time; if (fallK !== k) { fall -= df * 1.6; if (fall <= 0) { fall = 0; fallK = k; } } else if (k >= 0) fall = Math.min(1, fall + df * .7);
      const u = flock.u; flock.mesh.visible = fall > .02 && fallK >= 0; flock.g.instanceCount = flock.mesh.visible ? (gfx.quality === 'low' ? 170 : 380) : 0; if (flock.mesh.visible) { u.uFrom.value.set(eye.x, eye.y, eye.z, 20); u.uClock.value.set(0, 0, 0, 2); u.uCol.value.copy(TINT[fallK]); u.uKind.value.set(fallK, fall * (H?.day ? .8 : .95)); } } else { const u = flock.u, r = K ? 24 : E.radius(R), kk = K ? K.q.k : ring.k, c = TINT[kk]; u.uFrom.value.set(R.from.x, R.from.y, R.from.z, r); K ? u.uClock.value.set(K.clock.a + K.clock.dir * K.q.t * (TAU + .2), Math.max(K.z.rad[0], K.z.rad[2]) * .92, K.z.rad[1] * 1.1, K.clock.dir) : u.uClock.value.set(0, 0, 0, 0); u.uCol.value.copy(c); u.uKind.value.set(kk, Math.min(1, R.q.t * 9) * smooth(1, K ? .97 : .78, R.q.t) * (calm() ? .55 : 1)); flock.g.instanceCount = gfx.quality === 'low' ? 240 : SWARM; flock.mesh.visible = true; if (K) for (let i = 1; i < 4; i++) { const a = u.uClock.value.x, d = i * 11; V.set(R.from.x + Math.cos(a) * d, R.from.y + 3, R.from.z + Math.sin(a) * d); gfx.addLight(V, c, 60, 17); } else if (!calm()) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 1; V.set(R.from.x + Math.cos(a) * r, R.from.y, R.from.z + Math.sin(a) * r); if (r < 70 && G.world.sd(V.x, V.y, V.z) > 1) gfx.addLight(V, c, 110 * (1 - R.q.t), 20); } }
  });
  // Everything as it was found
  E.reset = () => {
    if (!level) { E.on = false; return; } for (const R of E.rooms) { if (R.shared) { R.z.airV = R.shared; } R.z.motes = R.motes0; if (table && table === gfx.terrainMaterial.uniforms.tRooms.value) { table.image.data.set(R.row0, R.i * 32); if (lastRow) table.image.data.fill(0, lastRow, lastRow + 32); table.needsUpdate = true; } R.glow.forEach((c, i) => c.copy(R.glow0[i])); for (const l of R.lamps || []) l.c.copy(l.c0); for (const [it, w, g] of R.grown) { it.i[3] = w; it.glowA = g; if (it.sub) it.sub.i[3] = w; } if (shafts && R.beams) for (const [i, r, g, b] of R.beams) { shafts.geometry.attributes.aC.setXYZ(i, r, g, b); shafts.geometry.attributes.aC.needsUpdate = true; }
      const A = gfx.level === level && gfx.airTex?.image?.data, D = gfx.level === level && gfx.staticData; for (let i = 0; i < R.cells.length; i++) { const p = R.cells[i]; if (A && R.haze0) for (let e = 0; e < 4; e++) A[p + e] = R.haze0[i * 4 + e]; if (D) for (let e = 0; e < 3; e++) D[p + e] = Math.max(0, D[p + e] - R.delta[i * 3 + e]); } if (A) gfx.airTex.needsUpdate = true; if (D) gfx.staticDirty = true; }
    if (G.season.live) { G.season.of = of0; G.season.turn = turn0; G.season.live = false; } front = null; line(null); lastRow = 0; growth.reset(); cover.clear(); vanes.clear(); fall = 0; fallK = -1; if (flock) { flock.g.instanceCount = 0; flock.mesh.visible = false; } wind?.stop?.(.3); hum?.stop?.(.3); wind = hum = null; E.rooms = []; ring.room = null; level = table = shafts = null; E.on = false; lampsSet = false;
  };
  return E;
}
