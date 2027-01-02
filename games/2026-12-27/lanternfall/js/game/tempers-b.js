// Second natures of the deepest hollows, the other half of tempers.js: CANON (chorus), LIGHTHOUSE (glow-lamp) and UNDERTOW (stillwater).
// Canon: every mark leaves a voice standing where you were; let go and they enter one after another, you first, then your past, from every place you have been.
// Lighthouse: a lamp on the rock grows a lens and sends out a slow beam. It stops on what it finds, and two beams on one machine sing.
// Undertow: time runs backwards inside it. Shots fly home, machines go back the way they came, broken rock closes; what you do in there is done at once, and a little again at the end.
// Asleep, none of this runs: the weapons ask on(id) at the few places where the two natures part.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, want } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), F = v3(), N = v3(), S = v3(), U = v3(), V = v3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
const LIVING = t => t.alive && !/prop|crystal|lamp/.test(t.kind || '') && t.kind !== 'chime', NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26], pitch = n => Math.pow(2, n / 12), SILVER = col(.80, .92, 1), DEEP = col(.10, .30, 1);

// ================================================================ what they are drawn with: one draw call each, and only while there is something to draw
// The stave: the way you flew while you marked, hanging in the air as five fine lines
function staves(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'canon-stave', side: THREE.DoubleSide, attributes: 'in vec4 iA,iB,iT,iS,iU,iV,iC;', varyings: 'vec4 vL;vec4 vC;', head: kit.HEAD,
    vertex: /* glsl */`float t=position.x,y=position.y,t2=t*t,t3=t2*t;vec3 p=iA.xyz*(2.*t3-3.*t2+1.)+iT.xyz*(t3-2.*t2+t)+iB.xyz*(3.*t2-2.*t3)+iS.xyz*(t3-t2),u=normalize(mix(iU.xyz,iV.xyz,t)+1e-5);float at=iV.w+t*distance(iA.xyz,iB.xyz);pos=p+u*(y*iA.w+.18*sin(at*.55-uTime*2.2));nrm=u;vL=vec4(at,y,mix(iB.w,iT.w,t),iU.w);vC=iC;`,
    fragment: /* glsl */`float y=vL.y,u=vL.x,k=vL.z,f=abs(fract(y*2.5+.5)-.5)/2.5,aa=fwidth(y)*.9;float ln=smoothstep(aa+.026,aa*.2,f)*min(1.,.05/(aa+.012));float bar=smoothstep(.10,.0,abs(fract(u/6.)-.5)*6.)*smoothstep(.86,.80,abs(y));float run=pow(.5+.5*cos(u*.42+uTime*5.),14.);vec3 C=mix(vC.rgb,vec3(1.),.30);
c.rgb=(C*ln*(.85+2.3*run)+C*bar*.5+vC.rgb*exp(-y*y*2.5)*(.035+.07*run)+vec3(1.,.93,1.)*vL.w*(ln*4.+.25))*k*vC.a*soft(.4)*smoothstep(3.,11.,vDepth);c.a=ln*.18*sat(k);c.rgb*=exp(-vDepth*uFogD*.4);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.strip(7), mat, 150, [['iA', 4], ['iB', 4], ['iT', 4], ['iS', 4], ['iU', 4], ['iV', 4], ['iC', 4]], kit.gfx.fScene, 7));
  // Points i and i+1 of a path (6 numbers each: place, up). k0, k1 how much of it is there at either end; hot: the front runs through it
  p.put = (q, i, n, w, c, k, k0, k1, hot) => {
    if (p.n >= p.cap) return; const j = p.n++ * 4, [a, b, t, s, u, v, e] = p.d, o = i * 6, z = o + 6, m = i ? o - 6 : o, y = i < n - 2 ? z + 6 : z, f = i ? .5 : 1, g = i < n - 2 ? .5 : 1;
    for (let x = 0; x < 3; x++) { a[j + x] = q[o + x]; b[j + x] = q[z + x]; t[j + x] = (q[z + x] - q[m + x]) * f; s[j + x] = (q[y + x] - q[o + x]) * g; u[j + x] = q[o + 3 + x]; v[j + x] = q[z + 3 + x]; } a[j + 3] = w; b[j + 3] = k0; t[j + 3] = k1; s[j + 3] = 0; u[j + 3] = hot; v[j + 3] = i * STEP; e[j] = c.r; e[j + 1] = c.g; e[j + 2] = c.b; e[j + 3] = k;
  }; return p;
}
// The voices: a string that stands and shakes in as many loops as its place in the scale, with the head of a note on it
function voices(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'canon-voice', attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;vec4 vD;', head: kit.HEAD,
    vertex: 'vec3 to=uEye-iA.xyz;float ds=length(to);to/=max(ds,.01);vec3 r=normalize(cross(vec3(.01,1.,.02),to)),u=cross(to,r);float s=max(iA.w,ds*.022);pos=iA.xyz+(r*position.x*.62+u*position.y)*s;vC=iB;vD=iC;',
    fragment: /* glsl */`vec2 p=vUv*2.-1.;float v=vD.x,m=vD.y,sd=vD.z,y=p.y,x=p.x*.62,s=sin(3.14159*m*(y*.5+.5)),end=smoothstep(1.,.86,abs(y)),am=mix(.13,.52,smoothstep(0.,.25,v))*(1.-smoothstep(.35,1.,v)),aa=fwidth(x);
float x0=s*am*cos(uTime*(17.+m*2.)+sd*9.),e=abs(s)*am;float ln=exp(-pow((x-x0)/(aa+.012),2.)),rim=exp(-pow((abs(x)-e)/(aa+.016),2.)),fill=smoothstep(e+.01,e-.02,abs(x))*smoothstep(.0,.03,e);
vec2 q=mat2(.906,-.423,.423,.906)*vec2(x,y-vD.w);float hd=length(q/vec2(.155,.105)),head=smoothstep(1.,.84,hd)*(.28+.95*smoothstep(.45,.95,hd)),halo=exp(-hd*hd*.8);vec3 C=vC.rgb;float gone=1.-smoothstep(.45,1.,v);
c.rgb=(mix(C,vec3(1.),.65)*ln*(2.2+5.*v)+C*(rim*1.1+fill*.22)+mix(C,vec3(1.),.25+.5*v)*head*(2.1+7.*smoothstep(0.,.1,v))+C*halo*(.30+1.2*v))*end*vC.a*gone;c.a=(head*.55+ln*.2)*sat(vC.a)*gone;c*=soft(.4)*smoothstep(5.,13.,vDepth);c.rgb*=exp(-vDepth*uFogD*.4);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 34, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 8));
  p.put = (o, size, c, k, v, loops, seed, at) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, d] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = size; b[i] = c.r; b[i + 1] = c.g; b[i + 2] = c.b; b[i + 3] = k; d[i] = v; d[i + 1] = loops; d[i + 2] = seed; d[i + 3] = at; }; return p;
}
// The beam of a lighthouse: ribbed by its lens, full of dust, and strung like an instrument while it sings
function beams(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'house-beam', attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vL;vec4 vC;', head: kit.HEAD,
    vertex: 'float t=position.x,y=position.y,L=distance(iA.xyz,iB.xyz);vec3 p=mix(iA.xyz,iB.xyz,t),T=(iB.xyz-iA.xyz)/max(L,.01),e=uEye-p,sd=cross(T,e);sd/=max(length(sd),1e-4);float hw=.20+iA.w*L*t;pos=p+sd*y*hw;vL=vec4(t*L,y,iB.w,L);vC=iC;',
    fragment: /* glsl */`float u=vL.x,y=vL.y,s=max(vL.z,0.),yy=y*y,out_=vL.z<0.?pow(1.-u/vL.w,1.6):smoothstep(vL.w,vL.w-5.,u),near=smoothstep(1.,11.,vDepth);vec3 C=vC.rgb;float rib=.62+.38*cos(y*15.7),edge=exp(-pow((abs(y)-.80)/.07,2.));float dust=vfbm(vec3(vPos*.23+vec3(uTime*.10,-uTime*.16,0.))),mote=pow(vnoise(vPos*3.1+vec3(0.,uTime*.5,uTime*.3)),9.)*14.;
float fall=1./(1.+u*.030),end=1.-soft(1.8);float body=pow(max(1.-yy,0.),1.4)*(.30+1.15*dust*rib);float str=0.;for(int i=0;i<3;i++){float fi=float(i)-1.;str+=exp(-pow((y-fi*.42-sin(u*(.55+.2*float(i))-uTime*(11.+3.*float(i)))*.17*s)/.045,2.));}
c.rgb=(C*body*7.+mix(C,vec3(1.),.35)*edge*.55+C*mote*body*3.+mix(C,vec3(1.),.55)*exp(-u*.35)*exp(-yy*7.)*2.6+mix(C,vec3(1.),.6)*str*s*4.5)*fall*vC.a*near*(1.-.75*end)*out_*smoothstep(1.,.93,abs(y));c.rgb*=exp(-vDepth*uFogD*.5);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.strip(18), mat, 26, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 6));
  p.put = (a, b, spread, c, k, song) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [q, r, s] = p.d; q[i] = a.x; q[i + 1] = a.y; q[i + 2] = a.z; q[i + 3] = spread; r[i] = b.x; r[i + 1] = b.y; r[i + 2] = b.z; r[i + 3] = song; s[i] = c.r; s[i + 1] = c.g; s[i + 2] = c.b; s[i + 3] = k; }; return p;
}
// Where it lands: the picture of the lens, thrown on the rock (0), or the knot of two beams on a machine (1)
function pools(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'house-pool', side: THREE.DoubleSide, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vC;vec4 vD;', head: kit.HEAD,
    vertex: 'vec3 n=iB.xyz;if(iB.w>.5)n=normalize(uEye-iA.xyz);vec3 u=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(n,u);pos=iA.xyz+(u*position.x+v*position.y)*iA.w+n*iD.z;nrm=n;vC=iC;vD=vec4(iD.xy,iB.w,0.);',
    fragment: /* glsl */`vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x),v=vD.x;if(r>1.)discard;vec3 C=vC.rgb;float aa=fwidth(r)+.012;
if(vD.z<.5){float a=an+vD.y,ring=.55+.45*cos(r*r*34.),pet=smoothstep(-.35,.5,cos(a*8.)+.9-r*1.1),core=exp(-r*r*7.);c.rgb=(C*(1.-smoothstep(.55,1.,r))*(.30+.70*ring*pet)*.55+mix(C,vec3(1.),.4)*core*1.6+C*exp(-pow((r-.86)/.035,2.))*.9)*1.7*vC.a;c*=soft(2.6)*smoothstep(.5,4.,vDepth);}
else{float g=0.;for(int i=0;i<2;i++){float s=i==0?1.:-1.,a=an*s+uTime*(1.1+.3*float(i))+vD.y*6.;float seg=smoothstep(.15,.45,abs(sin(a*1.5)));float R=.74+.07*sin(an*(5.+2.*float(i))*s+uTime*6.);g+=smoothstep(aa+.022,0.,abs(r-R))*seg;}float beat=fract(v);g+=exp(-pow((r-beat*.95)/.05,2.))*(1.-beat)*1.6;c.rgb=mix(C,vec3(1.),.30)*g*5.*vC.a;c.a=sat(g*.4)*sat(vC.a);}`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 20, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], kit.gfx.fScene, 8));
  p.put = (kind, o, n, size, c, k, v, turn, off) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, e, d] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = size; b[i] = n.x; b[i + 1] = n.y; b[i + 2] = n.z; b[i + 3] = kind; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; d[i] = v; d[i + 1] = turn; d[i + 2] = off; d[i + 3] = 0; }; return p;
}
// The skin of the undertow: rings that close instead of opening, and seven strokes round the rim that go out against the clock, one a second
function tides(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'undertow', attributes: 'in vec4 iA,iB;', varyings: 'vec4 vS;vec4 vT;', head: /* glsl */`vec3 pole(int i,float sd){float f=float(i);vec3 a=h33(vec3(f*3.1+sd,sd*1.7,f+floor(uTime*.16+f*.37)))-.5;return normalize(a+1e-3);}
float rings(vec3 n,float sd,float t){float h=0.;for(int i=0;i<5;i++){float f=float(i),ph=fract(t*.16+f*.37),d=acos(clamp(dot(n,pole(i,sd)),-1.,1.)),R=(1.-ph)*1.5;h+=(sin((d-R)*34.)*.5+.5)*exp(-pow((d-R)*3.6,2.))*smoothstep(0.,.15,ph)*smoothstep(1.,.80,ph);}return h;}`,
    vertex: 'nrm=position;pos=iA.xyz+position*iA.w;vS=iA;vT=iB;',
    fragment: /* glsl */`vec3 n=normalize(vNrm);bool ins=distance(uEye,vS.xyz)<vS.w;float k=vT.x,sd=vT.y,cl=vT.z,e=.018;vec3 a=normalize(cross(n,vec3(.31,.87,.38))),b=cross(n,a);float h=rings(n,sd,uTime);vec2 g=vec2(rings(normalize(n+a*e),sd,uTime)-h,rings(normalize(n+b*e),sd,uTime)-h)/e*.05;vec3 M=normalize(n-(a*g.x+b*g.y));
float nv=abs(dot(M,V)),fr=pow(1.-nv,ins?2.:2.6),line=1.-soft(1.1);vec3 vn=(viewMatrix*vec4(M,0.)).xyz;vec2 off=vn.xy*(ins?.018:.03+.10*fr)*vec2(uRes.y/uRes.x,1.)*(gl_FrontFacing?1.:-1.);vec3 bg=sceneAt(suv-off);float lum=dot(bg,vec3(.3,.5,.2));
vec3 ink=vec3(.10,.26,.80),sil=vec3(.72,.88,1.);float cov=sat((ins?.10:.40)+.8*fr)*k;c.rgb=mix(bg,lum*vec3(.55,.78,1.35),.72)*cov*.92;c.a=cov;
float an=atan(n.y,n.x)+n.z*2.6,sw=pow(.5+.5*sin(an*7.+acos(clamp(n.z,-1.,1.))*9.+uTime*1.3),12.)*smoothstep(.35,.7,vnoise(n*5.+uTime*.15)); // long threads of current, all drawn one way
c.rgb+=(ink*fr*1.5+sil*pow(h,3.)*(ins?.16:.55)+mix(ink,sil,.4)*sw*(ins?.10:.22)+sil*(line*line*2.2+pow(line,6.)*4.))*k;
if(!ins){vec3 q=(viewMatrix*vec4(n,0.)).xyz;float z=fract(.25-atan(q.y,q.x)/6.28318),s7=z*7.,on=step(floor(s7)+1.,vT.w+1e-3),part=step(floor(s7),vT.w)*step(fract(s7),fract(vT.w));float gap=smoothstep(.5,.42,abs(fract(s7)-.5));float rim=smoothstep(.40,.20,nv);c.rgb+=sil*rim*gap*max(on,part)*1.5*k;}
c.rgb+=sil*cl*(.25+2.5*pow(h,2.)+fr*2.5);c*=smoothstep(.15,1.6,vDepth);`
  }), p = kit.pool(new kit.Pool(kit.G, new THREE.SphereGeometry(1, 64, 40), mat, 2, [['iA', 4], ['iB', 4]], kit.gfx.fScene, 9));
  p.put = (o, R, k, seed, close, left) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = R; b[i] = k; b[i + 1] = seed; b[i + 2] = close; b[i + 3] = left; }; return p;
}
const torus = (R, r, a = 6, b = 26, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc);
// A bull's eye in brass hoops with a hood behind it, looking along +z
const lensShape = () => build([[new THREE.SphereGeometry(.30, 18, 10), MIX.glow, [0, 0, .20], [0, 0, 0], [1, 1, .36]], ...[.40, .53, .66].map((R, i) => [torus(R, .055 - i * .008, 5, 28), MIX.glint, [0, 0, .17 - i * .07]]), [torus(.76, .045, 6, 34), MIX.brass, [0, 0, .02]], [new THREE.SphereGeometry(.74, 20, 8, 0, TAU, 0, H * .92), MIX.dark, [0, 0, .02], [-H, 0, 0], [1, .62, 1]], ...[0, 1, 2, 3].map(i => [new THREE.BoxGeometry(.05, .30, .20), MIX.brass, [Math.sin(i * H + H / 2) * .80, Math.cos(i * H + H / 2) * .80, 0], [0, 0, -(i * H + H / 2)]]), [flat(new THREE.ConeGeometry(.12, .34, 6)), MIX.brass, [0, 0, -.56], [-H, 0, 0]]]);
const rubbleShape = () => { const g = flat(new THREE.IcosahedronGeometry(1, 0)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + .42 * Math.abs(Math.sin(x * 9.1 + y * 5.3 + z * 7.7)); p.setXYZ(i, x * k, y * k * .8, z * k); } return build([[g, MIX.dark]]); };
const STEP = 2.6, MARKS = 40; // metres between two points of the stave, and how many are kept

export function create(kit, T) {
  const { G, gfx, P, W, GLOW, RIB, glow, rib, core, spark, strike, def } = kit, world = G.world, stave = staves(kit), voice = voices(kit), beam = beams(kit), pool = pools(kit), tide = tides(kit), mLens = kit.model(lensShape(), 12), mRubble = kit.model(rubbleShape(), 60), snd = (n, o) => G.audio.play(n, o);

  // ================================================================ CANON
  const BEAT = .15, CC = def('chorus').color, path = { q: new Float32Array(MARKS * 6), n: 0 }, rounds = Array.from({ length: 3 }, () => ({ on: false, t: 0, n: 0, q: new Float32Array(MARKS * 6), m: 0, v: Array.from({ length: 8 }, () => ({ at: v3(), c: col(1, 1, 1), i: 0, seed: 0, sung: false })) })); let round = null, still = 0;
  const point = (o, p, u) => { const q = path.q; let i = path.n; if (i >= MARKS) { q.copyWithin(0, 6); i = MARKS - 1; for (const l of kit.arms.locks) if (l.at) l.on = Math.max(0, l.on - 1); } else path.n++; i *= 6; q[i] = p.x; q[i + 1] = p.y; q[i + 2] = p.z; q[i + 3] = u.x; q[i + 4] = u.y; q[i + 5] = u.z; };
  // A mark is set: a voice stays here. One who does not move leaves them in a row at his side
  T.voice = (l, n) => {
    if (!T.on('chorus')) return; if (!n) { path.n = 0; still = 0; } A.copy(P.pos).addScaledVector(P.up, -.4); const was = n ? kit.arms.locks[n - 1]?.at : null; still = was && A.distanceTo(P.pos) < 9 && was.distanceTo(A) < 1.4 + still * .8 ? still + 1 : 0; if (still) A.addScaledVector(P.right, (still & 1 ? 1 : -1) * (.9 + .7 * still)); if (world.sd(A.x, A.y, A.z) < .8) A.copy(P.pos);
    l.at = v3().copy(A); point(null, P.pos, P.up); l.on = path.n - 1; snd('canon-mark', { gain: .5, rate: pitch(NOTES[n]) });
  };
  // They are let go: number i of n does not sing from the hand but from its own place, and in its turn. You are first, and then it goes back through where you have been
  T.canon = (l, k, i, n) => {
    if (!k.at) return; if (i === 0) { round = rounds.find(r => !r.on) || rounds.reduce((a, b) => a.t > b.t ? a : b); round.on = true; round.t = 0; round.n = n; round.m = path.n; round.q.set(path.q); } const v = round.v[i]; v.at.copy(k.at); v.c.copy(k.c); v.i = k.on; v.seed = k.seed; v.sung = false; l.a.copy(k.at); l.pos.copy(l.a); l.was.copy(l.a); l.age = -(n - 1 - i) * BEAT - .02;
    A.subVectors(l.end, l.a); const L = Math.max(A.length(), .1); A.divideScalar(L); l.T = clamp(L / 80, .32, .85); B.copy(P.up).multiplyScalar(i & 1 ? .8 : -.35).addScaledVector(P.right, i & 1 ? .3 : -.3); B.addScaledVector(A, -B.dot(A)); l.c1.copy(l.a).addScaledVector(A, L * .35).addScaledVector(B, Math.min(9, L * .30)); l.dir.copy(A); l.amp *= .6; return true;
  };
  const far = p => p.distanceToSquared(P.pos) > 49; // nothing bright right on the glass
  function stepCanon(dt) {
    const L = kit.arms.locks, live = L.length && L[0].at; if (live) { if (dt > 0) { const i = (path.n - 1) * 6, q = path.q; if (path.n && (A.set(q[i], q[i + 1], q[i + 2]).distanceToSquared(P.pos) > STEP * STEP)) point(null, P.pos, P.up); }
      const n = path.n; for (let i = Math.max(0, L[0].on); i < n - 1; i++) stave.put(path.q, i, n, 1.25, CC, .75, i === L[0].on ? 0 : 1, 1, 0); for (let i = 0; i < L.length; i++) { const l = L[i]; if (!l.at) continue; const k = smooth(0, 1, l.k); voice.put(l.at, 2.5 * k + .3, l.c, .95 * k, 0, i + 1, l.seed, lerp(-.36, .36, i / 7)); if (i < 6 && far(l.at)) gfx.addLight(l.at, l.c, 18 * k, 9); } }
    for (const r of rounds) {
      if (!r.on) continue; r.t += dt; const end = (r.n - 1) * BEAT + 1.1; if (r.t > end) { r.on = false; continue; } const at = r.t / BEAT, m = Math.min(r.n - 1, Math.floor(at)), a = r.v[r.n - 1 - m].i, b = m < r.n - 1 ? r.v[r.n - 2 - m].i : a - 3, front = lerp(a, b, m < r.n - 1 ? at - m : clamp((r.t - m * BEAT) * 3)); // the stave is used up from your end to the far one
      for (let i = Math.max(0, r.v[0].i); i < r.m - 1; i++) { const x = front - i, k = clamp(x + 1), hot = Math.exp(-x * x * .7); if (k > 0 || hot > .05) stave.put(r.q, i, r.m, 1.25 + .5 * hot, CC, 1, Math.max(k, hot), Math.max(clamp(x), hot), hot * kit.calm()); }
      for (let i = 0; i < r.n; i++) { const v = r.v[i], t = r.t - (r.n - 1 - i) * BEAT; if (t >= 0 && !v.sung) { v.sung = true; const L2 = (r.n - 1 - i); snd('canon-voice', { pos: v.at, gain: .85, rate: pitch(NOTES[i]) }); if (far(v.at)) { spark(GLOW.star, v.at, v.c, 3.4, .2, 1); spark(GLOW.ring, v.at, v.c, 4.2, .42, .9); G.fx.flash?.(v.at, v.c, 130, 18, .3); } if (!L2) P.kick.addScaledVector(P.fwd, -.04); } const u = clamp(t / .75); if (u < 1) voice.put(v.at, 2.5 + 1.6 * smooth(0, .3, u), v.c, 1 + .5 * smooth(0, .1, u) * kit.calm(), u, i + 1, v.seed, lerp(-.36, .36, i / 7)); }
    }
  }

  // ================================================================ LIGHTHOUSE
  const REACH = 64, songs = Array.from({ length: 6 }, () => ({ t: null, n: 0, was: 0, k: 0, tick: 0, hum: 0, age: 0, seed: 0 })); let houseN = 0;
  // How much of its light the lamp keeps for the room round it: the rest goes into the beam
  T.wick = l => l.house && T.on('lamp') ? lerp(105, 64, l.house.k) : 105;
  const LOW = .30, STEEP = 1.25, swing = (h, l, out) => out.copy(l.n).multiplyScalar(Math.sin(h.el)).addScaledVector(h.u, Math.cos(h.a) * Math.cos(h.el)).addScaledVector(h.w, Math.sin(h.a) * Math.cos(h.el));
  function light(l) { // it has just taken hold of the rock: the beam starts the way you are looking
    const h = l.house = { u: v3(), w: v3(), o: v3(), dir: v3(), end: v3(), n: v3(), a: 0, el: .5, side: houseN & 1 ? -1 : 1, note: NOTES[(houseN * 3) % 7], k: 0, t: null, on: false, scan: rnd() * .1, see: 0, lost: 0, L: 1, idle: 0 }; houseN++; h.u.crossVectors(l.n, Math.abs(l.n.y) < .9 ? Y : X).normalize(); h.w.crossVectors(l.n, h.u); A.copy(P.fwd).addScaledVector(l.n, -P.fwd.dot(l.n)); if (A.lengthSq() > .02) h.a = Math.atan2(A.dot(h.w), A.dot(h.u)); swing(h, l, h.dir); snd('lamp-wake', { pos: l.pos, gain: .9, rate: pitch(h.note - 5) }); return h;
  }
  const lit = (h, t) => h.t === t && h.on;
  function look(h, l) { // what the beam has come upon as it goes round (high or low: it tips to it), what you are aiming at, and what another beam already holds
    let best = null, bs = 1e9; for (const t of G.targets) {
      if (!LIVING(t) || t.kind === 'mine' || t.ghost) continue; A.subVectors(t.pos, h.o); const L = A.length(); if (L > REACH + t.radius || L < .5) continue; A.divideScalar(L); if (A.dot(l.n) < -.12) continue; const up = A.dot(l.n), turn = Math.abs(Math.atan2(A.dot(h.w), A.dot(h.u)) - h.a) % TAU, an = Math.min(turn, TAU - turn) * Math.sqrt(Math.max(0, 1 - up * up)); let called = t === W.aimTarget; if (!called) for (const o of W.lamps) if (o !== l && o.house && lit(o.house, t)) { called = true; break; }
      if (!called && an > .13 + t.radius / L || !want(t) && t !== W.aimTarget) continue; const s = an * 20 + L * .2 - (called ? 25 : 0); if (s < bs && world.clear(h.o, B.copy(t.pos).addScaledVector(A, -t.radius * .9), .03)) { bs = s; best = t; } } return best;
  }
  function stepHouses(dt) {
    const on = T.on('lamp'); let lights = 0; for (const s of songs) s.n = 0;
    for (const l of W.lamps) {
      let h = l.house; if (!h) { if (!on || !l.stuck || l.dying) continue; h = light(l); } h.k = damp(h.k, on && l.stuck && !l.dying ? 1 : 0, l.stuck ? 5 : 14, dt); if (h.k < .02 && (!on || !l.stuck)) { l.house = null; continue; }
      A.set(0, .58, 0).applyQuaternion(l.q).add(l.pos); h.o.copy(A).addScaledVector(l.n, .25); if (dt > 0) {
        if (h.t && (!h.t.alive || h.t.ghost)) { h.t = null; h.scan = .1; } if (h.t && (h.see -= dt) <= 0) { h.see = .12; A.subVectors(h.t.pos, h.o); const L = A.length(); if (L > REACH + 6 + h.t.radius || A.dot(l.n) < -.2 * L || !world.clear(h.o, B.copy(h.t.pos).addScaledVector(A, -h.t.radius * .9 / L), .03)) { if ((h.lost += .12) > .5) { h.t = null; h.scan = .5; } } else h.lost = 0; }
        if (!h.t && (h.scan -= dt) <= 0) { h.scan = .1; h.t = look(h, l); if (h.t) { h.lost = 0; h.see = .12; } }
        if (h.t) { D.subVectors(h.t.pos, h.o).normalize(); h.a = Math.atan2(D.dot(h.w), D.dot(h.u)); h.el = clamp(Math.asin(clamp(D.dot(l.n), -1, 1)), LOW, STEEP); } else { h.a += dt * .5 * h.side; h.el = clamp(h.el + (h.L < 13 ? .55 : h.L > 24 ? -.10 : 0) * dt, LOW, STEEP); swing(h, l, D); } // it climbs over what stands in its way, and sinks again beyond
        const an = Math.acos(clamp(D.dot(h.dir), -1, 1)); if (an > 1e-3) { if (an > 3) h.dir.addScaledVector(l.n, .2); h.dir.lerp(D, Math.min(1, (h.t ? 2.6 : 1.6) * dt / an)).normalize(); } h.on = !!h.t && h.lost === 0 && an < .10; const r = world.raycast(h.o, h.dir, REACH + 8, 0), far = r < 0 ? REACH + 8 : r; h.L = damp(h.L, far, h.k < .9 ? 6 : 22, dt); h.hit = r >= 0; if (h.on) h.L = Math.min(far, Math.max(1, h.o.distanceTo(h.t.pos) - h.t.radius * .8));
        if (h.on) { let s = songs.find(q => q.t === h.t) || songs.find(q => !q.t); if (s) { if (!s.t) { s.t = h.t; s.was = 0; s.k = 0; s.tick = 0; s.hum = 0; s.age = 0; s.seed = rnd(); } s.n++; h.song = s; } const t = h.t; if (t.type === 'watcher' && t.state !== 'rest') { t.hop = Math.max(t.hop || 0, .3); t.lit = Math.max(t.lit || 0, .6); } /* in a beam it stands, whether you look or not */ else if (t.scare && t.push) { t.scareT = Math.max(t.scareT, .4); t.scare.copy(h.dir); } } else h.song = null;
      }
      h.end.copy(h.o).addScaledVector(h.dir, h.L); const c = l.color, d = h.o.distanceTo(P.pos), song = h.song && h.song.t ? h.song.k : 0, k = h.k * (l.dying ? clamp(l.dying / .6) : 1); if (d > 170) continue; B.copy(h.o).addScaledVector(h.dir, .35); beam.put(B, h.end, .046, c, k * (.95 + .8 * song), song); C.copy(h.o).addScaledVector(h.dir, -.4); D.copy(h.o).addScaledVector(h.dir, -Math.min(8, 8 * h.k)); if (world.sd(D.x, D.y, D.z) > .2) beam.put(C, D, .05, c, k * .35, -1);
      E.copy(h.dir); S.copy(l.n).addScaledVector(E, -l.n.dot(E)); if (S.lengthSq() < .01) S.copy(h.u); S.normalize(); U.crossVectors(S, E); Q.setFromRotationMatrix(M4.makeBasis(U, S, E)); mLens.put(h.o, Q, 1.5 * k, c, 3.6 + 2 * song); glow.put(GLOW.star, B, B, (1.8 + 1.4 * song) * k, c, .7, .15, h.note / 12);
      if (!h.on && h.hit) { world.normal(h.end, N); pool.put(0, h.end, N, 1.5 + h.L * .05, c, k * 1.25, 0, gfx.time * .4 * h.side, .35); }
      if (lights < 9 && d < 120) { lights++; A.copy(h.end).addScaledVector(h.dir, -1.6); if (!h.on && h.hit) A.addScaledVector(N, 1.2); gfx.addLight(A, c, (95 + 50 * song) * k, 19, false); if (lights < 6 && h.L > 22) gfx.addLight(A.copy(h.o).lerp(h.end, .5), c, 26 * k, 15); } // it leaves light along the walls as it goes round, which is what the long dark remembers
    }
    for (const s of songs) { // two on one: they sing
      const t = s.t; if (!t) continue; if (dt > 0) { if (!t.alive || !s.n) { s.k -= dt * 4; if (s.k <= 0 || !t.alive) { s.t = null; s.k = 0; continue; } } s.k = damp(s.k, s.n > 1 ? 1 : 0, 6, dt); }
      if (s.n > 1) {
        s.age += dt; const c = def('lamp').color; if (s.was < 2) { snd('lamp-cross', { pos: t.pos, gain: 1 }); snd('echo-right', { pos: t.pos, gain: .4, rate: pitch(7) }); spark(GLOW.star, t.pos, c, 3.4 + t.radius, .26, 1.1); spark(GLOW.ring, t.pos, c, t.radius + 4, .5, 1); s.tick = .25; s.hum = .6; }
        if ((s.tick -= dt) <= 0) { s.tick += .25; let from = null; for (const l of W.lamps) if (l.house && lit(l.house, t) && (!from || rnd() < .5)) from = l.house; if (from) { D.copy(from.dir); B.copy(t.pos).addScaledVector(D, -t.radius * .9); strike(t, (s.n > 3 ? 7.5 : s.n > 2 ? 5.5 : 3.2) * (t.boss ? .6 : 1), B, D, 'lamp', true); if (rnd() < .6) G.fx.sparks(B, A.copy(D).negate(), 3, { color: c, speed: 9, spread: 1, life: .6, size: .05 }); } if (!t.alive) { snd('lamp-chord', { pos: t.pos, gain: 1, rate: 1.5 }); s.was = 0; continue; } }
        if ((s.hum -= dt) <= 0) { s.hum += .6; let i = 0; for (const l of W.lamps) if (l.house && lit(l.house, t) && i++ < 3) snd('lamp-chord', { pos: t.pos, gain: .5, rate: pitch(l.house.note) }); }
      } if (dt > 0) s.was = s.n; if (s.k > .03) { const c = def('lamp').color; pool.put(1, t.pos, Y, t.radius * 1.5 + 1.1, c, 1.1 * s.k * (.6 + .4 * kit.calm()), s.age / .6, s.seed, t.radius + .5); gfx.addLight(A.copy(t.pos).addScaledVector(Y, t.radius + .8), c, 90 * s.k, 16); }
    }
  }

  // ================================================================ UNDERTOW
  const SEA = 14, home = [], spareH = [], cuts = Array.from({ length: 20 }, () => ({ t: -99, x: 0, y: 0, z: 0, r: 0, sd: 0, n: v3(), shut: true })), stones = [], ROOTED = /^(stalk|canticle)$/; let cutI = 0, noteT = 0, shutT = 0;
  // What the rock was like before a blast, so that it can be put back. A blast that broke through to another room stays, and all that led up to it: no way is ever closed
  const DEPTHS = [.8, 1.4, 2, 2.7], leave = c => { c.shut = true; for (const o of cuts) if (!o.shut && Math.hypot(o.x - c.x, o.y - c.y, o.z - c.z) < o.r + c.r + 1) leave(o); };
  // Only the blasts of the weapons' own turn: what a chime, a warden or a burrower has opened is not ours to close
  const guns = { on: false }, turnOf = W.update; W.update = dt => { guns.on = true; try { turnOf(dt); } finally { guns.on = false; } };
  const edit = world.edit; world.edit = function (op, heat) { if (guns.on && !op.fill && !op.a && op.r && this.field && T.on('stillwater')) { const c = cuts[cutI++ % cuts.length]; c.t = G.time; c.x = op.x; c.y = op.y; c.z = op.z; c.r = op.r; c.sd = this.sd(op.x, op.y, op.z); this.normal(op, c.n); c.shut = false; for (const d of DEPTHS) { const q = c.sd + op.r * d; if (this.sd(op.x - c.n.x * q, op.y - c.n.y * q, op.z - c.n.z * q) > -.3) { leave(c); break; } } } return edit.call(this, op, heat); };
  // Where each machine has been in the last seconds: 24 places, a fifth of a second apart
  const PAST = 24; function note(dt) { if ((noteT -= dt) > 0) return; noteT = .2; for (const e of G.enemies.list) { if (e.towed > G.time - .3 || ROOTED.test(e.type) || e.ghost) continue; const p = e.past ||= { q: new Float32Array(PAST * 3), n: 0, i: 0, f: 0 }, i = p.i * 3; p.q[i] = e.pos.x; p.q[i + 1] = e.pos.y; p.q[i + 2] = e.pos.z; p.i = (p.i + 1) % PAST; p.n = Math.min(PAST, p.n + 1); p.f = 0; } }
  // The nature of this sea is settled when it opens
  T.tows = () => T.on('stillwater');
  function turn(q, s) { // a shot goes home, its tail before it
    if (home.length >= 80) return; const h = spareH.pop() || { pos: v3(), dir: v3(), to: v3(), c: col(1, 1, 1), t: null }; h.pos.copy(q.pos); h.dir.copy(q.vel).negate().normalize(); const f = q.from; h.t = f && f.alive && f.hit ? f : null; h.to.copy(f?.pos || (f?.isVector3 ? f : q.home)); if (!h.t) { let bd = 15; for (const t of G.targets) if (LIVING(t) && fair(t)) { const d = t.pos.distanceTo(h.to) - t.radius; if (d < bd) { bd = d; h.t = t; } } } h.c.copy(q.color); h.sp = clamp(q.vel.length(), 26, 80) * 1.15; h.dmg = clamp(q.dmg, 3, 16) * 1.6; h.w = q.size; h.age = 0; h.seed = rnd(); h.flat = q.kind === 1; home.push(h); spark(GLOW.ring, q.pos, SILVER, 2.2, .28, .9); if (turnT <= 0) { turnT = .06; snd('undertow-turn', { pos: q.pos, gain: .8, rate: .92 + rnd() * .2 }); }
  }
  let turnT = 0;
  function stepHome(dt) {
    const c = def('stillwater').color; let lights = 0; for (let i = home.length - 1; i >= 0; i--) {
      const h = home[i]; h.age += dt; let dead = h.age > 4, hit = false; if (dt > 0 && !dead) {
        if (h.t && !h.t.alive) h.t = null; if (h.t) h.to.copy(h.t.pos); A.subVectors(h.to, h.pos); const L = A.length(); if (L > .1) { A.divideScalar(L); const an = Math.acos(clamp(A.dot(h.dir), -1, 1)); if (an > .002) h.dir.lerp(A, Math.min(1, 5 * dt / an)).normalize(); } let d = h.sp * dt; if (!h.t && L < d + .5) dead = true; const s = kit.sweep(h.pos, h.dir, d, .35); if (s.t && LIVING(s.t)) { d = s.d; hit = dead = true; } const t = s.t, r = world.raycast(h.pos, h.dir, d, .02); if (r >= 0) { d = r; dead = true; hit = false; } h.pos.addScaledVector(h.dir, d);
        if (hit) { strike(t, h.dmg, h.pos, h.dir, 'stillwater'); G.fx.sparks(h.pos, A.copy(h.dir).negate(), 8, { color: c, speed: 15, spread: .9, life: .45, size: .05 }); spark(GLOW.star, h.pos, SILVER, 2.4, .18, 1.1); }
      }
      if (dead) { if (!hit) { spark(GLOW.ring, h.pos, c, 1.6, .25, .7); } h.t = null; spareH.push(h); home[i] = home[home.length - 1]; home.pop(); continue; }
      const T0 = Math.min(1, h.age * 6 + .3), L = (h.flat ? 6.5 : 4.5) * T0; A.copy(h.pos).addScaledVector(h.dir, L); glow.put(GLOW.bolt, A, h.pos, h.w * 1.25 + .22, SILVER, 1); glow.put(GLOW.flame, B.copy(h.pos).addScaledVector(h.dir, L * 1.5), h.pos, h.w * 1.7 + .2, h.c, .8, 0, h.seed); core.put(0, C.copy(h.pos).addScaledVector(h.dir, .5), D.copy(h.dir).negate(), .7, .12, c, 1); if (lights++ < 6) gfx.addLight(h.pos, c, 34, 13);
    }
  }
  const crowded = (c, x, y, z, R) => { A.set(x, y, z); if (P.pos.distanceTo(A) < R + 5 || A.addScaledVector(P.vel, -.4).distanceTo(P.pos) < R + 4) return true; A.set(x, y, z); for (const t of G.targets) if (t.alive && t.pos.distanceTo(A) < R + t.radius + 1) return true; for (const l of W.lamps) if (l.pos.distanceTo(A) < R + .5) return true; for (const p of G.pickups.list) if (p.pos.distanceTo(A) < R + 1) return true; return false; };
  // Rock closes: first the pieces come flying back, then it is whole
  function mend(s, dt) {
    if ((shutT -= dt) > 0) return; let best = null; for (const c of cuts) if (!c.shut && G.time - c.t < 90 && G.time > c.t && Math.hypot(c.x - s.pos.x, c.y - s.pos.y, c.z - s.pos.z) < SEA + 1 && (!best || c.t > best.t)) best = c; if (!best) return; shutT = .12; const c = best, R = Math.min(12, c.r * 1.35), in_ = R + c.sd - c.r * .16, x = c.x - c.n.x * in_, y = c.y - c.n.y * in_, z = c.z - c.n.z * in_; if (crowded(c, x, y, z, R)) { shutT = .4; const t = c.t; c.t = Math.min(t, s.born - 1); return; } c.shut = true; // the last blast first
    const n = Math.round(clamp(c.r * 2.2, 5, 16)); for (let i = 0; i < n && stones.length < 60; i++) { D.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().addScaledVector(c.n, .35).normalize(); const o = { p: v3().set(c.x, c.y, c.z).addScaledVector(D, c.r * .75), v: v3().copy(c.n).multiplyScalar(9 + 12 * rnd()).addScaledVector(D, 8 + 6 * rnd()), t: 0, T: .55 + .35 * rnd(), s: c.r * (.07 + .12 * rnd()) + .12, ax: v3().set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), last: i === 0 ? { x, y, z, R, c } : null }; if (o.last) o.T = .92; stones.push(o); } snd('undertow-mend', { pos: c, gain: clamp(.4 + c.r * .06, .4, 1), rate: clamp(1.25 - c.r * .05, .7, 1.1) });
  }
  function stepStones(dt) {
    const c = def('stillwater').color; for (let i = stones.length - 1; i >= 0; i--) { const o = stones[i]; o.t += dt; const back = Math.max(0, o.T - o.t); if (back <= 0) { stones.splice(i, 1); const f = o.last; if (f) { if (crowded(f.c, f.x, f.y, f.z, f.R)) { f.c.shut = false; f.c.t = G.time - 60; } else { world.edit({ x: f.x, y: f.y, z: f.z, r: f.R, rough: .07, fill: 1, cut: 0 }, 0); for (const q of world.scars) if (Math.hypot(q.x - f.c.x, q.y - f.c.y, q.z - f.c.z) < 1) q.heat *= .15; /* cut 0: old rock, not new crystal */ B.set(f.c.x, f.c.y, f.c.z).addScaledVector(f.c.n, .6 - f.c.sd); spark(GLOW.ring, B, c, f.c.r * 1.5, .5, 1); G.fx.ring?.(B, f.c.n, c, f.c.r * 1.3, .5); G.fx.flash?.(B, c, 120, 16, .3); } } continue; }
      const f = back; A.copy(o.p).addScaledVector(o.v, f); A.y -= 8 * f * f; if (world.sd(A.x, A.y, A.z) < -.3 && f > .3) A.copy(o.p).addScaledVector(o.v, .2); Q.setFromAxisAngle(o.ax, f * 9); mRubble.put(A, Q, o.s * Math.min(1, o.t * 6), c, .5); if (i % 2 === 0) { B.copy(o.p).addScaledVector(o.v, Math.max(0, f - .12)); glow.put(GLOW.flame, B, A, o.s * 1.2, c, .5, 0, o.s); } }
  }
  // Once a frame for all open waters
  T.tow = (seas, dt) => {
    let any = null; for (const s of seas) if (s.back) { any = s; s.born ??= G.time; if (s.drops.length) s.drops.length = 0; } if (!any) return; const c = def('stillwater').color, calm = kit.calm(), wet = p => { for (const s of seas) if (s.back && p.distanceToSquared(s.pos) < s.R * s.R) return s; return null; };
    if (dt > 0) {
      kit.eachShot(q => { const s = wet(q.pos); if (!s) return false; if (q.kind < 2) { turn(q, s); return true; } if (q.kind === 2) { if (q.tow !== q.seed) { q.tow = q.seed; q.hitDone = true; q.vel.negate(); q.grow = -Math.max(5, Math.abs(q.grow)); } if (q.R < .5) return true; } else { q.fuse = 0; q.age = Math.min(q.age, .5); A.subVectors(q.home, q.pos); const L = A.length(); if (L > 1.5) q.vel.copy(A).multiplyScalar(13 / L); else q.vel.multiplyScalar(.9); } return false; });
      for (const e of G.enemies.list) { // back the way they came; and when that is spent, home
        if (e.ghost || ROOTED.test(e.type) || e.state === 'latch') continue; const s = wet(e.pos); if (!s) continue; e.towed = G.time; const p = e.past; A.set(0, 0, 0); if (p && p.n > 0) { let i = (p.i + PAST - 1) % PAST; p.f += dt; B.set(p.q[i * 3], p.q[i * 3 + 1], p.q[i * 3 + 2]); A.subVectors(B, e.pos); const L = A.length(), left = Math.max(.2 - p.f, dt); if (L > 14) A.multiplyScalar(14 / L); A.divideScalar(left).clampLength(0, 34); if (p.f >= .2 - 1e-4 || L < .3) { p.i = i; p.n--; p.f = 0; } }
        else if (e.home && e.T.speed > 0) { A.subVectors(e.home, e.pos); const L = A.length(); if (L > 4 && world.clear(e.pos, e.home, e.r * .5)) A.multiplyScalar(Math.min(8, L) / L); else A.set(0, 0, 0); } if (A.lengthSq() < .04) { e.vel.multiplyScalar(Math.exp(-6 * dt)); continue; } e.vel.copy(A); e.pos.addScaledVector(A, dt * .8); world.collide(e.pos, e.r * .82, N); if (A.lengthSq() > 9) { B.copy(e.pos).addScaledVector(A, .22); glow.put(GLOW.flame, B, e.pos, e.r * 1.1, c, .7, 0, e.seed); }
      } mend(any, dt);
    }
    for (const s of seas) if (s.back) {
      const left = 7 - s.t, close = smooth(.75, 0, left), g = clamp(s.R / SEA); tide.put(s.pos, s.R, smooth(0, .25, s.t), s.seed, close * calm, clamp(left, 0, 6.999)); // rain that rises, and lines that all run in towards the middle
      for (let j = 0; j < 40; j++) { const f = (s.t * (.20 + (j % 5) * .035) + j * .618) % 1, a0 = j * 2.39996 + s.seed, tilt = ((j * .37) % 1 - .5) * 1.7; for (let e = 0; e < 2; e++) { const q = clamp(f + e * .05), R = s.R * .93 * Math.pow(1 - q, .7), a = a0 - 2.2 * q * q - q; (e ? B : A).set(Math.cos(a) * R, tilt * R * .75 + 2.4 * q, Math.sin(a) * R).add(s.pos); } glow.put(GLOW.bolt, B, A, .10 + .05 * (j % 3), j % 4 ? c : SILVER, .9 * Math.sin(f * Math.PI) * g); }
      for (let j = 0; j < 18; j++) { const u = (s.t * .16 + j * .383) % 1, a = j * 2.39996, R = s.R * .8 * Math.sqrt((j + .5) / 18), hh = Math.sqrt(Math.max(0, s.R * s.R * .9 - R * R)); A.set(s.pos.x + Math.cos(a) * R, s.pos.y + (u * 2 - 1) * hh, s.pos.z + Math.sin(a) * R); core.put(1, A, Y, .20 * g, .05 * g, SILVER, 1); glow.put(GLOW.bolt, B.copy(A).addScaledVector(Y, 1.1), A, .07, SILVER, .7 * g); }
      gfx.addLight(A.copy(s.pos).addScaledVector(Y, s.R * .5), DEEP, 45 * g, SEA * 1.6);
    }
  };

  // ---------------------------------------------------------------- every frame, between levels
  return {
    step(dt) { turnT -= dt; stepCanon(dt); stepHouses(dt); if (dt > 0 && T.on('stillwater') && def('stillwater').unlocked) note(dt); stepHome(dt); stepStones(dt); },
    clear() { path.n = 0; round = null; still = 0; for (const r of rounds) r.on = false; for (const s of songs) { s.t = null; s.n = s.was = s.k = 0; } houseN = 0; for (const h of home) { h.t = null; spareH.push(h); } home.length = stones.length = 0; for (const c of cuts) c.shut = true; noteT = shutT = turnT = 0; },
    live: { rounds, songs, home, stones, cuts, path, guns } // for tests
  };
}
