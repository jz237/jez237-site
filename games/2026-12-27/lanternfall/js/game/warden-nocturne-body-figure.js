// The Nocturne's own body, thirty-four metres of folded paper: breast, a bellows for a belly, a collar of torn strips, a small head with two drops of ink for eyes, feelers like cut-paper ferns, six legs that are old quills; and the lantern she carries.
//   figure() -> geometry, one draw · figureMaterial(gfx, U, V) · lantern(gfx, U, V) -> { group, glass } two draws. +z is her nose, +y her back, 0 the middle of her breast.
import { THREE, V3, TAU, rng, lathe, tube, torus, ball } from './warden-kit.js'; import { SHARED_GLSL, PAPER_GLSL } from './warden-nocturne-body-paper.js';
const { sin, cos, PI, max, min, abs, pow } = Math, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// what a point is moved by, and what it is made of
export const REST = 0, HEAD = 1, BELLY = 2, HAIR = 3, FEEL = 10, LEG = 20, SHANK = 30; const PRINT = 0, TORN = 1, INK = 2, HORN = 3, VANE = 4, NIB = 5, FERN = 6;
class Heap { // points with: k [part, t, kind, id] · uv metres on the sheet (or 0..1 for strips)
  constructor() { this.p = []; this.n = []; this.u = []; this.k = []; this.i = []; }
  // f(u, v) -> [x, y, z], uvs(u, v), t(u, v). flat: every facet for itself, as folded paper has it
  sheet(f, nu, nv, part, kind, id, { uv = (u, v) => [u, v], t = () => 0, flat = false, loop = false } = {}) {
    const q = (i, j) => [f(i / nu, j / nv), uv(i / nu, j / nv), t(i / nu, j / nv)], A = V3(), B = V3(), N = V3(), put = ([p, u, tt], n) => { this.p.push(...p); this.n.push(n.x, n.y, n.z); this.u.push(...u); this.k.push(part, tt, kind, id); return this.p.length / 3 - 1; };
    if (flat) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q(i, j), b = q(i + 1, j), c = q(i, j + 1), d = q(i + 1, j + 1), odd = (i + j) % 2; for (const T of odd ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]) { A.set(...T[1][0]).sub(B.set(...T[0][0])); N.set(...T[2][0]).sub(B); A.cross(N); if (A.lengthSq() < 1e-9) continue; A.normalize(); this.i.push(...T.map(v => put(v, A))); } } return this; }
    const at = this.p.length / 3, e = .004; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, U = loop ? u : max(e, min(1 - e, u)), W = max(e, min(1 - e, v)); A.set(...f(U + e, W)).sub(B.set(...f(U - e, W))); N.set(...f(U, W + e)).sub(B.set(...f(U, W - e))); A.cross(N); if (A.lengthSq() < 1e-14) A.set(0, 1, 0); put(q(i, j), A.normalize()); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; this.i.push(a, b, d, a, d, c); } return this;
  }
  geo(g, part, kind, id, t = 0) { const at = this.p.length / 3, a = g.attributes; for (let i = 0; i < a.position.count; i++) { this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.u.push(a.uv?.getX(i) ?? 0, a.uv?.getY(i) ?? 0); this.k.push(part, t, kind, id); } if (g.index) for (const i of g.index.array) this.i.push(at + i); else for (let i = 0; i < a.position.count; i++) this.i.push(at + i); g.dispose(); return this; }
  build() { const o = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['aK', this.k, 4]]) o.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); o.setIndex(new THREE.BufferAttribute(new (this.p.length > 196600 ? Uint32Array : Uint16Array)(this.i), 1)); return o; }
}
export const BELLOWS = 12, BELLY_LEN = 21; // folds of her belly, its length
export const HIPS = [[1.9, -2.3, 3.6], [2.3, -2.6, .6], [2.0, -2.4, -2.6]];
export function figure(far) {
  const h = new Heap(), r = rng(77);
  // breast: a crumpled ball of pages, flat facets, a keel below and a ridge above
  const chest = (u, v) => { const a = u * TAU, t = v * PI, R = sin(t), c = cos(a), s = sin(a), w = 1 + .10 * sin(a * 5 + v * 9) + .06 * sin(a * 9 - v * 13); return [c * R * 4.1 * w * (1 - .15 * abs(s)), s * R * (s > 0 ? 3.7 : 4.0) * w + .3, 6.2 * cos(t) - .2]; };
  h.sheet(chest, far ? 10 : 16, far ? 6 : 10, REST, PRINT, 1, { flat: true, uv: (u, v) => [v * 12.6, (u * 26) % 7.6 - 3.8] });
  // belly: a bellows. Each fold is a ring of card, printed, and gets smaller; the last ones are nearly shut
  const n = BELLOWS, side = far ? 10 : 20, big = t => 3.9 * pow(max(0, 1 - pow(t, 2.3)), .62) * (.80 + .36 * sin(min(1, t * 1.5 + .16) * PI * .9)) + .25; for (let i = 0; i < n * 2; i++) { const t0 = i / (n * 2), t1 = (i + 1) / (n * 2), ridge = q => q % 2 ? 1.05 : .77; h.sheet((u, v) => { const a = u * TAU, t = mix(t0, t1, v), R = mix(big(t0) * ridge(i), big(t1) * ridge(i + 1), v); return [cos(a) * R * 1.05, sin(a) * R * .94, t]; }, side, 1, BELLY, PRINT, 2 + (i >> 1), { flat: false, loop: true, uv: (u, v) => [v * 1.6 + (i >> 1) * 1.7 % 9, (u * 24) % 7.6 - 3.8], t: (u, v) => mix(t0, t1, v) }); }
  h.geo(ball(.62, 8, 6).scale(1, .9, 1.4).translate(0, 0, 1), BELLY, TORN, 3, 1);
  // head: a folded box with a short nose, brows over the eyes
  const skull = (u, v) => { const a = u * TAU, t = v, w = [1.6, 2.35, 2.25, 1.25, .35][min(4, Math.round(t * 4))], c = cos(a), s = sin(a), y = [.1, .35, .25, -.35, -.75][min(4, Math.round(t * 4))]; return [c * w * (1 + .12 * abs(sin(a * 2))), s * w * .92 + y, 5.4 + t * 5.4]; };
  h.sheet(skull, 8, 4, HEAD, PRINT, 5, { flat: true, uv: (u, v) => [v * 6 + 2, (u * 14) % 7.6 - 3.8] });
  for (const s of [-1, 1]) {
    h.geo(ball(1.42, far ? 10 : 18, far ? 8 : 12).scale(.86, 1.05, 1).translate(s * 1.72, .75, 8.05), HEAD, INK, 1);
    h.sheet((u, v) => { const a = mix(-.5, 1.9, u); return [s * (1.72 + (1.5 + .35 * v) * cos(a) * .9), .75 + (1.62 + .30 * v) * sin(a), 7.2 + 1.2 * v + .3 * sin(a)]; }, 6, 1, HEAD, TORN, 6 + s, { uv: (u, v) => [v * 1.2, u] }); // brow
    h.sheet((u, v) => { const a = v * 3.4, R = 1.25 - .23 * a; return [s * (.75 + .25 * v) + (u - .5) * .75 * (1 - v * .5), -1.5 - 1.0 * sin(a) * R * .9, 9.4 + (1 - cos(a)) * R * .8 + .7 * v]; }, 1, 8, HEAD, TORN, 9 + s, { uv: (u, v) => [v * 3.0, u] }); // lips, two curled strips
    // plates over the wing roots
    h.sheet((u, v) => { const a = mix(-1.0, 1.1, u); return [s * (1.6 + 3.5 * v), 3.5 - 1.5 * v * v - .5 * abs(a) - (u > .4 && u < .6 ? 0 : .3), 1.6 + a * (2.6 - .9 * v)]; }, 4, 3, REST, PRINT, 12 + s, { flat: true, uv: (u, v) => [u * 6 + 1, v * 4 - 1] });
  }
  if (!far) h.sheet((u, v) => { const a = v * 15.5, R = .20 + v * 1.25; return [(u - .5) * .52, -2.35 + sin(a + 1.7) * R, 9.7 + cos(a + 1.7) * R]; }, 1, 46, HEAD, TORN, 20, { uv: (u, v) => [v * 9, u] }); // the tongue: a ribbon of paper, rolled up
  // collar and mane: strips torn from old pages, thick as fur. Longest behind the head, then down her back and round her throat
  const strips = (n, fn) => { for (let i = 0; i < n; i++) { const o = fn(i, r); if (!o) continue; const [b, d, l, w, up] = o, D = V3(...d).normalize(), U = V3(...up).normalize(), S = V3().crossVectors(D, U).normalize(), kink = (r() - .5) * .8, id = 30 + r() * 60; h.sheet((u, v) => { const x = (u - .5) * w * (1 - .45 * v * v), c = v * l, sag = .20 * l * v * v; return [b[0] + D.x * c + S.x * (x + kink * v * v) - U.x * sag, b[1] + D.y * c + S.y * (x + kink * v * v) - U.y * sag, b[2] + D.z * c + S.z * (x + kink * v * v) - U.z * sag]; }, 1, far ? 1 : 3, HAIR, TORN, id, { uv: (u, v) => [v * l, u], t: (u, v) => v }); } };
  const K = far ? .3 : 1, F = far ? 1.7 : 1;
  for (const [N, z, R, len, back, tilt] of [[62, 5.6, 2.5, 3.6, .55, .5], [70, 4.6, 3.1, 4.6, -.15, 1], [70, 3.2, 3.5, 5.0, -.8, 1.4], [54, 1.6, 3.7, 4.4, -1.5, 1.7]]) strips(Math.round(N * K), (i, q) => { const a = i / Math.round(N * K) * TAU + q() * .12, c = cos(a), s = sin(a), up = .75 + .45 * s; return [[c * R * 1.05, s * R + .3, z + (q() - .5) * .7], [c + (q() - .5) * .3, s + .15 + (q() - .5) * .3, back * .8 + (q() - .5) * .4], len * up * (.75 + .5 * q()), (.62 + .5 * q()) * F, [-c * back * .3, .25, 1]]; });
  strips(Math.round(96 * K), (i, q) => { const z = mix(.6, -6.5, q()), a = PI / 2 + (q() - .5) * 2.6, R = 3.4 * (1 - .06 * abs(z)); return [[cos(a) * R, sin(a) * R + .2, z], [cos(a) * .55 + (q() - .5) * .3, sin(a) * .45, -1.1], (2.6 + 2.2 * q()), (.6 + .5 * q()) * F, [cos(a), sin(a), .2]]; });
  strips(Math.round(40 * K), (i, q) => { const z = mix(2, -4, q()), a = -PI / 2 + (q() - .5) * 2.2, R = 3.6; return [[cos(a) * R, sin(a) * R + .2, z], [cos(a) * .5, sin(a) * .7, -.8], 1.8 + 1.6 * q(), (.5 + .4 * q()) * F, [cos(a), sin(a), .2]]; });
  // feelers: t runs along the stem, x and y are metres off it (the shader bends it). part FEEL + 0, 1
  for (const s of [0, 1]) { h.sheet((u, v) => { const a = u * TAU, R = .26 * (1 - .8 * v); return [cos(a) * R, sin(a) * R, v]; }, 4, far ? 6 : 14, FEEL + s, HORN, 3, { uv: (u, v) => [v, u], t: (u, v) => v }); const m = far ? 13 : 38; for (let i = 0; i < m; i++) for (const e of [-1, 1]) { const t = .07 + .92 * i / m, l = 3.5 * pow(sin(pow(t, .8) * PI * .93), .75) + .25, w = far ? .032 : .0105; h.sheet((u, v) => [e * l * v, -.55 * v * v * l * .35 + .05, t + (u - .5) * w * (1 - .7 * v) + v * .055 * l * .55], 1, far ? 1 : 2, FEEL + s, FERN, i + s * 50, { uv: (u, v) => [v, u], t: (u, v) => t + (u - .5) * w * (1 - .7 * v) + v * .055 * l * .55 }); } }
  // legs. Upper: rolled paper from hip to knee. Lower: a quill, vane above and nib below. x, y metres off the line, t along it
  for (let i = 0; i < 6; i++) {
    h.sheet((u, v) => { const a = u * TAU, R = (.95 - .35 * v) * (1 + .10 * sin(v * 9 + i)); return [cos(a) * R, sin(a) * R, v]; }, far ? 5 : 8, 3, LEG + i, PRINT, 40 + i, { loop: true, uv: (u, v) => [v * 8, u * 4 - 2], t: (u, v) => v });
    h.sheet((u, v) => { const a = u * TAU, R = v > .985 ? .02 : mix(.46, .30, v) * (v > .8 ? 1.25 : 1) * (v > .87 ? 1 - .75 * (v - .87) / .13 : 1); return [cos(a) * R, sin(a) * R, v]; }, far ? 4 : 7, far ? 5 : 15, SHANK + i, HORN, i, { loop: true, uv: (u, v) => [v, u], t: (u, v) => v });
    for (const e of [-1, 1]) h.sheet((u, v) => { const w = 2.1 * pow(sin(min(1, u * 1.02 + .03) * PI), .55) * (e > 0 ? 1 : .72), t = mix(-.06, .60, u) - v * .10; return [e * w * v, .18 * sin(v * 2.5) + .1 * v, t]; }, far ? 3 : 10, far ? 1 : 3, SHANK + i, VANE, i * 2 + (e > 0), { uv: (u, v) => [u * 13, v], t: (u, v) => mix(-.06, .60, u) - v * .10 });
  }
  return h.build();
}
// uBend: belly up/down, sideways, breath, how thin (1 whole .. the dart) · uHead: nod, turn, rear (the whole body tips back), - · uKnee uFoot uHip in her frame · uFeelA/B/C stem of a feeler · uLag what the collar lags behind
export const figureMaterial = (gfx, U, V) => gfx.gMaterial({ name: 'nocturne-body', side: THREE.DoubleSide, uniforms: { ...U, ...V }, uniformsGLSL: SHARED_GLSL + 'uniform vec4 uBend,uHead; uniform vec3 uHip[6],uKnee[6],uFoot[6],uFeelA[2],uFeelB[2],uFeelC[2],uLag; uniform float uHurt;', attributes: 'in vec4 aK;', varyings: 'vec4 vK', head: PAPER_GLSL,
  vertexHead: /* glsl */`vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void limb(vec3 A,vec3 B,vec3 up,inout vec3 p,inout vec3 n,float t){vec3 T=normalize(B-A),X=normalize(cross(up,T)),Y=cross(T,X);p=mix(A,B,t)+X*p.x+Y*p.y;n=X*n.x+Y*n.y;}`,
  vertex: /* glsl */`float pt=aK.x,t=aK.y;vK=aK;float thin=uBend.w;
if(pt>29.5){int i=int(pt-29.5);vec3 A=uKnee[i],B=uFoot[i];limb(A,B,vec3(0.,.3,1.),pos,nrm,t);}
else if(pt>19.5){int i=int(pt-19.5);limb(uHip[i],uKnee[i],vec3(0.,.3,1.),pos,nrm,t);}
else if(pt>9.5){int i=int(pt-9.5);vec3 A=uFeelA[i],B=uFeelB[i],C=uFeelC[i];float u=1.-t;vec3 q=A*u*u+B*2.*u*t+C*t*t,T=normalize((B-A)*u+(C-B)*t+1e-4),X=normalize(cross(vec3(0.,1.,.15),T)),Y=cross(T,X);float w=sin(uClock*2.1+t*4.+float(i))*.10*t;pos=q+X*pos.x+Y*(pos.y+abs(pos.x)*(.18+w))+T*0.;nrm=normalize(Y+X*nrm.x*.4);}
else{ if(pt>2.5){vec3 d=uLag*t*t*1.6;float f=uClock*(2.+fract(aK.w)*2.)+aK.w*7.;pos+=d+vec3(sin(f),cos(f*1.3),sin(f*.7))*.13*t+uShiver*vec3(sin(aK.w*9.+uClock*37.))*.35*t;}
 else if(pt>1.5){ /* the bellows: shut and open as she breathes, and bent like a finger */ float L=${BELLY_LEN.toFixed(1)}*(1.+.055*uBend.z),b=uBend.x*t,c=uBend.y*t;float R=1.-.045*uBend.z*sin(t*3.);vec3 q=vec3(pos.x*R,pos.y*R,0.);q.yz=rt(q.yz,-b);q.xz=rt(q.xz,c);vec3 m=vec3(0.,0.,-3.6);float s=t*L;m.y+=s*sin(b*.5);m.x+=s*sin(c*.5);m.z-=s*cos(b*.5)*cos(c*.5);pos=m+q;nrm.yz=rt(nrm.yz,-b);nrm.xz=rt(nrm.xz,c);}
 else if(pt>.5){vec3 q=pos-vec3(0.,.3,5.);q.yz=rt(q.yz,-uHead.x);q.xz=rt(q.xz,-uHead.y);pos=q+vec3(0.,.3,5.);nrm.yz=rt(nrm.yz,-uHead.x);nrm.xz=rt(nrm.xz,-uHead.y);}
 pos.xy*=thin;pos.yz=rt(pos.yz,-uHead.z);nrm.yz=rt(nrm.yz,-uHead.z);}
if(pt>9.5)pos.xy=mix(vec2(0.,-3.),pos.xy,mix(.35,1.,thin));`,
  surface: /* glsl */`
if(thinned(vDepth,vK.z>1.5&&vK.z<2.5?1.:0.,gl_FragCoord.xy))discard;float kd=vK.z,id=vK.w;vec3 n=s.normal;if(dot(n,V)<0.)n=-n;s.normal=n;s.sss=.35;float vis=uSunV[0];
if(kd<.5){vec4 c=paper(id*3.+1.,vUv*vec2(1.,1.),.16+.25*h11(id*3.3),0.);float f=vnoise(vObj*vec3(3.,3.,vK.x>1.5?90.:3.));c.rgb*=.80+.25*f;s.albedo=c.rgb;s.rough=.88;s.emissive+=through(vPos,n,V,c,2.4,vis);}
else if(kd<1.5){float fr=vnoise(vec3(vUv.y*9.,vUv.x*1.6,id)),e=vK.x>2.5?vK.y:.4;if(vK.x>2.5&&e>.70+.34*fr)discard;float ink=printed(id,vec2(vUv.x+mod(id,7.),(vUv.y-.5)*1.1+mod(id*1.7,5.)-2.5)).r*.9;vec3 c0=mix(TEAC*.55,CREAM,smoothstep(.0,.62,e+.25*(fr-.5)+.22*(h11(id)-.5)));c0*=.84+.2*fr;vec4 c=vec4(mix(c0,INKC,ink),ink);s.albedo=c.rgb;s.rough=.93;s.sss=.5;s.emissive+=through(vPos,n,V,c,1.3,vis);}
else if(kd<2.5){vec3 r=reflect(-V,n);s.albedo=vec3(.010,.011,.020);s.rough=.07;float g=smoothstep(.86,.97,dot(r,normalize(vec3(.3,.9,.2))));s.emissive+=vec3(.55,.62,.85)*g*.10+uSunK*.02*g+vec3(1.,.55,.16)*uLitP.w*.22*pow(sat(dot(r,normalize(uLitP.xyz-vPos))),12.);}
else if(kd<3.5){bool q=vK.x>29.5;float t=vK.y;vec3 c0=mix(vec3(.74,.62,.42),vec3(.42,.27,.13),q?smoothstep(.55,.95,t):.75);c0*=.8+.3*vnoise(vec3(vUv.y*8.,t*30.,id));if(q&&t>.86){c0=mix(c0,vec3(.03,.028,.05),smoothstep(.86,.90,t));s.rough=.22;}else s.rough=.42;s.albedo=c0;}
else if(kd<4.5){float v=vUv.y,b=vUv.x*7.5+v*5.,k=abs(fract(b)-.5)*2.,gap=vnoise(vec3(floor(vUv.x*2.2+v*1.6),id,1.));if(v>.93-.20*vnoise(vec3(vUv.x*3.,id,0.))||gap>.74&&v>.30&&fract(vUv.x*2.2+v*1.6)<.20)discard;vec3 c0=mix(vec3(.70,.62,.49),vec3(.24,.20,.17),smoothstep(.35,.9,v)*.6+.25*vnoise(vec3(vUv.x*.8,id,3.)));c0*=.75+.35*k*smoothstep(.6,.2,fwidth(b));s.albedo=c0;s.rough=.8;s.sss=.5;s.emissive+=through(vPos,n,V,vec4(c0,.2),1.,vis);}
else{float v=vUv.x;vec3 c0=mix(vec3(.50,.36,.20),CREAM,v*.8+.1*h11(id));s.albedo=c0;s.rough=.9;s.sss=.5;s.emissive+=through(vPos,n,V,vec4(c0,.1),1.,vis);}
s.emissive+=vec3(1.,.45,.22)*uHurt*.5*pow(1.-sat(dot(n,V)),2.);` });
// ---------------------------------------------------------------- the lantern. y 0 is the middle of the glass; it hangs from a hook at y 3.1, and its cord goes on up from there as far as uCord says
export function lantern(gfx, U, V) {
  const h = new Heap(), G = new THREE.Group(), L = (pts, k, id, seg = 20) => h.geo(lathe(pts, seg), 0, k, id);
  L([[0, -3.0], [.5, -3.0], [.62, -2.86], [.4, -2.72], [1.15, -2.5], [1.62, -2.2], [1.72, -1.95], [1.5, -1.85], [1.30, -1.80], [.8, -1.74], [.42, -1.70], [.36, -1.45], [.20, -1.38], [0, -1.38]], 0, 1, 24); // foot, oil and burner
  L([[1.38, 1.62], [1.58, 1.70], [1.66, 1.86], [1.40, 2.02], [1.02, 2.10], [.92, 2.36], [1.14, 2.44], [1.08, 2.58], [.55, 2.80], [.28, 2.90], [.20, 3.02], [0, 3.06]], 0, 2, 24); L([[1.36, 1.60], [.9, 1.95], [.86, 2.4]], 0, 3, 24);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = cos(a), s = sin(a); h.geo(tube([[c * 1.55, -1.95, s * 1.55], [c * 2.28, -1.1, s * 2.28], [c * 2.42, .1, s * 2.42], [c * 2.10, 1.2, s * 2.10], [c * 1.5, 1.86, s * 1.5]], .085, 12, 5), 0, 0, 4); } h.geo(torus(2.40, .075, 5, 36).rotateX(PI / 2).translate(0, .05, 0), 0, 0, 4); h.geo(torus(.36, .09, 6, 16).translate(0, 3.32, 0), 0, 0, 4);
  h.sheet((u, v) => { const a = u * TAU, R = .10 * (1 + .25 * sin(v * 60 + a * 2)); return [cos(a) * R, v, sin(a) * R]; }, 5, 30, 1, 1, 5, { loop: true, uv: (u, v) => [v, u], t: (u, v) => v }); // a ribbon of a book, twisted into a cord
  h.sheet((u, v) => { const a = u * TAU, R = .13 * (1 - .5 * v); return [cos(a) * R, -1.4 + v * .42, sin(a) * R]; }, 6, 2, 0, 2, 6); // wick
  const m = new THREE.Mesh(h.build(), gfx.gMaterial({ name: 'nocturne-lantern', side: THREE.DoubleSide, uniforms: { ...U, ...V }, uniformsGLSL: SHARED_GLSL + 'uniform float uCord,uCoal,uHurt;', attributes: 'in vec4 aK;', varyings: 'vec4 vK', vertex: 'vK=aK;if(aK.x>.5){pos.y=3.6+aK.y*max(uCord-3.6,0.);pos.x+=sin(aK.y*9.)*.05;}', surface: /* glsl */`
float kd=vK.z;vec3 n=s.normal;float z=vfbm(vObj*2.1);if(dot(n,V)<0.)n=-n;
if(kd<.5){float tar=smoothstep(.40,.66,z);s.albedo=mix(vec3(.78,.52,.20),vec3(.06,.075,.055),tar);s.metal=1.-.75*tar;s.rough=mix(.22,.7,tar);s.normal=normalize(n+(vec3(vnoise(vObj*7.),vnoise(vObj*7.+9.),vnoise(vObj*7.+17.))-.5)*.16);if(vK.w>2.5&&vK.w<3.5){s.albedo=vec3(.02);s.metal=0.;s.rough=.9;}}
else if(kd<1.5){s.albedo=mix(vec3(.46,.05,.07),vec3(.20,.02,.04),fract(vUv.x*14.+vUv.y));s.rough=.6;}
else{s.albedo=vec3(.02);s.emissive+=mix(vec3(1.,.10,.03),vec3(1.,.55,.15),uLitP.w)*(uCoal*9.*(.75+.25*sin(uClock*5.))+uLitP.w*20.);}
s.emissive+=vec3(1.,.45,.22)*uHurt*(.4+1.2*pow(1.-sat(dot(n,V)),2.))+vec3(1.,.12,.03)*uCoal*.55*smoothstep(-.4,-1.6,vObj.y)*step(vObj.y,3.)*max(n.y,0.);` }));
  // the glass: old, green, sooted while it is out. Coal in it when it can be hit, a flame when it burns
  const g = lathe([[1.22, -1.78], [1.75, -1.35], [2.05, -.7], [2.10, .0], [1.90, .75], [1.52, 1.32], [1.24, 1.66]], 28); { const A = g.attributes, n = A.position.count, I = Array.from(g.index.array), add = (k, q, z) => g.setAttribute(k, new THREE.Float32BufferAttribute([...A[k].array, ...q], z)); add('position', [-1, -1, 99, 1, -1, 99, 1, 1, 99, -1, 1, 99], 3); add('normal', [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3); add('uv', [0, 0, 0, 0, 0, 0, 0, 0], 2); g.setIndex([...I, n, n + 1, n + 2, n, n + 2, n + 3]); } // the last four corners: a glow that always faces the eye, so that from any distance one sees that there is a coal in it. Laid bare it beats like a heart, and with every beat a ring of light goes out from it: here, and now
  const gl = new THREE.Mesh(g, gfx.fxMaterial({ name: 'nocturne-glass', side: THREE.DoubleSide, uniforms: { ...U, ...V }, uniformsGLSL: SHARED_GLSL + 'uniform float uCoal,uHurt;', fragment: /* glsl */`if(vH.x>-5.){float r=length(vH);float bt=fract(uClock*.8),rg=(r-.16-.74*bt)/.05;vec3 k=uCoal*(vec3(1.,.17,.05)*(.8+.5*exp(-bt*4.))*(exp(-r*r*22.)*2.3+exp(-r*r*5.)*.62)+vec3(1.,.42,.13)*exp(-rg*rg)*.85*(1.-bt)*(1.-bt)*smoothstep(0.,.08,bt))+vec3(1.,.56,.20)*uLitP.w*(exp(-r*r*26.)*1.1+exp(-r*r*5.)*.20);c=vec4(k*smoothstep(1.,.75,r)*soft(3.),0.);}else{vec3 n=normalize(vNrm);float nv=abs(dot(n,V)),fr=pow(1.-nv,3.),so=vfbm(vObj*vec3(1.3,.8,1.3)+3.),soot=smoothstep(.35,.75,so+vObj.y*.16)*(1.-.75*uLitP.w);if(dot(n,V)<0.)n=-n;
 vec3 r=reflect(-V,n);float gl=pow(sat(dot(r,uSunA)),60.)*uSunV[0];vec3 col=vec3(.10,.15,.13)*(.06+fr)+uSunK*gl*.35+uSunK*fr*.05*uSunV[0];float a=.16+.55*soot+.25*fr;
 // the flame stands in the middle, however one looks: seen through the glass on the near side only
 vec3 C=M_;c=vec4(col,a);
 if(dot(normalize(vNrm),V)>0.){vec3 w=vPos-uLitP.xyz;vec3 rd=-V;float t=-dot(w,rd);vec3 q=w+rd*t;vec3 up=vUpA;float y=dot(q,up);vec3 x=q-up*y;float f=length(x)/(.52*(1.-.55*smoothstep(-.7,1.1,y)));y=(y+.35)/.95;float fl=exp(-(f*f*1.5+y*y*1.9+.8*y*f*f))*uLitP.w,co=exp(-dot(w+rd*t+up*1.15,w+rd*t+up*1.15)*1.7)*uCoal;c.rgb+=(vec3(1.,.55,.14)*fl*16.+vec3(1.,.9,.6)*fl*fl*18.+vec3(1.,.42,.10)*uLitP.w*.8*(.4+fr)+vec3(1.,.13,.04)*(co*13.+uCoal*(.55+.25*sin(uClock*5.))*(.35+fr)))*(1.-.5*soot);c.a*=1.-.8*fl;}
 c.rgb+=vec3(1.,.5,.25)*uHurt*fr*3.;}`.replace('vec3 C=M_;', ''), varyings: 'vec3 vUpA; vec2 vH', vertex: 'vUpA=normalize(mat3(M)*vec3(0.,1.,0.));vH=vec2(-9.);if(position.z>50.){vH=position.xy;vec3 o=M[3].xyz,v=uEye-o;float l=length(v);v/=l;vec3 r=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)),u=cross(v,r);o+=v*3.2+(r*position.x+u*position.y)*7.5*clamp(l/55.,1.,2.6);pos=(inverse(M)*vec4(o,1.)).xyz;}' }));
  gl.renderOrder = 6; G.add(m); return { group: G, glass: gl, body: m };
}
