// Shared by the landmarks of The Geode Mouth: the shape of a crystal, a stone that can be looked into, and ways of finding room for something large.
export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
// Flat-shaded triangles, a few at a time. Every vertex may carry a uv; the normals come from the faces.
export class Soup {
  constructor(T) { this.T = T; this.p = []; this.u = []; this.x = []; }
  tri(a, b, c, ua = [0, 0], ub = ua, uc = ua, x = 0) { this.p.push(...a, ...b, ...c); this.u.push(...ua, ...ub, ...uc); this.x.push(x, x, x); return this; }
  quad(a, b, c, d, ua, ub, uc, ud, x) { return this.tri(a, b, c, ua, ub, uc, x).tri(a, c, d, ua, uc, ud, x); }
  build(extra) { const T = this.T, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); if (extra) g.setAttribute(extra, new T.Float32BufferAttribute(this.x, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
// A crystal of quartz, radius 1, from y 0 to 1: six sides, three tall and three short shoulders, a point a little off the middle. uv: x across a face, y 0 on a side and 1 on the point.
export function point(T, { tip = .24, lean = .16, uneven = .10, foot = .0 } = {}) {
  const s = new Soup(T), V = i => [Math.cos(i * TAU / 6), Math.sin(i * TAU / 6)], top = [lean, 1, lean * .4], h = i => 1 - tip - (i % 2 ? uneven : 0) - (i % 3 ? 0 : uneven * .3);
  for (let i = 0; i < 6; i++) { const a = V(i), b = V(i + 1), A = [a[0], foot, a[1]], B = [b[0], foot, b[1]], C = [b[0], h(i + 1), b[1]], D = [a[0], h(i), a[1]]; s.quad(A, D, C, B, [0, 0], [0, 0], [1, 0], [1, 0]); s.tri(D, top, C, [0, 1], [.5, 1], [1, 1]); }
  return s.build();
}
// Clear stone. The renderer sees a solid thing, but each pixel follows its ray through the six-sided prism, finds the face where it leaves and the one after that, and takes the light
// from there: that is what makes a cut gem flash as you move. milk: colour at the root, deep: toward the tip, zone: where one turns into the other, lit: light of its own (colour, power),
// veil: clouds and flaws, ghost: outlines of younger crystals inside. uHit is a ring of light running out from a place that was struck: xyz and its radius.
export const gem = (K, key, { milk = [.75, .70, .80], deep = [.32, .06, .75], lit = [.6, .2, 1], zone = [.15, .7], power = .5, veil = .5, ghost = 0, wear = .7, body = 1, spice = 0 } = {}) => K.mat('gem-' + key, () => { const { THREE: T, gfx } = K; return gfx.gMaterial({
  name: 'lm-gem', varyings: 'vec3 vE;vec3 vS;vec3 vL;vec3 vAx;', uniformsGLSL: 'uniform vec3 uMilk,uDeep,uLit;uniform vec4 uG,uV,uHit;uniform vec2 uOn;', defines: { GHOST: ghost ? 1 : 0 },
  uniforms: { uMilk: new T.Color(...milk), uDeep: new T.Color(...deep), uLit: new T.Color(...lit), uG: new T.Vector4(zone[0], zone[1], power, body), uV: new T.Vector4(veil, ghost, wear, spice), uHit: new T.Vector4(0, 0, 0, -1), uOn: new T.Vector2(1, 0) },
  vertex: 'vS=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));vE=(inverse(M)*vec4(uEye,1.)).xyz;vL=nrm;vAx=normalize(M[1].xyz);',
  head: /* glsl */`float way(vec3 o,vec3 r,out float id,out vec3 m){float t=1e3;id=0.;m=vec3(1.,0.,0.);for(int i=0;i<6;i++){float a=(float(i)+.5)*1.0471976;vec3 k=vec3(cos(a),0.,sin(a));float q=dot(r,k);if(q>1e-4){float s=(.868-dot(o,k))/q;if(s<t){t=s;id=float(i);m=k;}}}return max(t,0.);}`,
  surface: /* glsl */`
vec3 p=vObj,d=normalize((p-vE)*vS),n=normalize(vL/vS);if(dot(n,d)>0.)n=-n;float R=vS.x,K=vSeed*7.+vCol.r,h=vObj.y;
vec3 r1=refract(d,normalize(n+vec3(0.,(vnoise(vec3(h*vS.y*5./R,K*31.,vUv.x*2.))-.5)*.22,0.)),.65);float f1,f2;vec3 m1,m2;float t1=min(way(p,r1/vS,f1,m1),R*7.);vec3 e=p+r1/vS*t1;vec3 r2=reflect(r1,m1);float t2=min(way(e,r2/vS,f2,m2),R*5.);vec3 e2=e+r2/vS*t2;
float a1=h11(f1*3.7+K*61.),a2=h11(f2*5.1+K*37.+2.),y1=clamp(e.y,-.2,1.1),y2=clamp(e2.y,-.2,1.1);
float zone=smoothstep(uG.x,uG.y,mix(h,y1,.55)+(vnoise(e*vec3(1.4,2.,1.4)+K*9.)-.5)*.3);vec3 body=mix(uMilk,uDeep,zone);float gold=0.;if(uV.w>0.){float hs=h11(vSeed*193.7);gold=step(1.-uV.w,hs);body=mix(body,vec3(1.,.70,.34),gold*zone);body*=.72+.56*h11(vSeed*71.3);}body=pow(body,vec3(.55+.42*min((t1+t2*.4)/R,2.4)));
vec3 q=mix(p,e,.45);float len=vS.y/R;float cl=smoothstep(.52,.78,vnoise(q*vec3(2.1,2.1*len*.6,2.1)+K*40.))+.6*smoothstep(.60,.8,vnoise(mix(p,e,.8)*vec3(4.3,4.3*len*.5,4.3)+K*70.));cl*=uV.x;float pl=abs(fract(dot(q*vec3(1.,len,1.),normalize(h33(vec3(K,3.,9.))-.5))*.55+K)-.5);cl+=uV.x*.8*smoothstep(.05,.0,pl)*smoothstep(.45,.7,vnoise(q*2.+K*5.));
float nv=sat(dot(s.normal,V)),fr=pow(1.-nv,4.),w=min(vUv.x,1.-vUv.x)*R,edge=smoothstep(.05+R*.05,.0,w)*uV.z*(1.-.5*step(.5,vUv.y));edge*=.4+.9*vnoise(vPos*3.);
vec3 amb=giAt(vPos+V*2.),in1=giAt(vPos-s.normal*R*.6);float face=.07+.55*a1*a1*(.5+.5*smoothstep(-.1,.6,y1))+.8*a2*a2+1.5*smoothstep(.80,.97,a2);
vec3 inner=mix(body,mix(uMilk,vec3(1.),.4),sat(cl*.75));
s.albedo=mix(inner*inner*.30,mix(uMilk,vec3(.85),.3)*.55,sat((1.-zone)*.35+edge*.7));s.rough=mix(.05+.10*cl,.38,edge);s.sss=.55;s.normal=normalize(s.normal+vAx*(vnoise(vec3(h*vS.y*3.2/R,vUv.x*3.,K*50.))-.5)*.10*(1.-step(.5,vUv.y)));
float beat=.45+.55*uBeat,sweep=pow(.5+.5*sin(dot(vPos,vec3(.055,.040,.065))-uTime*.8+K),5.),core=smoothstep(.95,.05,y1)*(.35+.65*a1);
vec3 L=uLit*uG.z*uOn.x*(core*(.35+.65*beat)+.9*sweep*face+cl*.25*core);
if(uHit.w>=0.){float k=distance(vPos,uHit.xyz)-uHit.w;L+=mix(uLit,vec3(1.),.35)*uOn.y*exp(-k*k*.035)*(.5+1.6*face);}
#if GHOST==1
 {float rr=length(q.xz),c=fract((q.y*len*.55+rr*.75)*uV.y-uTime*.05);float g=smoothstep(.86,.97,c)*smoothstep(1.,.985,c)*smoothstep(.95,.5,rr)*smoothstep(.0,.15,q.y)*smoothstep(1.02,.8,q.y);inner=mix(inner,mix(uMilk,vec3(1.),.6),g*.85);L+=uLit*g*(.10+.5*uBeat)*uG.z;}
#endif
s.emissive=(inner*(amb*.55+in1*.5)*face*1.5+mix(uDeep,vec3(1.),.55)*fr*amb*.5+edge*amb*.22)*uG.w+inner*L+vec3(1.,.55,.13)*gold*zone*face*.30;` }); });
// One uniform block for "I was struck": call hit(K, m, x, y, z) with a world place, then run(m, dt)
export const hit = (m, p, k = 1) => { const u = m.uniforms; u.uHit.value.set(p.x, p.y, p.z, 0); u.uOn.value.y = k; };
export const run = (m, dt, speed = 34) => { const u = m.uniforms, h = u.uHit.value; if (h.w < 0) return; h.w += speed * dt; u.uOn.value.y *= Math.exp(-.9 * dt); if (u.uOn.value.y < .02) h.w = -1; };
// The side of the room with the most room: tries 36 directions at `dist` of the way to the wall and height y (or a function of x, z), keeps `free` metres off the flight lines, and prefers yaw `want`
export function side(K, { want = 0, dist = .8, y = 0, free = 8, near = .05 }) {
  let best = null, b = -1e9; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, dx = Math.cos(a), dz = Math.sin(a), yy = typeof y === 'number' ? y : 0, w = Math.min(K.wall(dx, dz, yy), Math.hypot(K.zone.rad[0] * dx, K.zone.rad[2] * dz) * 1.08), d = w * dist, x = dx * d, z = dz * d, Y = typeof y === 'function' ? y(x, z) : y, L = K.lane(x, Y, z); let t = Math.abs(a * 360 / TAU - ((want % 360) + 360) % 360); t = Math.min(t, 360 - t); const s = Math.min(L - free, 3) * 12 - t * near * 10; if (s > b) { b = s; best = { a, x, y: Y, z, wall: w, lane: L }; } }
  return best;
}
// Pieces that stand on rock: when the rock under one is blasted away it breaks and falls out of the picture. mesh: from K.many, at: [x, y, z, size] world places, in the same order.
export function rooted(K, mesh, at, color, loud = .5) {
  const { G, THREE: T } = K, dead = new Uint8Array(at.length), M = new T.Matrix4().makeScale(0, 0, 0), P = new T.Vector3(), c = new T.Color(...color);
  return G.events.on('carve', ({ op }) => { if (op.fill || Math.hypot(op.x - K.at.x, op.y - K.at.y, op.z - K.at.z) > K.zone.r * 2.4 + op.r) return; let n = 0; for (let i = 0; i < at.length; i++) { const a = at[i]; if (dead[i] || (a[0] - op.x) ** 2 + (a[1] - op.y) ** 2 + (a[2] - op.z) ** 2 > (op.r + a[3] * .12 + .4) ** 2) continue; dead[i] = 1; mesh.setMatrixAt(i, M); if (n++ < 4) G.fx.shards?.(P.set(a[0], a[1], a[2]), 5, c, 9); } if (n) { mesh.instanceMatrix.needsUpdate = true; G.audio.play('shatter', { pos: P, gain: loud, rate: 1.1 + Math.min(.4, n * .02) }); } });
}
