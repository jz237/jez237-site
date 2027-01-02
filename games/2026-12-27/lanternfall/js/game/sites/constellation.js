// Starless chime: its stars have come loose and hang about the room. On the bell burns the figure they should make. Fly from star to star and the thread behind you joins them; a wrong join falls, a thread you cross comes undone.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { strip, quad } from '../../render/fx-pool.js';
import { build, MIX } from '../weapons.js';
import { siteKit, GOLD, UP } from './kit.js';
import { createChime } from './chime.js'; import { none, SHUT, STAY } from './say.js';
const DRAW = none('Fly through the stars');
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), A = v3(), B = v3(), FACE = v3(), Q = new THREE.Quaternion(), C = new THREE.Color(), RED = new THREE.Color(1, .14, .07), BONE = new THREE.Color(1, .90, .72), { sin, cos, PI, hypot, min, max, abs } = Math;

// ---------------------------------------------------------------- thread: smooth lines of light of any length, all in one draw call
// Every point is written once; each instance reads four neighbours of the same buffer and bends a short ribbon through them
const threadMaterial = gfx => gfx.fxMaterial({
  name: 'site-thread', attributes: 'in vec4 p0,p1,p2,p3,c1,c2;', varyings: 'vec4 vL;vec4 vC;',
  vertexHead: 'vec3 cr(vec3 a,vec3 b,vec3 c,vec3 d,float t){return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}',
  vertex: /* glsl */`float t=position.y;vec3 p=cr(p0.xyz,p1.xyz,p2.xyz,p3.xyz,t),q=cr(p0.xyz,p1.xyz,p2.xyz,p3.xyz,t+.02),T=normalize(q-p+1e-6),sd=cross(T,uEye-p);sd/=max(length(sd),1e-4);float wd=mix(p1.w,p2.w,t),hw=max(wd,distance(p,uEye)*.0025),on=step(0.,min(c1.a,c2.a));pos=p+sd*position.x*hw*4.*on;vL=vec4(position.x*4.,wd/hw,dot(p,vec3(.7,1.1,.6)),0.);vC=mix(c1,c2,t);`,
  fragment: /* glsl */`float x=abs(vL.x),g=exp(-x*x*2.)+exp(-x*1.5)*.20,tw=.82+.30*sin(vL.z*3.1-uTime*3.7)+.18*sin(vL.z*9.-uTime*6.1);vec3 C=vC.rgb*vC.rgb;C*=min(2.4,.85/max(dot(C,vec3(.3,.5,.2)),.05));c.rgb=mix(C,vec3(1.,.97,.9),.30*exp(-x*x*7.)*min(1.,vC.a*.25))*g*max(vC.a,0.)*tw*smoothstep(4.,2.6,x)*min(1.,vL.y+.12)*smoothstep(.3,2.,vDepth)*soft(.25);c.a=exp(-x*x*.42)*.78*sat(vC.a*.5)*smoothstep(4.,2.6,x)*smoothstep(.3,2.,vDepth)*soft(.25);`
});
const X1 = v3(), X2 = v3();
export function threads(G) {
  if (G._siteThread) return G._siteThread; const gfx = G.gfx, CAP = 2200, S = 8, d = new Float32Array((CAP + 4) * S), g = new THREE.InstancedBufferGeometry(), base = strip(5), buf = new THREE.InstancedInterleavedBuffer(d, S, 1); buf.setUsage(THREE.DynamicDrawUsage); g.setIndex(base.index); g.setAttribute('position', base.attributes.position);
  for (let i = 0; i < 4; i++) g.setAttribute('p' + i, new THREE.InterleavedBufferAttribute(buf, 4, i * S)); g.setAttribute('c1', new THREE.InterleavedBufferAttribute(buf, 4, S + 4)); g.setAttribute('c2', new THREE.InterleavedBufferAttribute(buf, 4, 2 * S + 4)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, threadMaterial(gfx)); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 5; gfx.fScene.add(m); let n = 0, stamp = -1, shut = true, open = false, warm = 0;
  const put = (x, y, z, w, r, gg, b, k) => { if (n >= CAP) return; const i = n++ * S; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = w; d[i + 4] = r; d[i + 5] = gg; d[i + 6] = b; d[i + 7] = k; };
  const R = G._siteThread = {
    warm() { warm = 3; },
    // One point of the line being drawn; end() lifts the pen
    p(x, y, z, w, c, k) { if (shut || stamp !== G.time) { stamp = G.time; shut = false; open = false; n = 0; } if (k < .002) k = .002; if (!open) { open = true; put(x, y, z, w, 0, 0, 0, -1); } put(x, y, z, w, c.r, c.g, c.b, k); },
    end() { if (!open) return; open = false; const i = (n - 1) * S; put(d[i], d[i + 1], d[i + 2], d[i + 3], 0, 0, 0, -1); },
    line(a, b, w, c, k, k2 = k) { R.p(a.x, a.y, a.z, w, c, k); R.p(b.x, b.y, b.z, w, c, k2); R.end(); },
    // A hoop that keeps a dark edge, so it reads against bright rooms too
    ring(p, f, r, w, c, k, fill = 1) { X1.crossVectors(UP, f).normalize(); X2.crossVectors(f, X1); const q = max(2, Math.ceil(44 * fill)); for (let i = 0; i <= q; i++) { const a = i / q * fill * 2 * PI, x = sin(a) * r, y = cos(a) * r; R.p(p.x + X1.x * x + X2.x * y, p.y + X1.y * x + X2.y * y, p.z + X1.z * x + X2.z * y, w, c, k); } R.end(); },
    clear() { n = 0; stamp = -1; open = false; }
  };
  // Like everything of the kit's: what nobody drew this frame is gone, except while the pilot is dead
  gfx.preRender.push(() => { if (open) R.end(); shut = true; const on = stamp === G.time || !G.player.alive ? n : 0; if (!on && warm) { d.fill(0, 0, 8 * S); n = 0; } g.instanceCount = on ? max(0, on - 3) : warm ? 1 : 0; if (warm) warm--; m.visible = g.instanceCount > 0; if (on) { buf.clearUpdateRanges(); buf.addUpdateRange(0, on * S); buf.needsUpdate = true; } });
  return R;
}

// A round window on the night sky, for a drawing in light to stand against: a small one on the bell, a great one behind the finished figure
// nA middle, radius | nB which way it faces, how open 0..1 | nC colour of the rim, seed (from 1 up: no rim, it only fades into the room)
const nightMaterial = gfx => gfx.fxMaterial({
  name: 'site-night', attributes: 'in vec4 nA,nB,nC;', varyings: 'vec2 vQ;vec4 vN1;vec4 vC;', vertex: 'vec3 n=normalize(nB.xyz+1e-5),u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u);pos=nA.xyz+(u*position.x+v*position.y)*nA.w*1.06;vQ=position.xy*1.06;vN1=vec4(nA.w,nB.w,0.,0.);vC=nC;',
  head: 'float dots(vec2 p,float s,float d){vec2 g=p*s,i=floor(g),f=fract(g)-.5;float h=h12(i+s);vec2 o=(vec2(h12(i+3.1),h12(i+7.7))-.5)*.7;return step(d,h)*exp(-dot(f-o,f-o)*90.)*(.55+.45*sin(uTime*(1.+3.*h)+h*50.));}',
  fragment: /* glsl */`float r=length(vQ),op=vN1.y,edge=mix(.02,1.,op);if(r>edge*1.05)discard;float fw=fwidth(r)+.002,deep=step(1.,vC.w),in1=mix(smoothstep(edge,edge-fw*2.-.02,r),smoothstep(edge,edge*.45,r),deep);vec2 q=vQ*min(vN1.x,9.)*.42+vC.w*9.;float band=vfbm(vec3(q.x*.55+q.y*.35,(q.y-q.x*.6)*1.5,vC.w*5.)),dust=smoothstep(.42,.85,band);
vec3 sky=mix(vec3(.006,.010,.030),vec3(.020,.022,.075),dust)+vec3(.10,.07,.16)*dust*dust*.35;sky+=vec3(.75,.85,1.)*(dots(q,3.1,.62)*.55+dots(q+4.,6.3,.55)*.28)*(.5+dust);
float rim=exp(-abs(r-edge)/(fw*1.6+.004))*1.1+exp(-abs(r-edge)*30.)*.10+exp(-abs(r-edge*.955)/(fw+.002))*.35;rim*=1.-deep;float near=mix(soft(.4),soft(4.),deep);c.rgb=(sky*in1+vC.rgb*rim*min(1.,op*3.))*near;c.a=in1*mix(.95,.88,r)*min(1.,op*4.)*near;`
});
export function nights(G) {
  if (G._siteNight) return G._siteNight; const CAP = 4, g = new THREE.InstancedBufferGeometry(), base = quad(), at = ['nA', 'nB', 'nC'].map(k => { const t = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, t); return t; }); g.setIndex(base.index); g.setAttribute('position', base.attributes.position); g.instanceCount = 0;
  const m = new THREE.Mesh(g, nightMaterial(G.gfx)); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 4; G.gfx.fScene.add(m); let n = 0, stamp = -1, shut = true, warm = 0;
  G.gfx.preRender.push(() => { shut = true; const on = stamp === G.time || !G.player.alive ? n : 0; if (!on && warm) at.forEach(t => t.array.fill(0, 0, 4)); g.instanceCount = on || (warm ? 1 : 0); if (warm) warm--; m.visible = g.instanceCount > 0; if (m.visible) for (const t of at) t.needsUpdate = true; });
  return G._siteNight = { warm() { warm = 3; }, clear() { n = 0; stamp = -1; }, put(p, f, r, open, c, k, seed) { if (shut || stamp !== G.time) { stamp = G.time; shut = false; n = 0; } if (n >= CAP) return; const i = n++; at[0].setXYZW(i, p.x, p.y, p.z, r); at[1].setXYZW(i, f.x, f.y, f.z, open); at[2].setXYZW(i, c.r * k, c.g * k, c.b * k, seed); } };
}

// ---------------------------------------------------------------- the figures. Units: a hundredth of half the figure's height
const ring = (x, y, r, n = 12) => { const o = []; for (let i = 0; i <= n; i++) o.push(x + sin(i / n * 2 * PI) * r, y + cos(i / n * 2 * PI) * r); return o; }, flip = l => l.map((q, i) => i & 1 ? q : -q), both = (...L) => L.flatMap(l => [l, flip(l)]);
// s: stars, e: which are joined, a: the drawing that comes up round them once they are (a corner is a point said twice)
export const FIGURES = [
  { name: 'lantern', s: [0, 98, -52, 42, 52, 42, -44, -62, 44, -62, 0, 2], e: [0, 1, 0, 2, 1, 3, 2, 4, 3, 4, 3, 5, 4, 5], a: [[-13, 76, -20, 92, 0, 110, 20, 92, 13, 76], [-24, 76, 24, 76], ...both([24, 76, 34, 62, 60, 46, 60, 40, 60, 40, 34, 35, 0, 33], [54, 38, 64, 4, 58, -34, 46, -58], [20, 34, 27, 2, 22, -58], [50, -62, 56, -74, 56, -74, 0, -80], [50, -62, 26, -66, 0, -67], [82, 20, 104, 28], [84, -6, 110, -8], [78, -30, 100, -42], [74, 46, 92, 62]), [0, -46, -17, -30, -15, -8, 0, 30, 6, 6, 17, -12, 15, -33, 0, -46], [0, -40, -7, -28, 0, -8, 7, -27, 0, -40], [0, -46, 0, -62]] },
  { name: 'hare', s: [-8, 100, 18, 48, 66, 28, 36, -14, 46, -92, -22, -92, -68, -42, 44, 98], e: [0, 1, 7, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 1], a: [[6, 52, -14, 72, -18, 98, -6, 106, 9, 84, 19, 56], [4, 62, -7, 80, -8, 94], [23, 57, 28, 82, 42, 104, 54, 94, 46, 70, 32, 54], [33, 64, 43, 80, 46, 92], [19, 56, 38, 55, 54, 45, 69, 31, 63, 18, 46, 13, 32, 9], ring(43, 37, 4.5, 8), [64, 26, 86, 32], [64, 23, 90, 21], [62, 20, 84, 10], [8, 52, -6, 35, -34, 17, -62, -14, -77, -48, -70, -76, -50, -92], [-75, -55, -91, -52, -98, -65, -86, -77, -72, -71], [34, 9, 41, -14, 37, -36, 41, -60, 44, -84], [44, -84, 59, -88, 61, -96, 38, -97, 30, -80, 20, -50], [-54, -36, -26, -24, -4, -42, -8, -72, -26, -84], [-50, -92, -20, -97, 12, -97, 15, -89, -4, -85, -26, -84], [-3, -54, 10, -55, 20, -50], [14, 30, 8, 10, 12, -12], [22, 26, 18, 8, 21, -10]] },
  { name: 'key', s: [-40, 60, 0, 100, 40, 60, 0, 20, 0, -44, 0, -94, 46, -68], e: [0, 1, 1, 2, 2, 3, 3, 0, 3, 4, 4, 5, 5, 6, 6, 4], a: [ring(0, 60, 44, 16), ring(0, 60, 27, 14), ring(0, 60, 7, 8), ...both([0, 67, 9, 76, 0, 87, -9, 76, 0, 67]), [7, 60, 16, 69, 27, 60, 16, 51, 7, 60], [-7, 60, -16, 69, -27, 60, -16, 51, -7, 60], [-15, 17, 15, 17], [-12, 10, 12, 10], [-6, 9, -6, -96, -6, -96, 0, -102, 6, -96, 6, -96, 6, 9], [6, -46, 30, -47, 47, -49, 45, -58, 34, -62, 34, -70, 48, -73, 54, -80, 48, -88, 28, -88, 6, -88]] },
  { name: 'ship', s: [0, 100, 90, -30, -80, -28, 46, -78, -46, -76, 0, -34], e: [0, 1, 0, 5, 2, 5, 5, 1, 1, 3, 3, 4, 4, 2], a: [[-80, -28, -68, -60, -46, -78, 0, -83, 46, -80, 74, -58, 98, -24], [-80, -28, -40, -37, 10, -38, 60, -34, 98, -24], [-70, -50, 0, -60, 84, -44], [5, 92, 40, 62, 60, 22, 58, -20, 58, -20, 30, -14, 5, -20, 5, -20, 14, 36, 5, 92], [-5, 84, -42, 42, -66, -14, -66, -14, -34, -20, -5, -18, -5, -18, -14, 30, -5, 84], [12, 50, 40, 44, 54, 38], [13, 18, 40, 12, 61, 10], [-14, 34, -36, 28, -44, 32], [-10, 8, -36, 2, -58, 4], [0, 106, 0, -38], [0, 106, -14, 111, -28, 104, -44, 109], ring(-84, -14, 6, 8), [-84, -20, -80, -28], [-108, -92, -88, -86, -66, -95, -44, -88, -22, -96, 0, -90, 22, -96, 44, -88, 66, -95, 88, -86, 108, -92], [-80, -104, -60, -99, -40, -106, -20, -100, 0, -106, 20, -100, 40, -106, 60, -99, 80, -104]] },
  { name: 'bell', s: [0, 98, -38, 46, 38, 46, -76, -54, 76, -54, 0, -90], e: [0, 1, 0, 2, 1, 3, 2, 4, 3, 4, 3, 5, 4, 5], a: [[-9, 78, -14, 93, 0, 104, 14, 93, 9, 78], ...both([0, 79, 22, 74, 37, 52, 41, 6, 52, -32, 78, -54], [82, -70, 96, -52, 94, -28], [94, -80, 112, -54, 108, -20]), [-78, -54, 0, -67, 78, -54], [-78, -54, 0, -43, 78, -54], [-41, 14, 0, 6, 41, 14], [-42, 3, 0, -5, 42, 3], [-34, 9, -28, 4, -22, 8, -28, 13, -34, 9], [22, 8, 28, 4, 34, 9, 28, 13, 22, 8], [-6, 5, 0, 0, 6, 5, 0, 10, -6, 5], [0, -45, 0, -79], ring(0, -88, 9, 9), [-24, 60, -28, 34, -27, 20]] },
  { name: 'moth', s: [0, 46, -96, 74, 96, 74, 0, -8, -62, -76, 62, -76, 0, -74], e: [0, 1, 1, 3, 3, 2, 2, 0, 3, 4, 4, 6, 6, 5, 5, 3], a: [...both([7, 32, 40, 64, 98, 84, 94, 44, 66, 8, 9, 0], [9, -4, 50, -6, 76, -38, 66, -80, 38, -66, 7, -34], [9, 22, 48, 44, 84, 66], [9, 14, 46, 20, 78, 34], [8, -10, 38, -26, 58, -62], [8, -18, 26, -38, 42, -58], ring(62, 48, 10, 10), ring(62, 48, 4, 7), ring(48, -36, 8, 9), [3, 47, 13, 66, 30, 84, 46, 90], [11, 64, 20, 63], [17, 72, 28, 71], [25, 80, 37, 78], [86, 74, 82, 52, 60, 20]), [0, 47, -9, 32, -8, 0, -6, -42, 0, -78, 6, -42, 8, 0, 9, 32, 0, 47], [-8, 6, 0, 2, 8, 6], [-8, -10, 0, -14, 8, -10], [-6, -26, 0, -30, 6, -26], [-5, -42, 0, -46, 5, -42]] },
  { name: 'hand', s: [-88, 14, -34, 92, 9, 102, 70, 62, 34, -92, -34, -92, 0, -12], e: [6, 1, 6, 2, 6, 3, 0, 6, 0, 5, 5, 4, 4, 3], a: [[-34, -92, -38, -60, -48, -36, -72, -10, -96, 10, -91, 23, -78, 20, -56, 4, -40, -2, -40, 30, -46, 76, -38, 98, -26, 92, -22, 58, -16, 34, -10, 42, -4, 86, 6, 108, 19, 100, 16, 62, 15, 36, 22, 38, 34, 74, 45, 90, 53, 82, 46, 48, 41, 24, 50, 30, 64, 58, 76, 66, 79, 52, 64, 16, 51, -20, 42, -54, 34, -92], ring(2, -14, 14, 12), [2, -24, -5, -17, 2, -3, 8, -16, 2, -24], [-34, -24, -22, -2, 4, 10, 40, 8], [-26, -56, -20, -34, 2, -34, 32, -28], [-42, -92, 0, -98, 42, -92], [-42, -101, 0, -107, 42, -101], [-43, 62, -30, 62], [-6, 66, 15, 66], [32, 58, 47, 56], [-40, 30, -24, 32]] }
];

// Figures that only come when a hollow's spec asks for one by name (they are not dealt, so the old hollows keep theirs). skater: an eight cut into the ice, for Under the Skaters
export const ASKED = {
  skater: { name: 'skater', s: [0, 98, 46, 56, 0, 8, -58, -44, 0, -96, 58, -44, -46, 56], e: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 2, 2, 6, 6, 0], a: [ring(0, 53, 45, 20), ring(0, 53, 41, 20), ring(0, -44, 53, 22), ring(0, -44, 49, 22), [-96, 40, -62, 6, 0, 8, 62, 6, 96, 40], [70, 92, 84, 78, 92, 60], [-70, 92, -84, 78, -92, 60], [-30, -98, -8, -106, 30, -98]] }
};

// A walk that draws every line once (they are all chosen so that there is one), for the autopilot
const walkOf = F => { const n = F.e.length / 2, used = Array(n).fill(false), at = i => F.e[i]; const go = (s, w) => { if (w.length > n) return w; for (let i = 0; i < n; i++) if (!used[i] && (at(i * 2) === s || at(i * 2 + 1) === s)) { used[i] = true; const r = go(at(i * 2) === s ? at(i * 2 + 1) : at(i * 2), [...w, at(i * 2) === s ? at(i * 2 + 1) : at(i * 2)]); if (r) return r; used[i] = false; } return null; }; for (let s = 0; s < F.s.length / 2; s++) { const r = go(s, [s]); if (r) return r; } return [0]; };
// Every star has a colour of its own, the same in the room and on the bell
const HUES = [[1, .84, .44], [1, .42, .30], [.42, .74, 1], [.62, 1, .52], [.86, .50, 1], [1, .60, .16], [.36, 1, .90], [1, .48, .72]].map(c => new THREE.Color(...c)), TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const seedGeo = () => { const p = [[new THREE.IcosahedronGeometry(.34, 0), MIX.glow, [0, 0, 0]]], c = (r, h) => { const g = new THREE.ConeGeometry(r, h, 4).toNonIndexed(); g.computeVertexNormals(); return g; }; for (let i = 0; i < 4; i++) { const a = i * PI / 2; p.push([c(.12, 1.5), MIX.brass, [sin(a) * .95, cos(a) * .95, 0], [0, 0, -a]], [c(.10, .7), MIX.steel, [sin(a + PI / 4) * .62, cos(a + PI / 4) * .62, 0], [0, 0, -a - PI / 4]]); } p.push([c(.13, .9), MIX.brass, [0, 0, .6], [PI / 2, 0, 0]], [c(.13, .9), MIX.brass, [0, 0, -.6], [-PI / 2, 0, 0]], [new THREE.TorusGeometry(.60, .035, 5, 24).toNonIndexed(), MIX.brass, [0, 0, 0]]); return build(p); };
// Where two short straight flights come closest: the square of the distance between p-q and a-b
const D1 = v3(), D2 = v3(), D3 = v3(), D4 = v3();
function gap2(p, q, a, b) { D1.subVectors(q, p); D2.subVectors(b, a); D3.subVectors(p, a); const A1 = D1.dot(D1), E = D2.dot(D2), F = D2.dot(D3), c = D1.dot(D3), h = D1.dot(D2), de = A1 * E - h * h; let s = de > 1e-6 ? clamp((h * F - c * E) / de) : clamp(-c / max(A1, 1e-6)), t = E > 1e-6 ? (h * s + F) / E : 0; if (t < 0) { t = 0; s = clamp(-c / max(A1, 1e-6)); } else if (t > 1) { t = 1; s = clamp((h - c) / max(A1, 1e-6)); } return D3.addScaledVector(D1, s).addScaledVector(D2, -t).lengthSq(); }

export function createConstellation(G, D, c, i, { rnd, threat, level }) {
  const K = siteKit(G), R = threads(G), sky = nights(G), P = G.player, world = G.world, Lq = level.liquid, melt = Lq?.kind === 'melt', ease = G.save.settings.difficulty ?? 1; K.warm(); R.warm(); sky.warm(); const seeds = G._starSeeds ||= G.weapons.kit.model(seedGeo(), 32);
  // ---- where it hangs: a clear upright field somewhere round the chime, as large as the room allows, turned to the way in
  // the spec may ask for one: siteOpts [{ figure: a name of either list, or a number of the first, or a whole { name, s, e, a } of its own }]
  const ask = level.chimes[i]?.opts?.figure, F = (typeof ask === 'object' ? ask : typeof ask === 'number' ? FIGURES[ask] : ask && (ASKED[ask] || FIGURES.find(f => f.name === ask))) || FIGURES[level.id === 'firstbell' && level.spec.fathom === undefined ? 5 : Math.floor((rnd() * 13 + (level.seed || 0) * .6180339) % 1 * FIGURES.length)], n = F.s.length / 2, m = F.e.length / 2, U = v3(), N = v3(), mid = v3(), local = [], stars = [], edges = []; let S = 0;
  {
    const near = world.route(v3(...level.start.pos), c.pos, e => e.kind === 'way'), came = near[max(0, near.length - 5)] || P.pos, turn = Math.atan2(came.z - c.pos.z, came.x - c.pos.x), good = (p, r) => world.air(p.x, p.y, p.z) > r && (!melt || p.y > Lq.y + 8), u = v3(), f = v3(), o = v3(), pts = Array.from({ length: n }, () => v3()), loc = Array.from({ length: n }, () => v3()); let best = 0;
    const others = D.chimes.filter(q => q !== c), hub = near.slice(-14), tries = 2400;
    for (let k = 0; k < tries && best < 27; k++) {
      const far = k > 1700 && hub.length, a = turn + (rnd() - .5) * (k < 700 ? 1.6 : 6.28), size = lerp(18.5, 9.5, min(1, (k % 225) / 200) ** .8); if (size + 11 <= best) continue; f.set(cos(a), 0, sin(a)); u.crossVectors(UP, f); if (far) o.copy(hub[Math.floor(rnd() * hub.length)]); else o.copy(c.pos).addScaledVector(f, k < 1200 ? rnd() * 18 - 3 : 14 - rnd() * 36).addScaledVector(u, (rnd() - .5) * 2 * (size + 14)); o.y += (rnd() - .4) * 14;
      let ok = o.distanceTo(c.pos) < 62 && others.every(q => q.pos.distanceTo(o) > 34);
      // a star with rock in its place moves in or out a little, no further than still reads as one drawing
      for (let s = 0; s < n && ok; s++) { ok = false; for (let j = 0; j < 7 && !ok; j++) { const z = (j + 1 >> 1) * (j & 1 ? 1 : -1) * size * .085; pts[s].copy(o).addScaledVector(u, F.s[s * 2] / 100 * size).addScaledVector(UP, F.s[s * 2 + 1] / 100 * size).addScaledVector(f, z); if (good(pts[s], 3.3)) { ok = true; loc[s].set(F.s[s * 2] / 100, F.s[s * 2 + 1] / 100, z / size); } } }
      for (let e = 0; e < m && ok; e++) { const a = pts[F.e[e * 2]], b = pts[F.e[e * 2 + 1]]; ok = world.clear(a, b, 1.9, true) && gap2(a, b, c.pos, V.copy(c.pos).setY(c.pos.y + 5)) > 42; }
      let worth = size + min(6, max(0, abs(V.subVectors(c.pos, o).dot(u)) - size * .8) * .8); let seen = 0; if (ok && worth + 5 > best) { V.copy(o).addScaledVector(f, size * 1.9); if (good(V, 2.6)) for (const p of pts) if (world.clear(V, p, .3, true)) seen++; } if (ok && (worth += seen / n * 5) > best && K.free(o, 1)) { best = worth; S = size; U.copy(u); N.copy(f); mid.copy(o); local.splice(0, 9, ...loc.map(q => q.clone())); }
    }
  }
  if (!S) { c.kind = 'chime'; return createChime(G, D, c, i); }
  const place = (x, y, z, o) => o.copy(mid).addScaledVector(U, x * S).addScaledVector(UP, y * S).addScaledVector(N, z * S);
  for (let s = 0; s < n; s++) stars.push({ s, pos: place(local[s].x, local[s].y, local[s].z, v3()), c: HUES[s], lit: 0, hint: 0, pop: 0, in: false, seed: rnd() });
  const PTS = 18, trail = new Float32Array(150 * 3); let tn = 0, tl = 0;
  for (let e = 0; e < m; e++) edges.push({ a: F.e[e * 2], b: F.e[e * 2 + 1], state: 0, t: 0, hum: 0, cut: .5, path: new Float32Array(PTS * 3), len: stars[F.e[e * 2]].pos.distanceTo(stars[F.e[e * 2 + 1]].pos) }); // state 0 open, 1 joined, 2 coming down
  const walk = walkOf(F), bad = { on: false, t: 0, a: 0, b: 0, path: new Float32Array(PTS * 3) }, last = P.pos.clone(), LUREABLE = /^(mote|shrike|weaver|tick|burr|chorister|mirror|winder|canticle)$/;
  let state = 'dark', t = 0, cur = -1, wrongs = 0, clean = true, show = 0, idle = 0, told = 0, melted = 1, cutT = [15, 10, 7][ease] ?? 10, lure = null, came = false, joined = 0, flash = 0, away = 0, whole = 0;
  const open = s => { for (const e of edges) if (e.state !== 1 && (e.a === s || e.b === s)) return true; return false; }, link = (a, b) => { for (const e of edges) if (e.a === a && e.b === b || e.a === b && e.b === a) return e; return null; }, count = () => { joined = 0; for (const e of edges) if (e.state === 1) joined++; return joined; }, helping = () => ease === 0 || G.demo || wrongs > 1 || joined < 2 || idle > 6; // the first two threads are shown, and any star you look for too long
  // The room holds its breath while the figure burns
  const dusk = k => { if ((k || dimmed) && G.powers.dawnState === 'idle') { dimmed = k > 0; G.gfx.post.exposure = 1 - k; } }; let dimmed = false;
  const note = (k, gain = .8, rate = 1) => G.audio.play('echo-right', { pos: k >= 0 ? stars[k].pos : c.pos, gain, rate: rate * Math.pow(2, (TUNE[min(joined, 9)] - 5) / 12) });
  // Which star would be a good one to fly to now
  function next() { let b = -1, bs = 1e9; if (cur >= 0 && open(cur)) { for (const e of edges) if (e.state !== 1 && (e.a === cur || e.b === cur)) { const s = e.a === cur ? e.b : e.a, d = V.subVectors(stars[s].pos, P.pos), q = d.length() * (1.5 - .5 * d.normalize().dot(P.fwd)); if (q < bs) { bs = q; b = s; } } return b; } for (const s of stars) if (open(s.s)) { const q = s.pos.distanceTo(P.pos); if (q < bs) { bs = q; b = s.s; } } return b; }
  const begin = () => { trail[0] = stars[cur].pos.x; trail[1] = stars[cur].pos.y; trail[2] = stars[cur].pos.z; tn = 1; tl = 0; };
  // The road just flown, thinned to the few points a thread keeps
  const keep = (path, from, to) => { for (let k = 0; k < PTS; k++) { const q = k / (PTS - 1) * (tn - 1), j = min(tn - 1, Math.floor(q)), h = min(tn - 1, j + 1), f = q - j; for (let x = 0; x < 3; x++) path[k * 3 + x] = lerp(trail[j * 3 + x], trail[h * 3 + x], f); } stars[from].pos.toArray(path, 0); stars[to].pos.toArray(path, PTS * 3 - 3); };
  function touch(q) {
    const s = q.s; q.pop = 1; idle = min(idle, 5);
    if (state === 'dark') { state = 'draw'; S0.busy = true; }
    if (cur === s) { begin(); return; } const from = cur, e = from >= 0 ? link(from, s) : null; const had = from >= 0 && open(from); cur = s;
    if (e && e.state !== 1) {
      keep(e.path, e.a === from ? from : s, e.a === from ? s : from); if (e.a !== from) for (let k = 0; k < PTS >> 1; k++) for (let x = 0; x < 3; x++) { const a = k * 3 + x, b = (PTS - 1 - k) * 3 + x, h = e.path[a]; e.path[a] = e.path[b]; e.path[b] = h; } stars[e.a].pos.toArray(e.path, 0); stars[e.b].pos.toArray(e.path, PTS * 3 - 3);
      e.state = 1; e.t = 0; e.hum = 1; idle = 0; count(); note(s, .9); G.audio.play('star-join', { pos: q.pos, gain: .8, rate: 1 + joined * .05 }); G.fx.ring(q.pos, FACE.subVectors(G.gfx.camera.position, q.pos).normalize(), q.c, 9, .6); G.fx.burst(q.pos, q.c, 16, 8, { radius: .8 }); D.addScore(60, q.pos); c.charge = joined / m; P.refuel(6); flash = 1;
      if (joined === m) { state = 'lit'; t = 0; cur = -1; G.audio.play('star-figure', { pos: c.pos }); G.audio.play('chime-ring', { pos: c.pos, gain: .8 }); G.gfx.wave(mid, C.copy(GOLD), { speed: 42, life: 2.4, strength: 1.1 }); D.addScore(clean ? 1200 : 500, mid, clean ? 'Not one thread wasted' : 'The figure is whole'); K.say('It remembers its shape', 'Watch the stars go home.', 'good', 3.5); }
    } else if (e || !had) { note(s, .5); G.audio.play('star-join', { pos: q.pos, gain: .35, rate: .8 }); }
    else { // not in the figure: the thread glows red for a moment and falls
      keep(bad.path, from, s); bad.on = true; bad.t = 0; bad.a = from; bad.b = s; wrongs++; clean = false; G.audio.play('echo-wrong', { pos: q.pos }); G.audio.play('star-wrong', { pos: q.pos }); if (wrongs === 1 || wrongs === 4) K.say('Those two do not belong together', 'The figure on the bell shows which stars to join. Their colours match.', 'warn', 5);
    }
    if (cur >= 0) begin();
  }
  function fall(e, f, how) { e.state = 2; e.t = 0; e.cut = clamp(f, .12, .88); clean = false; count(); c.charge = joined / m; const p = V.lerpVectors(stars[e.a].pos, stars[e.b].pos, e.cut); G.audio.play('star-cut', { pos: p }); G.audio.play('snarl-cut', { pos: p, gain: .5, rate: 1.5 }); G.fx.sparks(p, UP, 22, { color: C.lerpColors(stars[e.a].c, stars[e.b].c, .5).clone(), speed: 12, spread: 1.6, life: .7 }); if (how === 'self' && !(told & 2)) { told |= 2; K.say('You flew through your own thread', 'It has come undone. Draw it again, and go round the others.', 'info', 5); } if (how === 'bite' && !(told & 4)) { told |= 4; K.say('A thread has been cut', 'Fly between the same two stars to draw it again.', 'warn', 5); } }
  // Now and then one of the choir goes for a thread. It says so with a red line, and any blow turns it away
  function bites(dt) {
    if (lure) { const e = lure.e, d = lure.d; lure.t += dt; V.lerpVectors(stars[d.a].pos, stars[d.b].pos, lure.f); const gone = !e.alive || e.hp < lure.hp - .01 || d.state !== 1, L = V.distanceTo(e.pos); if (gone || lure.t > 9) { if (gone && d.state === 1) { D.addScore(80, V, 'Thread saved'); G.fx.ring(V, UP, stars[d.a].c, 6, .4); } lure = null; return; }
      W.subVectors(V, e.pos).multiplyScalar(1 / max(L, .01)); e.vel.lerp(D4.copy(W).multiplyScalar(L < 3.4 ? L * 2 : lerp(13, 19, ease / 2)), 1 - Math.exp(-7 * dt)); if (L < 4) lure.bite += dt / [2.6, 1.9, 1.4][ease]; K.string(e.pos, V, .035, RED, .9 + lure.bite * 2, { swing: .12, waves: 4, at: (lure.t * 1.4) % 1, pk: 1 }); K.hoop(V, FACE.subVectors(G.gfx.camera.position, V).normalize(), lerp(3.6, .8, lure.bite), .07, RED, 2.2, { fill: 1, ticks: 10, turn: G.time * 2 }); if (lure.bite >= 1) { fall(d, lure.f, 'bite'); lure = null; } return; }
    if (joined < 2 || !P.alive || (cutT -= dt) > 0) return; cutT = 1.5; let who = null, wd = 60, edge = null, f = .5; for (const e of G.enemies.list) { if (!e.alive || !e.awake || e.ghost || e.elite || !LUREABLE.test(e.type)) continue; for (const d of edges) { if (d.state !== 1 || d.t < 2) continue; const h = .32 + .36 * rnd(); V.lerpVectors(stars[d.a].pos, stars[d.b].pos, h); const q = V.distanceTo(e.pos); if (q < wd && world.clear(e.pos, V, .8, true)) { wd = q; who = e; edge = d; f = h; } } } if (!who) return; lure = { e: who, d: edge, f, t: 0, bite: 0, hp: who.hp }; cutT = [16, 11, 8][ease] ?? 11; G.audio.play('enemy-charge', { pos: who.pos, gain: .7 }); if (!(told & 8)) { told |= 8; K.say('It is after your thread', 'Shoot the machine on the red line before it bites through.', 'warn', 5); }
  }
  const S0 = {
    kind: 'constellation', busy: false, progress: 0, figure: { name: F.name, mid, side: N, size: S }, lines: edges.map(e => [stars[e.a].pos.toArray(), stars[e.b].pos.toArray()]),
    goal() { if (state === 'lit' || c.state !== 'asleep') return c.pos; if (state === 'dark') { if (P.pos.distanceTo(mid) > 46) return mid; } else if (!helping()) return cur >= 0 && open(cur) ? c.pos : stars[next()]?.pos || c.pos; const k = next(); return k < 0 ? c.pos : stars[k].pos; },
    text() { if (c.state === 'waking') return 'Hold until the note settles'; return state === 'lit' ? 'The figure is whole' : state === 'dark' ? 'Fly through the stars, begin with any of them' : cur >= 0 && open(cur) ? `Fly to a star the figure joins to this one, ${joined} of ${m}` : cur >= 0 ? `This star is done. Fly to another, ${joined} of ${m}` : `Pick up the thread at any star, ${joined} of ${m}`; },
    shot: () => c.state !== 'asleep' ? STAY : state === 'lit' ? SHUT : DRAW, lead: () => mid,
    instead() { if (c.state !== 'asleep' || state === 'lit') return null; if (state === 'dark') { let b = null, bd = 1e9; for (const s of stars) { const q = s.pos.distanceToSquared(P.pos); if (q < bd) { bd = q; b = s; } } return b?.pos || null; } const k = helping() ? next() : -1; return k < 0 ? null : stars[k].pos; },
    hit() { if (c.state === 'asleep' && state !== 'lit') { if (!(told & 16)) { told |= 16; K.say('It has lost its stars', 'It cannot sing without them. Fly from star to star to draw the figure on the bell.', 'info', 5); } } return 'nothing'; },
    update(dt) {
      t += dt; const d = min(P.pos.distanceTo(c.pos), P.pos.distanceTo(mid)); show = damp(show, d < 170 ? 1 : 0, 2, dt); flash = damp(flash, 0, 2.2, dt);
      if ((melted -= dt) <= 0 && d < 90 && c.state === 'asleep') { melted = 1.1; for (const s of stars) if (world.sd(s.pos.x, s.pos.y, s.pos.z) < 2.6) world.carve(s.pos, 4.6, { heat: .4 }); for (const e of edges) for (let k = 1; k < 4; k++) { V.lerpVectors(stars[e.a].pos, stars[e.b].pos, k / 4); if (world.sd(V.x, V.y, V.z) < 1.4) world.carve(V, 3.6, { heat: .4 }); } }
      if (c.state === 'asleep') {
        if (state !== 'lit') {
          if (d < 52 && P.alive && !(told & 1) && (world.clear(P.pos, mid, .3) || world.clear(P.pos, c.pos, .3))) { told |= 1; K.say('This chime has lost its stars', 'Fly from star to star to draw the figure that burns on the bell.', 'info', 6.5); }
          if (dt > 0 && P.alive) fly(dt); if (state === 'draw') { if (!came && joined > 0) { came = true; D.muster(mid, 20, 1.5 * threat, true); } if (dt > 0) bites(dt); }
        } else if (t > 4.7 && !whole) { whole = 1; t = 5; dusk(0); G.fx.burst(c.pos, GOLD, 60, 22); D.wake(c, i, { budget: .8 }); }
        S0.progress = joined / m; G.props.setChime?.(i, { charge: state === 'lit' ? smooth(3.4, 4.7, t) : joined / m * .6, state: c.state === 'asleep' ? 'asleep' : undefined });
      } else if (c.state === 'waking') { S0.progress = undefined; D.outlast(c, i); }
      draw(dt); last.copy(P.pos); if (c.state === 'singing') bye();
    },
    // The threads already drawn stay; only the one in hand is lost
    retry() { dusk(0); cur = -1; tn = 0; lure = null; last.copy(P.pos); idle = 0; },
    dispose() { dusk(0); K.drop(S0); R.clear(); sky.clear(); lure = null; },
    bot() {
      if (c.state !== 'asleep' || state === 'lit') return null; const peace = !K.foe(42); let a = walk[0], b = -1; for (let k = 0; k < m; k++) { const e = link(walk[k], walk[k + 1]); if (e.state !== 1) { if (cur === walk[k]) b = walk[k + 1]; else if (cur === walk[k + 1]) b = walk[k]; else a = walk[k]; break; } }
      if (b < 0 && cur >= 0) for (const e of edges) if (e.state !== 1 && (e.a === cur || e.b === cur)) { b = e.a === cur ? e.b : e.a; break; } /* off the walk (a star touched in passing): any line from where it stands will do */
      if (b >= 0 && stars[b].in) { V.subVectors(P.pos, stars[b].pos); if (V.lengthSq() < .5) V.copy(P.fwd); BOT.copy(stars[b].pos).addScaledVector(V.normalize(), 9); if (world.air(BOT.x, BOT.y, BOT.z) < 2.6) BOT.copy(stars[b].pos).addScaledVector(N, 9); return { goal: BOT, peace, only: true }; } /* it stands in that star already: out, and in again */
      if (b >= 0) return { goal: stars[b].pos, peace, only: true, run: true }; const s = stars[a].pos, L = hypot(P.pos.x - s.x, P.pos.y - s.y, P.pos.z - s.z), z = (P.pos.x - mid.x) * N.x + (P.pos.z - mid.z) * N.z; if (state === 'dark' || L < 9) return { goal: s, peace, only: state !== 'dark' }; BOT.copy(s).addScaledVector(N, z < 0 ? -7 : 7); return { goal: world.air(BOT.x, BOT.y, BOT.z) > 2.6 ? BOT : s, peace, only: true };
    }
  }, BOT = v3();
  function fly(dt) {
    idle = d2mid() < 50 ? idle + dt : 0; const reach = G.input.touch?.active ? min(5.6, S * .34) : min(4.4, S * .29), jump = last.distanceToSquared(P.pos) > 400; if (jump) last.copy(P.pos);
    for (const s of stars) { const q = gap2(last, P.pos, s.pos, s.pos); if (!s.in && q < reach * reach) { s.in = true; if (state !== 'lit') { touch(s); s.wait = 0; } } else if (s.in && q > (reach + 1.6) ** 2) s.in = false; else if (s.in && s.s !== cur && state === 'draw' && !(cur >= 0 && open(cur)) && open(s.s) && (s.wait = (s.wait || 0) + dt) > .5) { s.wait = 0; touch(s); } } /* empty-handed and resting inside a star that still has threads to give: it takes hold without your leaving it first */ if (state !== 'draw') return;
    if (cur >= 0 && open(cur)) { const j = (tn - 1) * 3, g = hypot(P.pos.x - trail[j], P.pos.y - trail[j + 1], P.pos.z - trail[j + 2]); if (g > 1.3) { if (tn < 150) { P.pos.toArray(trail, tn * 3); tn++; } tl += g; } if (P.pos.distanceTo(stars[cur].pos) > max(56, S * 3.4) || tn >= 150) { keep(bad.path, cur, cur); P.pos.toArray(bad.path, PTS * 3 - 3); bad.on = true; bad.t = .6; bad.a = bad.b = -1; cur = -1; tn = 0; G.audio.play('star-wrong', { pos: P.pos, gain: .5 }); if (!(told & 32)) { told |= 32; K.say('The thread has slipped away', 'Fly through a star to pick up another.', 'info', 4); } } }
    // Through a thread that is already up: only a true crossing counts, not flying along it or turning at its star
    if (!jump) for (const e of edges) { if (e.state !== 1 || e.t < .9) continue; const k = min(6.4, e.len * .32) / e.len; A.lerpVectors(stars[e.a].pos, stars[e.b].pos, k); B.lerpVectors(stars[e.a].pos, stars[e.b].pos, 1 - k); const v = P.vel.length(); if (v < 2 || gap2(last, P.pos, A, B) > 1.45) continue; W.subVectors(B, A).normalize(); if (Math.abs(W.dot(P.vel)) / v > .84) continue; V.subVectors(P.pos, stars[e.a].pos); fall(e, V.dot(W) / e.len, 'self'); break; }
  }
  const d2mid = () => P.pos.distanceTo(mid);
  // ---- drawing. fig: the whole figure moved, turned and shrunk as one body
  const M0 = v3(), MU = v3(), MV = v3(), MN = v3(), TMP = new THREE.Color(), TM2 = new THREE.Color(); let MS = 1, flat = 1, show2 = 1;
  const at = (x, y, z, o) => o.copy(M0).addScaledVector(MU, x * MS).addScaledVector(MV, y * MS).addScaledVector(MN, z * MS * flat);
  // The drawing round the stars, up to part f of it, its tip burning
  function art(f, w, k, col) { const all = F.a.length; for (let l = 0; l < all; l++) { const s = F.a[l], g = clamp(f * (all * .45 + 1) - l * .45); if (g <= 0) continue; const e = max(2, Math.ceil(g * s.length / 2)); for (let j = 0; j < e; j++) { at(s[j * 2] / 100, s[j * 2 + 1] / 100, 0, V); R.p(V.x, V.y, V.z, w, col, k * (g < 1 && j > e - 3 ? 4 : 1)); } R.end(); } }
  function pathLine(p, w, ca, cb, k, wob, drop, from = 0, to = 1, phase = 0) { const a = Math.round(from * (PTS - 1)), b = Math.round(to * (PTS - 1)); for (let j = a; j <= b; j++) { const f = j / (PTS - 1), h = sin(f * PI) * wob; TMP.lerpColors(ca, cb, f); R.p(p[j * 3] + N.x * h * sin(G.time * 31 + phase), p[j * 3 + 1] + h * cos(G.time * 27) - drop * (.4 + .6 * abs(sin(f * 9 + phase))), p[j * 3 + 2] + N.z * h * sin(G.time * 31 + phase), w, TMP, k); } R.end(); }
  function draw(dt) {
    const kk = G.weapons.kit, calm = kk.calm(), cam = G.gfx.camera.position, beat = G.gfx.U.uBeat.value, lit = state === 'lit', carry = cur >= 0 && open(cur) && state === 'draw', hot = helping() && c.state === 'asleep' && !lit ? next() : -1; if (show < .02) return;
    if (c.state === 'asleep') {
      // the figure takes its flight home: the stars settle into one plane, it turns once, and sinks into the bell
      const T = lit ? t : 0, up = smooth(.1, 1.5, T), spin = smooth(1.5, 3.5, T) * 2 * PI, sink = lit ? smooth(3.5, 4.7, T) : 0; flat = 1 - smooth(.2, 1.3, T); M0.lerpVectors(mid, c.pos, sink); M0.y += sin(sink * PI) * 5; MS = S * lerp(1, .06, sink); MU.copy(U).multiplyScalar(cos(spin)).addScaledVector(N, sin(spin)); MN.crossVectors(MU, UP); MV.copy(UP);
      if (lit) { if (P.alive) dusk((G.weapons.kit.calm() < 1 ? .25 : .5) * smooth(0, .5, T) * (1 - smooth(3.9, 4.6, T))); TM2.copy(BONE).lerp(GOLD, .7); sky.put(at(0, .02, -.03, V), FACE.crossVectors(MU, MV), MS * 1.75, smooth(0, .9, T), GOLD, 1.5, 1.37); art(up, .10 * (1 - .5 * sink) * (1 + .3 * calm * beat), (9 + 6 * sin(clamp(T / 1.5) * PI) * calm) * (1 - .3 * sink), TM2); G.gfx.addLight(M0, BONE, 260 * up, 40); if (sink > 0) kk.glow.put(kk.GLOW.soft, M0, M0, MS * 1.5 + 2, GOLD, sink * 1.2); }
      for (const e of edges) {
        const a = stars[e.a], b = stars[e.b]; e.t += dt; e.hum = damp(e.hum, 0, 1.6, dt); if (!e.state) continue;
        if (lit) { at(local[e.a].x, local[e.a].y, local[e.a].z, A); at(local[e.b].x, local[e.b].y, local[e.b].z, B); const k = 8 + 6 * sin(clamp(T / 1.2) * PI) * calm; R.p(A.x, A.y, A.z, .13, a.c, k); R.p((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, .13, BONE, k); R.p(B.x, B.y, B.z, .13, b.c, k); R.end(); continue; }
        if (e.state === 1) { // the flown road springs straight and hums
          if (e.t < 1.2) { const q = 1 - Math.exp(-dt * 7); for (let j = 1; j < PTS - 1; j++) { const f = j / (PTS - 1); e.path[j * 3] += (lerp(a.pos.x, b.pos.x, f) - e.path[j * 3]) * q; e.path[j * 3 + 1] += (lerp(a.pos.y, b.pos.y, f) - e.path[j * 3 + 1]) * q; e.path[j * 3 + 2] += (lerp(a.pos.z, b.pos.z, f) - e.path[j * 3 + 2]) * q; } } else if (e.t - dt < 1.2) for (let j = 1; j < PTS - 1; j++) for (let x = 0; x < 3; x++) e.path[j * 3 + x] = lerp(e.path[x], e.path[PTS * 3 - 3 + x], j / (PTS - 1));
          pathLine(e.path, (.15 + .08 * e.hum), a.c, b.c, 4 + 4 * e.hum + 1 * beat, .05 + .55 * e.hum, 0, 0, 1, e.a); const r = (G.time * .22 + e.a * .37) % 1; V.lerpVectors(a.pos, b.pos, r); kk.glow.put(kk.GLOW.soft, V, V, .55, TMP.lerpColors(a.c, b.c, r), 1.4 * sin(r * PI)); }
        else { const f = e.t / 1.5; if (f >= 1) { e.state = 0; continue; } TM2.copy(a.c).lerp(RED, .5); pathLine(e.path, .09, TM2, TM2, 4 * (1 - f), .5 * f, f * f * 11, 0, max(.06, e.cut * (1 - f * .6)), 1); TM2.copy(b.c).lerp(RED, .5); pathLine(e.path, .09, TM2, TM2, 4 * (1 - f), .5 * f, f * f * 11, min(.94, 1 - (1 - e.cut) * (1 - f * .6)), 1, 2); }
      }
      if (bad.on) { bad.t += dt; const f = clamp((bad.t - .5) / 1.3); if (f >= 1) bad.on = false; else pathLine(bad.path, .11, RED, RED, bad.a < 0 ? 1.6 * (1 - f) : (5 + 2.5 * sin(bad.t * 26) * calm) * (1 - f), .3 * f, f * f * 13); }
      // the thread in hand: from its star along the road just flown to a little behind the ship
      if (carry && tn > 0) { const s = stars[cur], sway = .10; TM2.copy(s.c); for (let j = 0; j < tn; j++) { const f = j / tn; R.p(trail[j * 3] + sin(G.time * 2 + j * .5) * sway * f, trail[j * 3 + 1] + cos(G.time * 1.7 + j * .4) * sway * f, trail[j * 3 + 2], .10, TM2, 3 + 3 * f); } V.copy(P.pos).addScaledVector(P.fwd, -1.4).addScaledVector(P.up, -.5); R.p(V.x, V.y, V.z, .08, BONE, 5); R.end(); kk.glow.put(kk.GLOW.soft, V, V, .8, s.c, 1.2); }
      for (const s of stars) {
        s.pop = damp(s.pop, 0, 2.4, dt); const done = !open(s.s), here = s.s === cur && carry, want = s.s === hot; s.hint = damp(s.hint, want ? 1 : 0, 5, dt); s.lit = damp(s.lit, done ? 1 : here ? .9 : .35, 4, dt); if (lit) at(local[s.s].x, local[s.s].y, local[s.s].z, V); else V.copy(s.pos).y += sin(G.time * .9 + s.seed * 6) * .12; const dist = V.distanceTo(cam), tw = .85 + .15 * sin(G.time * 5.3 + s.seed * 40), k = (s.lit + s.pop * 1.6) * tw, size = (lit ? lerp(1, .12, sink) : 1); FACE.subVectors(cam, V).normalize();
        Q.setFromAxisAngle(UP, Math.atan2(FACE.x, FACE.z)).multiply(D5.setFromAxisAngle(Z1, G.time * (.25 + s.pop * 2) + s.seed * 6)); seeds.put(V, Q, .95 * size * (1 + .35 * s.pop), C.copy(s.c), 1.4 + 5 * k);
        kk.glow.put(kk.GLOW.star, V, V, (3.4 + 3 * k) * size, s.c, .6 + .7 * k, 0, s.seed); kk.glow.put(kk.GLOW.soft, V, V, (2.8 + 1.8 * k) * size * clamp(dist / 26, 1, 1.8), s.c, 1 + 1.3 * k); if (dist < 90 && !lit) G.gfx.addLight(V, s.c, (26 + 90 * k) * show, 15 + 8 * k);
        if (!lit) { if (here) K.hoop(V, FACE, 2.2 + .15 * sin(G.time * 4), .045, s.c, 1.7, { ticks: 3, turn: G.time * 1.4 }); if (s.hint > .05) { const g = (G.time * .8) % 1; K.hoop(V, FACE, lerp(5.2, 2, g), .06, s.c, 2.4 * s.hint * sin(g * PI), {}); K.hoop(V, FACE, 2, .05, s.c, 1.6 * s.hint, { ticks: 12, turn: -G.time }); } }
      }
    }
    // ---- the same figure on the bell, turned to whoever looks, and mirrored when they look from behind so that it always matches the room
    FACE.subVectors(cam, c.pos).setY(0).normalize(); if (lit && c.state === 'asleep') show2 = damp(show2, t > 3.9 ? 1 : 0, 5, dt); else show2 = 1; if (show2 < .03) return; const side = FACE.dot(N) < 0 ? -1 : 1, awake = c.state === 'waking' ? 1 : lit ? smooth(3.8, 4.7, t) : 0, big = (2.15 + awake * .4 + flash * .12) * clamp(cam.distanceTo(c.pos) / 22, 1, 1.75) * smooth(0, 1, show2); M0.copy(c.pos).addScaledVector(FACE, 5.2); M0.y -= .2; MU.crossVectors(UP, FACE).multiplyScalar(side); MV.copy(UP); MN.copy(FACE); MS = big; flat = 0; const far = clamp(M0.distanceTo(cam) / 34, .8, 2.2), wd = .02 * far, dim = 1;
    sky.put(V.copy(M0).addScaledVector(FACE, -.12), FACE, big * 1.36, show, GOLD, .7 + flash + awake, .11 + i * .2); TM2.copy(BONE).lerp(GOLD, .5); art(1, wd * .8, (awake ? 3 + 2 * beat : .75 + .5 * flash) * show, TM2); K.hoop(M0, FACE, big * 1.36, .035 * far, GOLD, (1.6 + .5 * flash + awake) * show, { fill: c.state === 'asleep' ? max(.001, joined / m) : 1, empty: .22, turn: 0 }); K.hoop(M0, FACE, big * 1.44, .012 * far, GOLD, .5 * show, { ticks: 48, turn: G.time * .05 }); kk.glow.put(kk.GLOW.soft, M0, M0, big * 1.5, GOLD, (.10 + .12 * flash + .2 * awake) * show);
    for (const e of edges) { const a = stars[e.a], b = stars[e.b]; at(local[e.a].x, local[e.a].y, 0, A); at(local[e.b].x, local[e.b].y, 0, B); const on = e.state === 1 || lit || awake, mine = carry && (e.a === cur || e.b === cur) && !on, k = on ? 4.5 + 3 * e.hum : mine ? 2.4 + 1.6 * sin(G.time * 6) : 1.1; TMP.copy(on || mine ? a.c : GOLD); TM2.copy(on || mine ? b.c : GOLD); R.p(A.x, A.y, A.z, wd * (on ? 1.6 : 1.1), TMP, k * show * dim); R.p(B.x, B.y, B.z, wd * (on ? 1.6 : 1.1), TM2, k * show * dim); R.end(); }
    if (bad.on && bad.a >= 0) { at(local[bad.a].x, local[bad.a].y, 0, A); at(local[bad.b].x, local[bad.b].y, 0, B); R.line(A, B, wd * 1.6, RED, 3 * clamp(1.6 - bad.t)); }
    for (const s of stars) { at(local[s.s].x, local[s.s].y, 0, V).addScaledVector(FACE, .03); const here = s.s === cur && carry; kk.glow.put(kk.GLOW.soft, V, V, (here ? .62 + .12 * sin(G.time * 6) : .42) * min(1.5, far), s.c, (here ? 3.4 : 1.9) * show * dim); if (here) K.hoop(V, FACE, .42, .014 * far, s.c, 2.2 * show, {}); } if (G.gfx.camera.position.distanceTo(c.pos) < 90) G.gfx.addLight(M0, GOLD, (30 + 60 * flash + 160 * awake) * show, 16);
  }
  const Z1 = v3(0, 0, 1), D5 = new THREE.Quaternion();
  // Let go: the drawing rises off the bell, opens wide and goes out line by line
  function bye() { const from = M0.clone(), u = MU.clone(); R.warm(); K.after(S0, 2.2, f => { M0.copy(from); M0.y += f * 9; MU.copy(u); MV.copy(UP); MS = 3.2 + 9 * smooth(0, 1, f); flat = 0; sky.put(M0, V.crossVectors(MU, UP), MS * 1.36, 1 - smooth(.35, 1, f), GOLD, 1.5, .11 + i * .2); C.copy(BONE).lerp(GOLD, .4); art(1, .03 + .05 * f, 5 * (1 - f) ** 1.5, C); for (const s of stars) { at(local[s.s].x, local[s.s].y, 0, V); G.weapons.kit.glow.put(3, V, V, 2.4 * (1 - f) + .3, s.c, 1.2 * (1 - f), 0, s.seed); } G.gfx.addLight(M0, GOLD, 260 * (1 - f), 40); }); }
  return S0;
}
