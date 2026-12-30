// A part of likeness-look.js: the table itself, the matchsticks its small rooms stand on, and the sheet of paper that is the sky over it.
import * as THREE from '../../../vendor/three.module.min.js';
export const TOP = -59, HALF = 33, FLOOR = -74, SHEET = 27, ROUND = 42;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Puts pieces together: [geometry, what it is made of, matrix]. What it is made of goes into `color`: r wood of the table, g matchstick, b brass, all nothing: burnt head
function join(parts) {
  const P = [], N = [], C = [], U = []; for (const [g, c, m] of parts) { const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) { C.push(...c); U.push(0, 0); } q.dispose(); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
}
const at = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), v3(1, 1, 1));
// A board with round corners and a moulded edge: rings of points, one for each step of the profile
function board() {
  const R = 3.2, prof = [[0, 0], [-.9, .0], [-.32, -.12], [-.06, -.42], [0, -.9], [-.10, -1.35], [-.75, -1.55], [-.85, -1.95], [-1.5, -2.35], [-3.4, -2.5]], ring = []; for (let c = 0; c < 4; c++) for (let i = 0; i <= 6; i++) { const a = (c + i / 6) * Math.PI / 2; ring.push([[1, 1], [-1, 1], [-1, -1], [1, -1]][c].map(s => s * (HALF - R)).map((v, k) => v + (k ? Math.sin(a) : Math.cos(a)) * R).concat(Math.cos(a), Math.sin(a))); }
  const P = [], N = [], I = [], n = ring.length; P.push(0, TOP, 0); N.push(0, 1, 0); for (const [x, z] of ring) { P.push(x - Math.sign(x) * .9, TOP, z - Math.sign(z) * .9); N.push(0, 1, 0); } for (let i = 0; i < n; i++) I.push(0, 1 + (i + 1) % n, 1 + i);
  let base = P.length / 3; for (let k = 1; k < prof.length; k++) { const [o, y] = prof[k], [a, b] = prof[k - 1], [c, d] = prof[Math.min(prof.length - 1, k + 1)]; let nx = -(d - b), ny = c - a; if (k === 1) { nx = 0; ny = 1; } const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; for (const [x, z, u, w] of ring) { P.push(x + u * o, TOP + y, z + w * o); N.push(u * nx, ny, w * nx); } }
  for (let k = 0; k < prof.length - 2; k++) for (let i = 0; i < n; i++) { const a = base + k * n + i, b = base + k * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const LEG = [[2.5, -61.3], [2.5, -62.6], [1.75, -62.9], [2.2, -63.4], [1.35, -64.0], [1.9, -65.6], [2.25, -67.2], [1.7, -69.2], [1.05, -70.6], [1.7, -71.1], [1.15, -71.6], [2.1, -72.4], [2.3, -73.3], [1.7, -74.6]];
export const LEGS = [[27, 27], [-27, 27], [-27, -27], [27, -27]];
// posts: [x, y of the underside, z] of the small rooms
export function tableGeometry(posts) {
  const W = [1, 0, 0], S = [0, 1, 0], parts = [[board(), W]], box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  for (const s of [-1, 1]) { parts.push([box(51, 3.6, .9), W, at(0, TOP - 4.1, s * 27.4)], [box(.9, 3.6, 51), W, at(s * 27.4, TOP - 4.1, 0)], [new THREE.CylinderGeometry(.7, .7, 54, 8), W, at(0, -70.2, s * 27, 0, 0, Math.PI / 2)], [new THREE.SphereGeometry(.55, 10, 6), [0, 0, 1], at(s * 8, TOP - 4.1, 28.1)], [new THREE.SphereGeometry(.55, 10, 6), [0, 0, 1], at(s * 8, TOP - 4.1, -28.1)]); }
  for (const [x, z] of LEGS) parts.push([new THREE.LatheGeometry(LEG.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 14), W, at(x, 0, z)]);
  posts.forEach(([x, y, z], i) => { const h = y - TOP + .5, a = i * 1.9, lean = .05 * Math.sin(i * 2.7); if (h < .8) return; parts.push([box(.46, h, .46), S, at(x, TOP + h / 2, z, a, lean, lean * .7)]); parts.push([new THREE.SphereGeometry(.42, 8, 6), [0, 0, 0], at(x, TOP + .28, z)]); });
  return join(parts);
}
export const tableMaterial = gfx => gfx.gMaterial({
  name: 'like-table', defines: { HAS_COLOR: 1 }, uniforms: { uBurn: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uniformsGLSL: 'uniform vec4 uBurn[6];',
  surface: /* glsl */`vec3 q=vPos; bool top=vNrm.y>.6; vec2 g=abs(q.x)>32.9||abs(vNrm.z)<abs(vNrm.x)&&!top?q.zy:q.xz; if(top||abs(vNrm.z)>=abs(vNrm.x))g=vec2(q.x,top?q.z:q.y);
if(vCol.g>.5){float f=vfbm(vec3(q.x*3.,q.y*.5,q.z*3.));s.albedo=mix(vec3(.50,.33,.17),vec3(.68,.50,.30),f)*(1.-.35*smoothstep(-54.,-59.,q.y));s.rough=.75;s.sss=.15;}
else if(vCol.b>.5){s.albedo=vec3(.72,.45,.18);s.metal=.9;s.rough=.28;}
else if(vCol.r<.5){float f=vnoise(q*6.);s.albedo=vec3(.030,.022,.018)*(.6+f);s.rough=.95;}
else{ // walnut: boards eleven metres wide, each cut from another tree, rubbed bright where hands have been
 float b=floor(g.y/11.+.5),id=h12(vec2(b,3.7)); vec2 p=vec2(g.x*.045+id*37.,(g.y-b*11.)*.22+id*9.); float warp=vfbm(vec3(p*vec2(1.4,.9),id*5.)); float rings=sin((p.y*3.1+warp*4.6+p.x*.5)*6.2831),fine=vfbm(vec3(g.x*.35,g.y*5.5,id*7.)),pore=smoothstep(.62,.80,vnoise(vec3(g.x*1.3,g.y*17.,id)));
 float k=sat(.42+.22*rings+.55*(fine-.5)); s.albedo=mix(vec3(.026,.012,.0075),vec3(.128,.056,.027),k)*mix(.78,1.22,id); s.albedo*=1.-.45*pore; s.rough=.30+.22*fine+.20*pore;
 float seam=top?smoothstep(.10,.02,abs(abs(g.y-b*11.)-5.5)):0.; s.albedo*=1.-.75*seam; s.rough+=.3*seam;
 if(top){ vec2 a=abs(q.xz); float e=max(a.x,a.y); // a thin line of brass let into the board, and what three hundred cups have left
  float c=length(max(a-vec2(26.4),0.)),ln=smoothstep(.13,.06,abs(e<26.4?e-29.6:(c>0.&&a.x>26.4&&a.y>26.4?c-3.2:e-29.6))); s.albedo=mix(s.albedo,vec3(.74,.47,.19),ln);s.metal=ln*.9;s.rough=mix(s.rough,.30,ln);
  float cup=0.;for(int i=0;i<4;i++){float fi=float(i);vec2 m=(h33(vec3(fi*3.1,7.7,2.)).xy-.5)*56.;float r=length(q.xz-m)-3.1;cup+=smoothstep(.30,.0,abs(r))*smoothstep(.35,.7,vnoise(vec3(q.xz*.45,fi*5.)));}s.albedo=mix(s.albedo,s.albedo*2.1+vec3(.03,.024,.018),sat(cup)*.55);s.rough=mix(s.rough,.62,sat(cup)*.6);
  float w=smoothstep(29.8,33.,e);s.albedo=mix(s.albedo,vec3(.20,.098,.048),w*smoothstep(.40,.72,vnoise(vec3(q.xz*.22,4.)))*.7);
  for(int i=0;i<6;i++){vec4 u=uBurn[i];if(u.w<=0.)continue;float r=length(q.xz-u.xy)+(vnoise(vec3(q.xz*2.4,float(i)))-.5)*1.3;float m=smoothstep(u.z,u.z*.45,r);s.albedo*=1.-.9*m;s.rough=mix(s.rough,.95,m);s.emissive+=vec3(1.,.34,.06)*smoothstep(.34,.0,abs(r-u.z*.8))*u.w*3.;}
 }
 s.normal=normalize(s.normal+(top?vec3(0.,0.,1.):vec3(0.,1.,0.))*(pore*.10+seam*.3)*.6);
}` });
// What there is of table to bump into
export function tableSolid(p, r, v) {
  const push = (x, y, z, d) => { const k = r - d; p.x += x * k; p.y += y * k; p.z += z * k; const s = v.x * x + v.y * y + v.z * z; if (s < 0) { v.x -= x * s; v.y -= y * s; v.z -= z * s; } };
  if (p.y > TOP + r || p.y < FLOOR - 2 || Math.abs(p.x) > HALF + r || Math.abs(p.z) > HALF + r) return;
  if (p.y > TOP - 6 - r) { const cx = Math.max(-HALF, Math.min(HALF, p.x)), cy = Math.max(TOP - 5.6, Math.min(TOP, p.y)), cz = Math.max(-HALF, Math.min(HALF, p.z)), x = p.x - cx, y = p.y - cy, z = p.z - cz, d = Math.hypot(x, y, z); if (d >= r) return; if (d > 1e-3) return push(x / d, y / d, z / d, d); const a = TOP - p.y, b = p.y - TOP + 5.6, c = HALF - Math.abs(p.x), e = HALF - Math.abs(p.z), m = Math.min(a, b, c, e); if (m === a) push(0, 1, 0, -a); else if (m === b) push(0, -1, 0, -b); else if (m === c) push(Math.sign(p.x), 0, 0, -c); else push(0, 0, Math.sign(p.z), -e); return; }
  for (const [x, z] of LEGS) { const a = p.x - x, b = p.z - z, d = Math.hypot(a, b) - 1.9; if (d < r && d > -1.8) { const l = d + 1.9; push(a / l, 0, b / l, d); } }
}
// ---- the sheet: a hoop of wood, and paper with the evening behind it
export function sheetGeometry() { const g = new THREE.CircleGeometry(ROUND, 48).rotateX(Math.PI / 2).translate(0, SHEET, 0), h = new THREE.TorusGeometry(ROUND + .2, .8, 6, 48).rotateX(Math.PI / 2).translate(0, SHEET, 0); return join([[g, [0, 0, 0]], [h, [1, 0, 0]]]); }
export const sheetMaterial = gfx => gfx.gMaterial({
  name: 'like-sheet', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, uniforms: { uG: new THREE.Vector4(0, 0, 1, 1), uFw: new THREE.Vector4(0, 1, 0, 1), uHole: new THREE.Vector4(0, 0, 0, 0) }, uniformsGLSL: 'uniform vec4 uG,uFw,uHole;',
  head: `float ship(vec2 l){ vec2 a=vec2(abs(l.x),l.y); float pod=(length(vec2(a.x,l.y-1.)/vec2(3.5,7.6))-1.)*3.5; float nose=length(vec2(a.x,l.y-7.6))-2.1; vec2 w=a-vec2(3.,-1.); float va=max(abs(w.y+.34*w.x)-(2.5-.15*w.x),max(-w.x,w.x-10.5)); float tip=max(abs(a.x-13.4)-.75,abs(l.y+4.6)-3.4); float tail=max(abs(a.x-1.9-.12*(-l.y-6.))-.7,abs(l.y+8.4)-3.2); return min(min(min(pod,nose),va),min(tip,tail)); }`,
  surface: /* glsl */`if(vCol.r>.5){float f=vfbm(vec3(atan(vPos.x,vPos.z)*30.,vPos.y*3.,length(vPos.xz)*3.));s.albedo=mix(vec3(.10,.055,.030),vec3(.26,.16,.09),f);s.rough=.6;}
else{ vec2 p=vPos.xz,f=uFw.xy,r=vec2(f.y,-f.x),q=p-uG.xy; float buckle=vfbm(vec3(p*.055,1.7))-.5; q+=buckle*2.2; vec2 l=vec2(dot(q,r),dot(q,f))/uG.z; float d=ship(l),w=uG.w,sh=smoothstep(w,-w*.8,d)*uFw.w;
 float lamp=exp(-pow(length(l-vec2(0.,8.4))/(2.0+w*.35),2.))*uFw.w; vec2 g=abs(fract(p/13.+.5)-.5)*13.; float gw=.34,bar=1.-smoothstep(gw,gw+.55,min(g.x,g.y)); float knot=smoothstep(1.2,.7,length(g));
 float fib=vfbm(vec3(p*.5,2.)),hair=smoothstep(.70,.86,vnoise(vec3(p.x*.7+fib*3.,p.y*7.,3.)))+smoothstep(.72,.88,vnoise(vec3(p.x*6.,p.y*.8+fib*3.,8.))); float rr=length(p),ed=smoothstep(43.5,12.,rr); float crease=smoothstep(.022,.0,abs(vnoise(vec3(p*.06,9.))-.5));
 vec3 day=mix(vec3(1.,.72,.42),vec3(1.,.90,.70),ed); vec3 e=day*(.62+.52*ed)*(.90+.34*fib)*(1.-.10*hair)*(1.-.14*crease); e*=mix(1.,.028,sh); e*=1.-.86*max(bar,knot); e+=vec3(1.,.60,.22)*lamp*4.2*(1.-bar);
 if(uHole.z>0.){ vec2 h=p-uHole.xy; float a=atan(h.y,h.x),c=length(h)-uHole.z*(.8+.34*vnoise(vec3(cos(a)*2.2,sin(a)*2.2,5.))); if(c<0.)discard; e*=smoothstep(0.,2.4,c)*.9+.1; e+=vec3(1.,.36,.07)*smoothstep(.55,.0,c)*6.*uHole.w; }
 s.albedo=vec3(.10,.085,.065);s.rough=1.;s.emissive=e; }` });
