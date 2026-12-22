// Halcyon: feather becomes hull. A crowd of small plates leaves the bird, turns to metal in the air and locks onto the ship.
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY } from './glsl.js?v=232e78d4';
const { sin, cos, PI, floor, abs, max, min } = Math;

export function makeMorph(U, bird, ship, n) {
  let a = 4711; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const A = [], B = [], bp = bird.userData.points, sg = ship.userData.geo, P = sg.attributes.position.array, N = sg.attributes.normal.array, M = sg.attributes.aM.array;
  for (let i = 0; i < n; i++) if (i % 5 < 2) { const q = bp[floor(r() * bp.length)]; A.push(q); } else { const s = r() < .5 ? -1 : 1, x = Math.pow(r(), .8), sp = .12 + 1.16 * x, ch = x < .5 ? .44 : .44 + .10 * sin((x - .5) * PI), tip = max(0, x - .5), z = .24 - .30 * tip - ch * r() * (1 - .5 * tip); const b = x > .62 && r() < .7 ? [.03, .032, .045] : [.036, .118, .33]; A.push({ p: [s * sp, .07 + .10 * x, z], n: [0, 1, 0], d: [s * tip * .8, 0, -1], c: b, l: .10 }); }
  const tri = P.length / 9, cum = new Float32Array(tri); let tot = 0; for (let i = 0; i < tri; i++) { const k = i * 9, ux = P[k + 3] - P[k], uy = P[k + 4] - P[k + 1], uz = P[k + 5] - P[k + 2], vx = P[k + 6] - P[k], vy = P[k + 7] - P[k + 1], vz = P[k + 8] - P[k + 2]; tot += M[i * 3] === 4 ? 0 : Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); cum[i] = tot; }
  for (let i = 0; i < n; i++) { const t = r() * tot; let lo = 0, hi = tri - 1; while (lo < hi) { const m = lo + hi >> 1; if (cum[m] < t) lo = m + 1; else hi = m; } const k = lo * 9; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const g = j => P[k + j] + (P[k + 3 + j] - P[k + j]) * u + (P[k + 6 + j] - P[k + j]) * v, y = g(1), m = M[lo * 3]; const c = m === 2 ? [.12, .13, .15] : m === 3 ? [.01, .015, .02] : m === 0 && y < -.02 ? (g(2) < -.72 ? [.6, .6, .6] : [.46, .13, .03]) : [.018, .085, .33]; B.push({ p: [g(0), y, g(2)], n: [N[k], N[k + 1], N[k + 2]], c }); }
  const key = q => q.p[2] + .0001 * q.p[0]; const side = q => q.p[0] < -.02 ? 0 : 1; // pair tail with tail, left with left
  const order = (L, k) => L.sort((x, y) => side(x) - side(y) || key(x) * k - key(y) * k); order(A, 1); order(B, 1);
  const F = { a0: [], a1: [], a2: [], b0: [], b1: [], c0: [], c1: [] }; const zb = z => (z + .95) / 1.55, zs = z => (z + 1.5) / 4.1;
  for (let i = 0; i < n; i++) { const x = A[i], y = B[i]; F.a0.push(...x.p, x.l * (.8 + .5 * r())); F.a1.push(...x.n, r()); F.a2.push(...x.d, zb(x.p[2])); F.b0.push(...y.p, .10 + .10 * r()); F.b1.push(...y.n, zs(y.p[2])); F.c0.push(...x.c); F.c1.push(...y.c); }
  const g = new THREE.InstancedBufferGeometry(), o = [[0, 1], [.42, .55], [.46, -.45], [0, -1], [-.46, -.45], [-.42, .55]], V = []; for (let i = 0; i < 6; i++) { const p = o[i], q = o[(i + 1) % 6]; V.push(0, 0, .16, p[0], p[1], 0, q[0], q[1], 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
  for (const k in F) g.setAttribute('i_' + k, new THREE.InstancedBufferAttribute(new Float32Array(F[k]), F[k].length / n)); g.instanceCount = n;
  const own = { uFront: { value: -9 }, uSB: { value: .6 }, uSS: { value: .34 }, uGl: { value: 1 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...own }, vertexShader: COMMON + /* glsl */`
    attribute vec4 i_a0,i_a1,i_a2,i_b0,i_b1;attribute vec3 i_c0,i_c1;uniform float uFront,uSB,uSS;varying vec3 vW,vC0,vC1;varying float vP,vE,vS;
    void main(){float u=mix(i_a2.w,i_b1.w,.5);float p=sat((uFront-u+.17+(i_a1.w-.5)*.10)/.36);vP=p;float e=p*p*(3.-2.*p);
      vec3 A=i_a0.xyz*uSB,B=i_b0.xyz*uSS;vec3 n0=normalize(i_a1.xyz),n1=normalize(i_b1.xyz);vec3 c=mix(A,B,e);float arc=sin(p*PI);
      vec3 out_=normalize(vec3(c.xy+vec2(1e-4,2e-4),0.));c+=out_*arc*(.10+.34*i_a1.w)*uSB;float sw=arc*(1.6+2.*i_a1.w)*.35;c.xy=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*c.xy;c.z-=arc*.16*uSB*(i_a1.w-.2);
      vec3 n=normalize(mix(n0,n1,e)+1e-4),d=normalize(mix(i_a2.xyz,vec3(0.,0.,-1.),e));d=normalize(d-n*dot(d,n)+1e-4);float tu=e*TAU*(1.+floor(i_a1.w*2.));vec3 w=cross(n,d);vec3 n2_=n*cos(tu)+d*sin(tu);d=d*cos(tu)-n*sin(tu);n=n2_;
      float s=mix(i_a0.w*uSB*.62,i_b0.w*uSS*.62,e)*smoothstep(0.,.10,p)*smoothstep(1.,.93,p);vec3 q=c+(w*position.x*mix(.8,1.1,e)+d*position.y+n*position.z*.8)*s;
      vE=position.z>.01?1.:0.;vS=i_a1.w;vC0=i_c0;vC1=i_c1;vec4 W=modelMatrix*vec4(q,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    fragmentShader: COMMON + SKY + /* glsl */`uniform float uGl;varying vec3 vW,vC0,vC1;varying float vP,vE,vS;
    void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(uCamPos-vW);if(dot(N,V)<0.)N=-N;float m=smoothstep(.30,.62,vP);vec3 al=mix(vC0,vC1,m);float nl=sat(dot(N,uSun));vec3 R=reflect(-V,N);
      vec3 c=al*(uSunC*(nl*.9+.1)+uZen+uHor*.5+uGl*(.25+.4*sat(dot(N,V))));c+=m*(skyLite(R)+uChord*.4*exp(-R.y*R.y*9.)+vec3(.8,.9,1.)*smoothstep(.3,.9,R.y)*.5*uGl)*mix(al*2.,vec3(.5),pow(1.-sat(dot(N,V)),4.))+m*uSunC*pow(sat(dot(R,uSun)),50.)*2.;
      float hot=exp(-pow((vP-.46)*7.,2.))+exp(-pow((vP-.95)*16.,2.));c+=vec3(.35,.8,1.7)*hot*(.25+1.6*smoothstep(.22,.0,vE))*(1.+uKick);gl_FragColor=vec4(c,1.);}` }));
  m.frustumCulled = false; m.userData = own; return m;
}
