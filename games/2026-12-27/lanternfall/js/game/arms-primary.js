// Second voices of the lamp guns. TIDEBOW: draw, breathe, let go. HALO: three ring blades that come home. KINDLE: liquid light that
// sticks and burns. CHORUS: paint them all, then strike one chord. Each keeps its own live things; drawing is immediate, like weapons.js.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, spare as leave, want } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), FWD = new THREE.Vector3(0, 0, -1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), S = v3(), U = v3(), W2 = v3(), M = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
export const defs = [
  { id: 'tidebow', name: 'Tidebow', short: 'TDB', speed: 300, color: col(.24, 1, .66), cost: 0 }, { id: 'halo', name: 'Halo', short: 'HLO', speed: 66, color: col(.78, 1, .30), cost: 0 },
  { id: 'kindle', name: 'Kindle', short: 'KND', speed: 50, color: col(1, .70, .20), cost: 12 }, { id: 'chorus', name: 'Chorus', short: 'CHO', color: col(.88, .46, 1), cost: 0 }];
const HINT = { tidebow: ['Hold to draw the bow', 'Let go just as the ring closes for a perfect shot.'], halo: ['Three blades, and they come back', 'Catch them to get most of your light back. Press again when all are out to call them home.'], kindle: ['Liquid light', 'It sticks and burns, through armour too. Pour enough on one machine and it bursts.'], chorus: ['Hold and sweep to mark up to eight', 'Let go to strike. The chord is stronger when every mark is a different machine.'] };
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16], pitch = n => Math.pow(2, n / 12), DECOR = /prop|crystal|lamp/, LIVING = t => t.alive && !DECOR.test(t.kind || '') && t.kind !== 'chime';

// ---------------------------------------------------------------- the relics as they lie in their caches (pickups.js draws them)
const torus = (R, r, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc), cone = (r, h, n = 6) => flat(new THREE.ConeGeometry(r, h, n)), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));
export const relics = {
  // a strung bow with a spear of light laid across it
  tidebow: () => build([[torus(.86, .06, 6, 26, 2.3), MIX.brass, [-.42, 0, 0], [0, 0, -1.15]], [torus(.86, .024, 5, 26, 2.3), MIX.glow, [-.36, 0, .05], [0, 0, -1.15]], [cyl(.012, .012, 1.56, 5), MIX.glow, [-.07, 0, 0]], [cyl(.035, .035, 1.5, 6), MIX.glint, [.16, 0, 0], [0, 0, H]], [cone(.12, .42, 4), MIX.glow, [1.0, 0, 0], [0, 0, -H]], [ico(.11), MIX.brass, [.44, 0, 0]], [cone(.09, .24, 5), MIX.steel, [-.10, .84, 0], [0, 0, .5]], [cone(.09, .24, 5), MIX.steel, [-.10, -.84, 0], [0, 0, 2.64]]]),
  // three rings through each other, each with its own teeth
  halo: () => build([0, 1, 2].flatMap(i => { const r = [i * 1.05, i * TAU / 3, 0], q = new THREE.Euler(...r); return [[torus(.74 - i * .13, .035, 6, 36), i === 1 ? MIX.glint : MIX.brass, [0, 0, 0], r], [torus(.79 - i * .13, .016, 5, 36), MIX.glow, [0, 0, 0], r], ...around(5, a => [ico(.07), MIX.glow, new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(.80 - i * .13).applyEuler(q).toArray()])]; })),
  // a ladle of brass brimming with it
  kindle: () => build([[new THREE.SphereGeometry(.56, 18, 9, 0, TAU, H, H), MIX.brass, [0, .06, 0]], [torus(.56, .05, 6, 30), MIX.brass, [0, .06, 0], [H, 0, 0]], [ico(.50, 2), MIX.glow, [0, .06, 0], [0, 0, 0], [1, .46, 1]], [ico(.20, 1), MIX.glow, [.12, .52, .05]], [ico(.12, 1), MIX.glow, [-.13, .74, -.04]], [ico(.07, 1), MIX.glow, [.04, .96, 0]], [cone(.16, .34, 7), MIX.dark, [0, -.66, 0], [Math.PI, 0, 0]], ...around(3, a => [box(.07, .62, .07), MIX.steel, [Math.sin(a) * .62, .02, Math.cos(a) * .62], [0, a, 0]])]),
  // a small harp of eight strings
  chorus: () => build([[torus(.80, .06, 6, 30, Math.PI), MIX.brass, [0, -.10, 0]], [box(1.72, .13, .16), MIX.brass, [0, -.14, 0]], ...Array.from({ length: 8 }, (_, i) => { const x = -.60 + i * .171, h = Math.sqrt(Math.max(.02, .64 - x * x)); return [cyl(.012, .012, h, 5), MIX.glow, [x, h / 2 - .10, 0]]; }), ...Array.from({ length: 8 }, (_, i) => { const x = -.60 + i * .171, h = Math.sqrt(Math.max(.02, .64 - x * x)); return [ico(.055), i & 1 ? MIX.glint : MIX.glow, [x, h * (.35 + .3 * (i & 1)) - .10, 0]]; }), [cone(.10, .30, 5), MIX.steel, [0, .86, 0]]])
};
const spearShape = () => build([[flat(new THREE.OctahedronGeometry(.17, 0)), MIX.glow, [0, 0, -1.50], [0, 0, 0], [1, .55, 3.4]], [cyl(.040, .055, 2.7, 6), MIX.glint, [0, 0, .15], [H, 0, 0]], [cyl(.018, .018, 3.0, 5), MIX.glow, [0, 0, .20], [H, 0, 0]], [torus(.11, .022, 5, 16), MIX.brass, [0, 0, -.96]], [torus(.085, .016, 5, 14), MIX.glow, [0, 0, .62]], ...around(2, a => [cone(.09, .62, 3), MIX.glint, [Math.cos(a) * .20, 0, -.98], [H * .84, 0, 0], [1, 1, .4]]), ...around(3, a => [cone(.15, .95, 3), MIX.glint, [Math.sin(a) * .10, Math.cos(a) * .10, 1.22], [-H, 0, 0], [.10 + Math.abs(Math.sin(a)) * .9, 1, .10 + Math.abs(Math.cos(a)) * .9]]), [ico(.05), MIX.glow, [0, 0, 1.72]]]);
const ringShape = () => build([[torus(1, .062, 6, 44), MIX.brass], [torus(1.075, .026, 5, 44), MIX.glow], [torus(.90, .018, 5, 40), MIX.glint], ...around(6, a => [cone(.105, .46, 3), MIX.glint, [Math.cos(a) * 1.10, Math.sin(a) * 1.10, 0], [0, 0, a - H - .95], [1, 1, .28]]), ...around(6, a => [ico(.055), MIX.glow, [Math.cos(a + .24) * 1.0, Math.sin(a + .24) * 1.0, .05]])]);

// ---------------------------------------------------------------- four small pools of our own
// Threads: curved ribbons of light (a, b and one point that bends them). Bow limbs, bowstrings, the lattice, the figure a chord draws
const TH = { limb: 0, string: 1, lattice: 2, chord: 3 };
function threads(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'thread', ink: .6, attributes: 'in vec4 iA,iB,iC,iD,iE;', varyings: 'vec4 vL;vec4 vC;vec4 vD;', head: kit.HEAD,
    vertexHead: 'vec3 bz(float t){float s=1.-t;vec3 p=iA.xyz*s*s+iC.xyz*2.*s*t+iB.xyz*t*t;if(iE.y>0.){vec3 d=iB.xyz-iA.xyz,x=normalize(cross(d,vec3(.13,1.,.21))),y=normalize(cross(d,x));float e=4.*t*(1.-t);p+=(x*sin(uTime*iE.z+t*9.+iC.w*20.)+y*cos(uTime*iE.z*.83+t*13.+iC.w*31.))*iE.y*e;}return p;}',
    vertex: 'float t=position.x;vec3 p=bz(t),q=bz(t+.015);vec3 T=normalize(q-p+1e-6),e=uEye-p,sd=cross(T,e);sd/=max(length(sd),1e-4);int K=int(iB.w+.5);float hw=iA.w;if(K==0)hw*=mix(1.25,.28,t*t);hw=max(hw,length(e)*.0032*step(1e-4,hw));pos=p+sd*position.y*hw;vL=vec4(t,position.y,distance(iA.xyz,iB.xyz),iC.w);vC=iD;vD=vec4(iE.x,iB.w,0.,0.);',
    fragment: /* glsl */`int K=int(vD.y+.5);float t=vL.x,y=vL.y,yy=y*y,u=t*vL.z,k=vC.a,v=vD.x,sd=vL.w,ed=1.-smoothstep(.7,1.,abs(y));vec3 C=vC.rgb;
if(K==0){float run=pow(.5+.5*sin(t*13.+uTime*(6.+16.*v)),4.);float body=exp(-yy*5.),core=exp(-yy*46.);c.rgb=(C*C*body*(.55+1.5*v)+mix(C,vec3(1.),.55+.4*v)*core*(1.4+5.*v)*(.65+.8*run*v))*k*(1.-.35*t);}
else if(K==1){c.rgb=(mix(C,vec3(1.),.7)*exp(-yy*40.)*(1.5+4.*v)+C*exp(-yy*5.)*.35)*k;}
else if(K==2){float bead=exp(-pow((fract(u*.11-uTime*1.7+sd)-.5)*9.,2.)),ln=exp(-yy*26.);c.rgb=(C*ln*(.34+.5*v)+mix(C,vec3(1.),.6)*exp(-yy*9.)*bead*(1.1+1.7*v))*k*smoothstep(0.,.05,t)*(1.-.9*smoothstep(.93,1.,t)*(1.-v));}
else{float f=1.-v,n=.7+.6*vnoise(vec3(u*.5-uTime*24.,y,sd*9.));c.rgb=(vec3(1.)*exp(-yy*55.)*6.+C*exp(-yy*7.)*1.7)*f*f*n*k;}
c*=ed*soft(.35)*smoothstep(K<2?.25:.6,K<2?1.:3.,vDepth);c.rgb*=exp(-vDepth*uFogD*.4);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.strip(26), mat, 72, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4], ['iE', 4]], kit.gfx.fScene, 7));
  // v: how awake it is (or, for a chord, its age 0..1). amp, hz: a tremble in metres
  p.put = (kind, a, b, c, w, cl, k = 1, v = 0, seed = 0, amp = 0, hz = 30) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [q, r, s, t, e] = p.d; q[i] = a.x; q[i + 1] = a.y; q[i + 2] = a.z; q[i + 3] = w; r[i] = b.x; r[i + 1] = b.y; r[i + 2] = b.z; r[i + 3] = kind; s[i] = c.x; s[i + 1] = c.y; s[i + 2] = c.z; s[i + 3] = seed; t[i] = cl.r; t[i + 1] = cl.g; t[i + 2] = cl.b; t[i + 3] = k; e[i] = v; e[i + 1] = amp; e[i + 2] = hz; }; return p;
}
// Marks: small drawn signs that face the eye. They stand a little in front of what they mark, so a body never hides them
const MK = { lock: 0, draw: 1, heat: 2, sweep: 3 };
function marks(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'mark', ink: .6, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;vec4 vD;', depthTest: true,
    vertex: 'vec3 to=uEye-iA.xyz;float ds=length(to);to/=max(ds,.01);vec3 r=normalize(cross(vec3(.01,1.,.02),to)),u=cross(to,r);float z=min(iC.w,ds*.6),l=ds-z,s=max(iA.w*l/ds,l*.013*step(1e-4,iA.w));pos=iA.xyz+to*z+(r*position.x+u*position.y)*s;vC=iB;vD=iC;',
    fragment: /* glsl */`int K=int(vD.x+.5);vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.x,p.y),v=vD.y,sd=vD.z,g=0.,ink=0.;vec3 C=vC.rgb;if(r>1.)discard;float aa=max(fwidth(r),.012);
if(K==0){ // four petals close round the marked one
 float a=uTime*.9+sd*1.7,s=sin(a),q=cos(a);p=mat2(q,-s,s,q)*p;float o=mix(1.5,1.,v);vec2 b=abs(p)*o;float dm=b.x+b.y;float ln=smoothstep(aa*1.6+.035,0.,abs(dm-.80))*smoothstep(.10,.22,abs(b.x-b.y));float tip=smoothstep(.16,.02,min(length(b-vec2(.80,0.)),length(b-vec2(0.,.80))));g=ln*2.2+tip*2.6+exp(-r*r*70.)*1.6*v+(1.-v)*exp(-pow((r-.9*v)/.08,2.))*2.;ink=smoothstep(.16,0.,abs(dm-.80))*.45;}
else if(K==1){ // the drawn ring closes on the still one
 float R=mix(.96,.36,min(v,1.)),hot=sd;float still=smoothstep(aa+.012,0.,abs(r-.36))*(.55+.45*step(.5,fract(an*6./6.2832+.25)));float mv=smoothstep(aa+mix(.018,.05,hot),0.,abs(r-R));g=still*.9+mv*(1.+1.2*v+4.5*hot)+hot*exp(-pow((r-.36)/.13,2.))*1.6;ink=(smoothstep(.06,0.,abs(r-.36))+smoothstep(.07,0.,abs(r-R)))*.35;C=mix(C,vec3(1.),.35+.5*hot);}
else if(K==2){float f=step((an+3.14159)/6.28318,v);float b=smoothstep(aa+.05,.0,abs(r-.88));g=b*(.16+f*(1.4+1.6*v));ink=b*.4;C=mix(C,vec3(1.,.95,.8),v*v*.7);}
else{ // the conductor's circle: eight strokes, one for each mark
 float q=(an+3.14159)/6.28318*8.,i=floor(q),f=abs(fract(q)-.5);float on=step(i+.5,v*8.);float b=smoothstep(aa+.016+.018*on,0.,abs(r-.90))*smoothstep(.46,.40,f);float t=smoothstep(.022,0.,f*.7*r)*smoothstep(.76,.80,r)*smoothstep(.90,.86,r);g=b*(.35+2.4*on)+t*on*2.;ink=smoothstep(.07,0.,abs(r-.90))*.3;}
c.rgb=C*g*vC.a;c.a=sat(ink*vC.a);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 40, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 9));
  p.put = (kind, o, size, cl, k = 1, v = 0, seed = 0, near = 0) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, c] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = size; b[i] = cl.r; b[i + 1] = cl.g; b[i + 2] = cl.b; b[i + 3] = k; c[i] = kind; c[i + 1] = v; c[i + 2] = seed; c[i + 3] = near; }; return p;
}
// The blur of a spinning blade: an oriented disc whose teeth leave streaks behind them
function blurs(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'blade', ink: .6, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;float vT;', vertex: 'vec3 n=iB.xyz,u=normalize(cross(n,vec3(.31,.2,.93))),v=cross(n,u);pos=iA.xyz+(u*position.x+v*position.y)*iA.w;nrm=n;vC=iC;vT=iB.w;',
    fragment: /* glsl */`vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);vec3 C=vC.rgb;float s1=fract((a-vT)/6.2832*3.),s2=fract((a+vT*.6)/6.2832*5.);float band=smoothstep(.60,.80,r)*smoothstep(1.,.90,r),edge=exp(-pow((r-.86)/.026,2.)),inner=exp(-pow((r-.66)/.05,2.));
c.rgb=C*(band*pow(s1,3.)*2.6+edge*(1.1+2.6*s1)+inner*pow(s2,4.)*.8+.05*smoothstep(.2,.8,r))*vC.a+vec3(1.)*edge*pow(s1,7.)*5.*vC.a;c.a=band*.10*sat(vC.a);c*=soft(.5)*smoothstep(.5,2.,vDepth);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 8, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 6));
  p.put = (o, n, r, turn, cl, k) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, c] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = r; b[i] = n.x; b[i + 1] = n.y; b[i + 2] = n.z; b[i + 3] = turn; c[i] = cl.r; c[i + 1] = cl.g; c[i + 2] = cl.b; c[i + 3] = k; }; return p;
}
// Drops of liquid light: soft shapes that flatten where they land, bright inside, darkening to a crust as they burn out
const MAXGLOB = 130;
function drops(kit) {
  const mat = kit.gfx.gMaterial({
    name: 'kindle', attributes: 'in vec4 iA,iN,iC;', varyings: 'vec4 vC;',
    vertex: 'vec3 n=iN.xyz,u=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),v=cross(n,u);float sq=iN.w,wa=vnoise(position*1.5+vec3(iC.y*31.,uTime*.8,iC.y*17.))-.5,wb=vnoise(position*3.4+vec3(iC.y*9.,0.,uTime*1.6))-.5;vec3 q=position*(1.+(.75*wa+.25*wb)*mix(.5,1.,sq));q.xy*=mix(1.,1.3,sq);q.z*=mix(1.,.36,sq);pos=iA.xyz+(u*q.x+v*q.y+n*q.z)*iA.w;nrm=normalize((u*position.x+v*position.y)*mix(1.,.7,sq)+n*position.z*mix(1.,1.7,sq));vC=iC;',
    surface: /* glsl */`float life=vC.x,f=sat(dot(s.normal,V)),n=vfbm(vPos*1.5+vec3(vC.y*20.,-uTime*.32,uTime*.18)),m=vfbm(vPos*4.4+vec3(uTime*.25,vC.y*9.,-uTime*.6)),vein=pow(sat(1.-abs(n-.48)*4.6),3.);float ht=sat(vein*.95+(m-.40)*1.5+.30*f*f)*smoothstep(0.,.55,life);
s.albedo=vec3(.045,.022,.012);s.rough=mix(.62,.22,ht);s.normal=normalize(s.normal+(vec3(vnoise(vPos*5.),vnoise(vPos*5.+9.),vnoise(vPos*5.+17.))-.5)*.5*(1.-ht));s.emissive=(vec3(1.,.09,.004)*(.16+.9*ht)+vec3(1.,.36,.035)*ht*ht*2.6+vec3(1.,.70,.24)*pow(ht,4.)*4.5)*(.35+.65*life)*(1.+vC.z*1.8)*smoothstep(1.5,8.,vDepth+3.*step(vC.x,.999));`
  }), p = kit.pool(new kit.Pool(kit.G, new THREE.IcosahedronGeometry(1, 2), mat, MAXGLOB, [['iA', 4], ['iN', 4], ['iC', 4]], kit.gfx.gScene));
  p.put = (o, r, n, squash, life, seed, flash) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, c] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = r; b[i] = n.x; b[i + 1] = n.y; b[i + 2] = n.z; b[i + 3] = squash; c[i] = life; c[i + 1] = seed; c[i + 2] = flash; }; return p;
}
// Tongues of flame: they stand on their base, lean with it, and are torn off at the top
function tongues(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'tongue', ink: .6, attributes: 'in vec4 iA,iB;in vec2 iC;', varyings: 'vec2 vK;', head: kit.HEAD,
    vertex: 'vec3 up=iB.xyz;float h=length(up);vec3 b=iA.xyz,e=uEye-b,r=normalize(cross(up,e)+vec3(1e-5));pos=b+r*position.x*iA.w+up*(position.y*.5+.42);vK=iC;',
    fragment: /* glsl */`float x=vUv.x*2.-1.,y=vUv.y,sd=vK.y;float n=vfbm(vec3(x*1.3+sd*31.,y*2.1-uTime*2.3,sd*17.+uTime*.35)),n2=vnoise(vec3(x*3.1,y*5.-uTime*5.2,sd*50.));x+=(n-.47)*1.5*y;float wd=.62*pow(sat(y*5.),.5)*pow(max(1.-y,0.),.62);float d=sat((wd-abs(x))*2.4+(n2-.5)*.55*y)*smoothstep(1.,.55,y+(n-.47));float ht=d*(1.12-.62*y);
c.rgb=(vec3(1.,.13,.01)*smoothstep(0.,.35,ht)*.9+vec3(1.,.46,.06)*ht*ht*2.6+vec3(1.,.80,.40)*pow(ht,5.)*3.4)*vK.x;c.a=.42*smoothstep(0.,.5,ht)*sat(vK.x);c*=soft(.45)*smoothstep(.8,3.5,vDepth);c.rgb*=exp(-vDepth*uFogD*.4);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 240, [['iA', 4], ['iB', 4], ['iC', 2]], kit.gfx.fScene, 6));
  // o the foot, up its length and lean in metres, w half its width
  p.put = (o, up, w, k, seed) => { if (p.n >= p.cap) return; const j = p.n++, i = j * 4, [a, b, c] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = w; b[i] = up.x; b[i + 1] = up.y; b[i + 2] = up.z; c[j * 2] = k; c[j * 2 + 1] = seed; }; return p;
}

export function create(kit) {
  const { G, gfx, P, AIM, GLOW, RIB, WHITE, HOT, glow, rib, core, spark, strike, muzzle } = kit, thread = threads(kit), mark = marks(kit), blur = blurs(kit), drop = drops(kit), tongue = tongues(kit), mSpear = kit.model(spearShape(), 16), mRing = kit.model(ringShape(), 8);
  const world = G.world, snd = (n, o) => G.audio.play(n, o), cost = n => n * G.mods.get('cost'), current = id => kit.W.current().id === id, live = () => G.state === 'play' && P.alive && P.control;
  const stat = (ticked, shots) => { const s = G.director.stats; if (s) s.shots += (shots || 0) - (ticked ? 1 : 0); }, landed = () => { const s = G.director.stats; if (s) s.hits++; }; // the core counts a shot for every tick of a beam; these four count what they really throw
  // When there is not enough light for one shot the core's own rule hands the trigger to the pulse until there is
  const lean = (id, need, busy) => { kit.def(id).cost = P.light < Math.min(9, cost(need)) && !busy ? 1e7 : 0; }, pay = n => { const c = cost(n); if (P.light < Math.min(9, c)) return false; P.light = Math.max(0, P.light - c); return true; };
  let hintT = 0, hint = null; G.events.on('unlock', e => { if (HINT[e.id] && !G.demo) { hint = HINT[e.id]; hintT = 1.6; } });
  // Everything a short step passes through, nearest first
  const HIT = Array.from({ length: 24 }, () => ({ t: null, d: 0 })); let nHit = 0;
  function cross(o, d, len, r) {
    nHit = 0; for (const t of G.targets) { if (!t.alive || nHit >= 24) continue; const x = o.x - t.pos.x, y = o.y - t.pos.y, z = o.z - t.pos.z, R = t.radius + r, b = x * d.x + y * d.y + z * d.z, c = x * x + y * y + z * z - R * R; if (c > 0 && b > 0) continue; const q = b * b - c; if (q < 0) continue; const s = c <= 0 ? 0 : -b - Math.sqrt(q); if (s > len) continue; let i = nHit++; const e = HIT[i]; e.t = t; e.d = s; while (i > 0 && HIT[i - 1].d > s) { HIT[i] = HIT[i - 1]; i--; } HIT[i] = e; } return nHit;
  }
  // Solid glass is felt through its posts: which piece of it stands here?
  const glassAt = p => { for (const t of G.targets) if (t.alive && t.kind === 'crystal' && t.pos.distanceTo(p) < t.radius * 3.4 + 1) return t; return null; };
  // A place on a moving body: kept in the body's own frame, so it turns with it
  const attach = (o, t, p) => { o.host = t; o.off.copy(p).sub(t.pos); if (t.quat) o.off.applyQuaternion(Q.copy(t.quat).invert()); }, ride = (o, out) => { out.copy(o.off); if (o.host.quat) out.applyQuaternion(o.host.quat); return out.add(o.host.pos); };
  const angle = (t, L) => Math.max(0, Math.acos(clamp(A.dot(P.fwd) / Math.max(L, .01), -1, 1)) - Math.atan(t.radius / Math.max(L, .1))); // from the sight line to the edge of a target; A holds the way to it

  // ================================================================ TIDEBOW
  // Full at .75 s. Let go between OPEN and SHUT and the shot is perfect
  const FULL = .75, OPEN = .69, SHUT = .98, spears = [], TB = kit.def('tidebow').color; let draw = 0, bowT = 0, bowK = 0, rang = false, twang = 0, bowWas = 0, bowAge = 0;
  const perfect = () => bowAge >= OPEN && bowAge <= SHUT;
  const bow = {
    fire(dt, ticked, first) {
      stat(ticked); if (bowT > 0) return; if (first || !bowAge) { bowAge = 1e-4; rang = false; snd('tidebow-draw', { gain: .7 }); } bowAge += dt; draw = clamp(bowAge / FULL);
      if (bowAge >= FULL && !rang) { rang = true; snd('echo-right', { gain: .5, rate: pitch(7) }); snd('lock', { gain: .5, rate: 1.5 }); spark(GLOW.star, M.set(0, -.56, 2.9), TB, 1.5, .2, 1.1, true); }
      if (bowAge > 1.7) P.shake(dt * .35 * Math.min(1, bowAge - 1.7)); if (G.demo && bowAge > .8) loose();
    },
    release() { if (bowAge) loose(); }, cancel() { bowAge = draw = 0; },
    step(dt) {
      lean('tidebow', 8, bowAge > 0); bowT = Math.max(0, bowT - dt); twang = Math.max(0, twang - dt * 3.2); bowK = damp(bowK, current('tidebow') && live() ? 1 : 0, 9, dt); if (!bowAge) draw = damp(draw, 0, 22, dt); if (bowK > .02) drawBow(); stepSpears(dt);
    },
    clear() { for (const s of spears) s.trail?.end?.(); spears.length = 0; bowAge = draw = bowT = twang = 0; }
  };
  function loose() {
    const best = perfect(), d = clamp(bowAge / FULL), over = clamp((bowAge - 1.7) / 2), price = cost(lerp(2, 8, d)); bowAge = 0; bowT = .2; twang = 1; stat(false, 1); P.light = Math.max(0, P.light - price); if (best) P.refuel(price * .8);
    const s = { pos: v3(), dir: v3(), off: v3(), host: null, mode: 0, age: 0, run: 0, d, best, speed: lerp(130, 300, d), dmg: best ? 180 : lerp(22, 130, Math.pow(d, 1.5)), k: 1, seen: [], hit: false, carry: null, n: v3(), check: rnd() * .3, flash: 1, trail: null }; muzzle(0, -.50, 2.2, s.pos); s.dir.subVectors(AIM, s.pos).normalize(); if (over > 0) s.dir.addScaledVector(P.right, (rnd() - .5) * .05 * over).addScaledVector(P.up, (rnd() - .5) * .05 * over).normalize();
    s.trail = G.fx.trail?.(TB, best ? .42 : .14 + .14 * d, best ? 46 : 16 + 16 * d, best ? .55 : .3); spears.push(s); if (best) kit.T.bow(s); snd('tidebow', { gain: .45 + .55 * d, rate: 1.25 - .25 * d }); if (best) { snd('tidebow-perfect', { gain: 1 }); G.fx.ring?.(A.copy(s.pos).addScaledVector(s.dir, 9), s.dir, TB, 2.6, .26); gfx.shock(A, 12, .03 * kit.calm(), .3); }
    P.recoil = Math.min(1, P.recoil + .25 + .5 * d); P.kick.addScaledVector(P.fwd, -.05 - .16 * d); P.vel.addScaledVector(P.fwd, -2.5 * d); spark(GLOW.star, M.set(0, -.5, 2.6), TB, .55 + .65 * d, .11, .8, true); G.fx.sparks(s.pos, s.dir, 4 + 14 * d, { color: TB, speed: 34, spread: .10, life: .3, size: .035 }); gfx.addLight(s.pos, TB, 120 * d, 20);
  }
  function drawBow() {
    const d = draw * draw * (3 - 2 * draw), tr = bowAge > 1.7 ? Math.min(1, bowAge - 1.7) : 0, k = bowK * (.42 + .75 * d), ck = P.chaseK || 0, big = 1 + 1.3 * ck, at = (x, y, z, o) => o.copy(P.pos).addScaledVector(P.right, x * big).addScaledVector(P.up, (y - (1 - bowK) * .5) * big + 3.1 * ck).addScaledVector(P.fwd, z * big), sh = tr * .018 * Math.sin(gfx.time * 71), snap = Math.sin(twang * 26) * twang * twang * .16, z0 = 2.75;
    at(sh, -.80 + sh, z0, A); const nock = at(0, -.56 + sh, z0 - .34 - .95 * d + snap, E); for (const s of [-1, 1]) { at(s * (1.40 - .18 * d) + sh, -.24 + .02 * d, z0 - .30 - .62 * d, B); at(s * (1.12 + .06 * d), -.90, z0 + .20 + .16 * d, C); thread.put(TH.limb, A, B, C, .11 * big, TB, k, d, s, tr * .02, 60); C.copy(B).add(nock).multiplyScalar(.5); thread.put(TH.string, B, nock, C, .022, TB, k, d, s, .012 * twang + tr * .008, 90); glow.put(GLOW.soft, B, B, .16 + .10 * d, TB, .55 * k); }
    if (d > .02) { // the spear grows out of the string as it is drawn
      at(sh, -.50 + sh, lerp(z0 - .1, z0 + 1.25, d), B); glow.put(GLOW.bolt, nock, B, .10 + .10 * d, TB, k * 1.2); core.put(0, C.copy(nock).lerp(B, .5), P.fwd, nock.distanceTo(B) * .5, .03 + .02 * d, TB, .5 + d); gfx.addLight(B, TB, 34 * d, 11);
      // ring at the sights: when the moving one meets the still one, let go. A hair of early warning, then a flash for as long as the shot is perfect
      const hot = perfect() ? 1 : 0; if (bowAge) mark.put(MK.draw, A.copy(gfx.camera.position).addScaledVector(D.subVectors(AIM, gfx.camera.position).normalize(), 12 + 9 * ck).addScaledVector(P.right, sh * 8), 1.5 * (1 + .75 * ck), TB, bowAge > SHUT ? .5 : .55 + .5 * d, clamp(bowAge / FULL), hot); if (hot) glow.put(GLOW.star, B, B, .9, TB, .9 * kit.calm(), .2, .3);
    }
  }
  const stick = (s, p, back) => { s.pos.copy(p).addScaledVector(s.dir, -back); s.age = 0; s.flash = 1; s.trail?.end?.(); s.trail = null; let n = 0; for (const q of spears) if (q.mode === 1 && q !== s && ++n > 8) { q.age = Math.max(q.age, 7.4); break; } };
  const letFall = s => { const e = s.carry; s.carry = null; if (e?.w && !e.w.burst) e.w.life = e.w.t; }; // a wreck the spear no longer holds goes up at once, and gives what it owes
  function breakSpear(s, p, n) { s.mode = 9; letFall(s); G.fx.shards(p, 9, TB, 13); G.fx.sparks(p, n, 12, { color: TB, speed: 18, spread: .8, life: .4, size: .05 }); spark(GLOW.ring, p, TB, 2.4, .28, .9); s.trail?.end?.(); s.trail = null; }
  function stepSpears(dt) {
    for (let i = spears.length - 1; i >= 0; i--) {
      const s = spears[i]; s.age += dt; s.flash = Math.max(0, s.flash - dt * 3);
      if (s.mode === 0 && dt > 0) {
        let d = s.speed * dt, end = 0; const r = world.raycast(s.pos, s.dir, d, .02); if (r >= 0) { d = r; end = 1; N.copy(world.normal(A.copy(s.pos).addScaledVector(s.dir, r), S)); }
        const q = kit.props(s.pos, s.dir, d, .12, 1.5); if (q.d >= 0) { // glass gives way; brass does not
          A.copy(s.pos).addScaledVector(s.dir, q.d + .6); const g = glassAt(A); if (g) { strike(g, 999, A, s.dir, 'tidebow'); s.seen.push(g); } else { d = q.d; end = 2; N.copy(q.n); } }
        const c = cross(s.pos, s.dir, d, .32); for (let j = 0; j < c; j++) {
          const h = HIT[j], t = h.t; if (!t.alive || s.seen.includes(t)) continue; s.seen.push(t); B.copy(s.pos).addScaledVector(s.dir, h.d); if (DECOR.test(t.kind || '')) { strike(t, 999, B, s.dir, 'tidebow'); continue; }
          E.subVectors(B, t.pos).normalize(); const res = strike(t, s.dmg * s.k, B, s.dir, 'tidebow'); if (!s.hit) { s.hit = true; landed(); } if (!kit.refused(B, E, s.dir)) G.fx.impact(B, E, res === 'armor' ? 'metal' : 'glass', .4 + .4 * s.d); spark(GLOW.star, B, s.best ? WHITE : TB, 2.6 + 2.4 * s.d, .16, 1.1); G.fx.flash?.(B, TB, 120 + 200 * s.d, 18, .2);
          if (res === 'armor' || res === 'absorb') { breakSpear(s, B, E); break; } s.k *= .88;
          if (res === 'dead') { // it does not stop: the machine goes with it
            G.fx.sparks(B, s.dir, 16, { color: TB, speed: 30, spread: .35, life: .5, size: .05 }); if (t.w && typeof t.w === 'object' && !t.T?.small && t.type !== 'mote' && !s.carry && s.d > .6) { s.carry = t; t.w.life = 99; t.w.sp *= .12; t.vel?.set(0, 0, 0); } continue; }
          if (t.radius < 1.3) continue; s.mode = 2; letFall(s); s.stay = 1.6; attach(s, t, A.copy(B).addScaledVector(s.dir, -.9)); s.age = 0; s.flash = 1; s.trail?.push(B); s.trail?.end?.(); s.trail = null; break;
        }
        if (s.mode === 0) {
          const y0 = s.pos.y; s.pos.addScaledVector(s.dir, d); s.run += d; if (s.run > 7) s.trail?.push(s.pos); if (kit.liquid(y0, s.pos, s.dir.y * d)) end = 3; const e = s.carry; if (e && e.w && !e.w.burst) { e.pos.copy(s.pos).addScaledVector(s.dir, -e.r * .55); e.vel.set(0, 0, 0); }
          if (end === 1 || end === 2) {
            const heavy = !!e; kit.hitRock(s.pos, N, .35 + .5 * s.d, end === 2 ? 'metal' : 'rock', s.dir); if (end === 1) kit.scorch(s.pos, .5, .3); spark(GLOW.star, A.copy(s.pos).addScaledVector(N, .3), TB, 3 + 2 * s.d, .2, 1); if (s.d < .5) { breakSpear(s, s.pos, N); }
            else { s.mode = 1; s.n.copy(N); s.check = .3; snd('tidebow-pin', { pos: s.pos, gain: heavy ? 1 : .55, rate: heavy ? 1 : 1.2 }); stick(s, s.pos, heavy ? .4 + e.r * .5 : .95); if (heavy) { e.w.life = e.w.t + 2.1; s.hang = v3().copy(s.pos).addScaledVector(s.dir, 1.2 - e.r * .55); while (world.sd(s.hang.x, s.hang.y, s.hang.z) < e.r * .5 && s.hang.distanceTo(s.pos) < 6) s.hang.addScaledVector(s.dir, -.3); P.shake(.12); gfx.shock(s.pos, 12, .03 * kit.calm(), .35); G.fx.ring?.(A.copy(s.pos), N, TB, 5, .45); G.fx.debris?.(s.pos, 5, 9, null, N); } }
          } else if (end === 3 || s.age > 1.3) { letFall(s); s.trail?.end?.(); s.trail = null; s.mode = 9; spark(GLOW.ring, s.pos, TB, 2, .3, .6); }
        }
      } else if (s.mode === 1) { // pinned: a lamp for eight seconds
        const e = s.carry; if (e?.w && !e.w.burst && e.w.t < e.w.life) { e.pos.copy(s.hang); e.vel.set(0, 0, 0); if (rnd() < dt * 9) G.fx.sparks(e.pos, s.n, 3, { color: TB, speed: 9, spread: 1, life: .5, size: .045 }); } else s.carry = null; if ((s.check -= dt) < 0) { s.check = .35; A.copy(s.pos).addScaledVector(s.dir, 1.7); if (world.sd(A.x, A.y, A.z) > .9 && !G.colliders.length || world.sd(A.x, A.y, A.z) > 2.2) s.age = Math.max(s.age, 7.5); }
      } else if (s.mode === 2) { if (!s.host.alive) { breakSpear(s, s.pos, s.dir); } else ride(s, s.pos); if (s.age > s.stay) s.mode = 9; }
      const life = s.mode === 1 ? 8 : s.mode === 2 ? s.stay : 99; if (s.mode === 9 || s.age >= life) { if (s.mode === 1) G.fx.burst(s.pos, TB, 14, 4, { life: .9, grav: .2 }); s.trail?.end?.(); spears[i] = spears[spears.length - 1]; spears.pop(); continue; }
      if (s.mode === 0) { const L = Math.min(11, s.run + 1); A.copy(s.pos).addScaledVector(s.dir, -L); glow.put(GLOW.bolt, A, s.pos, (.34 + .30 * s.d) * (s.best ? 1.4 : 1), TB, 1.2); Q2.setFromUnitVectors(FWD, s.dir); mSpear.put(A.copy(s.pos).addScaledVector(s.dir, -1.6), Q2, .8 + .35 * s.d, TB, 2.2); gfx.addLight(s.pos, TB, s.best ? 190 : 60 + 60 * s.d, 24); if (s.best && s.run > 9) glow.put(GLOW.star, s.pos, s.pos, 2.2, WHITE, kit.calm(), .1, .6); }
      else { const f = Math.min(1, (life - s.age) * 1.6), pu = 1 + .10 * Math.sin(gfx.time * 3.1 + i * 2) + s.flash * 1.6; Q2.setFromUnitVectors(FWD, s.dir); mSpear.put(s.pos, Q2, 1.15 * (s.mode === 2 ? .8 : 1), TB, 1.25 * f * pu); B.copy(s.pos).addScaledVector(s.dir, -1.5); C.copy(s.pos).addScaledVector(s.dir, 1.1); glow.put(GLOW.bolt, C, B, .30, TB, .30 * f * pu); glow.put(GLOW.soft, B, B, 1.5 + s.flash * 1.6, TB, .75 * f * pu); if (s.mode === 1) { A.copy(B).addScaledVector(s.n, 1); gfx.addLight(A, TB, 150 * f * pu, 32, i < 3); rib.put(RIB.orbit, B, s.dir, .035, TB, 1.1 * f, .46, i, (gfx.time * .7 + i * .3) % 1); } else gfx.addLight(B, TB, 40 * f * pu, 13); }
    }
  }

  // ================================================================ HALO
  const rings = [], HC = kit.def('halo').color, PRICE = 7, RINGS = 3; let throwT = 0, side = 1, streak = 0, streakT = 0, holdK = 0, haloWas = false; const slots = [0, 0, 0];
  const halo = {
    fire(dt, ticked, first) {
      stat(ticked); if (first && rings.length + kit.T.blades.length >= RINGS) { for (const r of rings) if (!r.back) { r.back = true; r.call = 1; } snd('halo', { gain: .5, rate: 1.5 }); G.fx.ring?.(muzzle(0, -.4, 3, A), P.fwd, HC, 2.4, .3); throwT = .3; return; }
      if (throwT <= 0 && rings.length + kit.T.blades.length < RINGS && pay(PRICE)) { throwT = .24; hurl(); }
    },
    release() { kit.T.letFly(); }, cancel() { },
    step(dt) {
      lean('halo', PRICE, rings.length + kit.T.blades.length > 0); throwT -= dt; if (streak && (streakT -= dt) <= 0) streak = 0; holdK = damp(holdK, current('halo') && live() ? 1 : 0, 9, dt); stepRings(dt); if (holdK > .03) holster(dt);
    },
    clear() { for (const r of rings) r.trail?.end?.(); rings.length = 0; streak = streakT = 0; }
  };
  function hurl(from) {
    side = -side; const r = { pos: v3(), dir: v3(), n: v3(), pre: v3(), age: 0, bounce: 0, back: false, call: 0, spin: rnd() * 6, scan: 0, prey: null, blocked: 0, ghost: 0, hit: [], when: [], landed: false, flash: 1, trail: G.fx.trail?.(HC, .34, 20, .35) }; if (from) r.pos.copy(from); else muzzle(side * .55, -.7, 2, r.pos); r.dir.subVectors(AIM, r.pos).normalize(); r.n.copy(P.up).addScaledVector(P.right, side * .55).normalize(); rings.push(r); stat(false, 1);
    snd('halo', { gain: .9, rate: .94 + rnd() * .12 }); P.recoil = Math.min(1, P.recoil + .3); P.kick.addScaledVector(P.right, -side * .06).addScaledVector(P.fwd, -.05); spark(GLOW.star, M.set(side * .55, -.7, 1.9), HC, .8, .1, .8, true);
  }
  // The nearest machine it has not just cut, roughly ahead
  function prey(r, reach, cone) { let best = null, bs = reach; for (const t of G.targets) { if (!LIVING(t) || !want(t, 'halo')) continue; const k = r.hit.indexOf(t); if (k >= 0 && G.time - r.when[k] < .8) continue; A.subVectors(t.pos, r.pos); const L = A.length(); if (L - t.radius > reach || L < .5) continue; const f = A.dot(r.dir) / L; if (f < cone) continue; const s = L * (1.5 - .5 * f); if (s < bs && world.clear(r.pos, t.pos, .1)) { bs = s; best = t; } } return best; }
  const steer = (dir, to, rate, dt) => { const an = Math.acos(clamp(dir.dot(to), -1, 1)); if (an > .001) { if (an > 3.0) dir.addScaledVector(P.up, .1); dir.lerp(to, Math.min(1, rate * dt / an)).normalize(); } };
  function rebound(r, n) {
    const into = r.dir.dot(n); if (into < 0) r.dir.addScaledVector(n, -2 * into); r.bounce++; const t = prey(r, 34, -.15); if (t) { A.subVectors(t.pos, r.pos).normalize(); if (A.dot(n) > .02) r.dir.lerp(A, .72); } r.dir.normalize(); r.prey = t; r.flash = 1; r.n.addScaledVector(r.dir, -r.n.dot(r.dir)); if (r.n.lengthSq() < .05) r.n.copy(n).cross(r.dir); r.n.normalize();
    snd('halo-bounce', { pos: r.pos, gain: .8, rate: .9 + r.bounce * .1 }); G.fx.sparks(r.pos, n, 14, { color: HC, speed: 20, spread: .7, life: .45, size: .05 }); spark(GLOW.ring, r.pos, HC, 2.6, .28, .9); spark(GLOW.star, r.pos, HC, 2.4, .13, .9); G.fx.flash?.(r.pos, HC, 130, 15, .18); if (r.bounce >= 5 && !r.back) r.back = true;
  }
  function stepRings(dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; let gone = false; if (dt > 0) {
        r.age += dt; r.spin += dt * 26; r.flash = Math.max(0, r.flash - dt * 5); if (r.age > 1.35) r.back = true; E.subVectors(P.pos, r.pos); const home = E.length(); E.divideScalar(home || 1); let speed = 66;
        if (r.back) { // coming home: round corners if it can, through the rock as pale light if it cannot
          const see = home < 6 || world.clear(r.pos, P.pos, .1); r.blocked = see ? Math.max(0, r.blocked - dt * 3) : r.blocked + dt; if (r.blocked > .45 || r.age > 4) r.ghost = 1; else if (see && world.sd(r.pos.x, r.pos.y, r.pos.z) > .6) r.ghost = 0; speed = (r.call ? 92 : 74) + P.speed * .6; steer(r.dir, E, r.ghost ? 14 : 6 + r.age * 2.4, dt);
          if (home < 3.4 || home < 9 && r.dir.dot(E) < -.2 && r.age > 2.2) { streak = Math.min(5, streak + 1); streakT = 4.5; if (!kit.T.keep(hurl)) P.refuel(cost(PRICE) * .7); snd('halo-catch', { gain: .8, rate: pitch(NOTES[streak - 1]) }); muzzle(0, -.55, 2.4, A); spark(GLOW.star, M.set(0, -.6, 2.2), HC, 1.3, .16, .8, true); G.fx.burst(A, HC, 8, 5, { life: .4 }); P.kick.addScaledVector(r.dir, .05); throwT = Math.min(throwT, .08); gone = true; }
        } else { if ((r.scan -= dt) <= 0) { r.scan = .09; r.prey = prey(r, 26, .72); } if (r.prey?.alive) steer(r.dir, A.subVectors(r.prey.pos, r.pos).normalize(), 2.4, dt); }
        let step = speed * dt; if (!gone) {
          let d = step, met = 0; if (!r.ghost) { const h = world.raycast(r.pos, r.dir, step, .45); if (h >= 0) { d = h; met = 1; world.normal(A.copy(r.pos).addScaledVector(r.dir, h), N); } const q = kit.props(r.pos, r.dir, d, .5, 1.5); if (q.d >= 0) { N.copy(q.n); const g = glassAt(B.copy(r.pos).addScaledVector(r.dir, q.d + .6)); if (!g || strike(g, 34, B, r.dir, 'halo') !== 'dead') { d = q.d; met = 2; } } }
          const c = cross(r.pos, r.dir, d, 1.0); for (let j = 0; j < c; j++) {
            const t = HIT[j].t; if (!t.alive) continue; const k = r.hit.indexOf(t); if (k >= 0 && G.time - r.when[k] < .42) continue; if (k >= 0) r.when[k] = G.time; else { r.hit.push(t); r.when.push(G.time); } B.copy(r.pos).addScaledVector(r.dir, HIT[j].d); E.subVectors(B, t.pos).normalize(); const res = strike(t, 40 * (1 + .1 * streak), B, r.dir, 'halo'); if (!r.landed) { r.landed = true; landed(); }
            G.fx.sparks(B, r.dir, 12, { color: HC, speed: 24, spread: .4, life: .4, size: .05 }); W2.crossVectors(r.dir, r.n).multiplyScalar(t.radius * 1.5 + .8); G.fx.beam?.(A.copy(t.pos).add(W2), S.copy(t.pos).sub(W2), HC, .16, .13); /* the cut itself, for an instant */ spark(GLOW.star, B, HC, 2.4, .13, 1); r.flash = 1;
            if (res === 'armor' || res === 'absorb' && t.kind !== 'chime') { d = HIT[j].d; r.pos.addScaledVector(r.dir, Math.max(0, d - .1)); rebound(r, E); met = -1; break; }
          }
          if (met >= 0) { const y0 = r.pos.y; r.pos.addScaledVector(r.dir, Math.max(0, met ? d - .05 : d)); kit.liquid(y0, r.pos, r.dir.y * d); if (met) { rebound(r, N); r.pos.addScaledVector(N, .12); if (met === 1 && rnd() < .6) kit.scorch(r.pos, .35, .25); } } r.trail?.push(r.pos);
        } if (r.age > 7) { G.fx.burst(r.pos, HC, 12, 6); gone = true; }
      }
      if (gone) { r.trail?.end?.(); rings[i] = rings[rings.length - 1]; rings.pop(); continue; }
      // it flies on edge, banking into its turns
      A.subVectors(r.dir, r.pre); r.pre.copy(r.dir); if (dt > 0 && A.lengthSq() < .2) r.n.addScaledVector(A, -Math.min(1, dt * 60) * 3); r.n.addScaledVector(r.dir, -r.n.dot(r.dir)); if (r.n.lengthSq() < .01) r.n.crossVectors(r.dir, X); r.n.normalize(); const k = (r.ghost ? .4 : 1) * (1 + r.flash * .8), s = 1.12 + .05 * streak; N.copy(r.n).addScaledVector(r.dir, -.75).normalize(); /* leaning back, so that it reads as a ring from behind */ poseRing(r.pos, N, r.spin, s, k * 1.5); blur.put(r.pos, N, 1.42 * s, -r.spin, HC, k * (.9 + .12 * streak)); glow.put(GLOW.soft, r.pos, r.pos, 2.5, HC, .30 * k); gfx.addLight(r.pos, HC, (85 + 14 * streak) * k, 20, i === 0);
    }
  }
  const poseRing = (p, n, a, s, k) => { Q2.setFromUnitVectors(S.set(0, 0, 1), n).multiply(Q.setFromAxisAngle(S, a)); mRing.put(p, Q2, s, HC, k); }; kit.haloBlade = (p, n, a, s, k) => { poseRing(p, n, a, s, k * 1.5); blur.put(p, n, 1.42 * s, -a, HC, k); }; // tempers.js draws the ones that keep watch
  // Rings still aboard wait under the sights: what you see is what you may throw. Sparks round them count the streak
  function holster(dt) {
    for (let i = 0; i < RINGS; i++) { slots[i] = damp(slots[i], i < RINGS - rings.length - kit.T.blades.length ? 1 : 0, 14, dt); const f = slots[i] * holdK; if (f < .04) continue; const ck = P.chaseK || 0, x = (i === 1 ? -1 : i === 2 ? 1 : 0) * (.50 + 1.9 * ck); A.copy(P.pos).addScaledVector(P.right, x).addScaledVector(P.up, -.74 + (i ? .03 : 0) - (1 - f) * .3 + ck * (i ? 2.2 : 3)).addScaledVector(P.fwd, 2.35 - 1.6 * ck); // seen from behind they ride above the wings
      N.copy(P.up).addScaledVector(P.fwd, -.75).addScaledVector(P.right, -x * .5).normalize(); poseRing(A, N, gfx.time * (2.4 + streak * 1.6) * (i & 1 ? -1 : 1) + i, .165 * f * (1 + 2 * ck), 1.0 + streak * .25); glow.put(GLOW.soft, A, A, .34, HC, .20 * f * (1 + .3 * streak)); }
    for (let i = 0; i < streak; i++) { const a = gfx.time * 2.6 + i * TAU / 5; A.copy(P.pos).addScaledVector(P.right, Math.cos(a) * .86).addScaledVector(P.up, -.70 + Math.sin(a) * .10).addScaledVector(P.fwd, 2.35 + Math.sin(a) * .3); glow.put(GLOW.soft, A, A, .15, HC, 1.5 * holdK * Math.min(1, streakT)); }
  }

  // ================================================================ KINDLE
  const globs = [], spare = [], burns = [], KC = kit.def('kindle').color, GRAV = 24; let pourT = 0, gun = 1, loopK = null, stickT = 0, poolT = 0; const lamps = Array.from({ length: 7 }, () => ({ p: v3(), n: v3(), w: 0 }));
  const kindle = {
    fire(dt, ticked) {
      stat(ticked); if (!loopK) loopK = G.audio.loop?.('kindle-loop', { gain: .8 }) || {}; pourT -= dt; let n = 0; while (pourT <= 0 && n++ < 3) { pourT += .1; pour(); } P.recoil = Math.max(P.recoil, .12); muzzle(0, -.9, 1.8, A); gfx.addLight(A, KC, 60 + rnd() * 30, 14); glow.put(GLOW.flame, A, B.copy(A).addScaledVector(P.fwd, -.5), .28, KC, .8, 0, .2);
    },
    release() { quietK(); }, cancel() { quietK(); }, step(dt) { stickT -= dt; stepGlobs(dt); stepBurns(dt); },
    clear() { quietK(); while (globs.length) spare.push(globs.pop()); burns.length = 0; pourT = 0; }
  };
  const quietK = () => { loopK?.stop?.(.18); loopK = null; };
  function newGlob() { if (globs.length >= MAXGLOB) { let o = 0; for (let i = 1; i < globs.length; i++) if (globs[i].mode && globs[i].age / globs[i].life > globs[o].age / globs[o].life) o = i; spare.push(globs[o]); globs[o] = globs[globs.length - 1]; globs.pop(); } const g = spare.pop() || { pos: v3(), vel: v3(), n: v3(), off: v3(), nOff: v3() }; g.mode = 0; g.age = 0; g.life = 5; g.r = .30 + rnd() * .10; g.grow = 0; g.seed = rnd(); g.host = null; g.flash = 0; g.check = rnd() * .4; g.wet = false; globs.push(g); return g; }
  function pour() {
    gun = -gun; const g = newGlob(); g.pour = true; muzzle(gun * .30, -1.02, 2.0, g.pos); D.subVectors(AIM, g.pos); const L = D.length(), t = Math.min(L, 34) / 50; D.divideScalar(L || 1); g.vel.copy(D).multiplyScalar(50).addScaledVector(P.vel, .35); g.vel.y += GRAV * t * .5; // lobbed so that it lands on the sights out to about 34 m
    g.vel.x += (rnd() - .5) * 1.8; g.vel.y += (rnd() - .5) * 1.8; g.vel.z += (rnd() - .5) * 1.8; g.n.copy(D); stat(false, 1); P.kick.addScaledVector(P.fwd, -.008);
  }
  const spent = new WeakMap();
  const burnOf = t => { for (const b of burns) if (b.t === t) return b; return null; };
  // A way in that armour does not cover: from the side, a hair from behind
  const seep = (t, s, o) => { if (t.fwd) { o.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().multiplyScalar(s).addScaledVector(t.fwd, .12).normalize(); } else o.set(s, 0, 0); return o; };
  function heat(t, n) { if (!t.alive || /prop/.test(t.kind || '')) return null; let b = burnOf(t); if (!b) { b = { t, heat: 0, last: 0, tick: .12, spread: .35, s: 1, flick: 0, fuse: 0, seed: rnd(), brim: clamp(4 + t.radius * 2.2, 5, 10) }; burns.push(b); } b.heat += n; b.last = G.time; return b; }
  function land(g, n) {
    g.n.copy(n); for (const o of globs) if (o !== g && o.mode === 1 && o.pos.distanceToSquared(g.pos) < 1.5 && o.n.dot(n) > .3) { o.r = Math.min(1.35, Math.cbrt(o.r ** 3 + g.r ** 3 * 1.6)); o.age = Math.min(o.age, .3); o.flash = 1; o.pos.lerp(g.pos, .18); return false; } /* drops run together into pools */ g.mode = 1; g.age = 0; g.life = 5.5 + rnd(); g.r *= 1.9; g.flash = 1; return true;
  }
  const splat = p => { if (stickT <= 0) { stickT = .075; snd('kindle-stick', { pos: p, gain: .6, rate: .85 + rnd() * .35 }); } };
  function stepGlobs(dt) {
    let lit = 0, used = 0; for (const l of lamps) l.w = 0; poolT -= dt; const scald = poolT <= 0; if (scald) poolT = .25; const L = G.level?.liquid;
    for (let i = globs.length - 1; i >= 0; i--) {
      const g = globs[i]; let dead = false; g.age += dt; g.flash = Math.max(0, g.flash - dt * 4); if (dt > 0 && g.mode === 0) {
        g.vel.y -= GRAV * dt; const sp = g.vel.length(), step = sp * dt; D.copy(g.vel).divideScalar(sp || 1); let d = step, met = 0; const h = world.raycast(g.pos, D, step, .12); if (h >= 0) { d = h; met = 1; } const q = kit.props(g.pos, D, d, .2, 1.4); if (q.d >= 0) { d = q.d; met = 2; N.copy(q.n); }
        let host = null; const c = cross(g.pos, D, d, .3); for (let j = 0; j < c && !host; j++) if (HIT[j].t.alive && HIT[j].t !== g.skip) { host = HIT[j].t; d = HIT[j].d; } const y0 = g.pos.y; g.pos.addScaledVector(D, d); if (g.skip && g.age > .25) g.skip = null;
        if (host) { // it takes hold of whatever it touches
          const decor = DECOR.test(host.kind || ''); E.subVectors(g.pos, host.pos).normalize(); strike(host, decor ? 9 : 3, g.pos, seep(host, 1, S), 'kindle', true); if (g.pour) { g.pour = false; landed(); } splat(g.pos); G.fx.sparks(g.pos, E, 5, { color: KC, speed: 9, spread: .9, life: .5, size: .045 }); if (decor) dead = true; else if (host.alive) { heat(host, 1); g.mode = 2; g.age = 0; g.life = 3.4; g.n.copy(E); attach(g, host, A.copy(host.pos).addScaledVector(E, host.radius)); g.nOff.copy(E); if (host.quat) g.nOff.applyQuaternion(Q.copy(host.quat).invert()); g.r *= 1.25; g.flash = 1; } else g.vel.multiplyScalar(.5);
        } else if (L && (y0 - L.y) * (g.pos.y - L.y) < 0) { E.set(g.pos.x, L.y, g.pos.z); G.fx.impact(E, Y, 'liquid', .18); if (L.kind === 'melt') dead = true; else { g.pos.y = L.y + .05; splat(g.pos); if (!land(g, Y)) dead = true; else g.wet = true; } } // it floats, and goes on burning
        else if (met) { if (met === 1) world.normal(g.pos, N); splat(g.pos); G.fx.sparks(g.pos, N, 4, { color: KC, speed: 8, spread: .9, life: .5, size: .045 }); if (met === 1 && rnd() < .3) kit.scorch(g.pos, .6, .4); if (!land(g, N)) dead = true; } if (g.age > 4 && g.mode === 0) dead = true;
      } else if (g.mode === 1) { // a pool runs slowly downhill, and falls if its ledge is gone
        if ((g.check -= dt) < 0) { g.check = .4; if (!g.wet && world.sd(g.pos.x, g.pos.y, g.pos.z) > 1 && !G.colliders.length) { g.mode = 0; g.age = 0; g.vel.set(0, -1, 0); } } if (!g.wet && dt > 0 && g.age < 1.6 && Math.abs(g.n.y) < .92) { A.set(0, -1, 0).addScaledVector(g.n, g.n.y); g.pos.addScaledVector(A, dt * 1.1 * (1 - g.age / 1.6)); const s = world.sd(g.pos.x, g.pos.y, g.pos.z); if (s < .6) g.pos.addScaledVector(g.n, .06 - s); }
        if (scald) for (const t of G.targets) if (LIVING(t) && t.pos.distanceToSquared(g.pos) < (t.radius + g.r + 1.9) ** 2) { const b = heat(t, .30); if (b) b.pool = true; }
      } else if (g.mode === 2) { if (!g.host.alive) { g.skip = null; g.host = null; g.mode = 0; g.age = 0; g.r *= .8; g.vel.set(rnd() - .5, rnd() * .8, rnd() - .5).multiplyScalar(13); } else { ride(g, g.pos); g.n.copy(g.nOff); if (g.host.quat) g.n.applyQuaternion(g.host.quat); } }
      if (dead || g.mode && g.age >= g.life) { spare.push(g); globs[i] = globs[globs.length - 1]; globs.pop(); continue; }
      const f = g.mode ? 1 - g.age / g.life : 1, lf = Math.min(1, f * 1.7 + .1);
      if (g.mode === 0) { A.copy(g.vel).normalize(); drop.put(g.pos, g.r * smooth(-.05, .34, g.age), A, -.55, 1, g.seed, .2); B.copy(g.pos).addScaledVector(A, -Math.min(2.6, g.age * 40 + .3)); glow.put(GLOW.flame, B, g.pos, .42 * smooth(0, .3, g.age), KC, .5, 0, g.seed); if (lit < 3 && i % 3 === 0) { lit++; gfx.addLight(g.pos, KC, 34, 12); } }
      else {
        g.grow = Math.min(1, g.grow + dt * 7); const r = g.r * (.55 + .45 * g.grow) * (.55 + .45 * lf); drop.put(g.pos, r, g.n, g.mode === 2 ? -1.1 * g.grow : g.grow, lf, g.seed, g.flash); /* on rock it spreads; on a machine it clings and runs */ A.copy(g.pos).addScaledVector(g.n, .25 * r); for (let j = 0; j < (gfx.q.particles > 64 && r > .5 ? 2 : 1); j++) { const h = (r * (j ? 1.6 : 2.6) + .3) * (.5 + .6 * lf); B.set(Math.sin(gfx.time * 2.7 + g.seed * 30 + j * 2) * h * .16, h, Math.cos(gfx.time * 2.1 + g.seed * 50 + j) * h * .16).addScaledVector(g.n, h * .45); tongue.put(j ? C.copy(A).addScaledVector(P.right, r * (g.seed > .5 ? .5 : -.5)) : A, B, r * (j ? .75 : 1.15), 1.15 * lf, g.seed + j * .31); } if (dt > 0 && rnd() < dt * .55 * lf) G.fx.sparks(A, Y, 1, { color: KC, speed: 3.5, spread: .5, life: 1.3, size: .035, grav: -.25 });
        let near = null; for (let j = 0; j < used; j++) if (lamps[j].p.distanceToSquared(g.pos) < 22) { near = lamps[j]; break; } if (!near && used < lamps.length) { near = lamps[used++]; near.p.copy(g.pos).addScaledVector(g.n, 1.1); near.n.copy(g.n); near.w = 0; } if (near) near.w += lf * (.5 + r);
      }
    }
    for (let j = 0; j < used; j++) { const l = lamps[j]; gfx.addLight(l.p, KC, Math.min(420, 125 * Math.sqrt(l.w)) * (.9 + .12 * Math.sin(gfx.time * 11 + j * 2) * Math.sin(gfx.time * 7.3 + j)), 20 + Math.min(16, l.w * 2), j < 3); }
  }
  function stepBurns(dt) {
    for (let i = burns.length - 1; i >= 0; i--) {
      const b = burns[i], t = b.t; if (!t.alive) { burns.splice(i, 1); if (b.heat > 2.5 && !DECOR.test(t.kind || '')) for (const o of G.targets) if (LIVING(o) && fair(o) && o.pos.distanceTo(t.pos) < t.radius + o.radius + 5) { heat(o, 2.5); G.fx.beam?.(t.pos, o.pos, KC, .10, .16); } continue; }
      if (G.time - b.last > .5) b.heat -= dt * 1.7; if (b.heat <= 0) { burns.splice(i, 1); continue; } if (dt <= 0) continue; b.flick = Math.max(0, b.flick - dt * 4);
      if ((b.tick -= dt) <= 0) { b.tick += .2; b.s = -b.s; A.copy(t.pos).addScaledVector(U.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), t.radius); if (strike(t, 1.8 * Math.min(b.heat, 10), A, seep(t, b.s, S), 'kindle', true) === 'dead') continue; if (rnd() < .5) G.fx.sparks(A, Y, 2, { color: KC, speed: 5, spread: .8, life: .8, size: .04, grav: -.1 }); }
      if ((b.spread -= dt) <= 0) { b.spread = .4; if (b.heat > 1.5 && LIVING(t)) for (const o of G.targets) if (o !== t && LIVING(o) && fair(o) && o.pos.distanceTo(t.pos) < t.radius + o.radius + 2.6 && !burnOf(o)) { heat(o, 2); C.copy(t.pos).lerp(o.pos, .5); G.fx.sparks(C, A.subVectors(o.pos, t.pos).normalize(), 12, { color: KC, speed: 12, spread: .6, life: .5, size: .05 }); splat(C); } } kit.T.wild(b, dt, heat, burnOf);
      const k = clamp(b.heat / b.brim), h = t.radius * (1.4 + .9 * k); S.subVectors(gfx.camera.position, t.pos).normalize(); A.copy(t.pos).addScaledVector(S, t.radius * .9); /* the near side, or the body would hide it */ B.copy(A); A.y -= t.radius * .35; B.y += h; for (let j = 0; j < 3; j++) { C.copy(A).addScaledVector(P.right, (j - 1) * t.radius * .55); S.set(0, h * (j === 1 ? 1.25 : .85), 0).addScaledVector(P.right, Math.sin(gfx.time * 4 + b.seed * 30 + j * 3) * t.radius * .3); if (t.vel) S.addScaledVector(t.vel, -.07); tongue.put(C, S, t.radius * (.55 + .35 * k), .45 + .8 * k, b.seed + j * .27); } gfx.addLight(B, KC, 40 + 130 * k, 14 + 6 * k);
      if (LIVING(t)) mark.put(MK.heat, t.pos, t.radius * 1.5 + .4, KC, .8, k, 0, t.radius + .5); if (b.heat >= b.brim) { b.heat = b.brim; b.fuse = b.fuse || G.time + .10 + rnd() * .10; if (G.time >= b.fuse && G.time - (spent.get(t) ?? -9) > .7) burst(b); } else b.fuse = 0;
    }
  }
  // Brimful: it goes off, and what is left lands on its neighbours
  function burst(b) {
    const t = b.t, p = E.copy(t.pos).clone(); b.heat = .5; b.fuse = 0; b.last = G.time; spent.set(t, G.time); for (const g of globs) if (g.host === t) g.age = g.life; snd('kindle-burst', { pos: p }); snd('explode-s', { pos: p, gain: .7 }); G.fx.explode(p, { size: 4 + t.radius, color: KC, heat: .9, smoke: .4, debris: false, light: .8, shock: .9 }); kit.W.bloom?.(p, KC, t.radius + 5.5, .45, 1.6); spark(GLOW.star, p, KC, 6 + t.radius, .24, 1.3);
    strike(t, 80, p, seep(t, 1, S), 'kindle-burst'); for (const o of [...G.targets]) { if (o === t || !o.alive || o.kind === 'chime' || leave(o)) continue; const d = o.pos.distanceTo(p) - o.radius - t.radius; if (d > 7) continue; B.subVectors(o.pos, p).normalize(); strike(o, 40 * (1 - .6 * clamp(d / 7)), A.copy(o.pos).addScaledVector(B, -o.radius), B, 'kindle-burst'); if (o.alive && G.time - (spent.get(o) ?? -9) > 3) heat(o, 2); } // one that has just burst is not lit again by its neighbours, or a crowd would burn for ever
    for (let i = 0; i < 6; i++) { const g = newGlob(); g.pour = false; g.r *= .85; g.pos.copy(p); g.vel.set(rnd() - .5, rnd() * .7, rnd() - .5).normalize().multiplyScalar(14 + rnd() * 9); g.pos.addScaledVector(g.vel, .06); g.skip = t; g.life = 4; if (world.sd(g.pos.x, g.pos.y, g.pos.z) < .2) g.pos.copy(p); }
  }

  // ================================================================ CHORUS
  const locks = [], lances = [], chords = [], CC = kit.def('chorus').color, MAXLOCK = 8, TOLL = 2, WIDE = .15, FAR = 95; let lockT = 0, loopC = null, painting = false, paintK = 0, lastLock = 0, volley = 0; const hues = Array.from({ length: 8 }, (_, i) => new THREE.Color().setHSL(.62 + i * .048, .95, .66));
  const chorus = {
    fire(dt, ticked, first) {
      stat(ticked); if (first) { locks.length = 0; lockT = 0; lastLock = G.time; loopC ||= G.audio.loop?.('chorus-loop', { gain: .5 }) || {}; } painting = true; loopC?.set?.({ gain: .4 + .07 * locks.length, rate: 1 + .02 * locks.length }); lockT -= dt; if (lockT <= 0 && locks.length < MAXLOCK) paint(); if (G.demo && locks.length && (locks.length >= MAXLOCK || G.time - lastLock > .3)) { sing(); lockT = .3; }
    },
    release() { quietC(); if (locks.length) sing(); }, cancel() { quietC(); locks.length = 0; },
    step(dt) { lean('chorus', TOLL * 4, locks.length > 0); paintK = damp(paintK, painting && live() ? 1 : 0, 12, dt); drawLattice(dt); stepLances(dt); painting = false; },
    clear() { quietC(); locks.length = 0; for (const l of lances) l.trail?.end?.(); lances.length = 0; chords.length = 0; painting = false; }
  };
  const quietC = () => { loopC?.stop?.(.15); loopC = null; };
  // Whatever new thing is nearest the sight line; when nothing new is there, the same one again, more slowly
  function paint() {
    let best = null, bs = 9; for (const t of G.targets) { if (!t.alive || DECOR.test(t.kind || '') || !want(t, 'chorus')) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > FAR + t.radius) continue; const an = angle(t, L); if (an > WIDE) continue; let n = 0; for (const l of locks) if (l.t === t) n++; if (t.kind === 'chime' && t.i !== undefined && G.director.chimes?.[t.i]?.state !== 'asleep') continue; if (n && G.time - lastLock < .17) continue; const s = an + n * 1 + L * .0005 + (t.kind === 'chime' ? .5 : 0); if (s < bs && world.clear(P.pos, B.copy(t.pos).addScaledVector(A.normalize(), -t.radius * .9), .03)) { bs = s; best = t; } }
    if (!best) { lockT = .04; return; } if (!pay(TOLL)) { lockT = 1.3; snd('empty', { gain: .6 }); return; } const n = locks.length; locks.push({ t: best, k: 0, seed: rnd(), c: hues[n], age: 0 }); kit.T.voice(locks[n], n); lockT = .095; lastLock = G.time; snd('chorus-lock', { gain: .8, rate: pitch(NOTES[n]) }); snd('lock', { gain: .18, rate: pitch(NOTES[n]) }); if (n === MAXLOCK - 1) { snd('echo-right', { gain: .45, rate: pitch(12) }); spark(GLOW.star, M.set(0, -.5, 2.6), CC, 1.4, .2, .9, true); }
  }
  function sing() {
    const n = locks.length; let far = 0, kinds = 0; for (let i = 0; i < n; i++) { const l = locks[i]; far = Math.max(far, l.t.pos.distanceTo(P.pos)); let first = true; for (let j = 0; j < i; j++) if (locks[j].t === l.t) first = false; if (first) kinds++; } const full = n > 1 && kinds === n, T = clamp(far / 95, .5, 1.05), dmg = 32 * (full ? 1 + .08 * n : 1), chord = { n, left: n, full, pts: [], t: -1, notes: n, hit: false }; volley++;
    for (let i = 0; i < n; i++) { const q = locks[i], a = (i + .5) / n * TAU + volley, x = Math.cos(a), y = Math.sin(a), l = { a: v3(), c1: v3(), end: v3().copy(q.t.pos), pos: v3(), was: v3(), dir: v3().copy(P.fwd), t: q.t, age: -i * .022, T, dmg, c: q.c, chord, ph: rnd() * TAU, turn: i & 1 ? 1 : -1, amp: .5 + rnd() * .5, side: v3(), push: v3(), up: v3(), trail: G.fx.trail?.(q.c, .22, 17, .4) }; muzzle(x * .9, y * .45 - .45, 1.8, l.a); l.pos.copy(l.a); l.was.copy(l.a); const L = l.a.distanceTo(q.t.pos), f = Math.min(16, L * .42); l.c1.copy(l.a).addScaledVector(P.fwd, f * .75).addScaledVector(P.right, x * f * .75).addScaledVector(P.up, y * f * .6); l.side.copy(P.right).multiplyScalar(x).addScaledVector(P.up, y); l.up.crossVectors(P.fwd, l.side); lances.push(l); if (!kit.T.canon(l, q, i, n)) spark(GLOW.star, l.a, q.c, 1.2, .14, .9); }
    stat(false, 1); snd('chorus', { gain: (.6 + n * .05) * (kit.T.on('chorus') ? .3 : 1), rate: 1 }); P.recoil = Math.min(1, P.recoil + .15 + n * .07); P.kick.addScaledVector(P.fwd, -.03 - n * .015); G.fx.ring?.(muzzle(0, -.4, 3, A), P.fwd, CC, 2 + n * .25, .35); gfx.addLight(A, CC, 60 * n, 22); locks.length = 0;
  }
  function stepLances(dt) {
    for (let i = lances.length - 1; i >= 0; i--) {
      const l = lances[i]; l.age += dt; if (l.age < 0) continue; const u = Math.min(1, l.age / l.T);
      if (l.t && !l.t.alive) { let b = null, bd = 26; for (const t of G.targets) if (LIVING(t) && want(t, 'chorus')) { const d = t.pos.distanceTo(l.end); if (d < bd && (b === null || d < bd)) { bd = d; b = t; } } l.t = b; } if (l.t) l.end.lerp(l.t.pos, u > .96 ? 1 : 1 - Math.exp(-14 * dt));
      // slow out of the hand, then all in together: the same instant for every one
      const e = u * u * (1.6 - .6 * u) * .85 + u * .15, s = 1 - e, env = Math.sin(Math.PI * Math.min(1, u * 1.02)) * l.amp; l.was.copy(l.pos); l.pos.copy(l.a).multiplyScalar(s * s).addScaledVector(l.c1, 2 * s * e).addScaledVector(l.end, e * e); const w = l.ph + u * 5.5 * l.turn; l.pos.addScaledVector(l.side, Math.cos(w) * env).addScaledVector(l.up, Math.sin(w) * env); const sd = world.sd(l.pos.x, l.pos.y, l.pos.z); N.set(0, 0, 0); if (sd < .9) world.normal(l.pos, N).multiplyScalar(Math.min(3.5, 1.2 - sd)); l.push.lerp(N, 1 - Math.exp(-11 * dt)); l.pos.addScaledVector(l.push, 1 - u * u * u * u); /* round the rock, without a corner in its path */ A.subVectors(l.pos, l.was); if (A.lengthSq() > 1e-4) l.dir.copy(A).normalize(); if (l.pos.distanceToSquared(gfx.camera.position) > 60) l.trail?.push(l.pos); // no fat ribbons across the glass
      if (u >= 1) { land2(l); l.trail?.end?.(); lances[i] = lances[lances.length - 1]; lances.pop(); continue; }
      C.copy(l.pos).addScaledVector(l.dir, -.7); core.put(0, C, l.dir, .85, .11, l.c, 1.1); B.copy(l.pos).addScaledVector(l.dir, -3.4); glow.put(GLOW.bolt, B, l.pos, .46, l.c, 1); glow.put(GLOW.soft, l.pos, l.pos, 1.1, l.c, .7); gfx.addLight(l.pos, l.c, 44, 14);
    }
    for (let i = chords.length - 1; i >= 0; i--) { // the figure the chord drew, hanging in the air a moment
      const c = chords[i]; c.t += dt; const f = c.t / .5; if (f >= 1) { chords.splice(i, 1); continue; } const n = c.pts.length; for (let j = 0; j < n; j++) for (let s = 1; s <= (n > 5 ? 2 : 1); s++) { const a = c.pts[j], b = c.pts[(j + s) % n]; if (a === b || s === 2 && n < 5) continue; C.copy(a).lerp(b, .5).addScaledVector(Y, a.distanceTo(b) * .08); thread.put(TH.chord, a, b, C, s > 1 ? .10 : .20, hues[j], (s > 1 ? .5 : 1) * kit.calm(), f, j * .13, .12 * f, 40); }
    }
  }
  function land2(l) {
    const c = l.chord; if (l.t) { A.subVectors(l.t.pos, l.a).normalize(); D.copy(l.dir).addScaledVector(A, 1).normalize(); B.copy(l.t.pos).addScaledVector(D, -l.t.radius * .9); const res = strike(l.t, l.dmg, B, D, 'chorus'); if (!c.hit) { c.hit = true; landed(); } N.copy(D).negate(); if (!kit.refused(B, N, D)) G.fx.impact(B, N, res === 'armor' ? 'metal' : 'glass', .4); G.fx.sparks(B, N, 12, { color: l.c, speed: 20, spread: 1, life: .5, size: .05 }); if (!c.pts.some(p => p.distanceToSquared(l.end) < 1)) c.pts.push(l.end.clone()); } else B.copy(l.end);
    spark(GLOW.star, B, l.c, 3.4, .2, 1.2); spark(GLOW.ring, B, l.c, 3.2, .34, .9); G.fx.flash?.(B, l.c, 170, 17, .28); if (--c.left > 0) return; // the last one home sounds the chord
    const k = c.n; for (let i = 0; i < Math.min(k, 4); i++) snd('echo-right', { pos: B, gain: .5, rate: pitch(NOTES[Math.min(7, Math.round(i * (k - 1) / Math.max(1, Math.min(k, 4) - 1)))]) }); if (c.full && c.pts.length > 1) { c.t = 0; chords.push(c); C.set(0, 0, 0); for (const p of c.pts) C.add(p); C.divideScalar(c.pts.length); if (k >= 5) { gfx.shock(C, 18 + k * 3, .035 * kit.calm(), .5); P.shake(.10); } if (k >= MAXLOCK) kit.W.bloom?.(C, CC, 16, .6, 1.4); }
  }
  function drawLattice(dt) {
    for (let i = locks.length - 1; i >= 0; i--) { const l = locks[i]; l.k = Math.min(1, l.k + dt * 7); l.age += dt; if (!l.t.alive || l.t.pos.distanceTo(P.pos) > FAR * 1.5) { locks.splice(i, 1); P.refuel(cost(TOLL)); } } if (paintK < .02) return; const n = locks.length, R = 30, w = Math.tan(WIDE) * R, r2 = 13, w2 = w * r2 / R;
    mark.put(MK.sweep, A.copy(P.pos).addScaledVector(P.fwd, R), w * 1.12, CC, 1.25 * paintK, n / MAXLOCK, 0, R - 8); // threads reach out to the circle and cross on the way
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + gfx.time * (i & 1 ? .5 : -.5), x = Math.cos(a), y = Math.sin(a); muzzle((i & 1 ? 1 : -1) * .7, -.62, 1.6, A); B.copy(P.pos).addScaledVector(P.fwd, r2).addScaledVector(P.right, x * w2).addScaledVector(P.up, y * w2); C.copy(P.pos).addScaledVector(P.fwd, r2 * .5).addScaledVector(P.right, -y * w2).addScaledVector(P.up, x * w2 - .4); thread.put(TH.lattice, A, B, C, .028, i < n ? hues[i] : CC, paintK * (i < n ? .8 : .5), 0, i * .37); }
    for (let i = 0; i < n; i++) { const l = locks[i], t = l.t; let same = 0; for (let j = 0; j < i; j++) if (locks[j].t === t) same++; muzzle((i & 1 ? 1 : -1) * (.5 + i * .05), -.62, 1.7, A); const L = A.distanceTo(t.pos); B.copy(t.pos).addScaledVector(S.subVectors(P.pos, t.pos).normalize(), t.radius * .8); C.copy(A).lerp(B, .5).addScaledVector(P.right, (i & 1 ? 1 : -1) * L * (.06 + .02 * (i >> 1))).addScaledVector(P.up, L * .05 * Math.sin(i * 1.9)); thread.put(TH.lattice, A, B, C, .05, l.c, paintK * .95, l.k, l.seed, .05 + .25 * (1 - l.k), 24); mark.put(MK.lock, t.pos, (t.radius * 1.25 + .7) * (1 + same * .26), l.c, 1.25 * paintK, smooth(0, 1, l.k), i * .7 + same, t.radius + .6); if (!same) gfx.addLight(B, l.c, 22 * l.k, 9); }
    gfx.addLight(muzzle(0, -.5, 2.4, A), CC, (16 + n * 7) * paintK, 12);
  }

  G.events.on('state', ({ state }) => { if (state !== 'play' && state !== 'complete') { quietK(); quietC(); } });
  // a word of teaching the first time each comes aboard
  const bowStep = bow.step; bow.step = dt => { if (hint && (hintT -= dt) <= 0) { G.events.emit('toast', { text: hint[0], sub: hint[1], tone: 'info', time: 6 }); hint = null; } bowStep(dt); };
  kit.arms = { spears, rings, globs, burns, locks, lances, get streak() { return streak; }, get draw() { return bowAge; } }; // for tests and for anyone who wants to look
  return { tidebow: bow, halo, kindle, chorus };
}
