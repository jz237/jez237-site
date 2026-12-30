// What the Housekeeper is made of: a figure of white linen twenty-two metres high with nobody in it, a candle snuffer on a long pole, a night lamp, a ring of keys and a row of small bells; the great sheet over the floor; the sheets she throws; her four bells; the marks of her blows. Five draws.
// figure(), figureMaterial(gfx) · floorSheet(gfx) · sheets(gfx) · bells(gfx) · marks(gfx). All of it stands on y 0 and looks along +z.
import { THREE, V3, TAU, lathe, tube, torus, ball, sheet, clamp } from './warden-kit.js';
import { DRAPE, LINEN_GLSL } from './twists/hearing-cloth.js';
const { sin, cos, abs, pow, sign, PI, max, min, sqrt } = Math, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TALL = 22, SHEETS = 9, HITS = 8, MARKS = 8; export const LINEN = 0, BRASS = 1, FLAME = 2, WOOD = 3, IRON = 4, GLASS = 5, INSIDE = 6;
const VIOLET = [.36, .10, .62], PLUM = [.22, .05, .40], GOLD = [.92, .60, .14], ROSE = [.80, .12, .26], CREAM = [.70, .60, .42];
// kind of stuff, which part moves it, how far along that part (0..1)
class Build {
  constructor() { this.l = []; }
  add(g, kind, part, col, t = 0, m) { if (m) g.applyMatrix4(m); this.l.push({ g, kind, part, col, t }); return this; }
  done() {
    let nv = 0, ni = 0; for (const { g } of this.l) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), K = new Float32Array(nv * 4), I = new Uint32Array(ni), A = V3(), B = V3(), D = V3(); let v = 0, i = 0;
    for (const { g, kind, part, col, t } of this.l) { const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv?.array, c = p.length / 3, ix = g.index?.array, m = ix ? ix.length : c; P.set(p, v * 3); N.set(n, v * 3); if (u) U.set(u, v * 2); for (let j = 0; j < c; j++) { const q = typeof col === 'function' ? col(u[j * 2], u[j * 2 + 1]) : col; C.set(q, (v + j) * 3); K[(v + j) * 4] = kind; K[(v + j) * 4 + 1] = part; K[(v + j) * 4 + 2] = typeof t === 'function' ? t(u[j * 2], u[j * 2 + 1]) : t; }
      for (let j = 0; j < m; j += 3) { const a = ix ? ix[j] : j, b = ix ? ix[j + 1] : j + 1, d = ix ? ix[j + 2] : j + 2; A.fromArray(p, a * 3); B.fromArray(p, b * 3).sub(A); D.fromArray(p, d * 3).sub(A); B.cross(D); const f = B.x * (n[a * 3] + n[b * 3] + n[d * 3]) + B.y * (n[a * 3 + 1] + n[b * 3 + 1] + n[d * 3 + 1]) + B.z * (n[a * 3 + 2] + n[b * 3 + 2] + n[d * 3 + 2]) >= 0; I[i++] = v + a; I[i++] = v + (f ? b : d); I[i++] = v + (f ? d : b); } v += c; }
    const o = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3], ['aK', K, 4]]) o.setAttribute(k, new THREE.BufferAttribute(a, s)); o.setIndex(new THREE.BufferAttribute(I, 1)); o.computeBoundingSphere(); this.l.length = 0; return o;
  }
}
// Folds as cloth falls: broad outwards, narrow inwards. n of them round the whole
const fold = (a, n, s) => { const w = a * n + s + .8 * sin(a * 3 + s * 2) + .35 * sin(a * 5 - s); return 2 * sqrt(abs(cos(w / 2)) + .035) - 1.28; };
// ---- parts ---- 0 the gown, 1 right sleeve, 2 left sleeve, 3 the pole, 4 the lamp, 5 the snuffer, 6 keys and bells at her waist
export function figure() {
  const b = new Build(), n = V3();
  // the skirt: from the waist to a long hem, and a train that follows her
  const skirt = (u, v) => { const a = u * TAU, h = 11.2 * (1 - v), back = .5 - .5 * sin(a), d = v, bell = 1.25 + 1.75 * ss(0, .34, d) + 1.35 * d + 2.1 * pow(d, 3.2), f = fold(a + .22 * d * sin(a * 2 + 1), 13, 1.3), r = bell * (1 + (.13 + .07 * sin(a * 2.0 + 2)) * f * ss(.02, .55, d)) + .10 * fold(a, 31, 4) * ss(.0, .3, d) * (1 - .4 * d); const tr = back * back * pow(d, 2.8) * 5.2; return [cos(a) * r * (1 + .05 * d), h + .28 * sin(a * 5 + 1) * ss(.7, 1, d) + .12 * f * ss(.8, 1, d), sin(a) * r - tr]; };
  b.add(sheet(skirt, 128, 26, -1), LINEN, 0, (u, v) => { const k = ss(.86, .89, v) * (1 - ss(.955, .965, v)); return VIOLET.map((c, i) => mix(c * (1 - .35 * v), GOLD[i], k)); }, (u, v) => v);
  // the bodice, laced close, and the sash
  b.add(sheet((u, v) => { const a = u * TAU, h = 11 + 6.4 * v, w = 1.28 + .72 * ss(.12, .62, v) - .75 * ss(.70, 1, v), f = .045 * fold(a, 18, 2) * (1 - .5 * v); return [cos(a) * w * (1.16 + .22 * ss(.4, .8, v)) * (1 + f), h, sin(a) * w * (.86 + .10 * sin(v * 3)) * (1 + f)]; }, 60, 12, -1), LINEN, 0, (u, v) => PLUM, 0);
  b.add(sheet((u, v) => { const a = u * TAU, r = 1.44 + .10 * sin(v * PI) + .05 * sin(a * 9 + v * 5); return [cos(a) * r * 1.16, 10.7 + 1.0 * v + .15 * cos(a), sin(a) * r * .92]; }, 48, 5, -1), LINEN, 0, () => ROSE, 0);
  // the apron: a panel over the front of the skirt, with a scalloped edge
  b.add(sheet((u, v) => { const x = u * 2 - 1, a = PI / 2 + x * (.62 + .10 * v), q = skirt(a / TAU, v * .80), l = Math.hypot(q[0], q[2]) + .22 + .12 * (1 - x * x); return [cos(a) * l * 1.02, q[1] - .32 * abs(sin(x * PI * 3.5)) * ss(.85, 1, v), sin(a) * l]; }, 40, 18, -1), LINEN, 0, (u, v) => { const e = max(abs(u * 2 - 1), v); return e > .86 ? GOLD : CREAM; }, (u, v) => v * .8);
  // the mantle over the shoulders, two layers of it, open at the throat
  for (const [L, r0, r1, y0, y1, s, col] of [[0, 1.05, 3.55, 17.7, 11.9, 3, VIOLET], [1, 1.0, 2.75, 18.0, 14.2, 7, PLUM]]) b.add(sheet((u, v) => { const a = PI / 2 - .14 + u * (TAU + .28), wide = pow(v, .62), f = fold(a, 11 + L * 2, s), r = mix(r0, r1, wide) * (1 + .13 * f * ss(.18, .9, v)), lap = u < .1 ? .10 * (1 - u * 10) : 0, sh = 1 + .30 * abs(cos(a)) * ss(.1, .5, v) + lap; return [cos(a) * r * sh, mix(y0, y1, v) - .55 * ss(.2, 1, v) * (1 - abs(cos(a))) + .75 * ss(0, .4, v) * abs(cos(a)) * (1 - v) - .24 * abs(sin(a * 9)) * ss(.88, 1, v), sin(a) * r * .92 * (1 + lap)]; }, 96, 12, -1), LINEN, 0, (u, v) => v > .90 ? GOLD : col, (u, v) => .10 + v * .12);
  // the hood: a deep cowl that looks a little down. Inside it is dark
  const cowl = (k, z0) => (u, v) => { const a = u * TAU, t = .05 + v * 2.42, up = sin(a), rr = sin(t) * (1 + .035 * sin(a * 7 + 1) * v) + .10 * ss(.93, 1, v), x = cos(a) * rr * 1.70 * k * (1 - .20 * max(0, up)), y = up * rr * (up > 0 ? 2.15 + .30 * (1 - abs(cos(a))) : 2.0) * k, z = -cos(t) * 2.0 * k + z0 + .50 * v * max(0, up); return [x, 19.65 + y - .20 * z, z]; };
  b.add(sheet(cowl(1, 0), 64, 20, 1), LINEN, 0, (u, v) => v > .95 ? GOLD : PLUM, 0); b.add(sheet(cowl(.93, .04), 32, 12, -1), INSIDE, 0, [.02, .015, .03], 0); b.add(torus(1.0, .16, 6, 28).rotateX(PI / 2).translate(0, 17.75, 0), LINEN, 0, ROSE, 0);
  b.add(sheet((u, v) => { const x = u * 2 - 1, a = -PI / 2 + x * 2.28, side = pow(abs(x), 3), end = mix(7.2, 11.6, side) + .5 * abs(sin(x * 9)), y0 = 21.7 - 2.3 * side, f = fold(a, 12, 5), w = ss(0, .30, v), r0 = 1.62 + .1 * x * x, wide = mix(r0, 3.0 + 1.35 * ss(.2, 1, v), w) * (1 + .10 * f * ss(.12, .8, v)); return [cos(a) * wide * (1 + .30 * w * abs(cos(a))), mix(y0, end, pow(v, .92)), sin(a) * wide * mix(1.12, .98, w) - .10 - .55 * v * (1 - side)]; }, 72, 20, -1), LINEN, 0, (u, v) => v > .945 || abs(u * 2 - 1) > .955 ? GOLD : [.50, .22, .74], (u, v) => .06 + v * .18);
  // empty sleeves. Laid out along +x from 0 to 1 and bent by the shader: x how far, yz round it, and what hangs below
  for (const p of [1, 2]) { const S = (k, inner) => (u, v) => { const a = u * TAU, r = (.60 + .22 * sin(v * 3) + .62 * pow(v, 2.4)) * k, hang = max(0, -sin(a)) * pow(v, 2.0) * 3.4, f = .10 * fold(a, 7, p) * v; return [v, sin(a) * r * (1 + f) - hang, cos(a) * r * (1 + f)]; }; b.add(sheet(S(1), 28, 18, 1), LINEN, p, (u, v) => v > .93 ? GOLD : VIOLET, (u, v) => v); b.add(sheet(S(.9), 16, 8, -1), INSIDE, p, [.02, .015, .03], (u, v) => v); }
  // the pole: x and z its thickness, y 0..1 from its butt to the snuffer
  b.add(sheet((u, v) => { const a = u * TAU, r = .15 + .05 * sin(v * 60) * ss(.30, .34, v) * (1 - ss(.44, .48, v)); return [cos(a) * r, v, -sin(a) * r]; }, 9, 24, 1), WOOD, 3, [.10, .05, .03], (u, v) => v);
  // the snuffer: a cone of brass with a rolled lip and a chased band, hanging mouth down, y 0 its lip; radius 1 there
  b.add(lathe([[1.0, 0], [1.05, .05], [1.02, .12], [.93, .16], [.86, .40], [.80, .44], [.80, .52], [.66, .92], [.60, .96], [.60, 1.03], [.42, 1.46], [.22, 1.86], [.12, 2.02], [.17, 2.10], [.12, 2.18], [0, 2.24]], 36), BRASS, 5, [.9, .62, .22], 0); b.add(lathe([[.97, .02], [.84, .40], [.62, .94], [.38, 1.44], [0, 1.95]], 24), INSIDE, 5, [.02, .015, .03], 0); b.add(torus(.24, .06, 6, 16).translate(0, 2.36, 0), BRASS, 5, [.9, .62, .22]);
  // the night lamp: a saucer with a handle, a glass chimney and a small flame. It hangs from her other sleeve by a hoop
  const L = 4; b.add(lathe([[0, -2.5], [.72, -2.5], [.86, -2.36], [.90, -2.2], [.70, -2.28], [.34, -2.26], [.30, -2.0], [.42, -1.9], [.40, -1.76], [.22, -1.7]], 22), BRASS, L, [.9, .62, .22]); b.add(torus(.24, .05, 6, 14).rotateY(PI / 2).translate(0, -2.2, 1.06), BRASS, L, [.9, .62, .22]); b.add(lathe([[.30, -1.74], [.46, -1.35], [.44, -1.0], [.26, -.6], [.24, -.28], [.27, -.22]], 18), GLASS, L, [.8, .85, .9]); b.add(lathe([[0, -1.72], [.12, -1.6], [.16, -1.4], [.09, -1.12], [0, -.82]], 10), FLAME, L, [1, .7, .3]); b.add(tube([[-.46, -1.9, 0], [-.62, -1.0, 0], [-.34, -.2, 0], [0, 0, 0], [.34, -.2, 0], [.62, -1.0, 0], [.46, -1.9, 0]], .045, 24, 5), BRASS, L, [.9, .62, .22]);
  // at her waist: a ring of three keys on the left, and small bells round the sash
  const W = 6, kx = -1.72, kz = .5; b.add(torus(.36, .05, 6, 20).rotateY(.5).translate(kx, 10.0, kz), IRON, W, [.3, .3, .34], .6); [[-.30, 1.7, .1], [.05, 2.1, -.05], [.34, 1.8, .12]].forEach(([dx, l, dz], i) => { const x = kx + dx, z = kz + dz, y = 9.7; b.add(tube([[x, y, z], [x + dx * .3, y - l, z]], .055, 4, 6), IRON, W, [.3, .3, .34], 1); b.add(torus(.20, .05, 5, 12).translate(x, y - .05, z), IRON, W, [.3, .3, .34], .8); for (let k = 0; k < 2 + i % 2; k++) b.add(new THREE.BoxGeometry(.30 - .05 * k, .12, .07).translate(x + dx * .3 + .17, y - l + .1 + k * .22, z), IRON, W, [.3, .3, .34], 1); });
  for (let i = 0; i < 9; i++) { const a = PI * (-.12 + i / 8 * 1.24), r = 1.78, x = cos(a) * r * 1.16, z = sin(a) * r * .92; if (i === 7) continue; b.add(lathe([[0, .34], [.06, .32], [.10, .22], [.13, .06], [.22, -.06], [.20, -.09]], 10).translate(x, 10.35 + .15 * cos(a), z), BRASS, W, [.9, .62, .22], .5); b.add(ball(.05, 6, 4).translate(x, 10.22, z), BRASS, W, [.9, .62, .22], .5); }
  void n; return b.done();
}
const BEND = /* glsl */`
// a sleeve: from the shoulder to the hand along a slack curve, its cloth hanging down
void sleeve(vec3 S,vec3 H,vec3 q,vec3 nq,out vec3 p,out vec3 n){float t=q.x;vec3 E=mix(S,H,.52)+vec3(0.,-1.5-.10*length(H-S),-.7);float u=1.-t;p=S*u*u+E*2.*u*t+H*t*t;vec3 T=normalize((E-S)*u+(H-E)*t+1e-4),X=normalize(cross(vec3(0.,1.,0.),T)+1e-4),Y=cross(T,X);float hang=min(q.y+.9*t+.5,0.);p+=Y*(q.y-hang)+X*q.z+vec3(0.,hang,0.);n=normalize(Y*nq.y+X*nq.z+T*nq.x*.15);}
// what is left of her in the end: linen over a small lamp, a tent in the middle and folds that run out from it
float heap(vec2 p){float r=length(p),a=atan(p.y,p.x+1e-4),f=smoothstep(.6,3.2,r);return 3.5*exp(-r*r*.16)+.30+.75*exp(-r*.30)+f*exp(-r*.10)*(.42*sin(a*7.+r*.35)+.26*sin(a*12.-r*.6+1.3)+.12*sin(p.x*1.9+p.y*1.1));}
`;
export function figureMaterial(gfx) {
  return gfx.gMaterial({ name: 'housekeeper', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aK;', varyings: 'vec4 vK; vec3 vB; float vF;', vertexHead: BEND,
    uniforms: { uHandR: V3(4, 14, 3), uHandL: V3(-4, 12, 3), uSn: new THREE.Vector4(4, 20, 3, 1.5), uTilt: V3(0, 1, 0), uLamp: V3(-4, 11.8, 3), uLag: V3(), uLean: V3(), uTint: 0, uSink: 0, uGone: 0, uFlash: 0, uLit: 1, uBreath: 0, uHits: { value: Array.from({ length: HITS }, () => new THREE.Vector4(0, -99, 0, 0)) } },
    uniformsGLSL: `uniform vec3 uHandR,uHandL,uTilt,uLamp,uLag,uLean; uniform vec4 uSn,uHits[${HITS}]; uniform float uTint,uSink,uGone,uFlash,uLit,uBreath;`,
    // vB: the place on her body before she moves, for patches of colour
    vertex: /* glsl */`float part=aK.y,t=aK.z;vK=aK;vF=0.;vec3 q=pos;
if(part<.5||part>5.5){float h=pos.y,low=sat(1.-h/12.),lo2=low*low;
 if(part>5.5){float a=sin(uTime*2.1+pos.x*2.)*.05*t+uLag.x*.10*t;pos.x+=a*(10.-h);pos.z+=uLag.z*-.06*t*(10.-h)+.05*sin(uTime*1.7+pos.x)*t;}
 pos.xz-=uLag.xz*(lo2*3.2+.25*low);pos.x+=.16*sin(h*.55+uTime*.9)*low+.10*sin(uTime*1.3+atan(pos.z,pos.x)*3.)*low;pos.z+=.14*sin(h*.6-uTime*.8+1.)*low;pos.y+=.16*lo2*sin(uTime*1.1+atan(pos.z,pos.x)*5.);
 float ch=smoothstep(11.,15.,h)*smoothstep(19.,16.5,h);pos.xz*=1.+.03*uBreath*ch;pos.xz+=uLean.xz*smoothstep(8.,22.,h)*(h-8.)*.5;pos.y-=length(uLean.xz)*smoothstep(10.,22.,h)*2.;}
else if(part<2.5){vec3 S=vec3(part<1.5?1.75:-1.75,16.4,0.)+uLean*4.;vec3 p1,n1;sleeve(S,part<1.5?uHandR:uHandL,pos,nrm,p1,n1);pos=p1;pos.y+=.08*sin(uTime*1.6+t*4.)*t;nrm=n1;}
else if(part<3.5){vec3 A=uSn.xyz+uTilt*2.3*uSn.w,B=uHandR,d=normalize(A-B+1e-4),X=normalize(cross(d,vec3(.31,.2,.93))),Y=cross(d,X);vec3 b0=B-d*min(4.5,length(A-B)*.45);pos=mix(b0,A,position.y)+X*position.x+Y*position.z;nrm=normalize(X*normal.x+Y*normal.z);}
else if(part<4.5){float a=sin(uTime*1.5)*.06-uLag.x*.12;pos.x+=pos.y*a;pos+=uLamp;}
else{vec3 Y=normalize(uTilt),X=normalize(cross(Y,vec3(.02,.01,1.))),Z=cross(X,Y);pos=(X*pos.x+Y*pos.y+Z*pos.z)*uSn.w+uSn.xyz;nrm=normalize(X*nrm.x+Y*nrm.y+Z*nrm.z);}
vB=pos;
// she goes down as a sheet does when the hand lets go: the top falls through the middle, the hem runs out
if(uSink>0.&&(part<2.5||part>5.5)){float k=uSink,h=pos.y,y=h*pow(max(0.,1.-k),1.4+.05*h);pos.xz*=1.+k*(.55+.10*sin(atan(pos.z,pos.x)*9.))*smoothstep(0.,9.,h)*.8+k*.25;pos.y=y+(.85+.28*sin(pos.x*1.3)*cos(pos.z*1.1)+.16*sin(pos.x*2.9+pos.z*2.3))*k;nrm=normalize(mix(nrm,vec3(nrm.x*.5,1.,nrm.z*.5),k*.8));
 float w=smoothstep(.62,1.,k);if(w>0.){vec2 d=normalize(pos.xz+vec2(1e-4,0.));float u=sat(1.-h/21.),r=.25+8.6*u*(.86+.14*sin(atan(d.y,d.x)*4.+1.)+.05*sin(atan(d.y,d.x)*11.));vec2 g=d*r;float e=.22,y0=heap(g);vec3 m=vec3(g.x,max(.12,y0)-(aK.x>5.?.6:0.),g.y);pos=mix(pos,m,w);nrm=normalize(mix(nrm,normalize(vec3(y0-heap(g+vec2(e,0.)),e,y0-heap(g+vec2(0.,e)))),w));vF=w*exp(-r*r*.13);vB=mix(vB,m,w);}}`,
    head: LINEN_GLSL, surface: /* glsl */`
float k=vK.x,nv=sat(dot(s.normal,V)); vec3 T=vCol; if(uGone>.001&&vnoise(vPos*.8)*.65+vnoise(vPos*2.7)*.35<uGone*1.08)discard;
float own=uTint; for(int i=0;i<${HITS};i++){vec4 h=uHits[i];if(h.w<=0.)continue;float d=distance(vB,h.xyz)+(vnoise(vB*1.7)-.5)*1.4;own=max(own,smoothstep(2.6*h.w+.5,1.5*h.w,d));} own=sat(own+(vnoise(vB*.8)-.5)*4.*own*(1.-own)*.6);
if(k<.5){ vec2 q=vec2(abs(fract(vUv.x*3.)-.5),vUv.y*.7); vec3 al=linen(s,vec3(.40,.395,.39),q,.2+.6*vnoise(vec3(vUv.x*40.,vB.y*.2,1.)),2.,.21,7.); float cav=smoothstep(.0,.55,nv); al*=.62+.38*cav; al*=.80+.20*smoothstep(0.,6.,vB.y);
 // her own stuff: a heavy silk with a figure of crowns woven in, that only shows by its sheen
 vec2 w=vec2(vUv.x*26.,vPos.y*0.+vB.y*.95);w.x+=.5*mod(floor(w.y),2.);vec2 f=fract(w)-.5;float crown=smoothstep(.05,.0,max(abs(f.y+.12)-.10,abs(f.x)-.26))+smoothstep(.05,.0,abs(f.y-.06-.12*abs(cos(f.x*18.)))-.05)*step(abs(f.x),.28);
 vec3 silk=T*(.72+.30*vnoise(vB*.7))*(1.+.55*crown);float sh=pow(1.-nv,2.);silk+=T*sh*.5+vec3(.05,.03,.08)*sh; s.albedo=mix(al,silk,own);s.rough=mix(s.rough,.42-.12*crown,own);s.sss=mix(.55,.15,own); float wet=own*(1.-own)*4.;s.albedo*=1.-.45*wet; s.emissive+=T*own*(.05+.20*sh)+vec3(.80,.35,1.)*wet*.16; if(!gl_FrontFacing)s.albedo*=mix(.35,1.,smoothstep(.6,.9,uSink)); s.emissive+=vec3(1.,.50,.18)*vF*uLit*(.95+.10*sin(uTime*5.)*sin(uTime*2.3)); }
else if(k<1.5){float g=vfbm(vB*1.7),line=smoothstep(.06,.02,abs(fract(vUv.x*24.)-.5)-.30)*smoothstep(.02,.0,abs(vUv.y-.34)-.05);s.albedo=mix(vec3(.85,.60,.24),vec3(.22,.16,.09),smoothstep(.42,.72,g))*(1.-.45*line);s.metal=.92;s.rough=.22+.25*g;}
else if(k<2.5){s.albedo=vec3(.3);s.emissive+=mix(vec3(1.,.46,.12),vec3(1.,.86,.60),nv)*uLit*(2.3+.5*sin(uTime*7.)*sin(uTime*3.1));}
else if(k<3.5){s.albedo=mix(vec3(.10,.05,.028),vec3(.20,.105,.05),vnoise(vec3(vUv.x*3.,vUv.y*60.,1.)));s.rough=.4;}
else if(k<4.5){s.albedo=vec3(.16,.16,.18);s.metal=.85;s.rough=.38;}
else if(k<5.5){if(nv>.55&&ign(gl_FragCoord.xy)<.72)discard;s.albedo=vec3(.6,.66,.72);s.rough=.06;s.emissive+=vec3(1.,.66,.30)*uLit*(.18+.5*pow(1.-nv,2.));}
else{if(uSink>.85)discard;s.albedo=vec3(.022,.018,.028);s.rough=1.;}
if(uSink>.62&&(k<.5||vK.y<2.5||vK.y>5.5)){float w=smoothstep(.62,.95,uSink),r=length(vB.xz),a=atan(vB.z,vB.x+1e-4),f=.5+.5*sin(a*7.+r*.35)*.7+.15*sin(a*12.-r*.6+1.3);vec3 al=linen(s,vec3(.47,.45,.41),vB.xz*.11,mix(-.9,.6,mix(1.,sat(f),smoothstep(.8,3.,r))),1.,.21,6.);s.albedo=mix(s.albedo,al,w);s.metal*=1.-w;if(uSink>.9&&s.normal.y<0.)s.normal=-s.normal;s.emissive=mix(s.emissive,vec3(1.45,.68,.22)*vF*uLit*(.95+.10*sin(uTime*5.)*sin(uTime*2.3)),w);}
s.emissive+=mix(vec3(.42,.40,.36),T+.1,own)*uFlash*(.35+.8*pow(1.-nv,2.));` });
}
// ---- the great sheet of the second dance ---- a square cloth laid over the floor of the room; heights are felt out by the warden. uHump: where the thing under it runs, how high it stands; uTight: how the cloth draws together over it
export function floorSheet(gfx, n = 60) {
  const p = [], nn = [], u = [], ix = [], h = new Float32Array((n + 1) * (n + 1) * 2); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { p.push(i / n * 2 - 1, 0, j / n * 2 - 1); nn.push(0, 1, 0); u.push(i / n, j / n); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aH', new THREE.BufferAttribute(h, 2)); g.setIndex(ix);
  const mat = gfx.gMaterial({ name: 'great-sheet', side: THREE.DoubleSide, attributes: 'in vec2 aH;', varyings: 'vec3 vS; float vIn;', uniforms: { uHalf: new THREE.Vector2(50, 50), uHump: new THREE.Vector4(0, 0, 0, 0), uRun: V3(1, 0, 0), uSnap: 0, uTight: 0, uSpread: 0, uFrom: V3(), uBlush: 0, uGone: 0, uMarks: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) } }, uniformsGLSL: 'uniform vec2 uHalf; uniform vec4 uHump,uMarks[3]; uniform vec3 uRun,uFrom; uniform float uSnap,uTight,uSpread,uBlush,uGone;',
    vertexHead: /* glsl */`float gsH(vec2 w){vec2 d=w-uHump.xy;float al=dot(d,uRun.xz),ac=dot(d,vec2(-uRun.z,uRun.x));float r=length(vec2(al*(al<0.?.62:1.),ac)),R=max(uHump.w,.1),x=r/R;float dome=1./(1.+pow(x*1.12,4.5)*1.6);dome*=1.-.10*x*step(x,1.);float a=atan(d.y,d.x);
 // folds run out from it, more and sharper the tighter the cloth is drawn
 float f=(2.*sqrt(abs(cos(a*4.5+.7*sin(a*3.)+w.x*.02))+.004)-1.2)*exp(-abs(x-1.15)*1.5)*(.8+1.1*uTight),wake=exp(-ac*ac/(R*R*.55))*exp(min(al,0.)/(R*2.4))*step(al,0.)*.22;
 float rip=.55+(vnoise(vec3(w*.11,uTime*.05))-.5)*1.3+(vnoise(vec3(w*.34,uTime*.08+3.))-.5)*.42;float snap=uSnap*exp(-x*x*5.);return rip*(1.-.6*dome)+uHump.z*(dome*(1.-.25*uTight)+uTight*exp(-x*x*3.2)*.40+f*.24+wake*(1.-uTight))+snap*11.;}`,
    vertex: /* glsl */`vec2 gw=pos.xz*uHalf;float e=.7,h0=gsH(gw);pos=vec3(gw.x,aH.x+h0+1.15,gw.y);nrm=normalize(vec3(h0-gsH(gw+vec2(e,0.)),e,h0-gsH(gw+vec2(0.,e))));vIn=aH.y;vS=vec3(gw,h0);`,
    head: LINEN_GLSL, surface: /* glsl */`float d=distance(vS.xy,uFrom.xz)+(vnoise(vec3(vS.xy*.23,2.))-.5)*7.;float edge=uSpread-d;if(edge<0.||vIn<.45)discard;if(uGone>.001&&vnoise(vPos*.35)*.7+vnoise(vPos*1.4)*.3<uGone*1.08)discard;
float r=distance(vS.xy,uHump.xy)/max(uHump.w,.1),nv=sat(dot(s.normal,V));vec2 q=vS.xy/uHalf;vec3 al=linen(s,vec3(.585,.575,.54),q,sat(.5+vS.z*.22),2.,.40,13.);
 // laid in squares, as it was folded, with a drawn thread round each
 vec2 g=abs(fract(vS.xy/11.+.5)-.5)*11.;float sq=smoothstep(.10,.03,min(g.x,g.y));al*=1.-.22*sq*smoothstep(90.,30.,vDepth);al*=mix(1.,.55+.45*nv,.6);al*=mix(.45,1.,smoothstep(0.,1.4,edge));
 float red=uBlush*exp(-r*r*.9)*(.45+.75*vnoise(vPos*.55+vec3(0.,uTime*.7,0.)));vec3 own=vec3(.62,.10,.72);float mk=0.;for(int i=0;i<3;i++)mk=max(mk,uMarks[i].w*smoothstep(1.6,.9,distance(vS.xy,uMarks[i].xy)+(vnoise(vPos*2.)-.5)*.7));s.albedo=mix(al,own*.7,mk);s.albedo*=1.-.9*red;s.emissive+=vec3(2.7,.12,.07)*red*(.45+.75*nv)+own*mk*.9;` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.userData.keep = true; return { mesh: m, U: mat.uniforms, h, n };
}
// ---- the sheets she throws ---- mode 0: in the air, bellied by the wind of its going; 1: over the glass of the ship; 2: over a bell
export function sheets(gfx) {
  const N = 22, p = [], n = [], u = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { p.push(i / N * 2 - 1, j / N * 2 - 1, 0); n.push(0, 0, 1); u.push(i / N, j / N); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; ix.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(SHEETS * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }, A = at('aA'), B = at('aB');
  const mat = gfx.gMaterial({ name: 'thrown-sheet', side: THREE.DoubleSide, attributes: 'in vec4 aA,aB;', varyings: 'vec4 vA; vec4 vQ; float vFo;', vertexHead: DRAPE + /* glsl */`
vec3 flying(vec2 q,float L,float sd,float t){float r=dot(q,q);float wob=sin(q.x*3.1+uTime*6.+sd*20.)*.06+sin(q.y*4.3-uTime*7.+sd*9.)*.05,co=pow(abs(q.x*q.y),1.5)*.25;return vec3(q.x*L*(1.-.12*r*.5),q.y*L*(1.-.12*r*.5),L*(.30*r-.34+wob*(.4+r)+co)+.30*sin(q.x*9.+sd*7.)*r);}
vec3 onglass(vec2 q,float sd){ // the lower third stays open
 float x=q.x*1.5,y=mix(-.16,.98,q.y*.5+.5);y+=.05*sin(x*7.+sd*9.+uTime*3.)*(1.-q.y)*.5+.10*abs(x)*(1.-q.y)*.5;return vec3(x,y,-.98-.10*cos(x*1.6)-.05*sin(x*9.+y*3.+sd)-.02*sin(uTime*5.+y*8.));}
vec3 lie(vec2 q,vec4 a){return a.x<.5?flying(q,a.y,a.w,uTime):onglass(q,a.w);}`,
    vertex: /* glsl */`vA=aA;vQ=vec4(position.xy,aB.zw);vFo=.5;if(aA.x>1.5){float R=aB.y;cB=vec4(R,R*2.1,R*1.75,R*1.75);cS=vec4(aB.x,.1,0.,aA.w);cF=vec4(-900.,0.,aA.y,0.);cBr=.02*sin(uTime*2.);clothAt(position.xy,pos,nrm);vFo=cFold;}else{float e=.05;pos=lie(position.xy,aA);vec3 a=lie(position.xy+vec2(e,0.),aA)-pos,b=lie(position.xy+vec2(0.,e),aA)-pos;nrm=normalize(cross(a,b));vFo=sat(.7+.8*(a.z+b.z));if(aA.x<.5)pos.y-=aB.x;}`,
    // aA.z: how red (0..1), below 0 how far it has come apart. vQ.zw: the moth hole
    head: LINEN_GLSL, surface: /* glsl */`if(vA.z<0.&&vnoise(vPos*1.5)*.7+vnoise(vPos*5.)*.3<-vA.z*1.1)discard; if(vA.x<.5){float hr=distance(vQ.xy,vQ.zw)*vA.y+(vnoise(vec3(vQ.xy*9.,vA.w))-.5)*.9;float ho=vA.y*.48;if(hr<ho)discard;float rim=smoothstep(ho+.7,ho,hr);s.emissive+=vec3(1.,.74,.36)*rim*1.7;}
vec3 al=linen(s,vec3(.60,.59,.55),vQ.xy,vFo,2.,vA.w,3.2);float nv=sat(dot(s.normal,V));if(vA.x>.5&&vA.x<1.5){al*=.72;s.emissive+=al*.10;} s.albedo=al*(1.-.6*max(vA.z,0.));float e=max(abs(vQ.x),abs(vQ.y));s.emissive+=vec3(2.0,.15,.09)*max(vA.z,0.)*(.18+.9*smoothstep(.86,.97,e));` });
  const m = new THREE.InstancedMesh(g, mat, SHEETS); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.keep = true; return { mesh: m, A, B };
}
// ---- the servants' bells ---- each on a coiled spring at the end of a long bell wire. y 0 is the crown of the bell. aR: how it swings, how far it glows, how tired it is, how much it asks; aL: how long its wire is
export function bells(gfx) {
  const b = new Build(); b.add(lathe([[0, .2], [.30, .15], [.55, -.10], [.72, -.60], [.82, -1.30], [1.05, -1.90], [1.50, -2.35], [1.62, -2.55], [1.52, -2.62], [1.30, -2.45], [.90, -1.9], [.68, -1.2], [.55, -.6], [0, -.25]], 30), BRASS, 1, [.9, .62, .22]); b.add(ball(.32, 12, 8).translate(0, -2.55, 0), IRON, 1, [.3, .3, .3], .5); b.add(tube([[0, -.5, 0], [0, -2.4, 0]], .07, 3, 5), IRON, 1, [.3, .3, .3], .5); b.add(torus(1.24, .07, 6, 30).rotateX(PI / 2).translate(0, -2.0, 0), BRASS, 1, [.9, .62, .22]);
  { const pts = []; for (let i = 0; i <= 42; i++) { const t = i / 42, a = t * TAU * 5; pts.push([cos(a) * (.34 + .55 * t), .25 + t * 2.7, sin(a) * (.34 + .55 * t)]); } b.add(tube(pts, .085, 84, 4), IRON, 2, [.3, .3, .34], (u, v) => v); }
  // the bell wire up to the canopy (y 3 to 4, drawn out by the shader), with a little crank where the spring hangs on it and a rose where it goes into the ceiling
  b.add(torus(.92, .09, 6, 24).rotateX(PI / 2).translate(0, 2.98, 0), IRON, 0, [.3, .3, .34]); b.add(tube([[-.92, 2.98, 0], [-.5, 3.5, 0], [0, 3.7, 0], [.5, 3.5, 0], [.92, 2.98, 0]], .09, 16, 6), IRON, 0, [.3, .3, .34]); b.add(sheet((u, v) => [cos(u * TAU) * .07, 3 + v, -sin(u * TAU) * .07], 6, 1, 1), IRON, 3, [.3, .3, .34], (u, v) => v); b.add(lathe([[0, -.9], [.12, -.8], [.2, -.4], [.7, -.22], [1.0, -.08], [1.06, .1]], 20).translate(0, 4, 0), BRASS, 3, [.9, .62, .22], 1);
  const g = b.done(), aR = new THREE.InstancedBufferAttribute(new Float32Array(16), 4); aR.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aR', aR); const aL = new THREE.InstancedBufferAttribute(new Float32Array(4).fill(10), 1); g.setAttribute('aL', aL);
  const mat = gfx.gMaterial({ name: 'servants-bell', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aK,aR; in float aL;', varyings: 'vec4 vK; vec4 vR;', vertex: /* glsl */`vK=aK;vR=aR;if(aK.y>2.5)pos.y+=(aL-1.)*aK.z;float sw=aR.x;if(aK.y>.5&&aK.y<1.5){float a=sw*(aK.z>.4?-.55:.42);float c=cos(a),s=sin(a);pos.y-=.2;pos.xy=mat2(c,s,-s,c)*pos.xy;nrm.xy=mat2(c,s,-s,c)*nrm.xy;pos.x+=sw*.35;pos.y+=.2+.10*sin(uTime*31.)*abs(sw);}else if(aK.y>1.5&&aK.y<2.5){pos.x+=sw*.35*(1.-aK.z)*(1.+.3*sin(aK.z*40.));}`,
    surface: /* glsl */`float k=vK.x,g=vfbm(vObj*1.3+vSeed*9.),nv=sat(dot(s.normal,V));if(k<1.5){s.albedo=mix(vec3(.88,.62,.25),vec3(.20,.17,.10),smoothstep(.45,.75,g)*.8);s.metal=.9;s.rough=.2+.25*g;s.emissive+=vec3(1.,.68,.24)*(vR.y*(.55+1.5*pow(1.-nv,2.))+vR.w*(.30+.30*sin(uTime*2.4))*pow(1.-nv,1.5));}else{s.albedo=vec3(.12,.12,.135);s.metal=.8;s.rough=.4;}s.albedo*=1.-.45*vR.z;` });
  const m = new THREE.InstancedMesh(g, mat, 4); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.userData.keep = true; return { mesh: m, R: aR, L: aL };
}
// ---- marks ---- flat rounds in the air and on the floor, turned by their matrix (y is up out of them). aM: 0 the round shadow of the snuffer with its hard edge, 1 light through a hole, 2 a ripple before a sheet comes, 3 a ring of gold round what can be rung; how far; how strong; dice
export function marks(gfx) {
  const g = new THREE.CircleGeometry(1.06, 56).rotateX(-PI / 2), aM = new THREE.InstancedBufferAttribute(new Float32Array(MARKS * 4), 4); aM.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aM', aM);
  const mat = gfx.fxMaterial({ name: 'keeper-marks', side: THREE.DoubleSide, attributes: 'in vec4 aM;', varyings: 'vec4 vM;', vertex: 'vM=aM;', fragment: /* glsl */`float r=length(vObj.xz),a=atan(vObj.z,vObj.x),k=vM.z,t=vM.y;vec3 red=vec3(1.,.16,.10);float w=min(fwidth(r)+.0015,.03);float graze=smoothstep(1.5,5.,vDepth);
if(vM.x<.5){float e=smoothstep(.030+w,.010,abs(r-.97)),run=smoothstep(.022+w,.006,abs(r-mix(.97,.06,t)));float sh=smoothstep(.99,.93,r);c=vec4(red*(e*1.9+run*1.3)*k,sh*.55*k*(.45+.55*t))*graze;}
else if(vM.x<1.5){float h=exp(-r*r*5.)*(.8+.2*sin(a*7.+uTime));c=vec4(vec3(1.,.74,.36)*h*k*1.4,0.);}
else if(vM.x<2.5){float ph=r*9.-t*16.;float l=pow(.5+.5*cos(ph),5.)*smoothstep(1.,.75,r)*smoothstep(.0,.2,r);c=vec4(red*l*k*1.2,l*k*.25);}
else{float e=smoothstep(.022+w,.006,abs(r-.94+.02*sin(a*8.+uTime*2.)));c=vec4(vec3(1.,.78,.36)*e*k*(1.2+.4*sin(uTime*3.)),0.);}` });
  const m = new THREE.InstancedMesh(g, mat, MARKS); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.renderOrder = 4; m.userData.keep = true; return { mesh: m, M: aM };
}
