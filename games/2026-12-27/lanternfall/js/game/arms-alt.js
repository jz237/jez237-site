// Second voices: four alternates that change what the cave itself is doing.
// TETHER a line of light that swings the ship and reels machines in. VESPER a winged lamp that flies with you. SEEDSTONE real crystal, grown out of the wall.
// STILLWATER a sphere of slow time that keeps every blow struck inside it, then pays them all back at once.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { spare, want } from './signs.js';
import { MINDS } from './enemy-minds.js';
import { build, flat, MIX } from './weapons.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), FWD = new THREE.Vector3(0, 0, -1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), F = v3(), N = v3(), S = v3(), T = v3(), U = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M4 = new THREE.Matrix4();
const col = (r, g, b) => new THREE.Color(r, g, b), WHITE = col(1, 1, 1);
export const defs = [
  { id: 'tether', name: 'Tether', short: 'TTH', color: col(1, .86, .26), start: 3, max: 3, wait: .22 }, { id: 'vesper', name: 'Vesper', short: 'VSP', color: col(1, .50, .66), start: 1, max: 3, wait: .9 },
  { id: 'seedstone', name: 'Seedstone', short: 'SDS', color: col(.12, 1, .36), start: 3, max: 8, wait: .7 }, { id: 'stillwater', name: 'Stillwater', short: 'STL', color: col(.28, .66, 1), start: 2, max: 4, wait: 1.1 }];

const HINT = { tether: ['Hold to reel yourself in, let go to fly on', 'A tap stays hooked. Small machines come to you, stunned, and take double damage.'], vesper: ['It flies with you for a while', 'It lights the way, shoots what troubles you, and spends its last breath on an enemy.'], seedstone: ['Throw it at a wall for cover', 'The crystal stops shots and impales whatever stands there. Thrown at a machine, it grows inside it.'], stillwater: ['Everything inside is slow, except you', 'Blows struck in still water are kept, and all land at once when it ends.'] };

// ---- shapes, as part lists for build() in weapons.js ----
const cone = (K, r, h, n = 6) => K.flat(new THREE.ConeGeometry(r, h, n)), torus = (R, r, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc), ico = (K, r, d = 0) => K.flat(new THREE.IcosahedronGeometry(r, d)), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
// One wing, seen from above, root at the origin, reaching out along x (s = 1 right, -1 left). Extruded so both faces draw
const wing = (K, s, pts, depth) => { const o = new THREE.Shape(); o.moveTo(0, 0); for (const [a, b, c, d, e, f] of pts) o.bezierCurveTo(a * s, b, c * s, d, e * s, f); const g = new THREE.ExtrudeGeometry(o, { depth, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -depth / 2); g.rotateX(-H); return K.flat(g); };
const FORE = [[.25, .55, 1.0, 1.05, 1.75, .95], [1.95, .80, 1.55, .25, 1.05, .02], [.7, -.10, .3, -.12, 0, 0]], HIND = [[.35, .05, .95, .05, 1.15, -.35], [1.2, -.75, .95, -1.05, .70, -1.12], [.45, -.8, .15, -.5, 0, 0]];
export const parts = {
  hook: K => { const M = K.MIX, p = [[ico(K, .13, 1), M.glow], [cyl(.05, .09, .34, 6), M.brass, [0, 0, .22], [H, 0, 0]], [torus(.11, .025, 5, 14), M.brass, [0, 0, .38]]]; for (let i = 0; i < 3; i++) { const a = i * TAU / 3, s = Math.sin(a), c = Math.cos(a); p.push([cone(K, .05, .42, 4), M.glint, [s * .19, c * .19, -.16], [-H, 0, 0]], [cyl(.03, .04, .22, 5), M.steel, [s * .12, c * .12, .04], [0, 0, -a]]); } return p; },
  moth: K => { const M = K.MIX, p = [[ico(K, .24, 2), M.glow, [0, 0, .30], [0, 0, 0], [.85, .85, 1.45]], [torus(.23, .028, 5, 20), M.brass, [0, 0, .14]], [torus(.21, .028, 5, 20), M.brass, [0, 0, .42]], [ico(K, .22, 1), M.dark, [0, .02, -.08], [0, 0, 0], [1, 1, 1.15]], [ico(K, .15, 1), M.steel, [0, .02, -.36]], [cone(K, .10, .26, 6), M.brass, [0, 0, .72], [H, 0, 0]]]; for (const s of [-1, 1]) p.push([ico(K, .055, 1), M.glow, [s * .09, .06, -.46]], [cyl(.008, .016, .42, 4), M.brass, [s * .13, .20, -.56], [-.9, 0, -s * .45]], [ico(K, .035), M.glow, [s * .22, .33, -.72]]); return p; },
  fore: (K, s) => { const M = K.MIX, p = [[wing(K, s, FORE, .025), M.glint]]; for (const [x, z, L, a] of [[.80, -.50, 1.85, .56], [.70, -.30, 1.45, .40], [.52, -.10, 1.05, .16]]) p.push([cyl(.012, .022, L, 4), M.brass, [s * x, .012, z], [0, s * a, s * H]]); p.push([cyl(.13, .13, .05, 10), M.glow, [s * 1.18, 0, -.55]]); return p; },
  hind: (K, s) => { const M = K.MIX; return [[wing(K, s, HIND, .022), M.glint], [cyl(.010, .018, 1.05, 4), M.brass, [s * .46, .012, .28], [0, -s * .62, s * H]], [cyl(.09, .09, .045, 10), M.glow, [s * .80, 0, .52]]]; },
  seed: K => { const M = K.MIX, p = [[K.flat(new THREE.OctahedronGeometry(.30, 0)), M.glint, [0, 0, 0], [0, 0, 0], [1, 1.7, 1]], [ico(K, .16, 1), M.glow]]; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4, s = Math.sin(a), c = Math.cos(a); p.push([cone(K, .07, .5, 4), M.glint, [s * .26, -.06, c * .26], [c * .55, 0, -s * .55]]); } p.push([torus(.29, .03, 5, 20), M.brass, [0, -.05, 0], [H, 0, 0]]); return p; },
  bead: K => { const M = K.MIX; return [[new THREE.IcosahedronGeometry(.30, 3), M.glint], [ico(K, .13, 1), M.glow], [torus(.44, .025, 5, 28), M.brass, [0, 0, 0], [1.2, 0, .3]], [torus(.52, .018, 5, 28), M.brass, [0, 0, 0], [.3, .9, 0]]]; }
};

// The relics as they lie in their caches (pickups.js draws them)
const GEM = [.10, .04, .80], K0 = () => ({ flat, MIX: { ...MIX, glint: GEM } }), at = (list, p, r, s) => { const g = build(list); return [g, null, p, r, s]; }, join = list => { const gs = list.map(q => { const g = q[0]; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...q[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(...q[3])), new THREE.Vector3(q[4], q[4], q[4]))); return g; }), o = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) { const a = []; for (const g of gs) a.push(...g.attributes[k].array); o.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); } return o; };
export const relics = {
  // the hook, standing in a coil of its own line
  tether: () => { const K = K0(); return join([at(parts.hook(K), [0, .48, 0], [H, 0, 0], 1.7), at([...[0, 1, 2, 3].map(i => [torus(.60 - (i % 2) * .05, .045, 6, 34), i % 2 ? MIX.glow : MIX.brass, [0, -.62 + i * .15, 0], [H + .06 * (i % 2 ? 1 : -1), 0, 0]]), [cyl(.12, .20, .66, 8), MIX.dark, [0, -.42, 0]], [cyl(.62, .70, .08, 10), MIX.steel, [0, -.76, 0]]], [0, 0, 0], [0, 0, 0], 1)]); },
  // the moth at rest, wings raised
  vesper: () => { const K = K0(), up = .62; return join([at(parts.moth(K), [0, 0, 0], [H * .8, 0, 0], .95), ...[-1, 1].flatMap(s => [at(parts.fore(K, s), [0, .1, -.05], [H * .8, 0, s * up * .5], .72), at(parts.hind(K, s), [0, -.05, -.05], [H * .8, 0, s * up * .3], .72)])]); },
  // a seed held in four claws of its own crystal
  seedstone: () => { const K = K0(); return join([at(parts.seed(K), [0, .10, 0], [0, 0, 0], 1.55), at([[cone(K, .34, .34, 7), MIX.dark, [0, -.72, 0]], ...[0, 1, 2, 3, 4].flatMap(i => { const a = i * TAU / 5, s = Math.sin(a), c = Math.cos(a), h = .55 + .28 * ((i * .618) % 1); return [[cone(K, .13, h, 5), MIX.glint, [s * .40, -.55 + h * .4, c * .40], [c * .42, 0, -s * .42]]]; })], [0, 0, 0], [0, 0, 0], 1)]); },
  // one drop that never falls, inside two hoops
  stillwater: () => build([[new THREE.LatheGeometry([[0, -.58], [.26, -.52], [.43, -.34], [.48, -.12], [.40, .12], [.24, .38], [.10, .62], [0, .82]].map(q => new THREE.Vector2(...q)), 26), GEM], [ico(K0(), .17, 2), MIX.glow, [0, -.14, 0]], [torus(.84, .045, 6, 44), MIX.brass, [0, 0, 0], [.5, .3, 0]], [torus(.96, .022, 5, 48), MIX.glow, [0, 0, 0], [1.4, .2, 0]], ...[0, 1, 2].map(i => [ico(K0(), .07), MIX.steel, [Math.sin(i * 2.1) * .84, Math.cos(i * 2.1) * .78, Math.cos(i * 2.1) * -.4]])])
};

// ---- crystal that has just grown: an opaque prism whose inside is worked out per pixel ----
function prism() {
  const P = [], tri = (...q) => { for (const v of q) P.push(...v); }, n = 6, r0 = [], r1 = [], top = [.10, 1, -.06]; for (let i = 0; i < n; i++) { const a = -i / n * TAU, k = .88 + .24 * ((i * .618) % 1), y = .70 + .13 * ((i * .37 + .2) % 1); r0.push([Math.cos(a) * k, 0, Math.sin(a) * k]); r1.push([Math.cos(a) * k * .84, y, Math.sin(a) * k * .84]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(r0[i], r0[j], r1[j], r0[i], r1[j], r1[i], r1[i], r1[j], top); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
}
const crystalMat = gfx => gfx.gMaterial({
  name: 'seedcrystal', attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec3 vR;vec3 vAx;vec4 vI;vec4 vK;',
  vertex: /* glsl */`vec3 d=iB.xyz;float L=length(d);d=L>1e-5?d/L:vec3(0.,1.,0.);vec3 u=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(u,d);float a=iD.x*6.283,g=iB.w;vec3 q=position;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
pos=iA.xyz+(u*q.x+v*q.z)*iA.w*(.4+.6*g)+d*q.y*L*g;nrm=normalize(u*q.x+v*q.z+d*.3);vR=iA.xyz;vAx=d*max(L*g,.05);vI=iC;vK=vec4(iD.xyz,iA.w);`,
  surface: /* glsl */`
vec3 n=normalize(cross(dFdx(vPos),dFdy(vPos)));if(dot(n,V)<0.)n=-n; vec3 p=vPos-vR,hue=vI.rgb;float L=length(vAx),R=vK.w,K=vK.x*47.,heat=vK.z;vec3 ax=vAx/L;float h=dot(p,ax)/L;
n=normalize(n+ax*(vnoise(vec3(h*L*3./R,K,atan(p.x,p.z)*2.))-.5)*.14); vec3 rd=refract(-V,n,.66);
float b=dot(rd,ax),dd=dot(rd,p),e=dot(ax,p),t=clamp((b*e-dd)/max(1.-b*b,.06),0.,R*3.);vec3 q=p+rd*t;float w=dot(q,ax)/L,dc=length(q-ax*w*L)/R;float core=exp(-dc*dc*3.4)*smoothstep(1.04,.25,w);core*=.65+.7*vnoise(vec3(w*L*1.3/R-uTime*.5,K,uTime*.2));
float veil=0.;for(float i=0.;i<3.;i++){vec3 z=(p+rd*R*(.25+.55*i))/R;veil+=smoothstep(.55,.8,vnoise(z*1.7+K+i*9.))*(1.-i*.22)*.5;float pl=abs(fract(dot(z,normalize(h33(vec3(K,i,3.))-.5))*.8+K)-.5);veil+=smoothstep(.05,0.,pl)*smoothstep(.45,.7,vnoise(z*1.1+i*3.))*.6;}
vec3 ex=p+rd*R*1.7;ex-=ax*dot(ex,ax);vec3 sx=normalize(cross(ax,abs(ax.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),sy=cross(sx,ax);float back=h11(floor((atan(dot(ex,sy),dot(ex,sx))/6.28318+.5)*6.)*7.3+K);
float nv=sat(dot(n,V)),fr=pow(1.-nv,3.);vec3 amb=giAt(vPos+n*1.5);vec3 body=mix(hue*hue*.5+.01,mix(vec3(1.),hue,.5),sat(veil*.6+back*.3+fr*.5));
s.albedo=body*body*.13;s.rough=.06+.05*veil;s.sss=.6;s.normal=n; s.emissive=hue*hue*vI.a*(core*(.75+.8*back)+veil*(.06+.5*core)+back*.015)+mix(hue,vec3(1.),.35)*vI.a*pow(core,4.)*.9+body*amb*(.05+.30*back+.22*veil)+mix(hue,vec3(1.),.5)*fr*(amb*.5+vI.a*.07);
float hot=heat*smoothstep(1.,.1,abs(h-1.+heat*.6));s.emissive+=mix(hue,vec3(1.),.6)*hot*2.6; // the growing tip is white
if(vK.y>.01){vec3 g3=vPos*1.5+K;float c=abs(vnoise(g3)*2.-1.),c2=abs(vnoise(g3*2.3+4.)*2.-1.),ck=max(smoothstep(.10*vK.y+.015,0.,c),.7*smoothstep(.12*vK.y,0.,c2));s.emissive+=mix(hue,vec3(1.),.6)*ck*(.3+2.2*vK.y)*vI.a;s.rough+=ck*.4;}`
});

// ---- the skin of still water: bends what is behind it, brightest at the rim and where it meets the rock; rings run out where something crosses ----
const waterMat = (gfx, U) => gfx.fxMaterial({
  name: 'stillwater', attributes: 'in vec4 iA,iB;', varyings: 'vec4 vS;vec4 vT;', uniformsGLSL: 'uniform vec4 uRip[8];', uniforms: { uRip: U },
  head: /* glsl */`float wv(vec3 p,float t){float h=vnoise(p*.34+vec3(0.,t*.22,0.))*1.5+vnoise(p*.9-vec3(t*.16,0.,t*.1))*.5;for(int i=0;i<8;i++){float a=uRip[i].w;if(a<=0.)continue;float d=distance(p,uRip[i].xyz),r=a*7.;h+=sin((d-r)*3.)*exp(-pow((d-r)*.7,2.)-a*1.6)*1.3;}return h;}`,
  vertex: 'float br=sin(uTime*.9+position.y*3.+iB.y)*.006+sin(uTime*.6+position.x*4.)*.006;nrm=position;pos=iA.xyz+position*iA.w*(1.+br);vS=iA;vT=iB;',
  fragment: /* glsl */`
vec3 n=normalize(vNrm),p=vPos;bool ins=distance(uEye,vS.xyz)<vS.w;float k=vT.x,e=.22,h=wv(p,uTime);vec3 a=normalize(cross(n,vec3(.31,.87,.38))),b=cross(n,a);vec3 g=a*(wv(p+a*e,uTime)-h)/e+b*(wv(p+b*e,uTime)-h)/e;vec3 N=normalize(n-g*.55);
float nv=abs(dot(N,V)),fr=pow(1.-nv,ins?2.2:2.8),line=1.-soft(1.0);vec3 vn=(viewMatrix*vec4(N,0.)).xyz;vec2 off=vn.xy*(ins?.020+.05*fr:.03+.11*fr)*vec2(uRes.y/uRes.x,1.)*(gl_FrontFacing?1.:-1.);
vec3 bg=vec3(sceneAt(suv-off*1.06).r,sceneAt(suv-off).g,sceneAt(suv-off*.94).b);vec3 tint=vec3(.42,.74,1.);
float cov=sat((ins?.16:.34)+.9*fr)*k;float crest=smoothstep(.62,.95,h/2.),ca=pow(sat(1.-abs(vnoise(p*.55+g*1.4+uTime*.12)*2.-1.)),9.);
c.rgb=bg*mix(vec3(1.),tint,.55)*cov*(1.+.5*crest);c.a=cov;
vec3 film=.55+.45*cos(6.283*(fr*1.1+h*.25+vec3(0.,.28,.55)));c.rgb+=(tint*tint*(fr*1.15+ca*.30+crest*.10)*mix(vec3(1.),film,.45)+vec3(.55,.85,1.)*(line*line*2.6+pow(line,6.)*4.)*(.55+.7*vnoise(p*1.6+uTime*.5)))*k*(ins?.55:1.);
float close=vT.z;c.rgb+=tint*close*(.35+3.*pow(ca,.5)*close+fr*3.);c*=smoothstep(.15,1.6,vDepth);`
});

export function create(kit) {
  const { G, gfx, P, W, AIM, GLOW, RIB, glow, rib, core, spark, strike, splash, scorch, muzzle, calm } = kit, w = G.world, say = (n, o) => G.audio.play(n, o), hue = id => kit.def(id).color, liveTargets = f => { for (let i = G.targets.length - 1; i >= 0; i--) { const t = G.targets[i]; if (t && t.alive) f(t); } };
  const rip = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)); let ripI = 0;
  const mHook = kit.model(kit.build(parts.hook(kit)), 2), mMoth = kit.model(kit.build(parts.moth(kit)), 4), mForeL = kit.model(kit.build(parts.fore(kit, -1)), 4), mForeR = kit.model(kit.build(parts.fore(kit, 1)), 4), mHindL = kit.model(kit.build(parts.hind(kit, -1)), 4), mHindR = kit.model(kit.build(parts.hind(kit, 1)), 4), mSeed = kit.model(kit.build(parts.seed(kit)), 6), mBead = kit.model(kit.build(parts.bead(kit)), 3), mDrop = kit.model(kit.build([[kit.flat(new THREE.IcosahedronGeometry(1, 1)), kit.MIX.glint]]), 72);
  const crystals = kit.pool(new kit.Pool(G, prism(), crystalMat(gfx), 150, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], gfx.gScene)), water = kit.pool(new kit.Pool(G, new THREE.SphereGeometry(1, 72, 44), waterMat(gfx, { value: rip }), 2, [['iA', 4], ['iB', 4]], gfx.fScene, 9));
  const putCrystal = (p, ax, r, grow, c, lit, seed, crack = 0, heat = 0) => { const q = crystals; if (q.n >= q.cap) return; const i = q.n++ * 4, [a, b, e, f] = q.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = r; b[i] = ax.x; b[i + 1] = ax.y; b[i + 2] = ax.z; b[i + 3] = grow; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = lit; f[i] = seed; f[i + 1] = crack; f[i + 2] = heat; f[i + 3] = 0; };
  const segDist = (p, a, b) => { S.subVectors(b, a); const t = clamp(U.subVectors(p, a).dot(S) / Math.max(S.lengthSq(), 1e-4)); return U.copy(a).addScaledVector(S, t).distanceTo(p); };

  // ---------------------------------------------------------------- holding a machine: stunned, slowed, or in still water
  // While held, a target's hit() goes through here first. `pace` on a machine is how fast its own time runs.
  const holds = new Map();
  function hold(t) {
    let h = holds.get(t); if (h) return h; h = { t, raw: t.hit, stun: 0, slow: 0, mul: 1, mulT: 0, sea: null, sum: 0, dir: v3(), seed: rnd() }; pace();
    h.wrap = t.hit = (n, p, d, kind) => { if (h.mulT > 0) n *= h.mul; if (h.sea && t.alive) { const back = h.sea.back; store(h, t.boss ? n * .35 : back ? n * .3 / PAY : n, p, d); if (!t.boss && !back) return 'hurt'; } return h.raw.call(t, n, p, d, kind); }; holds.set(t, h); return h;
  }
  kit.hold = hold; kit.moth = { body: mMoth, foreL: mForeL, foreR: mForeR, hindL: mHindL, hindR: mHindR }; // tempers-a.js
  const unhold = h => { if (h.t.hit === h.wrap) h.t.hit = h.raw; h.t.pace = 1; h.t.steeped = false; holds.delete(h.t); };
  function stepHolds(dt) {
    for (const h of holds.values()) {
      const t = h.t; if (!t.alive) { unhold(h); continue; } h.stun -= dt; h.slow -= dt; h.mulT -= dt; t.pace = h.stun > 0 ? .03 : Math.min(h.slow > 0 ? .3 : 1, h.sea ? STILL : 1); if (h.stun <= 0 && h.slow <= 0 && h.mulT <= 0 && !h.sea && !h.sum) { unhold(h); continue; }
      if (h.stun > 0) { if (inChoir(t)) t.a.open = Math.max(t.a.open, .9); /* yanked open: shells and mirrors have nothing left to hide behind */ const c = hue('tether'), k = Math.min(1, h.stun * 2.5), r = t.radius * 1.25 + .5; for (let i = 0; i < 3; i++) { const a = gfx.time * 5.5 + i * TAU / 3 + h.seed * 9; A.copy(t.pos).addScaledVector(P.right, Math.cos(a) * r).addScaledVector(P.up, Math.sin(a) * r); B.copy(t.pos).addScaledVector(P.right, Math.cos(a - .45) * r).addScaledVector(P.up, Math.sin(a - .45) * r); glow.put(GLOW.bolt, B, A, .26, c, 1.5 * k); } A.copy(P.fwd).negate(); rib.put(RIB.orbit, t.pos, A, .07, c, 1.1 * k, r, h.seed, (gfx.time * .9) % 1); }
    }
  }
  // Teaches the choir to run each machine on its own clock. Done once, from outside, the first time something is held
  function pace() {
    const Ch = G.enemies; if (!Ch || Ch.paced) return; Ch.paced = true; const R = e => e.pace ?? 1, wrap = (o, k, f) => { const was = o[k]; if (typeof was === 'function') o[k] = f(was); };
    wrap(Ch, 'sense', f => function (e, dt) { const r = R(e), k = dt * (1 - r); e.age -= k; e.t -= k; e.cool += k; e.touchT += k; this.dt = dt * r; return f.call(this, e, dt * r); });
    for (const k of ['patrol', 'fly', 'pose']) wrap(Ch, k, f => function (e, dt) { return f.call(this, e, dt * R(e)); }); wrap(Ch, 'turn', f => function (e, d, rate, dt) { return f.call(this, e, d, rate, dt * R(e)); });
    for (const k of Object.keys(MINDS)) wrap(MINDS, k, f => (e, Q, dt) => f.call(MINDS, e, Q, dt * R(e)));
  }
  const inChoir = t => !t.boss && !!t.T && !!t.a, mass = t => (t.T?.mass ?? 3) * (t.elite ? 1.3 : 1);

  // ---------------------------------------------------------------- TETHER
  // Hold to reel, let go to fly on with everything you gained. A tap stays hooked until it arrives, or until the next tap.
  const REACH = 82, RECHARGE = 2.4, L = { on: false, mode: '', at: v3(), n: v3(), from: v3(), t: 0, out: 0, len: 0, target: null, loot: [], btn: false, lock: false, sp: 0, peak: 0, tick: 0, rope: 0, blind: 0, back: 0, end: v3(), soft: 0, glide: 0, fuel: 0 };
  const down = () => !G.demo && G.input.held('alt');
  function castTether() {
    const o = P.pos; D.subVectors(AIM, o).normalize(); let far = w.raycast(o, D, REACH, 0), mode = far >= 0 ? 'rock' : 'miss'; if (far < 0) far = REACH; else { L.at.copy(o).addScaledVector(D, far); w.normal(L.at, L.n); }
    const q = kit.props(o, D, Math.min(far, 64), .5, 2.5); if (q.d >= 0) { far = q.d; mode = 'rock'; L.at.copy(o).addScaledVector(D, far); L.n.copy(q.n); }
    // a generous line for things that move: it wants to catch something
    const pass = (p, r) => { E.subVectors(p, o); const s = E.dot(D); if (s < 1 || s > far + r) return -1; return E.addScaledVector(D, -s).length() < r ? s : -1; };
    let best = 1e9; L.target = null; liveTargets(t => { if (/crystal|prop|lamp/.test(t.kind || '')) return; const s = pass(t.pos, t.radius + 1.2 + .012 * o.distanceTo(t.pos)); if (s >= 0 && s - t.radius < best) { best = s - t.radius; L.target = t; } });
    L.loot.length = 0; if (!L.target) for (const p of G.pickups.list) if (L.loot.length < 10 && p.pos.distanceToSquared(o) > 16 && pass(p.pos, 3) >= 0) L.loot.push(p);
    if (L.target) { const t = L.target; mode = t.kind === 'mine' ? 'pop' : inChoir(t) && !t.boss && mass(t) <= 2.6 ? 'foe' : 'big'; far = Math.max(1, best); } else if (L.loot.length) { mode = 'loot'; far = Math.max(...L.loot.map(p => p.pos.distanceTo(o))); L.at.copy(o).addScaledVector(D, far); } else if (mode === 'miss') L.at.copy(o).addScaledVector(D, REACH);
    Object.assign(L, { on: true, mode, t: 0, out: 0, len: far, btn: down(), sp: 0, peak: 0, tick: 0, blind: 0, back: 0, hooked: false }); P.recoil = Math.min(1, P.recoil + .3); P.kick.addScaledVector(P.fwd, -.06); say('tether'); return mode !== 'miss';
  }
  function letGo(quiet) { if (!L.on) return; L.on = false; L.lock = true; L.back = .22; L.target = null; L.loot.length = 0; if (L.mode === 'rock' || L.mode === 'big') { L.glide = 1.15; L.soft = 1.7; } if (!quiet) say('switch', { gain: .5, rate: 1.5 }); }
  const drawn = o => muzzle(0, -.82, 1.7, o);
  // Never into the rock: the faster it closes, the earlier it brakes, and only the part of the speed that points at the wall is taken
  function cushion() {
    const v = P.vel, Lq = G.level.liquid; if (Lq?.kind === 'melt' && v.y < 0) { const h = Math.max(0, P.pos.y - Lq.y - 5.5); v.y = Math.max(v.y, -h * 3); if (L.on && L.mode === 'rock' && h < 1 && L.at.y < Lq.y + 4) letGo(); } // nor into the melt
    const sp = v.length(); if (sp < 16 || P.phasing) return; const near = w.sd(P.pos.x, P.pos.y, P.pos.z); if (near < sp * .05 + P.radius + .6) { w.normal(P.pos, N); const into = -v.dot(N); if (into > 20) v.addScaledVector(N, into - 20); } // a wall the ray slid past
    A.copy(v).divideScalar(sp); const h = w.raycast(P.pos, A, sp * .5, 1.8); if (h < 0) return; B.copy(P.pos).addScaledVector(A, h); w.normal(B, N); const into = -v.dot(N), lim = 9 + h * 4.2; if (into > lim) v.addScaledVector(N, into - lim);
  }
  const keep = (k, top) => { const s = P.vel.length(); if (s > 1 && s < top) P.vel.multiplyScalar(Math.min(Math.exp(k), top / s)); };
  function stepTether(dt) {
    const def = kit.def('tether'), c = def.color, full = Math.round(def.max * G.mods.get('ammo')); if (def.unlocked && !L.on && def.ammo < full && dt > 0) { L.fuel += dt; if (L.fuel >= RECHARGE) { L.fuel = 0; def.ammo++; if (W.currentAlt() === def) say('refill', { gain: .18, rate: 1.7 }); } } if (L.lock && !down()) L.lock = false;
    if (L.glide > 0) { L.glide -= dt; if (!L.on) keep(2.1 * dt * clamp(L.glide / .7), 78); } if (L.soft > 0) { L.soft -= dt; if (dt > 0) cushion(); }
    if (!L.on) { if (L.back > 0) { L.back -= dt; const k = clamp(L.back / .22); drawn(A); B.lerpVectors(A, L.end, k); glow.put(GLOW.soft, A, B, .3 * k, c, k * 1.4); glow.put(GLOW.soft, B, B, .9 * k, c, 2 * k); } return; }
    if (!P.alive || !P.control || G.state !== 'play' || G.powers?.cometT > 0) { letGo(true); return; } L.t += dt; const free = L.mode === 'rock' || L.mode === 'big'; if (L.btn && !down()) { L.btn = false; if (L.t > .26 && free) { letGo(); return; } } else if (!L.btn && free && L.t > .12 && !G.demo && G.input.pressed('alt')) { letGo(); return; }
    const t = L.target; if (t) { if (!t.alive || t.ghost) { letGo(true); return; } L.at.copy(t.pos); if (L.mode === 'big') { A.subVectors(P.pos, t.pos).normalize(); L.at.addScaledVector(A, t.radius * .85); } }
    drawn(E); const d0 = E.distanceTo(L.at); L.out = Math.min(1, L.out + dt * 290 / Math.max(8, L.len)); L.end.lerpVectors(E, L.at, L.out);
    if (L.out >= 1 && !L.hooked) { L.hooked = true; L.t = Math.max(L.t, 0); L.at0 = L.t; hooked(t, c); if (!L.on) return; }
    if (L.hooked && dt > 0) { if (L.mode === 'rock') reel(dt); else if (L.mode === 'foe') yank(t, dt, c); else if (L.mode === 'big') swing(t, dt); else if (L.mode === 'loot') gather(dt); }
    if (L.on) line(E, L.end, c, d0);
  }
  function hooked(t, c) {
    const m = L.mode; if (m === 'miss') { L.on = false; L.lock = true; L.back = .22; say('empty', { gain: .35, rate: 1.4 }); return; } spark(GLOW.star, L.end, c, 2.4, .16); P.shake(.06);
    if (m === 'rock') { L.rope = P.pos.distanceTo(L.at); L.soft = 9; G.fx.impact(L.at, L.n, 'metal', .4); scorch(L.at, .5, .2); G.fx.ring?.(L.at, L.n, c, 3.5, .35); say('tether-yank', { gain: .55, rate: 1.25 }); }
    else if (m === 'pop') { strike(t, 40, t.pos, D.subVectors(t.pos, P.pos).normalize(), 'tether'); letGo(true); }
    else if (m === 'foe') { D.subVectors(t.pos, P.pos).normalize(); strike(t, 8, A.copy(t.pos).addScaledVector(D, -t.radius * .8), D, 'tether'); if (!t.alive) { letGo(true); return; } const h = hold(t); h.stun = 3; h.mul = 2; h.mulT = 3; G.enemies.release?.(t); t.charge = 0; if (t.state === 'wind' || t.state === 'act' || t.state === 'notice') { t.state = 'rest'; t.t = 0; t.cool = Math.max(t.cool, .8); } say('tether-yank', { pos: t.pos }); G.fx.sparks(t.pos, A.copy(D).negate(), 14, { color: c, speed: 16, spread: .8, life: .5 }); }
    else if (m === 'big') { L.rope = P.pos.distanceTo(t.pos); L.soft = 9; say('tether-yank', { pos: L.at, rate: .75 }); G.fx.impact(L.at, A.subVectors(P.pos, t.pos).normalize(), 'metal', .6); }
    else say('tether-yank', { gain: .4, rate: 1.6 });
  }
  // The zip: the line hauls hard, sideways speed is kept, so a glancing hook becomes a swing
  function reel(dt) {
    const v = P.vel; A.subVectors(L.at, P.pos); const d = A.length(); A.divideScalar(d || 1); keep(2.0 * dt, 92); const u = v.dot(A), top = 88 * Math.sqrt(G.mods.get('speed')); if (u < top) v.addScaledVector(A, Math.min(top - u, (u < 0 ? 460 : 270) * dt)); v.clampLength(0, 98); cushion(); const sp = v.length(); L.peak = Math.max(L.peak, sp); P.boost = Math.min(1, P.boost + dt * .25);
    if ((L.tick -= dt) <= 0) { L.tick = .12; B.copy(L.at).addScaledVector(L.n, 1.2); L.blind = w.clear(P.pos, B, .05) ? 0 : L.blind + 1; if (L.blind > 2) { letGo(); return; } }
    gfx.post.aberration = Math.max(gfx.post.aberration, .0022 + .004 * clamp((sp - 35) / 50) * calm()); rush(sp, hue('tether'));
    if (d < 8.2 || L.t > 3.4) { // arrived: turn what is left along the wall, towards wherever the pilot is looking, and push off it
      N.copy(L.n); B.copy(v).addScaledVector(N, -v.dot(N)); C.copy(P.fwd).addScaledVector(N, -P.fwd.dot(N)); B.addScaledVector(C, L.peak * .72).clampLength(0, L.peak * .88); v.copy(B).addScaledVector(N, 8); G.fx.ring?.(L.at, N, hue('tether'), 6, .4); G.fx.dust?.(L.at, N, 1.4, 2); P.shake(.08); say('boost', { gain: .3, rate: 1.5 }); letGo(true);
    }
  }
  // Air torn past the ship
  function rush(sp, c) { const k = clamp((sp - 34) / 40); if (k <= 0) return; A.copy(P.vel).normalize(); B.crossVectors(A, Math.abs(A.y) < .9 ? Y : X).normalize(); C.crossVectors(A, B); for (let i = 0; i < 9; i++) { const f = (gfx.time * (1.7 + (i % 3) * .4) + i * .37) % 1, a = i * 2.4 + Math.floor(gfx.time * (1.7 + (i % 3) * .4) + i * .37) * 1.7, r = 3.2 + (i % 4) * 1.1; T.copy(P.pos).addScaledVector(A, 26 - 34 * f).addScaledVector(B, Math.cos(a) * r).addScaledVector(C, Math.sin(a) * r); F.copy(T).addScaledVector(A, 3 + 4 * k); glow.put(GLOW.bolt, T, F, .05, c, .5 * k * Math.sin(f * Math.PI)); } }
  // Small and middling machines come to you
  function yank(t, dt, c) {
    const h = hold(t); L.sp = Math.min(105, L.sp + 330 * dt); A.copy(P.pos).addScaledVector(P.fwd, 9 + t.radius); A.sub(t.pos); const d = A.length(), s = Math.min(d, L.sp * dt); t.pos.addScaledVector(A.divideScalar(d || 1), s); w.collide(t.pos, t.radius * .8, N); G.solid(t.pos, t.radius * .8, t.vel); t.vel.set(0, 0, 0); t.wp?.copy(t.pos); if (rnd() < dt * 40) G.fx.sparks(t.pos, A, 2, { color: c, speed: 6, spread: 1, life: .4 });
    if (d < 1.4 || L.t - L.at0 > 1.1) { h.stun = h.mulT = 2.4; W.pop(t.pos, c, t.radius * 1.5, .8); gfx.shock(t.pos, 12, .025 * calm(), .35); P.shake(.14); say('hit', { pos: t.pos, gain: .8, rate: .6 }); letGo(true); }
  }
  // Too heavy to move: the line holds it back, and swings the ship round it
  function swing(t, dt) {
    const v = P.vel; A.subVectors(t.pos, P.pos); const d = A.length(); A.divideScalar(d || 1); L.rope = Math.max(t.radius + 13, Math.min(L.rope, d + .5) - 9 * dt); keep(1.9 * dt, 66); if (d > L.rope) { const u = v.dot(A), sp = v.length(); v.addScaledVector(A, clamp((d - L.rope) * 9 - u, 0, 260 * dt)); if (u < 0 && v.lengthSq() > 1) v.setLength(Math.max(v.length(), sp)); /* the line turns the ship, it does not slow it */ }
    if (inChoir(t) && !t.boss) { const h = hold(t); h.slow = .25; h.mul = 1.25; h.mulT = Math.max(h.mulT, .1); } rush(v.length(), hue('tether')); if ((L.tick -= dt) <= 0) { L.tick = .3; D.copy(A); strike(t, 7, B.copy(L.at), D, 'tether'); G.fx.sparks(L.at, C.copy(A).negate(), 5, { color: hue('tether'), speed: 12, spread: .9, life: .4 }); if (t.alive && !w.clear(P.pos, L.at, 0)) { letGo(); return; } } if (L.t > 5 || d > REACH + 20) letGo();
  }
  function gather(dt) { let far = 0; for (let i = L.loot.length - 1; i >= 0; i--) { const p = L.loot[i]; A.subVectors(P.pos, p.pos); const d = A.length(); if (d < 2.8 || !G.pickups.list.includes(p)) { L.loot.splice(i, 1); continue; } p.vel.copy(A.divideScalar(d)).multiplyScalar(Math.min(110, 40 + (L.t - L.at0) * 260)).addScaledVector(P.vel, .9); p.pull = 1; if (d > far) { far = d; L.at.copy(p.pos); } } L.end.copy(L.at); if (!L.loot.length || L.t - L.at0 > 1.8) letGo(true); }
  // A whip as it flies, taut a moment after it bites, with beads of light running along it
  function line(a, b, c, d) {
    const since = L.hooked ? L.t - L.at0 : 0, slack = L.hooked ? .9 * Math.exp(-since * 10) * Math.cos(since * 60) + .015 : .75 * L.out + .1, flash = L.hooked ? Math.exp(-since * 8) : 0, n = a.distanceTo(b), t = gfx.time, k = 1 + 1.6 * flash; A.subVectors(b, a).normalize(); B.crossVectors(A, Math.abs(A.y) < .9 ? Y : X).normalize(); C.crossVectors(A, B); F.copy(a);
    for (let i = 1; i <= 14; i++) { const f = i / 14, e = Math.sin(f * Math.PI) * slack, w = f * n * .34 - t * 34; T.copy(a).addScaledVector(A, f * n).addScaledVector(B, Math.sin(w) * e).addScaledVector(C, Math.cos(w * .83) * e); glow.put(GLOW.soft, F, T, .30 + .25 * flash, c, 1.0 * k); glow.put(GLOW.soft, F, T, .075, PALE, 1.7 * k); F.copy(T); }
    if (flash > .05) rib.put(RIB.arc, a, b, .22 * flash, c, flash, .5 * flash, 3.3); for (let s = (t * 46) % 6, i = 0; s < n && i < 16; s += 6, i++) { S.copy(a).addScaledVector(A, s); glow.put(GLOW.soft, S, S, .36, c, 1.5); }
    if (n > 12) gfx.addLight(S.copy(a).addScaledVector(A, n * .55), c, 9 + 14 * flash, 11); Q.setFromUnitVectors(FWD, A); mHook.put(b, Q, 1.7, c, 1.6); glow.put(GLOW.soft, b, b, 1.3 + flash * 2, c, 1.1); gfx.addLight(S.copy(b).addScaledVector(A, -1.2), c, 42 + 130 * flash, 15);
  }

  // ---------------------------------------------------------------- VESPER
  const LIFE = 40, moths = [], stings = [];
  function castVesper() {
    const live = moths.filter(m => !m.dive); if (live.length >= 2) dive(live[0]); const m = { pos: v3(), vel: v3(), dir: v3().copy(P.fwd), up: v3().copy(P.up), age: 0, seed: rnd() * 9, side: live.some(q => q.side > 0) ? -1 : 1, shot: .5, scan: 0, target: null, last: null, dive: false, flap: 0, look: v3().copy(P.fwd), flash: 1, t: 0 }; muzzle(.4 * m.side, .7, 2.4, m.pos); m.vel.copy(P.vel).addScaledVector(P.fwd, 26).addScaledVector(P.up, 9).addScaledVector(P.right, m.side * 8); moths.push(m); say('vesper'); W.pop(m.pos, hue('vesper'), 1.8, .8); G.fx.burst(m.pos, hue('vesper'), 20, 9, { life: .9 }); P.kick.addScaledVector(P.up, -.04);
  }
  // Who is troubling the pilot most: the near ones, those awake, those about to strike
  function threat(m, reach) { let best = null, bs = 1e9; liveTargets(t => { if (/chime|crystal|prop|lamp/.test(t.kind || '') || !want(t, 'vesper')) return; const d = t.pos.distanceTo(P.pos); if (d > reach || t.pos.distanceTo(m.pos) > reach + 8) return; const e = t.owner || t; if (inChoir(e) && !e.awake && !m.dive) return; /* a bell-worm sleeps in all its bells */ const s = d * (t.boss ? 1.4 : 1) - (t.state === 'wind' || t.state === 'act' ? 22 : 0) - (t.kind === 'mine' ? 6 : 0) - (t === m.target ? 8 : 0) - (t === W.lastTarget ? 4 : 0) + (moths.some(o => o !== m && o.target === t) ? 10 : 0); if (s < bs && w.clear(m.pos, B.copy(t.pos).addScaledVector(A.subVectors(m.pos, t.pos).normalize(), t.radius * .9), .05)) { bs = s; best = t; } }); return best; }
  function dive(m) { if (m.dive) return; m.dive = true; m.t = 0; if (!m.target?.alive) m.target = m.last?.alive ? m.last : threat(m, 75); say('vesper', { pos: m.pos, rate: 1.35, gain: .8 }); }
  function endMoth(i, boom) {
    const m = moths[i], c = hue('vesper'); moths.splice(i, 1); if (!boom) { G.fx.burst(m.pos, c, 34, 5, { life: 1.6, grav: -.2 }); W.pop(m.pos, c, 4, .8); return; }
    G.fx.explode(m.pos, { size: 6.5, color: c, heat: .3, smoke: .2, debris: 0, light: .8, shock: .8 }); spark(GLOW.star, m.pos, c, 8, .26, 1.4); W.bloom(m.pos, c, 9, .45, 1.8); say('explode-m', { pos: m.pos, gain: .8, rate: 1.25 }); splash(m.pos, 8, 130, 'vesper', 2); kit.wipeShots(m.pos, 9);
  }
  function stepMoths(dt) {
    const c = hue('vesper'); for (let i = moths.length - 1; i >= 0; i--) {
      const m = moths[i]; m.age += dt; m.t += dt; m.flash = Math.max(0, m.flash - dt * 2.5); if (m.target && !m.target.alive) m.target = null; if (!m.dive && m.age > LIFE) dive(m); const left = LIFE - m.age;
      if (m.dive) { // the last thing it does is count
        const t = m.target; if (!t) { if ((m.target = threat(m, 75)) === null || m.t > 2.5) { endMoth(i, false); if (G.state === 'play') P.refuel(8); } if (!m.target) continue; } A.subVectors(m.target.pos, m.pos); const d = A.length(), sp = lerp(20, 88, smooth(.25, .8, m.t)); A.divideScalar(d || 1); m.vel.lerp(B.copy(A).multiplyScalar(m.t < .3 ? -10 : sp), 1 - Math.exp(-9 * dt)); if (d < m.target.radius + 1.8 || m.t > 3) { endMoth(i, true); continue; } G.fx.sparks(m.pos, B.copy(A).negate(), 2, { color: c, speed: 9, spread: .5, life: .5 });
      } else {
        if ((m.scan -= dt) <= 0) { m.scan = .2 + rnd() * .08; m.target = threat(m, 58); if (m.target) m.last = m.target; } const t = gfx.time, o = t * (m.target ? 1.5 : .9) + m.seed; C.copy(P.pos);
        // fighting it hangs at your shoulder; otherwise it goes ahead and looks round the corner for you
        if (m.target) C.addScaledVector(P.fwd, 10.5 + 2 * Math.sin(o * .7)).addScaledVector(P.right, m.side * (6.4 + Math.sin(o))).addScaledVector(P.up, 1.6 + 1.7 * Math.sin(o * 1.3)); else { const run = Math.min(15, 9 + P.speed * .22); C.addScaledVector(P.fwd, run).addScaledVector(P.right, m.side * 3.4 * Math.cos(o)).addScaledVector(P.up, 1.2 + 2.2 * Math.sin(o * 1.1)); }
        for (let k = 0; k < 3 && w.sd(C.x, C.y, C.z) < 1.4; k++) C.lerp(P.pos, .4); if (C.distanceToSquared(P.pos) < 40) C.copy(P.pos).addScaledVector(P.fwd, -5).addScaledVector(P.up, 2.5); /* no room ahead: it waits behind the shoulder */ B.subVectors(C, m.pos); const d = B.length(); if (d > 48) { G.fx.burst(m.pos, c, 10, 5); m.pos.copy(P.pos).addScaledVector(P.up, 2.2); m.vel.copy(P.vel); m.flash = 1; } m.vel.lerp(B.multiplyScalar(4.2).clampLength(0, 60).add(P.vel), 1 - Math.exp(-6.5 * dt));
        B.subVectors(m.pos, P.pos); { const s = B.length(); if (s < 6.5 && s > .01 && m.age > .4) m.vel.addScaledVector(B, (6.5 - s) * 26 * dt / s); } // never in the pilot's face
        for (const q of moths) if (q !== m) { B.subVectors(m.pos, q.pos); const s = B.length(); if (s < 4 && s > .01) m.vel.addScaledVector(B, (4 - s) * 6 * dt / s); }
        if (m.target && (m.shot -= dt) <= 0 && G.state === 'play') { const f = m.target; A.copy(f.pos); if (f.vel) A.addScaledVector(f.vel, f.pos.distanceTo(m.pos) / 130); A.sub(m.pos).normalize(); m.shot = m.volley ? .15 : .62; m.volley = !m.volley; stings.push({ pos: v3().copy(m.pos).addScaledVector(A, .9), dir: v3().copy(A), life: .7, target: f }); m.flash = .7; m.vel.addScaledVector(A, -3); say('vesper-shot', { pos: m.pos, gain: .5, rate: .94 + rnd() * .14 }); }
      }
      if (dt > 0) { m.pos.addScaledVector(m.vel, dt); if (w.collide(m.pos, .9, N) > 0) { const into = m.vel.dot(N); if (into < 0) m.vel.addScaledVector(N, -1.3 * into); if (m.dive && into < -20) { endMoth(i, true); continue; } } G.solid(m.pos, .7, m.vel); }
      if (m.target) A.subVectors(m.target.pos, m.pos).normalize(); else A.copy(m.vel).addScaledVector(P.fwd, 12).normalize(); m.dir.lerp(A, 1 - Math.exp(-9 * dt)).normalize(); A.copy(P.up).addScaledVector(B.copy(m.vel).sub(P.vel), .05); m.up.lerp(A, 1 - Math.exp(-6 * dt)).normalize(); drawMoth(m, dt, c, left);
    }
    for (let i = stings.length - 1; i >= 0; i--) { // its bolts lean a little towards what they were meant for
      const b = stings[i], step = 130 * dt; b.life -= dt; if (b.target?.alive) { A.subVectors(b.target.pos, b.pos).normalize(); if (A.dot(b.dir) > .7) b.dir.lerp(A, Math.min(1, dt * 5)).normalize(); } const s = kit.sweep(b.pos, b.dir, step, .35); let d = s.d, t = s.t, end = b.life <= 0; const r = step > 0 ? w.raycast(b.pos, b.dir, d, .05) : -1; if (r >= 0) { d = r; t = null; end = true; } b.pos.addScaledVector(b.dir, d); if (t && /crystal/.test(t.kind || '')) t = null, end = true; if (t) { end = true; strike(t, 9, b.pos, b.dir, 'vesper'); G.fx.sparks(b.pos, A.copy(b.dir).negate(), 5, { color: c, speed: 10, spread: .9, life: .35 }); }
      if (end) { spark(GLOW.star, b.pos, c, 1.5, .14); stings.splice(i, 1); continue; } A.copy(b.pos).addScaledVector(b.dir, -2.6); glow.put(GLOW.bolt, A, b.pos, .32, c, 1.1); B.copy(b.pos).addScaledVector(b.dir, -.5); core.put(0, B, b.dir, .5, .06, c); if (i < 5) gfx.addLight(b.pos, c, 16, 10);
    }
  }
  function drawMoth(m, dt, c, left) {
    const s = 1.15 * smooth(0, .35, m.age), low = !m.dive && left < 4, k = (low ? .55 + .45 * Math.sin(m.age * (14 + (4 - left) * 6)) : .92 + .08 * Math.sin(m.age * 3.3)) * (1 + m.flash * .8 + (m.dive ? .8 : 0)); m.flap += dt * (m.dive ? 8 : 15 + 10 * clamp(A.copy(m.vel).sub(P.vel).length() / 22)); const f = m.dive && m.t > .3 ? -.95 + .08 * Math.sin(m.flap * 4) : .30 + .82 * Math.sin(m.flap), f2 = m.dive && m.t > .3 ? -.7 : .16 + .66 * Math.sin(m.flap - .7);
    M4.lookAt(m.pos, B.copy(m.pos).add(m.dir), m.up); Q.setFromRotationMatrix(M4); T.copy(m.pos).addScaledVector(m.up, -.10 * Math.sin(m.flap)); mMoth.put(T, Q, s, c, 1.7 * k); const put = (mod, ang, sweep, z) => { Q2.setFromAxisAngle(FWD, ang).premultiply(Q); U.set(0, .04, z * s).applyQuaternion(Q).add(T); mod.put(U, Q2.multiply(Q3.setFromAxisAngle(Y, sweep)), s * 1.05, c, .85 * k); }, sw = m.dive && m.t > .3 ? .9 : .05;
    put(mForeR, -f, -sw, -.10); put(mForeL, f, sw, -.10); put(mHindR, -f2, -sw * .6, .08); put(mHindL, f2, sw * .6, .08); A.set(0, 0, .34 * s).applyQuaternion(Q).add(T); glow.put(GLOW.soft, A, A, 1.9 * s + m.flash, c, .85 * k); for (let j = 0; j < 4; j++) { const a = (m.age * .9 + j / 4) % 1; C.copy(A).addScaledVector(m.vel, -.05 * a * 3).addScaledVector(Y, -a * 1.2); C.x += Math.sin(j * 9 + m.age * 2) * .4 * a; C.z += Math.cos(j * 7 + m.age * 2) * .4 * a; glow.put(GLOW.soft, C, C, .16, c, 1.4 * (1 - a) * k); }
    gfx.addLight(A, WARM, 60 * k, 28, moths[0] === m); gfx.addLight(B.copy(m.pos).addScaledVector(m.dir, 9), WARM, 55 * k, 22);
  }
  const WARM = col(1, .72, .62), PALE = col(1, .95, .75), Q3 = new THREE.Quaternion();

  // ---------------------------------------------------------------- SEEDSTONE
  const STAND = 20, seeds = [], walls = [], thorns = []; let edits = 0, crackT = 0;
  function castSeed() { const s = { pos: v3(), vel: v3(), age: 0, q: new THREE.Quaternion(), ax: v3().set(rnd() - .5, rnd() - .5, rnd() - .5).normalize() }; muzzle(0, -.85, 2, s.pos); s.vel.subVectors(AIM, s.pos).normalize().multiplyScalar(74).addScaledVector(P.vel, .35); seeds.push(s); say('seedstone', { gain: .8 }); P.recoil = Math.min(1, P.recoil + .55); P.kick.addScaledVector(P.fwd, -.13); spark(GLOW.star, A.set(0, -.8, 1.9), hue('seedstone'), .8, .12, .7, true); }
  function stepSeeds(dt) {
    const c = hue('seedstone'); for (let i = seeds.length - 1; i >= 0; i--) {
      const s = seeds[i]; s.age += dt; s.vel.y -= 7 * dt; const sp = s.vel.length(), step = sp * dt; D.copy(s.vel).divideScalar(sp || 1); const hit = kit.sweep(s.pos, D, step, .6); let d = hit.d, t = hit.t; const r = step > 0 ? w.raycast(s.pos, D, d, .15) : -1; if (r >= 0) { d = r; t = null; } const p = step > 0 ? kit.props(s.pos, D, d, .3) : { d: -1 }; s.pos.addScaledVector(D, p.d >= 0 ? p.d : d);
      if (t && /crystal|prop|lamp/.test(t.kind || '')) { strike(t, 40, s.pos, D, 'seedstone'); if (!t.alive) t = null; else { seeds.splice(i, 1); shatterAt(s.pos, c, 3, 40); continue; } }
      if (t) { seeds.splice(i, 1); impaleFrom(t, s.pos, D); continue; } if (r >= 0) { seeds.splice(i, 1); w.normal(s.pos, N); grow(s.pos, N); continue; } if (p.d >= 0 || s.age > 5) { seeds.splice(i, 1); shatterAt(s.pos, c, 5, 60); continue; }
      s.q.premultiply(Q.setFromAxisAngle(s.ax, dt * 9)); mSeed.put(s.pos, s.q, 1.35, c, 1.5); A.copy(s.pos).addScaledVector(D, -4.5); glow.put(GLOW.flame, A, s.pos, .6, c, .9, 0, .2); glow.put(GLOW.soft, s.pos, s.pos, 1.8, c, .8); gfx.addLight(s.pos, c, 60, 17);
    }
  }
  function shatterAt(p, c, R, dmg) { G.fx.shards(p, 20, c, 15); G.fx.burst(p, c, 14, 10, { life: .6 }); G.fx.flash(p, c, 200, 18, .25); spark(GLOW.star, p, c, R * .8, .2); if (dmg) splash(p, R, dmg, 'seedstone', 1); }
  // Room for one spire? Never at the pilot, never across a way through, never by a gate, a chime or a well
  const busy = (p, r) => { const Lv = G.level; for (const g of [Lv.gate, Lv.exitGate]) if (g && Math.hypot(p.x - g.pos[0], p.y - g.pos[1], p.z - g.pos[2]) < (g.r || 10) + 9) return true; for (const q of Lv.chimes) if (Math.hypot(p.x - q.pos[0], p.y - q.pos[1], p.z - q.pos[2]) < 6 + r) return true; for (const q of Lv.wells) if (Math.hypot(p.x - q.pos[0], p.y - q.pos[1], p.z - q.pos[2]) < 5 + r) return true; const o = G.director.objective?.pos; return !!o && p.distanceTo(o) < 5 + r; };
  const crowds = (a, b, r) => { const m = r + P.radius + 2.4; if (segDist(P.pos, a, b) < m) return true; T.copy(P.pos).addScaledVector(P.vel, .3); return segDist(T.clone(), a, b) < m; };
  function grow(p, n) {
    const c = hue('seedstone'), k = { pos: v3().copy(p).addScaledVector(n, 3), n: v3().copy(n), t: 0, spires: [], hit: new Set(), fed: 0, over: false, lit: 1, seed: rnd() * 9 }; A.crossVectors(n, Math.abs(n.y) < .9 ? Y : X).normalize(); B.crossVectors(n, A); const turn = rnd() * TAU, N0 = v3().copy(n), U0 = v3().copy(A), V0 = v3().copy(B), root = v3(), dir = v3(), tip = v3();
    for (let i = 0; i < 8; i++) { // one tall heart, then a ring that leans out to close the gaps
      const a = turn + i * TAU / 7, out = i ? 2.5 + .8 * ((i * .618) % 1) : 0, lean = i ? .62 + .3 * ((i * .37) % 1) : 0; let len = i ? 6.2 + 2.6 * ((i * .73) % 1) : 11.5, r = i ? 1.35 + .35 * ((i * .41) % 1) : 2.0; C.copy(U0).multiplyScalar(Math.cos(a)).addScaledVector(V0, Math.sin(a)); root.copy(p).addScaledVector(N0, 3).addScaledVector(C, out); T.copy(N0).negate(); const g = w.raycast(root, T, 9); if (g < 0) continue; root.addScaledVector(T, g); dir.copy(N0).addScaledVector(C, lean).normalize();
      T.copy(root).addScaledVector(dir, 1.2); const room = w.raycast(T, dir, 40); if (room >= 0) len = Math.min(len, room + 1.2 - 6.4); if (len < 2.6) continue; if (len < 5) r *= .8; tip.copy(root).addScaledVector(dir, len); if (busy(root, r) || busy(tip, r) || crowds(root, tip, r)) continue;
      const s = { a: root.clone(), dir: dir.clone(), b: tip.clone(), ax: dir.clone().multiplyScalar(len + .5), len, r, wait: i ? .05 + .035 * i : 0, k: 0, len1: 0, g: 0, hp: 85, max: 85, seed: rnd(), dead: 0, heat: 1, targets: [], wall: k }; s.hit = (n, pt, d, kind) => { if (s.dead) return 'absorb'; s.hp -= n; s.heat = Math.max(s.heat, .4); if (s.hp <= 0 || kit.T.splinter(s, n, d, kind)) { fell(s, true); return 'dead'; } return 'hurt'; };
      for (const f of len > 5 ? [.28, .62, .9] : [.45]) { const t = { pos: v3().copy(root).addScaledVector(dir, len * f), radius: r * (f > .8 ? .8 : 1.05) + .35, alive: true, kind: 'crystal', hit: s.hit }; s.targets.push(t); G.targets.push(t); } k.spires.push(s);
    }
    k.druse = []; if (k.spires.length) for (let i = 0; i < 22; i++) { const a = i * 2.39996 + turn, q = 1.6 + 4.6 * Math.sqrt((i + .5) / 22); C.copy(U0).multiplyScalar(Math.cos(a)).addScaledVector(V0, Math.sin(a)); root.copy(p).addScaledVector(N0, 3.4).addScaledVector(C, q); T.copy(N0).negate(); const g = w.raycast(root, T, 11); if (g < .2) continue; root.addScaledVector(T, g + .15); const l = (2.5 - q * .24) * (.6 + rnd() * .8); w.normal(root, N); k.druse.push({ a: root.clone(), ax: N.addScaledVector(C, .25 + .5 * rnd()).add(B.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.6)).normalize().multiplyScalar(l).clone(), r: l * (.17 + .1 * rnd()), wait: .04 * q + rnd() * .12, seed: rnd() }); }
    say('seedstone', { pos: p, rate: .9 }); G.fx.impact(p, N0, 'rock', .8); gfx.shock(p, 26, .04 * calm(), .5); P.shake(.18 * clamp(1 - p.distanceTo(P.pos) / 60)); if (!k.spires.length) { shatterAt(p, c, 6, 70); return; } G.fx.dust?.(p, N0, 2.4, 3); { const up = walls.filter(q => !q.gone); if (up.length >= 3) up[0].t = STAND; } walls.push(k);
  }
  // Machines standing where a spire comes up
  function skewer(k, s) { const tip = E.copy(s.a).addScaledVector(s.dir, s.len * s.g); liveTargets(t => { if (t.kind === 'crystal' || t.kind === 'chime' || spare(t) || k.hit.has(t) || s.targets.includes(t)) return; if (segDist(t.pos, s.a, tip) > s.r + t.radius + .5) return; k.hit.add(t); T.copy(U).addScaledVector(s.dir, .1); strike(t, 95, T, D.copy(s.dir), 'seedstone'); G.fx.shards(T, 10, hue('seedstone'), 13); if (t.alive) { t.push?.(D.multiplyScalar(22)); if (inChoir(t) && !t.boss) { const h = hold(t); h.stun = Math.max(h.stun, 1.1); } } }); }
  // The crystal is solid only in the page's own copy of the distance field (what ships, shots, rays and shadows ask); the mesher never hears of it, so the
  // wall behind stays as it was. `air` remembers what each voxel held before: when a spire falls, exactly that comes back, less anything blasted since.
  const air = new Map(); let field = null, old = new Float32Array(4096);
  const boxOf = s => { const F = field, R = s.r + F.vox * 2, lo = [], hi = []; for (let i = 0; i < 3; i++) { const a = s.a.getComponent(i) - s.dir.getComponent(i) * 1.6, b = s.b.getComponent(i); lo[i] = Math.max(3, Math.floor((Math.min(a, b) - R - F.o[i]) / F.vox)); hi[i] = Math.min(F.n[i] - 4, Math.ceil((Math.max(a, b) + R - F.o[i]) / F.vox)); } return [lo, hi]; };
  function solid(s, len) {
    if (field !== w.field) { air.clear(); field = w.field; } const F = field, [lo, hi] = boxOf(s), size = Math.max(0, hi[0] - lo[0] + 1) * Math.max(0, hi[1] - lo[1] + 1) * Math.max(0, hi[2] - lo[2] + 1); if (!size) return; if (old.length < size) old = new Float32Array(size * 2); let n = 0;
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0], q = F.idx(i, j, k); i <= hi[0]; i++) old[n++] = F.d[q++];
    const keep = F.protect; F.protect = []; const a = C.copy(s.a).addScaledVector(s.dir, -1.6), b = T.copy(s.a).addScaledVector(s.dir, len); F.edit({ a: a.toArray(), b: b.toArray(), r: s.r * .95, x: b.x, y: b.y, z: b.z, fill: 1 }); F.protect = keep; s.len1 = len; n = 0;
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0], q = F.idx(i, j, k); i <= hi[0]; i++, q++) { const was = old[n++], now = F.d[q]; if (now === was) continue; const e = air.get(q); if (!e) air.set(q, [was, now]); else { if (was > e[1]) e[0] = Math.max(e[0], was); else if (was < e[1]) e[0] = Math.min(e[0], was); e[1] = now; } }
    gfx.updateVolume(lo, hi);
  }
  function unmake(s) {
    if (!s.k || field !== w.field) return; const F = field, [lo, hi] = boxOf(s); if (lo.some((v, i) => v > hi[i])) { s.k = 0; return; } /* it stands wholly outside the grid: nothing was put there */
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0], q = F.idx(i, j, k); i <= hi[0]; i++, q++) { const e = air.get(q); if (!e) continue; const d = F.d[q]; F.d[q] = d > e[1] ? Math.max(e[0], d) : d < e[1] ? Math.min(e[0], d) : e[0]; air.delete(q); }
    s.k = 0; for (const g of walls) for (const o of g.spires) if (o !== s && !o.dead && o.k) { const [l2, h2] = boxOf(o); if (l2.every((v, i) => v <= hi[i]) && h2.every((v, i) => v >= lo[i])) solid(o, o.len1); } gfx.updateVolume(lo, hi);
  }
  const retire = s => { for (const t of s.targets) { t.alive = false; const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); } };
  function fell(s, loud) {
    if (s.dead) return; s.dead = 1e-3; retire(s); unmake(s); const c = hue('seedstone'), n = Math.ceil(s.len / 2.2); for (let i = 0; i < n; i++) { T.copy(s.a).addScaledVector(s.dir, s.len * s.g * (i + .6) / n); G.fx.shards(T, 6, c, 9 + 5 * rnd()); if (i % 2) G.fx.burst(T, c, 5, 5, { life: .8 }); }
    T.copy(s.a).addScaledVector(s.dir, s.len * .6); G.fx.flash(T, c, 120, 15, .3); if (crackT <= 0 || loud) { crackT = .12; say('seedstone-shatter', { pos: T, gain: loud ? .8 : .6, rate: .85 + rnd() * .35 }); } const k = s.wall; splash(v3().copy(T), 5.5, 24 + Math.min(60, k.fed * 5), 'seedstone', 1); const L0 = Math.min(3, k.fed); k.fed -= L0;
  }
  const crumble = k => { for (const s of k.spires) if (!s.dead) fell(s, false); };
  G.events.on('carve', ({ op }) => { if (op.fill || !walls.length) return; T.set(op.x, op.y, op.z); for (const k of walls) if (k.pos.distanceTo(T) < op.r + 16) for (const s of k.spires) if (!s.dead && segDist(T, s.a, s.b) < op.r + s.r * .5) s.cut = true; });
  function stepWalls(dt) {
    const c = hue('seedstone'); edits = 0; crackT -= dt; for (let i = walls.length - 1; i >= 0; i--) {
      const k = walls[i]; k.t += dt; k.lit = damp(k.lit, .8 + .12 * k.fed, 3, dt); let alive = 0; const left = STAND - k.t;
      for (let j = 0; j < k.spires.length; j++) {
        const s = k.spires[j]; if (s.dead) continue; alive++; if (s.cut) { fell(s, true); continue; } if (left < 0 && dt > 0) { if (rnd() < dt * 7 || left < -1.2) { if (edits < 1) { edits++; fell(s, false); } continue; } } s.wait -= dt; s.heat = Math.max(0, s.heat - dt * 1.3);
        if (s.wait <= 0 && s.g < 1) { s.g = Math.min(1, s.g + dt * 5.2); if (s.g < .3 && crowds(s.a, s.b, s.r)) { s.dead = 1; retire(s); continue; } }
        // the field follows in two steps, a few edits a frame at most
        const want = s.g >= 1 ? 2 : s.g > .45 ? 1 : 0; if (s.k < want && edits < 3) { if (crowds(s.a, s.b, s.r - 1)) { fell(s, false); continue; } edits++; s.k = want; solid(s, s.len * want / 2); if (want === 2) { G.fx.burst(s.b, c, 6, 7, { life: .8 }); G.fx.sparks(s.b, s.dir, 4, { color: c, speed: 9, spread: .8, life: .5 }); } }
        if (s.g > .05 && k.t < .9) skewer(k, s); const crack = Math.max(clamp(1 - s.hp / s.max) * .9, smooth(3, 0, left) * (.5 + .4 * Math.sin(k.t * 9 + j))), lit = k.lit * (.85 + .15 * Math.sin(k.t * 1.7 + j)) + s.heat * 1.2; kit.T.vein(s, c, Math.min(1, lit)); putCrystal(A.copy(s.a).addScaledVector(s.dir, -.5), s.ax, s.r * 1.08, smooth(0, 1, s.g) * (1 + .05 * Math.sin(Math.min(1, s.g) * Math.PI)), c, lit * 1.3, s.seed, Math.max(0, crack), s.heat);
      }
      if (!alive) { k.gone = (k.gone || 0) + dt * 2.5; } const fade = 1 - (k.gone || 0); for (const q of k.druse) { q.wait -= dt; if (q.wait < 0 && fade > 0) putCrystal(q.a, q.ax, q.r * fade, smooth(0, .3, -q.wait) * fade, c, k.lit * .9, q.seed, 0, Math.max(0, .6 + q.wait * 2)); } if (fade <= 0) { for (const q of k.druse) if (rnd() < .4) G.fx.shards(q.a, 2, c, 5); walls.splice(i, 1); continue; } if (!alive) continue; gfx.addLight(k.pos, c, (42 + 130 * Math.exp(-k.t * 4)) * k.lit, 22); gfx.addLight(A.copy(k.pos).addScaledVector(k.n, 6), c, 24 * k.lit, 16); glow.put(GLOW.soft, k.pos, k.pos, 6, c, .10 * k.lit);
      // it drinks the choir's shots, and shines the more for it
      kit.eachShot(q => { if (q.kind > 1 || q.pos.distanceTo(k.pos) > 17) return false; T.copy(q.pos).addScaledVector(q.vel, dt); for (const s of k.spires) if (!s.dead && s.g > .4) { E.copy(s.a).addScaledVector(s.dir, s.len * s.g); if (segDist(T, s.a, E) < s.r * .95 + q.size * .4) { k.fed = Math.min(12, k.fed + 1); s.hp -= 5; s.heat = Math.max(s.heat, .5); spark(GLOW.star, q.pos, c, 2.2, .18); spark(GLOW.ring, q.pos, c, 2, .3, .8); say('hit', { pos: q.pos, gain: .3, rate: 1.6 }); if (s.hp <= 0) s.cut = true; return true; } } return false; });
      if (dt > 0 && left > 1 && (k.scrape = (k.scrape || 0) - dt) <= 0) { k.scrape = .25; if (k.t > 1.2) liveTargets(t => { if (t.boss && t.pos.distanceToSquared(k.pos) < 900) for (const s of k.spires) if (!s.dead && segDist(t.pos, s.a, s.b) < s.r + t.radius * .4) s.cut = true; }); /* a warden goes straight through */ for (const t of G.enemies.list) { if (t.pos.distanceToSquared(k.pos) > 200 || t.vel.lengthSq() < 170) continue; for (const s of k.spires) if (!s.dead && s.g >= 1 && segDist(t.pos, s.a, s.b) < s.r + t.radius * .9) { strike(t, 16, U, D.copy(t.vel).normalize().negate(), 'seedstone'); G.fx.shards(U, 5, c, 10); break; } } } // flown into at speed, it cuts
    }
  }
  // Struck a machine: the stone takes root in it
  function impaleFrom(t, p, d) { const c = hue('seedstone'), k = { t, age: 0, list: [], q: t.quat ? t.quat.clone().invert() : null, r: clamp(t.radius, .8, 4), dir: v3().copy(d) }; A.subVectors(p, t.pos); for (let i = 0; i < 8; i++) { B.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().addScaledVector(D.copy(A).normalize(), t.boss ? 1.4 : .5).normalize(); const o = v3().copy(t.boss ? A : B).multiplyScalar(t.boss ? .95 : t.radius * .45), ax = v3().copy(B).multiplyScalar(k.r * (1.0 + .7 * rnd()) + .8); if (k.q) { o.applyQuaternion(k.q); ax.applyQuaternion(k.q); } k.list.push({ o, ax, r: .22 * k.r + .16, seed: rnd() }); } thorns.push(k); say('seedstone', { pos: p, rate: 1.25 }); G.fx.shards(p, 12, c, 12); G.fx.flash(p, c, 260, 20, .3); spark(GLOW.star, p, c, 4, .2); strike(t, 95, p, d, 'seedstone'); if (t.alive && inChoir(t) && !t.boss) { const h = hold(t); h.stun = Math.max(h.stun, .95); } }
  function stepThorns(dt) { const c = hue('seedstone'); for (let i = thorns.length - 1; i >= 0; i--) { const k = thorns[i], t = k.t; k.age += dt; if (k.age > .95 || (!t.alive && k.age > .25)) { thorns.splice(i, 1); A.copy(t.pos); shatterAt(A.clone(), c, 8.5, 70); say('seedstone-shatter', { pos: A }); gfx.shock(A, 18, .03 * calm(), .4); continue; } const g = smooth(0, .16, k.age), h = k.age / .95; for (const s of k.list) { B.copy(s.o); C.copy(s.ax); if (k.q) { B.applyQuaternion(t.quat); C.applyQuaternion(t.quat); } putCrystal(B.add(t.pos), C, s.r, g, c, 1.4 + 2 * h * h, s.seed, h * h, 1 - g); } gfx.addLight(t.pos, c, 90 + 160 * h * h, 20); } }

  // ---------------------------------------------------------------- STILLWATER
  const STILL = .2, SEA = 14, HOURS = 7, beads = [], seas = [], DROPS = 34;
  function castStill() { const b = { pos: v3(), vel: v3(), age: 0, q: new THREE.Quaternion(), pop: false }; muzzle(0, -.8, 2.1, b.pos); b.vel.subVectors(AIM, b.pos).normalize().multiplyScalar(68).addScaledVector(P.vel, .3); beads.push(b); say('stillwater', { gain: .5, rate: 1.5 }); P.recoil = Math.min(1, P.recoil + .5); P.kick.addScaledVector(P.fwd, -.14); }
  const ripple = p => { const r = rip[ripI++ & 7]; r.set(p.x, p.y, p.z, .001); };
  function openSea(p) {
    while (seas.length >= 2) endSea(0); const c = hue('stillwater'), s = { pos: v3().copy(p), t: 0, R: 0, seed: rnd() * 40, motes: [], loop: null, ending: 0, drops: [], back: kit.T.tows() }; for (let i = 0; i < 3; i++) w.collide(s.pos, 3.5, N); for (let i = 0; i < DROPS; i++) { const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.cbrt(rnd()) * .9, q = Math.sqrt(1 - u * u); s.drops.push({ x: q * Math.cos(a) * r, y: u * r, z: q * Math.sin(a) * r, s: .05 + .13 * rnd() * rnd(), k: rnd(), ax: v3().set(rnd() - .5, rnd() - .5, rnd() - .5).normalize() }); }
    seas.push(s); s.loop = G.audio.loop?.(s.back ? 'undertow-loop' : 'stillwater-loop', { pos: s.pos, gain: .8 }) || null; say(s.back ? 'undertow' : 'stillwater', { pos: s.pos }); gfx.shock(s.pos, 40, -.06 * calm(), .8); spark(GLOW.star, s.pos, c, 8, .3, 1.2); G.fx.flash(s.pos, c, 420, 34, .5); for (let i = 0; i < 3; i++) ripple(A.copy(s.pos).addScaledVector(B.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), SEA)); P.shake(.1);
  }
  // A blow struck in still water does not land yet: it hangs where it was struck
  function store(h, n, p, d) { h.sum += n; if (d) h.dir.addScaledVector(d, n); const s = h.sea; if (p && s) { const last = s.motes[s.motes.length - 1]; if (last && last.t === h.t && last.p.distanceToSquared(p) < 1) { last.k = Math.min(3, last.k + n / 40); return; } if (s.motes.length >= 42) s.motes.shift(); s.motes.push({ p: v3().copy(p), t: h.t, k: .7 + Math.min(1.6, n / 40), age: 0, seed: rnd() }); } }
  const PAY = 1.3;
  function endSea(i) {
    const s = seas[i], c = hue('stillwater'); seas.splice(i, 1); s.loop?.stop?.(.3); say(s.back ? 'undertow-end' : 'stillwater-end', { pos: s.pos }); gfx.shock(s.pos, 58, .085 * calm(), .85); W.bloom(s.pos, c, SEA * 1.5, .7, 1.7); G.fx.ring?.(s.pos, Y, c, 30, .7); G.fx.burst(s.pos, c, 70, 20, { life: 1.4, radius: SEA * .6 }); G.fx.flash(s.pos, c, 700, 46, .5); P.shake(clamp(.55 - s.pos.distanceTo(P.pos) / 80));
    kit.eachShot(q => { if (q.stillAs !== q.seed || q.pos.distanceTo(s.pos) > SEA + 1.5) return false; spark(GLOW.star, q.pos, c, 1.6, .3); return true; }); let beams = 0; for (const m of s.motes) if (m.t.alive && beams < 16) { beams++; G.fx.beam(m.p, m.t.pos, c, .10 + .05 * m.k, .28); }
    let total = 0; for (const h of [...holds.values()]) { if (h.sea !== s && h.from !== s) continue; const t = h.t, n = h.sum * PAY; h.sea = null; h.from = null; h.sum = 0; t.steeped = false; if (!(n > 0) || !t.alive) continue; total += n; if (t.fwd) { D.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().addScaledVector(t.fwd, .13).normalize(); } else D.copy(h.dir).normalize(); // from the side, so no shell is in the way
      const at = v3().copy(t.pos), skin = t.ward > 0 ? Math.min(n, t.ward) : 0; if (skin) h.raw.call(t, skin, at, D.clone(), 'stillwater'); /* a ward takes its own share, not all seven seconds of it */ const res = n > skin ? h.raw.call(t, n - skin, at, D.clone(), 'stillwater') : 'absorb'; G.fx.explode(at, { size: clamp(2.5 + n / 34, 3, 11), color: c, heat: .1, smoke: 0, debris: 0, light: .7, shock: .6, shake: false }); spark(GLOW.star, at, c, 3 + Math.min(9, n / 26), .3, 1.4); if (res === 'dead') say('kill', { pos: at }); }
    if (total > 150) { G.slowmo = Math.max(G.slowmo, .22); say('explode-m', { pos: s.pos, gain: .8, rate: .8 }); }
  }
  // Other clocks: the choir's shots, wrecks and loose things. Shots are slowed once on the way in and given their speed back on the way out
  function current(dt) {
    const inside = (p, shot) => { for (const s of seas) if (!(shot && s.back) && p.distanceToSquared(s.pos) < s.R * s.R) return s; return null; }, back = dt * (1 - STILL);
    for (let i = W.shotCount() - 1; i >= 0; i--) { const q = W.shots[i], was = q.stillAs === q.seed, now = !!inside(q.pos, true); if (now !== was) { const f = now ? STILL : 1 / STILL; q.vel.multiplyScalar(f); q.speed *= f; q.grow *= f; q.stillAs = now ? q.seed : -1; if (q.pos.distanceToSquared(P.pos) < 4000) ripple(q.pos); } if (now) { q.life += back; q.age = Math.max(.08, q.age - back); if (q.fuse > 0) q.fuse += back; } }
    if (!seas.length) return; for (const e of G.enemies.wrecks || []) if (inside(e.pos)) { e.pos.addScaledVector(e.vel, -back); if (e.w) e.w.t -= back; e.vel.y += 17 * back; } for (const p of G.pickups.list) if (!p.pull && inside(p.pos)) p.pos.addScaledVector(p.vel, -back);
    for (const h of holds.values()) if (h.sea) { const t = h.t; if (t.alive && t.pos.distanceTo(h.sea.pos) > h.sea.R + t.radius * .4) { ripple(t.pos); h.from = h.sea; h.sea = null; t.steeped = false; } } // what it was dealt still waits for the end
    liveTargets(t => { if (/chime|crystal|prop|lamp|mine/.test(t.kind || '') && !inChoir(t)) return; const h0 = holds.get(t); if (h0?.sea) return; for (const s of seas) if (t.pos.distanceTo(s.pos) < s.R - t.radius * .1) { const h = hold(t); if (h.from && h.from !== s) continue; h.sea = s; h.from = null; t.steeped = !s.back; /* for the sights: signs-choir.js */ ripple(t.pos); break; } });
  }
  function stepSeas(dt) {
    const c = hue('stillwater'); for (const r of rip) if (r.w > 0) { r.w += dt; if (r.w > 3.2) r.w = 0; }
    for (let i = beads.length - 1; i >= 0; i--) { const b = beads[i]; b.age += dt; const sp = b.vel.length(), step = sp * dt; D.copy(b.vel).divideScalar(sp || 1); const hit = kit.sweep(b.pos, D, step, .6); let d = hit.d, stop = !!hit.t || b.age > .75 || b.pop; const r = step > 0 ? w.raycast(b.pos, D, d, 1.2) : -1; if (r >= 0) { d = r; stop = true; } if (step > 0 && kit.props(b.pos, D, d, .4).d >= 0) stop = true; b.pos.addScaledVector(D, d); if (stop && b.age > .05) { beads.splice(i, 1); openSea(b.pos); continue; } b.q.premultiply(Q.setFromAxisAngle(X, dt * 5)); mBead.put(b.pos, b.q, 1.1, c, 1.5); A.copy(b.pos).addScaledVector(D, -4); glow.put(GLOW.flame, A, b.pos, .7, c, .9, 0, .6); glow.put(GLOW.soft, b.pos, b.pos, 2.2, c, .9); gfx.addLight(b.pos, c, 90, 20); }
    for (let i = seas.length - 1; i >= 0; i--) {
      const s = seas[i]; s.t += dt; if (s.t >= HOURS) { endSea(i); continue; } const grow = 1 - Math.pow(1 - clamp(s.t / .7), 3), left = HOURS - s.t, close = smooth(.75, 0, left); s.R = SEA * grow * (1 + .05 * Math.exp(-s.t * 2.4) * Math.sin(s.t * 13)) * (1 - .16 * close); if (!s.back && water.n < water.cap) { const j = water.n++ * 4, [a, b] = water.d; a[j] = s.pos.x; a[j + 1] = s.pos.y; a[j + 2] = s.pos.z; a[j + 3] = s.R; b[j] = smooth(0, .25, s.t); b[j + 1] = s.seed; b[j + 2] = close; b[j + 3] = 0; }
      const lt = 1 + close * 3; gfx.addLight(s.pos, c, 85 * grow * lt, SEA * 2.1); for (let j = 0; j < 3; j++) { const a = s.seed + j * TAU / 3 + s.t * .22; A.copy(s.pos).add(B.set(Math.cos(a) * .72, .45 * Math.sin(a * 1.7 + j), Math.sin(a) * .72).multiplyScalar(s.R)); if (w.sd(A.x, A.y, A.z) > .5) gfx.addLight(A, c, 30 * grow * lt, 14); }
      for (const q of s.drops) { A.set(s.pos.x + q.x * s.R, s.pos.y + q.y * s.R + .5 * Math.sin(s.t * .25 + q.k * 9), s.pos.z + q.z * s.R); Q.setFromAxisAngle(q.ax, s.t * .3 + q.k * 6); mDrop.put(A, Q, q.s * grow * 1.25, c, .5 + .8 * close); if (q.k > .45) glow.put(GLOW.soft, A, A, .20 + q.s, c, (.8 + .6 * Math.sin(s.t * 1.3 + q.k * 40)) * grow * lt); }
      for (const m of s.motes) { m.age += dt; const k = m.k * (.8 + .2 * Math.sin(m.age * 6 + m.seed * 9)); if (close > 0 && m.t.alive) A.lerpVectors(m.p, m.t.pos, close * close * .5); else A.copy(m.p); glow.put(GLOW.star, A, A, .7 + .55 * m.k, c, k * 1.5, .15, m.seed); }
      for (const h of holds.values()) if (h.sea === s && h.sum > 0) { const t = h.t, doom = t.hp !== undefined && h.sum * PAY >= t.hp + (t.ward || 0), r = t.radius * 1.35 + .5; A.subVectors(P.pos, t.pos).normalize(); rib.put(RIB.orbit, t.pos, A, doom ? .13 : .07, doom ? WHITE : c, doom ? 1.6 : 1, r, h.seed, 1 - (s.t * .4) % 1); if (doom) glow.put(GLOW.ring, t.pos, t.pos, r * 1.3, c, 1.2, (s.t * .9) % 1); } // a white band: it has already lost
    }
  }

  // ---------------------------------------------------------------- the switchboard
  let hint = null, hintT = 0; G.events.on('unlock', e => { if (HINT[e.id] && !G.demo) { hint = HINT[e.id]; hintT = 1.6; } }); const teach = dt => { if (hint && (hintT -= dt) <= 0) { G.events.emit('toast', { text: hint[0], sub: hint[1], tone: 'info', time: 6 }); hint = null; } };
  function clearHolds() { for (const h of [...holds.values()]) unhold(h); }
  return {
    tether: { ready: () => !L.on && !L.lock && !kit.T.slinging(), fire: () => kit.T.sling(castTether), step(dt) { teach(dt); stepTether(dt); }, clear() { Object.assign(L, { on: false, back: 0, glide: 0, soft: 0, target: null, fuel: 0, lock: false }); L.loot.length = 0; } },
    vesper: { ready: () => kit.T.call(), fire: () => kit.T.on('vesper') ? kit.T.thirst() : castVesper(), step: stepMoths, clear() { moths.length = stings.length = 0; }, list: moths },
    seedstone: { fire: castSeed, step(dt) { stepSeeds(dt); stepWalls(dt); stepThorns(dt); }, clear() { for (const k of walls) for (const s of k.spires) if (!s.dead) { s.dead = 1; retire(s); unmake(s); } air.clear(); seeds.length = walls.length = thorns.length = 0; }, walls },
    // a second press opens a bead that is still flying
    stillwater: { ready() { const b = beads[beads.length - 1]; if (!b) return true; if (b.age > .1 && !G.demo && G.input.pressed('alt')) b.pop = true; return false; }, fire: castStill, step(dt) { stepSeas(dt); kit.T.tow(seas, dt); if (dt > 0) current(dt); stepHolds(dt); }, clear() { for (const s of seas) s.loop?.stop?.(.2); beads.length = seas.length = 0; for (const r of rip) r.w = 0; clearHolds(); }, seas, holds }
  };
}
