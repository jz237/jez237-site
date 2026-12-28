// What the first six rooms of The Mirror Stair are made of: one surface that can be plaster, black glass, ivory, silver, satin or tortoiseshell, and the line of light that runs along every passage.
// The cutter, the lathe and the stand are the clockmaker's (orrery-kit.js). A vertex colour means: r = which matter (see MAT), g = an edge that hands have worn, b = inlaid light (below 0: the second light).
import { TAU, cl, ease, lerp, stand, bench as old } from './orrery-kit.js'; import { outside } from '../zones.js';
export { TAU, cl, ease, lerp, stand };
export const MAT = { plaster: 0, glass: 1, gilt: 2, ivory: 3, wood: 4, satin: 5, pearl: 6, paper: 7, shell: 8, enamel: 9, silver: 10, bulb: 11, lace: 12, books: 13, wax: 14, wall: 15 };
export const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// The bench again, with colours for these matters: flat(m) one colour, cut(m) for plates (their bevels are worn), spun(m) for turned things, lit(p) light
export function bench(K) {
  const B = old(K), { THREE } = K, flat = (m, e = 0, l = 0) => [m, e, l], cut = (m, side = m) => (p, n) => { const z = Math.abs(n.z); return z > .95 ? [m, 0, 0] : z > .2 ? [m, 1, 0] : [side, .15, 0]; }, spun = (m, e = m) => (p, n) => Math.abs(n.y) > .28 && Math.abs(n.y) < .96 ? [e, .8, 0] : [m, 0, 0], lit = (l = 1, m = 1) => [m, 0, l];
  // frame of a plate that stands across the way: its x runs to z, its face looks back at the ship
  const facing = (x, y, z, turn = 0) => B.at(x, y, z, 0, -Math.PI / 2 + turn, 0);
  // the outline of something, pushed outward by d (convex enough outlines only), wound anticlockwise
  const grow = (pts, d) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] + y / l * d, p[1] - x / l * d]; });
  const loop = (pts, r, z = 0, rad = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => B.v3(p[0], p[1], z)), true, 'centripetal'), pts.length * 2, r, rad, true);
  return { ...B, flat, cut, spun, lit, facing, grow, loop };
}
// The way on out of a room, level: its angle, and the flight line as a function of the metres along it: way.at(x) -> [height, metres to the side]
export function wayOf(K, to = null) {
  const L = K.level, z = K.zone, e = L.edges.filter(q => q.a === z.id || q.b === z.id).sort((p, q) => (q.a === to || q.b === to) - (p.a === to || p.b === to))[0]; if (!e) return { a: 0, at: () => [0, 0] };
  const P = (e.a === z.id ? e.pts : [...e.pts].reverse()).map(p => p.map((v, i) => v - [K.at.x, K.at.y, K.at.z][i])), q = P[Math.min(2, P.length - 1)], a = Math.atan2(q[2] - P[0][2], q[0] - P[0][0]), c = Math.cos(a), s = Math.sin(a), R = P.map(p => [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s]);
  return { a, at(x) { for (let i = 1; i < R.length; i++) if (R[i][0] >= x) { const t = cl((x - R[i - 1][0]) / (R[i][0] - R[i - 1][0] || 1)); return [lerp(R[i - 1][1], R[i][1], t), lerp(R[i - 1][2], R[i][2], t)]; } const l = R[R.length - 1]; return [l[1], l[2]]; } };
}
// The surface. uTint colours the enamel, the satin and the second wood; uL and uL2 are the two inlaid lights, uLit how brightly they burn. aW is a number each copy may carry (a bulb: how alive it is).
const HEAD = /* glsl */`
// where the rock behind a covering has been blasted away the covering goes too. n: toward the eye
float blown(vec3 n){return sdf(vPos-n*1.3)+(vnoise(vPos*1.1)-.5)*.8+(vnoise(vPos*4.)-.5)*.2;}
vec3 grit3(vec3 p){return vec3(vnoise(p),vnoise(p+19.),vnoise(p+41.))-.5;}
vec3 iris3(float t){return .5+.5*cos(6.2832*(t+vec3(.0,.33,.67)));}
vec3 seen(vec3 p,vec3 r){float t=1.5;for(int i=0;i<5;i++)t+=clamp(sdf(p+r*t),.5,18.);return giAt(p+r*max(t-3.,1.))*1.1;}`;
const BODY = /* glsl */`
vec3 P=vObj*uK.x+vec3(vSeed*37.,0.,0.),n=s.normal; int m=int(vCol.r+.5); float e=sat(vCol.g),f=vnoise(P*2.1),fine=vnoise(P*9.),g=vfbm(P*.5+7.),nv=sat(dot(n,V)),fr=pow(1.-nv,4.); vec3 b1=vec3(f,vnoise(P*2.1+5.),vnoise(P*2.1+11.))-.5,b2=vec3(fine,vnoise(P*9.+5.),vnoise(P*9.+11.))-.5;
if(m==0){ // plaster, whitewashed too often: hairline cracks, corners knocked off
 float chip=smoothstep(.60,.68,e*.50+f*.34+fine*.26),crack=smoothstep(.030,.0,abs(vnoise(P*.8+3.)-.5))*smoothstep(.45,.62,vnoise(P*.35+20.)); s.albedo=mix(vec3(.88,.865,.84),vec3(.70,.70,.74),smoothstep(.42,.70,g+(fine-.5)*.2)); s.albedo=mix(s.albedo,vec3(.44,.40,.40),max(chip*.55,crack*.75)); s.rough=.86; s.sss=.18; s.normal=normalize(n+b1*.10+b2*(.10+.35*chip)); }
else if(m==1){ // black glass, a little violet where it is thin
 float rip=sin(length(P.xy-vec2(f*2.))*5.)*.02; s.albedo=vec3(.010,.010,.016); s.rough=.045+.05*f; s.normal=normalize(n+b1*(.045+.35*e)+rip); s.emissive=giAt(vPos+n*3.)*vec3(.55,.42,.95)*(.05+.9*fr)+vec3(.40,.24,.85)*e*(.012+.05*f)*(1.+uBeat); s.albedo+=vec3(.16,.14,.24)*e*.8; }
else if(m==2||m==10){ // gilding over red clay; silver goes black in the corners
 float dirt=smoothstep(.45,.66,g*.72+f*.30-.10+(1.-e)*.06-(m==10?.12:0.))*(1.-.9*e); vec3 au=m==2?vec3(1.,.70,.30):vec3(.90,.90,.93),un=m==2?vec3(.20,.055,.030):vec3(.07,.065,.08); s.albedo=mix(au*(.72+.4*f),un,dirt*(m==2?.8:.55)); s.metal=1.-dirt*.85; s.rough=mix(m==2?.24:.09,.75,dirt); s.normal=normalize(n+b1*.09+b2*.05); }
else if(m==3){ // ivory: warm, with the grain of a tusk
 float ring=vnoise(vec3(P.x*7.,P.y*.45,P.z*7.)),st=smoothstep(.50,.72,g+(1.-e)*.06); s.albedo=mix(vec3(.90,.83,.69),vec3(.66,.50,.30),st*.7)*(.88+.16*ring); s.rough=.30+.12*f; s.sss=.45; s.normal=normalize(n+b1*.05); }
else if(m==4){ // lacquer over dark wood
 float gr=vnoise(vec3(P.x*.5+f*.4,P.y*7.,P.z*7.)); s.albedo=mix(uTint2*.30,uTint2,gr*.7+.3*g); s.albedo=mix(s.albedo,uTint2*2.6+.04,e*smoothstep(.3,.7,fine)*.7); s.rough=.13+.12*gr; s.normal=normalize(n+b1*.03); }
else if(m==5){ // satin: bright along the fold, deep across it
 float sh=pow(sat(1.-abs(dot(n,normalize(V+vec3(.2,.9,.1))))),2.); s.albedo=uTint*(.42+.5*fr+.9*sh)*(.94+.12*fine); s.rough=.42; s.sss=.45; s.normal=normalize(n+b2*.03); s.emissive=uTint*giAt(vPos+n*2.)*fr*.5; }
else if(m==6){ // pearl
 s.albedo=mix(vec3(.90,.86,.84),.55+.45*iris3(nv*1.3+g*.6),.32); s.rough=.17; s.sss=.7; s.emissive=giAt(vPos+n*2.)*iris3(nv*1.6+.2)*fr*.7; }
else if(m==7||m==19){ s.albedo=mix(vec3(.93,.87,.74),vec3(.74,.61,.42),smoothstep(.42,.72,g+e*.25)); s.rough=.9; s.sss=.75; s.normal=normalize(n+b1*.06); }
else if(m==8){ // tortoiseshell: honey with dark clouds in it, and it lets light through
 float c=smoothstep(.40,.60,vfbm(P*.55+3.)+(f-.5)*.25); s.albedo=mix(vec3(.34,.105,.016),vec3(.038,.010,.007),c); s.rough=.10+.1*f; s.sss=.9*(1.-c); s.emissive=vec3(1.,.36,.06)*(1.-c)*(giAt(vPos-n*2.5)*.05+.04*fr); s.normal=normalize(n+b1*.03); }
else if(m==9){ s.albedo=(vCol.b<0.?uL2*.16+.02:uTint)*(.75+.3*f); s.rough=.12+.08*g; s.sss=.25; s.albedo=mix(s.albedo,vec3(.8),e*smoothstep(.55,.7,fine)*.5); s.normal=normalize(n+b1*.025); }
else if(m==11){ // a bulb: alive or burnt out, and one that cannot decide
 float w=vW,k=pow(nv,1.5); vec3 hot=mix(uL,vec3(1.),.35); s.albedo=mix(vec3(.10,.085,.075)*(.4+.8*g),vec3(.85,.80,.70),sat(w)); s.rough=.08; s.sss=.8; float wire=smoothstep(.10,.0,abs(length(vObj.xy)-.22-.05*sin(atan(vObj.y,vObj.x)*6.)))*step(.2,nv); s.emissive=uL*w*(1.0+2.2*k)+hot*w*pow(nv,3.)*4.5+uL*wire*(.02+2.*w)+uL*fr*w*1.6; }
else if(m==12){ // lace: rings of net with flowers in it, scalloped at the edge
 vec2 q=(vUv-.5)*2.; float r=length(q),a=atan(q.y,q.x),sc=.955+.045*abs(cos(a*12.)); if(r>sc)discard;
 float row=r*30.,cn=max(6.,floor((floor(row)+.5)*6.2)); vec2 c=vec2(fract(a/6.2832*cn+.5*mod(floor(row),2.))-.5,fract(row)-.5); float hole=1.-smoothstep(.33,.37,length(c)),solid=0.;
 for(int i=0;i<3;i++){float R=i==0?.0:i==1?.50:.80,M=i==1?12.:24.,sz=i==0?.24:i==1?.125:.068,an=(fract(a/6.2832*M)-.5)*6.2832/M; vec2 d=i==0?q:vec2(cos(an)*r-R,sin(an)*r); float l=length(d)/sz,th=atan(d.y,d.x),k=i==0?12.:7.,fl=.80+.20*cos(th*k); solid=max(solid,step(l,fl)); hole=max(hole*step(fl+.10,l),smoothstep(.06,.02,abs(l-fl*.62))*step(.3,abs(cos(th*k*.5)))); }
 solid=max(solid,step(abs(r-.345),.008)+step(abs(r-.67),.008)+step(sc-.022,r)); if(hole*(1.-step(sc-.022,r)-step(abs(r-.345),.008)-step(abs(r-.67),.008))>.5&&vDepth<60.)discard;
 s.albedo=mix(vec3(.66,.60,.58),vec3(.93,.89,.86),sat(solid)); s.rough=.95; s.sss=.7; s.normal=normalize(n+b2*.35); }
else if(m==15){ // wallpaper: broad stripes, and up every other one climbs the same flower. Damp has been at it, and in places it has let go
 vec2 u=vUv; float col=floor(u.x/2.3),x=(fract(u.x/2.3)-.5)*2.3,y=(fract(u.y/3.6+.5*mod(col,4.)*.5)-.5)*3.6,odd=mod(col,2.),th=atan(x,y),r=length(vec2(x*1.25,y*.80)); float leaf=step(r,.98*(.50+.50*pow(abs(cos(th*2.)),.7))*(.80+.20*cos(th*10.))),ring=step(abs(r-.40),.05)+step(r,.16),stem=step(abs(x-.10*sin(y*3.5)),.045)+step(abs(abs(x)-1.09),.035);
 float mot=sat(mix(stem*.8,max(leaf*(1.-sat(ring))+step(r,.16),step(abs(x),.05)),odd)),damp=smoothstep(.45,.70,vfbm(vPos*.10+3.)+vCol.g*.15),tear=smoothstep(.605,.62,vfbm(vPos*vec3(.16,.11,.16)+31.)+.05*fine); s.albedo=mix(mix(uTint3,uTint3*1.35+.02,odd),vec3(.66,.42,.30),mot*.75); s.albedo*=1.-.45*damp; s.rough=mix(.80,.38,mot); s.albedo=mix(s.albedo,vec3(.36,.31,.30)*(.7+.5*f),tear); s.normal=normalize(n+b2*.10+b1*.22*tear); }
else if(m==14){ s.albedo=vec3(.92,.86,.76); s.rough=.35; s.sss=.95; }
{float k=abs(vCol.b); if(m==9&&vCol.b<0.){ // coloured glass, with something in it
  vec3 rd=refract(-V,n,.7); float fc=h13(floor(n*7.+.5)); s.emissive+=uL2*(k*(.10+.75*fc+.8*pow(nv,3.))*uLit+fr*.25)+uL2*giAt(vPos+rd*3.)*.6+vec3(.8,1.,1.)*fc*fc*fc*k*.35+vec3(1.)*pow(nv,30.)*.05; s.rough=.05; }
 else if(k>.004&&m!=11){vec3 L=vCol.b>0.?uL:uL2; float q=pow(nv,1.2); s.albedo=mix(s.albedo,L*.12,sat(k)); s.metal*=1.-sat(k); s.emissive+=mix(L,vec3(1.),.22*q)*k*uLit*(.5+1.1*q)*(.8+.4*uBeat);}}`;
export const stuff = (K, key, { tint = [.5, .1, .15], tint2 = [.05, .022, .018], tint3 = [.40, .15, .17], light = [1, .72, .38], light2 = [.62, .26, 1], scale = 1, extra = '', head = '', uniforms = {}, uniformsGLSL = '', varyings = '', vertex = '', attributes = '', defines = {} } = {}) => K.mat(key, () => K.gfx.gMaterial({ name: 'stair-near-' + key, side: K.THREE.DoubleSide, defines: { HAS_COLOR: 1, ...defines }, attributes: 'in float aW;' + attributes, varyings: 'float vW;' + varyings, vertex: 'vW=aW;' + vertex, head: HEAD + head,
  uniformsGLSL: 'uniform vec3 uTint,uTint2,uTint3,uL,uL2,uK; uniform float uLit;' + uniformsGLSL, uniforms: { uTint: new K.THREE.Color(...tint), uTint2: new K.THREE.Color(...tint2), uTint3: new K.THREE.Color(...tint3), uL: new K.THREE.Color(...light), uL2: new K.THREE.Color(...light2), uK: new K.THREE.Vector3(scale, 0, 0), uLit: { value: 1 }, ...uniforms }, surface: BODY + extra }));
// The seam: every passage of this hollow is the same above and below, and where the two halves meet runs a thread of light, moving the way you came to go. One draw for the whole map.
export function seams(K) {
  const { THREE, G, gfx, level } = K, W = G.world, P = [], U = [], C = [], I = [], V = (a = [0, 0, 0]) => new THREE.Vector3(...a), T = V(), S = V(), N = V(), Y = V([0, 1, 0]), o = V(), rooms = (level.zones || []).filter(z => !z.between);
  for (const e of level.edges) {
    const cv = new THREE.CatmullRomCurve3(e.pts.map(p => V(p)), false, 'centripetal'), len = cv.getLength(), n = Math.ceil(len / 1.7), hue = (e.pts.length * 7 + level.edges.indexOf(e) * 3) % 10 / 10;
    for (const side of [1, -1]) { let last = -1; const D = []; for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, o); cv.getTangentAt(i / n, T); N.copy(Y).addScaledVector(T, -T.y); if (N.lengthSq() < .04) { D.push(null); continue; } N.normalize().multiplyScalar(side); const inRoom = rooms.some(z => outside(z, o.x, o.y, o.z) < 1), d = inRoom ? -1 : W.raycast(o, N, 24); D.push(d < 2 ? null : { p: o.clone(), n: N.clone(), s: S.crossVectors(T, N).normalize().clone(), d }); }
      for (let i = 0; i <= n; i++) { const q = D[i]; if (!q) { last = -1; continue; } let d = 0, w = 0; for (let j = -2; j <= 2; j++) if (D[i + j]) { d += D[i + j].d; w++; } d = Math.min(d / w, q.d) - .22; const c = P.length / 3, end = !D[i - 1] || !D[i + 1] ? 0 : 1; for (const k of [-1, 1]) { P.push(q.p.x + q.n.x * d + q.s.x * k * .85, q.p.y + q.n.y * d + q.s.y * k * .85, q.p.z + q.n.z * d + q.s.z * k * .85); U.push(k, i / n * len); C.push(hue, end, side); } if (last >= 0) I.push(last, last + 1, c, last + 1, c + 1, c); last = c; } }
  }
  if (!I.length) return { dispose() { } }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, K.mat('seam', () => gfx.fxMaterial({ name: 'stair-seam', defines: { HAS_COLOR: 1 }, fragment: /* glsl */`
float x=abs(vUv.x),v=vUv.y,w=.10+vDepth*.0022,k=smoothstep(1.3,.35,abs(sdf(vPos)-.15))*vCol.g; float line=smoothstep(w,w*.25,x),halo=pow(1.-x,3.); float run=pow(.5+.5*sin(v*.17-uTime*1.5+vCol.r*9.),14.),brk=.35+.65*smoothstep(.30,.55,vnoise(vec3(v*.32,vCol.r*31.,vCol.b)));
vec3 h=mix(uGlow,uGlow2,.5+.5*sin(v*.045+vCol.r*12.)); c=vec4((mix(h,vec3(1.),.45)*line*(.32*brk+1.7*run)+h*halo*(.05+.30*run))*k*(.8+.5*uBeat)*exp(-vDepth*.013)*smoothstep(.6,3.,vDepth),0.);` }))); m.frustumCulled = false; gfx.fScene.add(m);
  return { mesh: m, dispose() { gfx.fScene.remove(m); g.dispose(); } };
}
// Where the flight lines leave a space you describe: [{ p: place in the room's metres, d: which way }]. Whatever stands across a door leaves it open.
export function gatesOf(K, inside, apart = 8) {
  const V = (...a) => new K.THREE.Vector3(...a), C = K.world(0, 0, 0), out = []; for (const e of K.level.edges) { let was = null; for (const w of e.pts) { const q = V(...w).sub(C), on = inside(q); if (was && on !== was.on) { const a = was.q.clone(), b = q.clone(), m = V(); for (let j = 0; j < 14; j++) { m.copy(a).add(b).multiplyScalar(.5); (inside(m) === was.on ? a : b).copy(m); } if (out.length < 8 && !out.some(g => g.p.distanceTo(a) < apart)) out.push({ p: a, d: q.clone().sub(was.q).normalize() }); } was = { q, on }; } } return out;
}
export const HOLES = 'for(int i=0;i<8;i++)if(length(vPos-uGate[i].xyz)<uGate[i].w)discard;';
export const holes = (K, gates, r) => { const C = K.world(0, 0, 0); return Array.from({ length: 8 }, (_, i) => gates[i] ? new K.THREE.Vector4(gates[i].p.x + C.x, gates[i].p.y + C.y, gates[i].p.z + C.z, r) : new K.THREE.Vector4(0, -9999, 0, 0)); };
// A moulded ring for such a door, turned to face along it
export function doorRing(K, B, h, g, r, k = 1, m = [2, 4], sway = .5) {
  const V = (...a) => new K.THREE.Vector3(...a), M = new K.THREE.Matrix4().compose(g.p, new K.THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(g.d.x, g.d.y * sway, g.d.z).normalize()), V(1, 1, 1)); h.add(B.lathe([[0, -1.5], [.5, -1.75], [.75, -1.3], [1.3, -1.5], [2.0, -1.0], [2.5, -.7], [2.5, .7], [2.0, 1.0], [1.3, 1.5], [.75, 1.3], [.5, 1.75], [0, 1.5], [0, -1.5]].map(q => [r + q[0] * k, q[1] * k]), 48), M.clone().multiply(B.at(0, 0, 0, Math.PI / 2)), (q, n) => { const d = (Math.hypot(q.x, q.z) - r) / k; return d > .7 && d < 2.1 && Math.abs(q.y) > 1.02 * k ? [m[1], .2, 0] : [m[0], .7, 0]; });
  for (let i = 0; i < 12; i++) { const q = V(Math.cos(i / 12 * TAU) * (r + 1.4 * k), Math.sin(i / 12 * TAU) * (r + 1.4 * k), 0).applyMatrix4(M); if (K.lane(q.x, q.y, q.z) > 8) K.ball(q.x, q.y, q.z, 1.2 * k); } return M;
}
// A soft light round each lamp, always facing you: aW says how strong. put(i, o) places it, o.scale is its size
export function halos(K, key, n, put, color, power = 1) {
  const { THREE } = K, g = new THREE.PlaneGeometry(2, 2), aW = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1); g.setAttribute('aW', aW);
  const m = K.mat('halo-' + key, () => K.gfx.fxMaterial({ name: 'stair-near-halo', attributes: 'in float aW;', varyings: 'float vW;', vertex: 'vW=aW;', uniformsGLSL: 'uniform vec4 uH;', uniforms: { uH: new THREE.Vector4() }, world: 'w=M*vec4(0.,0.,0.,1.); {float z=length(M[0].xyz); vec3 to=normalize(uEye-w.xyz); w.xyz+=(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*position.y)*z+to*z*.34;}', fragment: 'float r=length(vUv-.5)*2.,k=max(0.,1.-r); c=vec4(uH.rgb*(k*k*.55+pow(k,6.)*1.2)*vW*uH.w*smoothstep(1.,6.,vDepth)*exp(-vDepth*.012),0.);' })); m.uniforms.uH.value.set(...color, power);
  const mesh = K.many(g, m, n, put, { fx: true, moves: true }); mesh.aW = aW; return mesh;
}
