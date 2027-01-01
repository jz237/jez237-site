// The Grove: young mountain firs that have come up through the varnish, and what one day would have been another cello.
// Places from trees() in land/string.js: [x, z, height, y of the root], 62 of them, 30 on low; each has the thin capsule that ship and shots meet, and crowns() of them is what the rule knows of their shade.
//   string-grove-bough.js   one bough, needle by needle, as a picture · string-grove-root.js   how they have split the wood · string-grove-air.js   light between the trunks, dust in it, and by night the fireflies
// One shape for all; which boughs a tree has lost, how long the others are, how it leans and where its crown begins, the vertex shader reckons from the place it stands on, and on the side the wind comes from they are short and white with dust. Two such shapes, near and far, that melt into each other.
// Bounds: x -118..-19, z -134..4, to y 47
import { THREE, M, counted, offer, casts, hash, TAU, lerp } from './string-kit.js'; import { trees, crowns } from '../land/string.js'; import { boughs } from './string-grove-bough.js'; import { roots } from './string-grove-root.js'; import { air } from './string-grove-air.js';
// All measures in heights of the tree. aB: where on the trunk a bough is fixed, which way it goes, its number, how far along it this point lies · color.r: 0 trunk 1 bough 2 a dead twig · uv: into the picture of the bough
function fir(near) {
  const p = [], n = [], u = [], c = [], b = [], ix = [], pt = (x, y, z, N, U, V, kind, at) => { const l = Math.hypot(...N) || 1; p.push(x, y, z); n.push(N[0] / l, N[1] / l, N[2] / l); u.push(U, V); c.push(kind, 0, 0); b.push(...at); return p.length / 3 - 1; };
  // the trunk: a foot that spreads, then nearly straight
  const T = near ? [[-.015, .0235], [.012, .0155], [.06, .0125], [.30, .0095], [.62, .0052], [.99, .0012]] : [[-.015, .021], [.15, .0118], [.55, .0062], [.99, .0014]], S = near ? 6 : 3; T.forEach(([y, r], j) => { for (let i = 0; i <= S; i++) { const a = i / S * TAU, q = r * (j < 2 && near ? 1 + .30 * Math.cos(a * 3 + 1) * (1 - j * .6) : 1), k = pt(Math.cos(a) * q, y, Math.sin(a) * q, [Math.cos(a), .1, Math.sin(a)], i / S, y, 0, [y, a, 0, 0]); if (j && i) ix.push(k - S - 2, k - 1, k - S - 1, k - S - 1, k - 1, k); } });
  // a bough: down its middle a ridge that bows under its own weight and lifts its tip again, and to both sides twigs that hang like a curtain, or from beside the tree one would see it edge on
  const bough = (y, a, L, rise, sag, seg, id, thin, wide = .43, fold = .86) => {
    const C = Math.cos(a), Z = Math.sin(a), at = t => { const o = L * t * (1 - .10 * sag * t), h = L * (rise * t - sag * t * t + .55 * sag * t ** 4); return [o, h]; }, rows = [];
    for (let j = 0; j <= seg; j++) { const t = j / seg, [o, h] = at(t), [o2, h2] = at(Math.min(1, t + .05)), [o1, h1] = at(Math.max(0, t - .05)), sl = (h2 - h1) / Math.max(1e-4, o2 - o1), w = L * wide, f = fold * (1 - .45 * t), row = []; for (const s of near || seg > 1 ? [-1, 0, 1] : [-1, 0, 1]) { const e = Math.cos(f) * w * s, d = Math.sin(f) * w * Math.abs(s), nx = -sl * .55 + .35, k = pt(C * o - Z * e, y + h - d, Z * o + C * e, [C * nx - Z * s * .75, 1, Z * nx + C * s * .75], .012 + t * .976, (thin ? .75 : .25) + s * .235, 1, [y, a, id, t]); row.push(k); } rows.push(row); }
    for (let j = 0; j < seg; j++) for (let i = 0; i < 2; i++) { const q = rows[j], r = rows[j + 1]; ix.push(q[i], q[i + 1], r[i], r[i], q[i + 1], r[i + 1]); }
  };
  // whorl over whorl, closer toward the top. Below, the boughs hang; in the middle they lie; above they reach up
  const W = near ? 13 : 9; let id = 1; for (let w = 0; w < W; w++) { const f = (w + .15) / W, y = .085 + .84 * f ** .93, k = near ? (f < .7 ? 6 : 5) : f < .7 ? 5 : 4, L = (.215 * (1 - f) ** .56 + .010) * (near ? 1 : 1.14); for (let i = 0; i < k; i++) { const h1 = hash(w * 13 + i, 1), h2 = hash(w * 13 + i, 2), a = (i + .55 * h1 + (w % 2) * .5) / k * TAU + w * .7, up = lerp(-.20, .75, f ** 1.6) + .16 * (h2 - .5); bough(y + (h1 - .5) * .055, a, L * lerp(.90, 1.16, h2), up, lerp(.62, .10, f), near ? (f < .5 ? 2 : 1) : 1, id++, f < .5 ? h1 > .66 : false, (near ? .44 : .40) + .16 * f, lerp(.98, .66, f)); } }
  // the leader, this year's: a few twigs that stand
  for (let i = 0; i < (near ? 4 : 2); i++) bough(.925 + (i % 2) * .025, i * 1.9 + .4, .032, 1.5, .1, 1, id++, false, .5, .6);
  if (near) for (let i = 0; i < 7; i++) { // dead twigs low on the trunk, where no light comes any more
    const y = .025 + .012 * i + .02 * hash(i, 4), a = i * 2.4 + hash(i, 5), l = .018 + .045 * hash(i, 6) ** 1.5, C = Math.cos(a), Z = Math.sin(a), d = -.25 * l, e = [0, 1, 2].map(q => { const g = q / 3 * TAU, r = .0017; return pt(C * .010 - Z * Math.cos(g) * r, y + Math.sin(g) * r, Z * .010 + C * Math.cos(g) * r, [-Z * Math.cos(g), Math.sin(g), C * Math.cos(g)], 0, y, 2, [y, a, 0, 0]); }), t = pt(C * (.010 + l), y + d, Z * (.010 + l), [C, .3, Z], 1, y, 2, [y, a, 0, 1]); for (let q = 0; q < 3; q++) ix.push(e[q], t, e[(q + 1) % 3]); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3], ['aB', b, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(ix); return g;
}
const WIND = '(.3746,-.9272)'; // the way the wind goes, and the light
const SHAPE = /* glsl */`
bool sunSees=projectionMatrix[3][3]>.5; /* the picture that the sun takes (outdoors-map.js) looks straight along, not from a point */ vec3 root=M[3].xyz;float tall=length(M[1].xyz),se=vSeed,ds=distance(root.xz,uEye.xz);
vMelt=sunSees?1.:smoothstep(uMelt.x,uMelt.y,ds); /* bough by bough one shape draws in and the other puts out */vK=vec4(color.r,aB.w,0.,sunSees?1.:0.);float stout=mix(.84,1.16,h11(se*71.3)),bare=.20*h11(se*23.7)*h11(se*51.1);
if(color.r>.5&&color.r<1.5){float q=h11(aB.z*9.17+se*157.),q2=h11(aB.z*3.71+se*313.);vec2 wd=normalize((M*vec4(cos(aB.y),0.,sin(aB.y),0.)).xz);float lee=dot(wd,vec2${WIND});
 float k=stout*mix(.66,1.24,q)*(1.+.15*lee);if(q2<.075)k*=.30; /* snapped off by some winter */ k*=smoothstep(bare+.055,bare+.085,aB.x);
#ifdef NEAR
 k*=1.-smoothstep(q,q+.3,vMelt*1.3);
#else
 k*=smoothstep(q,q+.3,vMelt*1.3);
#endif

 vec3 r=pos-vec3(0.,aB.x,0.);float o=length(r.xz);r*=k;r.y-=o*o*(1.9*(q2-.35))*k;pos=vec3(0.,aB.x,0.)+r;vK.z=lee;}

#ifdef NEAR
if(color.r<.5&&vMelt>.5)pos*=0.;
#else
if(color.r<.5&&vMelt<=.5)pos*=0.;
#endif
if(color.r<.5&&sunSees)pos.xz*=1.+smoothstep(.10,.16,pos.y)*(1.-pos.y)*4.6; /* what hangs close about the trunk lets no light through: the rule says so (crowns), and so does the shadow */
{float h=max(pos.y,0.);pos.x+=(h11(se*91.)-.5)*.05*sin(h*3.6);pos.z+=(h11(se*37.)-.5)*.05*sin(h*3.1);
 if(!sunSees){float t=uTime*uCalm,a=t*(.72+.25*se)+se*40.;vec2 s=vec2(sin(a),cos(a*.83+1.))*h*h*.0105;float e=step(.5,color.r)*aB.w;s+=vec2(sin(t*2.1+aB.y*5.+se*9.),cos(t*1.7+aB.z*3.))*.0016*e;pos.xz+=s;pos.y+=.0030*e*sin(t*1.55+aB.z*4.+a);}}
vH=pos.y;`;
const LOOK = /* glsl */`
vec3 up=vec3(0.,1.,0.),wd=vec3(${WIND.slice(1, -1).replace(',', ',0.,')});float tone=h11(vSeed*77.);
if(vK.x>.5&&vK.x<1.5){
 vec4 b=texture(tBough,vUv);float cut=.5;
#ifdef NEAR
 {vec2 q=vUv*vec2(150.,330.);float big=smoothstep(.45,.12,fwidth(q.x)+fwidth(q.y)); /* right before the eye the needles come one by one */ if(big>0.){float e=vnoise(vec3(q.x+abs(fract(vUv.y*2.)-.5)*90.,q.y*.55,3.))-.5;b.a+=e*1.1*big*step(.2,b.a);b.r=sat(b.r+e*.9*big);}
 cut=.5+.62*smoothstep(4.2,2.7,vDepth);b.a=min(b.a,1.); /* the last metre and a half before the glass its needles draw in, and from three metres on it is not there: it does not blind the one who flies through it */}
#endif
 float a=(b.a-cut)/max(fwidth(b.a)*1.2,.02)+.5;if(a<.5)discard;
 // how deep inside the crown this lies: by the trunk it is nearly night
 float deep=smoothstep(.05,.62,vK.y),y=b.g*(.35+.65*vK.y);
 vec3 old=mix(vec3(.018,.044,.030),vec3(.030,.068,.042),tone),mid=mix(vec3(.050,.092,.046),vec3(.072,.106,.042),tone),tip=mix(vec3(.185,.270,.090),vec3(.250,.290,.095),tone);
 vec3 c=mix(old,mid,b.r);c=mix(c,tip,smoothstep(.22,.95,y)*.85);if(b.g<.02&&b.r<.30)c=mix(vec3(.050,.030,.020),vec3(.11,.070,.046),b.r*3.);c*=(.55+.75*b.r)*mix(.42,1.,deep);
 // the needles turn each its own way; and light goes through a bough: seen against the sun it is lit from behind
 vec3 n=normalize(s.normal*.75+up*.30+vS*(b.b-.5)*1.7);float through=sat(dot(-V,uSunD)*.5+.5);n=normalize(mix(n,uSunD,(.20+.45*through)*(.35+.65*sat(y*1.3+.2))));
 {float bk=through*through*(.25+.75*sat(y*1.6));c=mix(c,c*vec3(2.4,2.2,1.1)+tip*vec3(.75,.62,.30),bk);}
 // dust, as snow lies: on what looks up, on the side the wind comes from, in clumps
 float w=sat(-vK.z*.65+.42)*sat(vN.y*1.3+.1),cl=vnoise(vPos*1.15)*.6+vnoise(vPos*3.7)*.4,d=smoothstep(.80,1.02,w*.42+cl*.76+b.r*.22)*.58*(1.-.7*through*through);c=mix(c,vec3(.60,.54,.45)*(.55+.5*b.r),d);
 s.albedo=c;s.rough=.88;s.sss=mix(.75,.45,d);s.normal=n;
}else{ // bark: grey scales over red
 vec2 q=vec2(vUv.x*6.2832,vPos.y);float f=vnoise(vec3(cos(q.x)*2.2,vPos.y*2.6,sin(q.x)*2.2)+vSeed*30.),g=vnoise(vec3(cos(q.x)*5.,vPos.y*9.,sin(q.x)*5.)),cr=smoothstep(.40,.62,f*.6+g*.4);
 vec3 c=mix(vec3(.070,.036,.024),vec3(.205,.150,.118),cr)*(.72+.5*g);if(vK.x>1.5)c=vec3(.15,.125,.105)*(.6+.6*g);float d=smoothstep(.35,.8,sat(-dot(s.normal,wd))*.8+f*.4-.1)*.45;c=mix(c,vec3(.60,.54,.46),d*smoothstep(.10,.0,vH));
 s.albedo=c;s.rough=.92;s.normal=normalize(s.normal+(vec3(f,g,vnoise(vPos*6.))-.5)*.8*smoothstep(90.,20.,vDepth));}`;
export const grove = counted('string-grove', [4, 24500], (K, o) => {
  const { G, gfx } = K, low = gfx.quality === 'low', T = trees().slice(0, low ? 30 : 62).map(t => [...t]), U = G.open?.passes?.U, sunD = U?.uSunD || { value: new THREE.Vector3(0, 1, 0) }, melt = { value: low ? new THREE.Vector2(22, 34) : new THREE.Vector2(20, 33) }, calm = { value: G.save?.settings?.reducedMotion ? .4 : 1 };
  const mat = near => K.mat(near ? 'fir-near' : 'fir-far', () => gfx.gMaterial({ name: near ? 'string-fir-near' : 'string-fir', side: THREE.DoubleSide, defines: { HAS_COLOR: 1, ...(near && { NEAR: 1 }) }, attributes: 'in vec4 aB;', varyings: 'vec4 vK; vec3 vS; vec3 vN; float vMelt; float vH', uniforms: { tBough: { value: boughs() }, uSunD: sunD, uMelt: melt, uCalm: calm }, uniformsGLSL: 'uniform sampler2D tBough; uniform vec3 uSunD; uniform vec2 uMelt; uniform float uCalm;', vertex: SHAPE, world: 'vS=normalize(mat3(M)*vec3(-sin(aB.y),0.,cos(aB.y)));vN=normalize(mat3(M)*nrm);', surface: LOOK }));
  // how each stands: turned, a little aslant with the wind, no two alike
  const place = (i, d) => { const [x, z, h, y] = T[i]; d.position.set(x - K.at.x, y - .3 - K.at.y, z - K.at.z); d.rotation.set((hash(i) - .5) * .05 - .022, hash(i, 2) * TAU, (hash(i, 3) - .5) * .05 - .010, 'XZY'); d.scale.set(h, h * 1.05, h); };
  const set = (geo, near) => { const m = K.many(geo, mat(near), T.length, place, { keep: true, moves: true }); m.all = m.instanceMatrix.array.slice(); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; };
  const far = casts(K, set(fir(false), false), crowns(T)), near = set(fir(true), true), C = new THREE.Vector3(), F = new THREE.Vector3(); let nA = -1; near.count = Math.min(T.length, low ? 8 : 14); far.count = Math.min(T.length, 50); // what is drawn of them at most, more or less
  // Which are sent to the card: the near shape within the melting, the far shape beyond its beginning, and none behind the eye
  const sort = () => {
    const c = gfx.camera, e = c.position; c.getWorldDirection(F); let a = 0, b = 0; const A = near.instanceMatrix, B = far.instanceMatrix; for (let i = 0; i < T.length; i++) { const t = T[i]; C.set(t[0] - e.x, t[3] + t[2] * .5 - e.y, t[1] - e.z); const f = C.dot(F), d = Math.hypot(C.x, C.z), r = t[2] * .62; if (f < -r || C.length() > r + 8 && f < C.length() * .38 - r - 4) continue; if (d < melt.value.y + 1) { for (let q = 0, s = a * 16; q < 16; q++) A.array[s + q] = near.all[i * 16 + q]; a++; } if (d > melt.value.x - 1) { for (let q = 0, s = b * 16; q < 16; q++) B.array[s + q] = far.all[i * 16 + q]; b++; } }
    near.count = a; far.count = b; near.visible = a > 0; far.visible = b > 0; for (const [m, n] of [[A, a], [B, b]]) if (n) m.needsUpdate = true; nA = a;
  };
  gfx.preRender.push(sort); // of the 62 near shapes never more than some twenty are drawn, of the far ones what is left
  const posts = T.map(([x, z, h, y]) => K.post([x - K.at.x, y - K.at.y, z - K.at.z], [x - K.at.x, y + h * .86 - K.at.y, z - K.at.z], .95, .35));
  // Somebody has blown the wood away under one: it goes down after it, and stands aslant in the hole
  const torn = roots(K, T, low), sunk = [], Q = new THREE.Matrix4(), W = new THREE.Matrix4(), X = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0); let scan = 0;
  const settle = dt => {
    const i = scan = (scan + 1) % T.length, t = T[i]; if (G.world.sd(t[0], t[3] - .9, t[1]) > .15 && Math.abs(t[0] - gfx.camera.position.x) < 160) { const h = .6 + G.world.raycast(X.set(t[0], t[3] - .9, t[1]), down, 14); if (h > .7) { sunk.push({ i, d: h, t: 0, a: hash(i, 71) * TAU, was: 0 }); t[3] -= h; torn(i); posts[i].a.y -= h; posts[i].b.y -= h; } }
    for (let j = sunk.length - 1; j >= 0; j--) { const q = sunk[j], t = T[q.i]; q.t = Math.min(1, q.t + dt * .8); const e = q.t * q.t, k = e - q.was; q.was = e; X.set(Math.cos(q.a), 0, Math.sin(q.a)); Q.makeRotationAxis(X, .16 * k); for (const m of [near, far]) { W.fromArray(m.all, q.i * 16); const x = W.elements[12], y = W.elements[13], z = W.elements[14]; W.setPosition(0, 0, 0).premultiply(Q).setPosition(x, y - q.d * k, z); W.toArray(m.all, q.i * 16); } if (q.t >= 1) sunk.splice(j, 1); void t; }
  };
  // The boughs are soft, and they fend off: whoever drives at a trunk is turned aside before he strikes it
  const fend = dt => { const P = G.player, p = P?.pos, v = P?.vel; if (!v || !P.alive) return; for (let i = 0; i < T.length; i++) { const t = T[i], x = p.x - t[0], z = p.z - t[1]; if (x > 6 || x < -6 || z > 6 || z < -6 || p.y < t[3] - 1 || p.y > t[3] + t[2] * .9) continue; const d = Math.hypot(x, z) || 1e-3, gap = d - 1.7 - (.95 - .6 * Math.max(0, (p.y - t[3]) / (t[2] * .86))); if (gap > 2.8) continue; const k = Math.min(1, 1 - gap / 2.8), nx = x / d, nz = z / d, a = v.x * nx + v.z * nz, e = 135 * k * k * (G.pace?.cruise || 1) * dt + (a < 0 ? -a * Math.min(1, dt * 12 * k) : 0); v.x += nx * e; v.z += nz * e; } };
  const A = air(K, T, low), off = offer(K, o.use, { trees: T, get near() { return nA; }, sunk });
  return { update(dt) { A.update(dt); settle(dt); fend(dt); }, dispose() { const i = gfx.preRender.indexOf(sort); if (i >= 0) gfx.preRender.splice(i, 1); A.dispose(); off(); } };
});
void M;
