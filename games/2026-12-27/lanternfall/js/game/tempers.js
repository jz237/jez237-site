// Tempers: second natures. Each changes how a weapon is used, not how hard it hits. They are found in the deep hollows, kept for good in
// save.progress.tempers {id: awake?}, and may be put to sleep in the songbook. The weapons ask on(id) at the few places where the two natures part.
// Drawing is immediate, like weapons.js: pools are emptied and refilled every frame, so nothing can leak.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, spare, want } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { SECOND } from '../ui/lore.js';
import { createTempersA } from './tempers-a.js'; // pulse, auger, tether, vesper
import { create as deepest } from './tempers-b.js'; // chorus, glow-lamp and stillwater
import { create as sung } from './tempers-c.js'; // drawstring, parasol, couplet (and kinsong, in friend.js): the third chimes of the first second verses
import { create as shone } from './tempers-d.js'; // burningglass, silhouette: the two caches of the open ground
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), F = v3(), N = v3(), S = v3(), O = v3(), U = v3(), V = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const LIVING = t => t.alive && !/prop|crystal|lamp/.test(t.kind || '') && t.kind !== 'chime', NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26], pitch = n => Math.pow(2, n / 12);
const HUES = [col(1, .26, .40), col(1, .74, .20), col(.22, .74, 1)], GOLD = col(1, .74, .30), VIOLET = col(.60, .34, 1), SUN = col(1, .56, .18), FIRE = col(1, .44, .10), AMBER = col(1, .54, .10);

// ---------------------------------------------------------------- three small pools of our own
// Sheets: a string that hums, the curtain of light under it, the parts of a split beam, reaching fire, what a singularity throws, and its sight line
const SH = { string: 0, curtain: 1, split: 2, fire: 3, jet: 4, sight: 5 };
function sheets(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'temper-sheet', attributes: 'in vec4 iA,iB,iC,iD,iE;', varyings: 'vec4 vL;vec4 vC;vec4 vD;', head: kit.HEAD,
    vertexHead: /* glsl */`vec3 path(float t,int K){vec3 a=iA.xyz,d=iB.xyz-a;if(K==3){float s=1.-t;return a*s*s+iE.xyz*2.*s*t+iB.xyz*t*t;}vec3 p=a+d*t;if(K==0){vec3 x=normalize(cross(d,vec3(.13,1.,.21))),y=normalize(cross(d,x));float w=iD.y,n=max(2.,floor(length(d)*.11));p+=(x*sin(t*PI*n)*sin(uTime*31.+iD.w*9.)+y*sin(t*PI*(n+1.))*sin(uTime*23.+iD.w*5.)*.7)*w;}return p;}`,
    vertex: /* glsl */`float t=position.x,y=position.y;int K=int(iB.w+.5);vec3 d=iB.xyz-iA.xyz;float L=length(d);if(K==1){vec3 up=iE.xyz,sd=normalize(cross(d,up)+vec3(1e-5));float q=y*.5+.5,f=t*L+iD.w*40.;pos=iA.xyz+d*t+up*q*(.62+.38*sin(f*.21+uTime*.6)*sin(f*.083-uTime*.31))+sd*(sin(f*.33+uTime*1.1)*1.5+sin(f*.87-uTime*1.7)*.55)*q;nrm=sd;vL=vec4(t,q,L,length(up));}
else{vec3 p=path(t,K),q=path(t+.012,K),T=normalize(q-p+1e-6),e=uEye-p,sd=cross(T,e);sd/=max(length(sd),1e-4);float hw=iA.w;if(K==4)hw*=mix(.55,1.7,sqrt(t));if(K==3)hw*=mix(1.,.25,t);hw=max(hw,length(e)*.0045*step(1e-4,hw));pos=p+sd*y*hw;vL=vec4(t,y,L,hw);}vC=iC;vD=vec4(iD.x,iB.w,iD.z,iD.w);`,
    fragment: /* glsl */`int K=int(vD.y+.5);float t=vL.x,y=vL.y,yy=y*y,u=t*vL.z,k=vC.a,v=vD.x,sd=vD.w,ed=1.-smoothstep(.72,1.,abs(y)),near=smoothstep(.6,3.2,vDepth);vec3 C=vC.rgb;
if(K==0){float b1=pow(.5+.5*sin(u*.9-uTime*13.+sd*9.),18.),b2=pow(.5+.5*sin(u*.63+uTime*9.+sd*4.),22.);c.rgb=(mix(C,vec3(1.),.75)*exp(-yy*110.)*(5.+7.*v)+C*exp(-yy*9.)*(.9+1.2*v)+mix(C,vec3(1.),.5)*exp(-yy*20.)*(b1+b2)*3.2)*k*ed*soft(.3)*near;}
else if(K==1){float q=y,f=u*1.+sd*60.,ray=vnoise(vec3(f*1.5,uTime*.55,q*.35)),fine=vnoise(vec3(f*5.5,uTime*1.1,q*.5+3.)),fold=vfbm(vec3(f*.22-uTime*.12,q*.5,uTime*.16+sd));float bright=pow(ray,2.)*(.35+1.1*fine)*smoothstep(.22,.62,fold)*12.+.5;float fall=exp(-q*2.9)+.30*smoothstep(0.,.10,q)*exp(-q*1.5);vec3 T=mix(C,mix(C.gbr,vec3(.62,.22,1.),.7),smoothstep(.03,.6,q));c.rgb=T*bright*fall*k*smoothstep(0.,.05,t)*smoothstep(1.,.95,t)*(1.-smoothstep(.75,1.,q))*soft(1.6)*smoothstep(1.,7.,vDepth);}
else if(K==2){float run=.72+.5*vnoise(vec3(u*.7-uTime*46.,y,sd*9.));float bar=pow(.5+.5*sin(u*2.1-uTime*38.+sd*5.),10.);c.rgb=(mix(C,vec3(1.),.65)*exp(-yy*110.)*7.5+C*exp(-yy*9.)*3.2*run+C*exp(-pow((abs(y)-.5)/.12,2.))*(.35+bar*1.5))*k*ed*soft(.4)*near;}
else if(K==3){float n=vfbm(vec3(u*.6-uTime*7.,y*1.7,sd*13.+uTime)),d=sat((1.-abs(y))*1.5+(n-.62)*2.4);float on=smoothstep(v,v-.10,t);float ht=d*on*(1.-.35*t);c.rgb=(vec3(1.,.10,.005)*smoothstep(0.,.3,ht)*2.2+vec3(1.,.38,.03)*ht*ht*7.+vec3(1.,.78,.36)*pow(ht,4.)*9.)*k*soft(.5)*near;c.a=.10*smoothstep(0.,.5,ht)*sat(k);}
else if(K==4){float a=asin(clamp(y,-1.,1.)),n=vfbm(vec3(u*.5-uTime*30.,y*2.,sd*11.)),h1=pow(.5+.5*sin(u*1.1-uTime*44.+a*2.),5.),h2=pow(.5+.5*sin(u*1.7-uTime*58.-a*2.4+2.),8.);float f=1.-v,body=sat((1.-abs(y))*1.4+(n-.6)*2.);c.rgb=(vec3(1.,.96,.90)*exp(-yy*(40.+60.*v))*9.+C*body*(.7+2.2*h1)+mix(C,vec3(1.,.55,.25),.7)*body*h2*2.4)*f*f*k*smoothstep(1.,.6,t)*smoothstep(0.,.03,t)*soft(.8)*near;c.a=body*.25*f*sat(k)*smoothstep(1.,.6,t);}
else{float w=fract(u*.34-uTime*1.5),dash=smoothstep(.0,.10,w)*smoothstep(.62,.45,w);c.rgb=(mix(C,vec3(1.),.45)*exp(-yy*30.)*2.4+C*exp(-yy*5.)*.5)*dash*(1.-t)*(.35+v)*k*ed*soft(.4)*near;}
c.rgb*=exp(-vDepth*uFogD*.45);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.strip(48), mat, 72, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4], ['iE', 4]], kit.gfx.fScene, 7));
  // v: how awake (or, for a jet, how spent). amp: how far a string swings. e: the bend of a fire, the height of a curtain
  p.put = (kind, a, b, w, c, k = 1, v = 0, amp = 0, seed = 0, e = Y) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [q, r, s, t, z] = p.d; q[i] = a.x; q[i + 1] = a.y; q[i + 2] = a.z; q[i + 3] = w; r[i] = b.x; r[i + 1] = b.y; r[i + 2] = b.z; r[i + 3] = kind; s[i] = c.r; s[i + 1] = c.g; s[i + 2] = c.b; s[i + 3] = k; t[i] = v; t[i + 1] = amp; t[i + 2] = 0; t[i + 3] = seed; z[i] = e.x; z[i + 1] = e.y; z[i + 2] = e.z; }; return p;
}
// Sigils: small drawn signs that face the eye, a little in front of what they mean
const SG = { iris: 0, hand: 1, sweep: 2, corona: 3, charge: 4 };
function sigils(kit) {
  const mat = kit.gfx.fxMaterial({
    name: 'temper-sigil', attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;vec4 vD;', head: kit.HEAD,
    vertex: 'vec3 to=uEye-iA.xyz;float ds=length(to);to/=max(ds,.01);vec3 r=normalize(cross(vec3(.01,1.,.02),to)),u=cross(to,r);float z=min(iC.w,ds*.6),l=ds-z,s=max(iA.w*l/ds,l*.012*step(1e-4,iA.w));pos=iA.xyz+to*z+(r*position.x+u*position.y)*s;vC=iB;vD=iC;',
    fragment: /* glsl */`int K=int(vD.x+.5);vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.x,p.y),v=vD.y,sd=vD.z,g=0.,ink=0.;vec3 C=vC.rgb;if(r>1.)discard;float aa=max(fwidth(r),.012);
if(K==0){ // three leaves close on the spot; when they meet, the light comes apart
 float a=an+uTime*mix(.8,3.2,v)+v*2.,q=abs(fract(a/6.2832*3.)-.5)*2.,R=mix(.95,.34,v);float leaf=smoothstep(aa+.03,0.,abs(r-R-.10*q*(1.-v)))*smoothstep(1.05-.55*v,.55-.55*v,q);float tip=smoothstep(.10,.0,length(vec2(r-R,(1.-q)*.35*R)))*(1.-.4*v);vec3 S=hue(floor(fract(a/6.2832*3.+.5)*0.+a/6.2832*3.)*.42);c.rgb=mix(C,S,.35)*(leaf*1.7+tip*2.)*(.4+.9*v)*vC.a;c.a=leaf*.35*sat(vC.a);}
else if(K==1){ // five fingers round the marked one, and a bright point for each dart that will come
 float a=an+sd*.7+sin(uTime*2.+sd*9.)*.06,q=fract(a/6.2832*3.),f=abs(q-.5),R=mix(1.02,.72,v);vec2 w=vec2((f)*6.2832/3.*r,r-R);float hook=smoothstep(aa+.045,.0,abs(w.y+w.x*.85))*smoothstep(.30,.24,w.x);g=hook*2.6+exp(-r*r*90.)*2.2*v+(1.-v)*exp(-pow((r-.95*v)/.07,2.))*2.4;float n=vC.a>9.?0.:0.;ink=smoothstep(.14,0.,abs(w.y+w.x*.85))*smoothstep(.34,.24,w.x)*.5;c.rgb=mix(C,vec3(1.),.25)*g*vC.a;c.a=sat(ink*vC.a);}
else if(K==2){ // the reach of the open hand: twelve small strokes, lit as they are spent
 float q=(an+3.14159)/6.28318*12.,i=floor(q),f=abs(fract(q)-.5);float on=step(i+.5,v*12.),lim=step(i+.5,sd*12.);float b=smoothstep(aa+.012+.016*on,0.,abs(r-.92+.05*on))*smoothstep(.40,.30,f);g=b*(.28+2.6*on)*mix(.25,1.,lim);ink=smoothstep(.06,0.,abs(r-.92))*.2*lim;c.rgb=C*g*vC.a;c.a=sat(ink*vC.a);}
else if(K==3){ // the breath of a small sun
 vec2 q=vec2(cos(an),sin(an));float n=vfbm(vec3(q*1.9+sd*7.,uTime*.55-r*1.4)),n2=vnoise(vec3(q*5.5+sd*3.,uTime*1.3-r*4.));float e=max(r-.42,0.)/.58,fl=pow(sat(1.-e),2.6)*(.25+2.1*pow(n,2.)*(.5+n2));float loop=smoothstep(.05,0.,abs(r-.52-.16*n))*smoothstep(.55,.75,vnoise(vec3(q*2.6+sd*11.,uTime*.3)));float body=smoothstep(.36,.44,r);c.rgb=(C*fl*2.2*body+C*C*pow(sat(1.-r),2.)*.8+mix(C,vec3(1.,.9,.7),.4)*loop*1.6*body)*vC.a;c.rgb*=soft(1.);}
else{ // a charge crawling over metal
 float seg=0.;for(int i=0;i<3;i++){float fi=float(i),h=floor(uTime*17.+fi*.33+sd*7.);float a0=h11(h+fi*7.1+sd*31.)*6.2832,wd=.5+1.1*h11(h*1.7+fi);float da=abs(mod(an-a0+3.14159,6.2832)-3.14159);float jag=(vnoise(vec3(an*5.,h,fi*9.))-.5)*.34+(vnoise(vec3(an*16.,h,fi*5.))-.5)*.14;float ed=abs(r-.74-jag),ln=smoothstep(aa+.05,0.,ed)*1.5+exp(-ed*14.)*.5;seg+=ln*smoothstep(wd,wd*.5,da)*step(fi,v*3.);}
 float arcv=step((an+3.14159)/6.28318,v)*smoothstep(aa+.02,0.,abs(r-.95));g=seg*(2.4+2.4*v)+arcv*2.2+smoothstep(.98,.70,r)*smoothstep(.45,.75,r)*.3*v;ink=(smoothstep(.05,0.,abs(r-.95))*.35);c.rgb=mix(C,vec3(1.),.3*seg)*g*vC.a;c.a=sat(ink*vC.a);}
c*=K==3?1.:smoothstep(.5,2.,vDepth);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.quad(), mat, 64, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 9));
  p.put = (kind, o, size, cl, k = 1, v = 0, seed = 0, near = 0) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, c] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = size; b[i] = cl.r; b[i + 1] = cl.g; b[i + 2] = cl.b; b[i + 3] = k; c[i] = kind; c[i + 1] = v; c[i + 2] = seed; c[i + 3] = near; }; return p;
}
// Small suns: a boiling skin, darker where it has cooled
function sunPool(kit) {
  const mat = kit.gfx.gMaterial({
    name: 'small-sun', attributes: 'in vec4 iA,iC;', varyings: 'vec4 vC;', vertex: 'float sw=vnoise(position*2.3+vec3(iC.x*31.,uTime*.9,0.))-.5;pos=iA.xyz+position*iA.w*(1.+.13*sw);nrm=position;vC=iC;',
    surface: /* glsl */`float n=vfbm(vObj*2.7+vec3(vC.x*20.,-uTime*.30,uTime*.17)),g=vnoise(vObj*10.+vec3(uTime*.7,vC.x*9.,0.)),f=sat(dot(s.normal,V));float cell=smoothstep(.30,.62,n)*(.65+.5*g),ht=sat(cell*(.45+.65*f)+.12);s.albedo=vec3(.03,.015,.008);s.rough=.8;s.emissive=(vec3(1.,.13,.01)*(1.+1.6*ht)+vec3(1.,.38,.045)*ht*ht*4.6+vec3(1.,.72,.30)*pow(ht,6.)*4.+vec3(1.,.36,.05)*pow(1.-f,2.5)*2.2)*vC.y;`
  }), p = kit.pool(new kit.Pool(kit.G, new THREE.IcosahedronGeometry(1, 3), mat, 20, [['iA', 4], ['iC', 4]], kit.gfx.gScene));
  p.put = (o, r, seed, k) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = r; b[i] = seed; b[i + 1] = k; }; return p;
}
const cone = (r, h, n = 6) => flat(new THREE.ConeGeometry(r, h, n)), torus = (R, r, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc);
const knotShape = () => build([[flat(new THREE.TetrahedronGeometry(.34, 0)), MIX.glint], [flat(new THREE.TetrahedronGeometry(.34, 0)), MIX.glint, [0, 0, 0], [0, 0, Math.PI]], [flat(new THREE.IcosahedronGeometry(.13, 0)), MIX.glow]]);
// What a temper looks like before it is taken (pickups.js draws it round the weapon's own relic): three tines like a jeweller's claw, and a ring that is not quite closed
export const setting = () => build([...[0, 1, 2].flatMap(i => { const a = i * TAU / 3, s = Math.sin(a), c = Math.cos(a), P = [[1.02, -.62, .5], [1.16, 0, 0], [1.02, .62, -.5]]; return [...P.map(([r, y, t]) => [new THREE.CylinderGeometry(.036, .05, .72, 6), MIX.brass, [s * r, y, c * r], [t * c, 0, -t * s]]), [cone(.075, .34, 5), MIX.glint, [s * .80, 1.06, c * .80], [-c * .95, 0, s * .95]], [cone(.075, .34, 5), MIX.glint, [s * .80, -1.06, c * .80], [Math.PI + c * .95, 0, -s * .95]], [flat(new THREE.OctahedronGeometry(.10, 0)), MIX.glow, [s * 1.18, 0, c * 1.18], [0, 0, 0], [1, 1.7, 1]]]; }), [torus(1.30, .040, 6, 44, 5.2), MIX.brass, [0, 0, 0], [H, 0, 0]], [torus(1.36, .016, 5, 44, 5.2), MIX.glow, [0, 0, 0], [H, 0, 0]], [flat(new THREE.IcosahedronGeometry(.085, 0)), MIX.glow, [1.30, 0, 0]]]);

export function createTempers(kit) {
  const { G, gfx, P, W, AIM, GLOW, RIB, WHITE, HOT, glow, rib, core, spark, strike, splash, muzzle, def } = kit, world = G.world, sheet = sheets(kit), sigil = sigils(kit), sun = sunPool(kit), mKnot = kit.model(knotShape(), 6);
  const snd = (n, o) => G.audio.play(n, o), cost = n => n * G.mods.get('cost'), nearSeg = (p, a, b, out) => { S.subVectors(b, a); const t = clamp(out.subVectors(p, a).dot(S) / Math.max(S.lengthSq(), 1e-4)); out.copy(a).addScaledVector(S, t); return t; };
  // ---------------------------------------------------------------- what the pilot has found
  // The autopilot only borrows what it picks up: nothing it does may touch the save
  const lent = new Set(), book = () => { const p = G.save.progress, b = p.tempers; return b && typeof b === 'object' && !Array.isArray(b) ? b : G.demo ? {} : p.tempers = {}; };
  const T = {
    // in a dated night none of them is awake: everybody flies with the same. What is in the book stays there to be seen
    ids: Object.keys(SECOND), has: id => !!SECOND[id] && (lent.has(id) || Object.hasOwn(book(), id)), on: id => !G.night?.dated && (lent.has(id) || book()[id] === true && !!SECOND[id]),
    // Asked by strike() for every blow of the ship: weigh before it lands (returns what it is worth), felt after it has (h0: what the target had before). Only tempers-c.js answers
    weigh: (t, n) => n, felt() { },
    set(id, awake) { if (!T.has(id) || lent.has(id)) return false; book()[id] = !!awake; G.save.write(); return true; },
    // Found: the weapon it belongs to comes to hand, the room lights up, and the change is said in plain words
    learn(id, at) {
      const s = SECOND[id], w = def(id); if (!s || !w) return false; const fresh = !T.has(id), first = !Object.keys(book()).length; if (G.demo) lent.add(id); else { book()[id] = true; G.save.write(); } if (!w.unlocked) { W.unlock(id, true); if (!G.demo && G.mode === 'campaign') { const p = G.save.progress; p.arms = [...new Set([...(p.arms || []), id])]; (p.met ||= {})[id] = 1; G.save.write(); } } /* it brings its weapon with it, without a second fanfare */ if (w.max) W.addAmmo(id, 2); W.select(id); if (!fresh) return false;
      snd('temper', { gain: 1 }); snd('boon', { gain: .55 }); G.slowmo = Math.max(G.slowmo, .8); if (at) { gfx.wave?.(at, w.color, { speed: 46, life: 3.2, strength: kit.calm() * 1.2, wide: 5 }); gfx.shock(at, 46, .05 * kit.calm(), .9); G.fx.ring?.(at, P.fwd, w.color, 16, .9); }
      const key = G.menu.songs?.keyOf?.(id) || ''; if (!G.demo) { if (innerWidth > 700) G.hud.card?.('A second nature', `${w.name}: ${s[0].toLowerCase()}`, '', 3.4); G.events.emit('toast', { text: s[0], sub: [s[1], first ? 'The songbook can put it to sleep.' : key].filter(Boolean).join(' '), tone: 'good', time: 8.5 }); } G.events.emit('temper', { id, name: s[0] }); return true;
    }
  };

  // ---------------------------------------------------------------- things flung: needles of crystal, and what a singularity gives back
  const flung = [], spareF = [];
  function fling(p, d, c, o) { if (flung.length >= 96) return; const f = spareF.pop() || { pos: v3(), dir: v3() }; f.pos.copy(p); f.dir.copy(d).normalize(); f.c = c; f.age = 0; f.t = null; f.scan = rnd() * .08; f.seed = rnd(); f.speed = o.speed; f.dmg = o.dmg; f.kind = o.kind; f.turn = o.turn; f.life = o.life; f.w = o.w; f.reach = o.reach || 48; f.pass = o.pass || 0; flung.push(f); }
  function stepFlung(dt) {
    let lit = 0; for (let i = flung.length - 1; i >= 0; i--) {
      const f = flung[i]; let dead = (f.age += dt) > f.life; if (dt > 0) {
        if (f.t && !f.t.alive) f.t = null; if (!f.t && (f.scan -= dt) <= 0) { f.scan = .12; let bs = f.reach; for (const t of G.targets) { if (!LIVING(t) || !want(t)) continue; const L = A.subVectors(t.pos, f.pos).length(); if (L > f.reach || A.dot(f.dir) < L * .80) continue; const s = L * (2 - A.dot(f.dir) / L) + rnd() * 7; if (s < bs && world.clear(f.pos, t.pos, .05)) { bs = s; f.t = t; } } } // a little chance, so that they do not all choose the same one
        if (f.t) { A.subVectors(f.t.pos, f.pos).normalize(); const an = Math.acos(clamp(A.dot(f.dir), -1, 1)); if (an > .002) f.dir.lerp(A, Math.min(1, f.turn * dt / an)).normalize(); }
        let d = f.speed * dt, met = 0; const h = kit.sweep(f.pos, f.dir, d, .35), free = f.age < f.pass; if (h.t && !(free && h.t.kind === 'crystal')) { d = h.d; met = 1; } const r = free ? -1 : world.raycast(f.pos, f.dir, d, .05); if (r >= 0) { d = r; met = 2; } const q = f.age > .06 ? kit.props(f.pos, f.dir, d, .12, 2.2) : null; if (q && q.d >= 0) { d = q.d; met = 3; N.copy(q.n); }
        f.pos.addScaledVector(f.dir, d); if (met === 1) { strike(h.t, f.dmg, f.pos, f.dir, f.kind); G.fx.sparks(f.pos, A.copy(f.dir).negate(), 5, { color: f.c, speed: 14, spread: .8, life: .4, size: .05 }); spark(GLOW.star, f.pos, f.c, 2, .14, 1); if (f.kind === 'seedstone') G.fx.shards(f.pos, 3, f.c, 9); dead = true; }
        else if (met) { if (met === 2) world.normal(f.pos, N); spark(GLOW.star, A.copy(f.pos).addScaledVector(N, .2), f.c, 1.3, .13, .8); if (rnd() < .5) G.fx.sparks(f.pos, N, 4, { color: f.c, speed: 9, spread: .8, life: .4, size: .045 }); if (rnd() < .3) kit.scorch(f.pos, .4, .2); dead = true; }
      }
      if (dead) { f.t = null; spareF.push(f); flung[i] = flung[flung.length - 1]; flung.pop(); continue; } const L = Math.min(4.5, f.age * f.speed + .5), k = Math.min(1, (f.life - f.age) * 5); A.copy(f.pos).addScaledVector(f.dir, -L); glow.put(GLOW.bolt, A, f.pos, .34 * f.w, f.c, k * .75); core.put(0, C.copy(f.pos).addScaledVector(f.dir, -.7 * f.w), f.dir, .75 * f.w, .10 * f.w, f.c, k); if (lit < 6 && i % 2 === 0) { lit++; gfx.addLight(f.pos, f.c, 30, 13); }
    }
  }

  // ================================================================ PRISM. Rest the beam on one spot and it comes apart in three
  const PR = { rest: 0, split: 0, seen: false, at: v3(), n: v3(), t: null, hum: 0 }, arms3 = Array.from({ length: 3 }, (_, i) => ({ dir: v3(), t: null, on: null, scan: i * .05, way: v3(), curl: false }));
  // Called where the beam first lands. True once it has come apart: then it goes no further by itself
  T.split = (dt, ticked, t, p0, n0) => {
    if (!T.on('prism')) return false; const p = O.copy(p0), n = N.copy(n0); PR.seen = true; const same = PR.rest > 0 && (t ? t === PR.t : !PR.t && p.distanceTo(PR.at) < (PR.split ? 5 : 2.4)); if (!same) { if (PR.split) fade3(); PR.rest = 0; PR.split = 0; PR.at.copy(p); PR.n.copy(n); PR.t = t; }
    PR.at.lerp(p, 1 - Math.exp(-(t ? 30 : 9) * dt)); PR.n.lerp(n, 1 - Math.exp(-10 * dt)).normalize(); PR.rest = Math.min(1, PR.rest + dt / .42); const k = PR.rest, o = E.copy(PR.at).addScaledVector(PR.n, .35); sigil.put(SG.iris, o, lerp(2.2, 1.5, k), WHITE, 1 + PR.split, k, 0, .5);
    if (k >= 1 && !PR.split) { PR.split = 1; PR.hum = 0; snd('prism', { pos: o, gain: .9, rate: 1.5 }); snd('chime-hit', { pos: o, gain: .35, rate: 1.9 }); spark(GLOW.star, o, WHITE, 4, .22, 1.4); spark(GLOW.ring, o, HUES[2], 3.4, .4, .9); gfx.shock(o, 10, .03 * kit.calm(), .3); for (let i = 0; i < 3; i++) { const a = arms3[i]; a.t = a.on = null; a.scan = 0; side3(i, a.dir); } } if (!PR.split) return false;
    if ((PR.hum -= dt) <= 0) { PR.hum = .5; snd('prism', { pos: o, gain: .3, rate: 1.52 }); } Q.setFromAxisAngle(PR.n, gfx.time * 2.6); mKnot.put(o, Q, 1.5 + .12 * Math.sin(gfx.time * 17), WHITE, 1.4); glow.put(GLOW.soft, o, o, 2.4, WHITE, .8); gfx.addLight(A.copy(o).addScaledVector(PR.n, 1), WHITE, 150, 22); for (let i = 0; i < 3; i++) third(arms3[i], i, dt, ticked, t, F.copy(o)); return true;
  };
  // Where a part looks while it has nothing to hunt: out from the wall, turning slowly
  function side3(i, out) { const a = i * TAU / 3 + gfx.time * 1.1; U.crossVectors(PR.n, Math.abs(PR.n.y) < .9 ? Y : X).normalize(); V.crossVectors(PR.n, U); return out.copy(PR.n).multiplyScalar(.75).addScaledVector(U, Math.cos(a)).addScaledVector(V, Math.sin(a)).normalize(); }
  // Machines first, one for each part; then glass, which hands the light on to whatever it can see; two parts may share if there is only one
  function hunt3(a, i, t, o) {
    let best = null, bs = 1e9; for (const q of G.targets) { const glass = q.kind === 'crystal' && q.alive; if (q === t || !glass && !(LIVING(q) && want(q))) continue; const L = o.distanceTo(q.pos) - q.radius; if (L > 40) continue; let s = L + (glass ? 45 : 0) - (q === a.t ? 8 : 0); for (const b of arms3) if (b !== a && b.t === q) s += glass ? 60 : 24; if (s >= bs) continue; B.subVectors(q.pos, o).normalize(); if (!world.clear(o, C.copy(q.pos).addScaledVector(B, -q.radius * .9), .04)) continue; bs = s; best = q; }
    a.t = best; a.on = null; a.curl = false; if (best?.kind === 'crystal') { let d = 38; for (const q of G.targets) if (q !== t && LIVING(q) && want(q)) { const L = q.pos.distanceTo(best.pos); if (L < d && world.clear(C.copy(best.pos).addScaledVector(B.subVectors(q.pos, best.pos).normalize(), best.radius + .5), q.pos, .02)) { d = L; a.on = q; } } if (!a.on) a.t = null; }
    if (!a.t && t && LIVING(t)) { a.curl = true; const ph = i * TAU / 3 + .5, R = t.radius + 3.6; U.subVectors(t.pos, P.pos).normalize(); B.crossVectors(U, Math.abs(U.y) < .9 ? Y : X).normalize(); C.crossVectors(U, B); a.way.copy(B).multiplyScalar(Math.cos(ph) * R).addScaledVector(C, Math.sin(ph) * R).addScaledVector(U, 1.2 + t.radius * .5); } // alone: they go round it, and strike from three sides
  }
  const beam3 = (a, b, i, k) => { sheet.put(SH.split, a, b, .85, HUES[i], k * 1.25, 0, 0, i * .37); gfx.addLight(D.copy(a).lerp(b, .5), HUES[i], 30, 14); };
  function touch3(t, amount, p, d, i, ticked) { glow.put(GLOW.spot, p, p, 1.7, HUES[i], 1.1, 0, i * .3); gfx.addLight(D.copy(p).addScaledVector(d, -.8), HUES[i], 95, 17); if (ticked) { strike(t, amount, p, d, 'prism'); G.fx.sparks(p, D.copy(d).negate(), 3, { color: HUES[i], speed: 12, spread: .8, life: .35, size: .05 }); } }
  function third(a, i, dt, ticked, t, o) {
    if (a.t && !a.t.alive || a.on && !a.on.alive) a.scan = 0; if ((a.scan -= dt) <= 0) { a.scan = .16; hunt3(a, i, t, o); } if (a.curl && t?.alive) { A.copy(t.pos).add(a.way); if (world.sd(A.x, A.y, A.z) > .3) { a.dir.subVectors(A, o).normalize(); beam3(o, A, i, 1); Q.setFromAxisAngle(a.dir, gfx.time * 3 + i); mKnot.put(A, Q, .8, HUES[i], 1.4); glow.put(GLOW.soft, A, A, 1.3, HUES[i], .8); B.subVectors(t.pos, A).normalize(); C.copy(t.pos).addScaledVector(B, -t.radius * .85); beam3(A, C, i, .95); touch3(t, 1, C, B, i, ticked); return; } }
    if (a.t) S.subVectors(a.t.pos, o).normalize(); else side3(i, S); const an = Math.acos(clamp(a.dir.dot(S), -1, 1)); if (an > .001) a.dir.lerp(S, Math.min(1, (a.t ? 11 : 4) * dt / an)).normalize(); const held = a.t && an < .09, L = held ? Math.max(.5, o.distanceTo(a.t.pos) - a.t.radius * .85) : 34; const r = held ? -1 : world.raycast(o, a.dir, L, 0); A.copy(o).addScaledVector(a.dir, r >= 0 ? r : L); beam3(o, A, i, held ? 1.1 : .55);
    if (!held) { if (r >= 0) glow.put(GLOW.spot, A, A, 1.2, HUES[i], .7, 0, i); return; } if (!a.on) { touch3(a.t, a.t.boss ? 4 : 9, A, a.dir, i, ticked); return; }
    B.subVectors(a.on.pos, a.t.pos).normalize(); C.copy(a.on.pos).addScaledVector(B, -a.on.radius * .85); glow.put(GLOW.star, A, A, 1.8, HUES[i], .8, .1, i); U.copy(a.t.pos).addScaledVector(B, a.t.radius * .7); beam3(U, C, i, 1); touch3(a.on, a.on.boss ? 4 : 9, C, B, i, ticked);
  }
  function fade3() { for (let i = 0; i < 3; i++) G.fx.sparks(PR.at, arms3[i].dir, 5, { color: HUES[i], speed: 16, spread: .3, life: .4, size: .05 }); }

  // ================================================================ NOVA. Small suns stay where it burst, and fall on whatever comes near
  const suns = [], STAY = 10;
  T.nova = p => {
    if (!T.on('nova')) return; const n = v3().subVectors(P.pos, p).normalize(); n.y += .35; n.normalize(); const u = v3().crossVectors(n, Math.abs(n.y) < .9 ? Y : X).normalize(), w = v3().crossVectors(n, u), c = v3().copy(p), ring = { left: 6, r: 0 }; while (suns.length > 12) endSun(0, false);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; D.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); const h = world.raycast(c, D, 13, 0), R = h < 0 ? 10.5 : Math.max(2.4, Math.min(10.5, h - 2)); suns.push({ c, u, w, n, a, R, ring, first: !i, pos: v3().copy(c), vel: v3(), age: -.05 * i, life: STAY + i * .12, t: null, scan: .5 + rnd() * .2, seed: rnd(), flash: 0 }); }
  };
  function endSun(i, burst) { const s = suns[i], p = s.pos; if (burst) { G.fx.explode(p, { size: 4.6, color: SUN, heat: 1, smoke: .3, debris: 0, light: .6, shock: false }); spark(GLOW.star, p, SUN, 6, .24, 1.4); spark(GLOW.ring, p, SUN, 6, .4, .9); snd('explode-s', { pos: p, gain: .8, rate: .85 + rnd() * .2 }); splash(v3().copy(p), 6.5, s.t?.boss ? 32 : 62, 'nova', 2); if (world.sd(p.x, p.y, p.z) < 2) kit.scorch(p, .9, .6); } else G.fx.burst(p, SUN, 12, 4, { life: .8 }); suns.splice(i, 1); }
  function stepSuns(dt) {
    let lit = 0; for (let i = suns.length - 1; i >= 0; i--) {
      const s = suns[i]; s.age += dt; if (s.age < 0) continue; s.flash = Math.max(0, s.flash - dt * 3); const left = s.life - s.age, g = smooth(0, .55, s.age), fade = smooth(0, .9, left);
      if (s.t) { // it has chosen: it leans in, and then it falls
        if (!s.t.alive) { s.t = nearTo(s.pos, 20, enough); if (!s.t) { s.scan = .3; continue; } } /* its quarry is gone: back to its place */ s.fall += dt; A.subVectors(s.t.pos, s.pos); const L = A.length(); A.divideScalar(L || 1); s.vel.lerp(A.multiplyScalar(lerp(6, 58, smooth(0, .7, s.fall))), 1 - Math.exp(-9 * dt)); const step = s.vel.length() * dt; D.copy(s.vel).normalize(); const h = step > 0 ? world.raycast(s.pos, D, step, .2) : -1; s.pos.addScaledVector(s.vel, dt); if (L < s.t.radius + 1.3 || h >= 0 || s.fall > 3) { endSun(i, true); continue; } B.copy(s.pos).addScaledVector(D, -Math.min(6, s.fall * 14)); glow.put(GLOW.flame, B, s.pos, 1.0, SUN, 1.1, 0, s.seed);
      } else {
        s.a += dt * .42; const R = s.R * g * (1 + .03 * Math.sin(gfx.time * 1.3 + s.seed * 9)); A.copy(s.c).addScaledVector(s.u, Math.cos(s.a) * R).addScaledVector(s.w, Math.sin(s.a) * R); s.pos.lerp(A, s.age < .6 ? 1 : 1 - Math.exp(-7 * dt)); if (dt > 0 && s.age > .6 && world.sd(s.pos.x, s.pos.y, s.pos.z) < 1) s.R = Math.max(2, s.R - dt * 5); if (left <= 0) { endSun(i, false); continue; }
        if (dt > 0 && (s.scan -= dt) <= 0) { s.scan = .18; const t = nearTo(s.pos, 17, enough); if (t) { s.t = t; s.fall = 0; s.vel.set(0, 0, 0); snd('enemy-charge', { pos: s.pos, gain: .4, rate: 1.7 }); } }
      }
      const k = fade * (1 + s.flash), r = .92 * (.35 + .65 * g) * (.5 + .5 * fade); sun.put(s.pos, r, s.seed, k); sigil.put(SG.corona, s.pos, r * 3.1, SUN, k, 0, s.seed); glow.put(GLOW.soft, s.pos, s.pos, 4.4, SUN, .30 * k); if (lit++ < 9) gfx.addLight(s.pos, SUN, 95 * k, 21, lit < 3);
      if (s.first && !s.t) rib.put(RIB.orbit, s.c, s.n, .10, SUN, 1.1 * fade, s.R * g, s.seed, (gfx.time * .12) % 1);
    }
    if (suns.length) kit.eachShot(q => { if (q.kind > 1) return false; for (const s of suns) if (s.age > .2 && q.pos.distanceToSquared(s.pos) < 7) { s.flash = 1; s.life -= .8; spark(GLOW.star, q.pos, SUN, 2, .16); return true; } return false; }); // the choir's shots burn up in them
  }
  const enough = t => { let n = 0; for (const s of suns) if (s.t === t) n++; return n >= Math.max(1, Math.min(3, Math.ceil((t.hp || 150) / 60))); }; // no more of them than it takes
  const nearTo = (p, R, not) => { let best = null, bs = R; for (const t of G.targets) { if (!LIVING(t) || !want(t)) continue; const L = p.distanceTo(t.pos) - t.radius; if (L < bs && !not?.(t) && world.clear(p, t.pos, .05)) { bs = L; best = t; } } return best; };

  // ================================================================ DARTS. Hold to mark, let go, and each finds its own, round corners too
  const DK = { on: false, seen: false, marks: [], t: 0, k: 0 }, hand = def('darts'); let routeT = 0;
  // Stands in for the plain trigger: true on the frame the hand should open
  T.paint = (dt, held, pressed, free) => {
    DK.seen = true; if (DK.on) { if (!held) { DK.on = false; return true; } if ((DK.t -= dt) <= 0) mark1(); return false; }
    if (!(held || pressed) || !free) return false; if (hand.ammo < 1) return pressed; DK.on = true; DK.marks.length = 0; DK.t = .13; return false;
  };
  const most = () => Math.min(12, hand.ammo * 6), wide = .24;
  function mark1() {
    if (DK.marks.length >= most()) return; let best = null, bs = 9; for (const t of G.targets) { if (!LIVING(t) || !want(t, 'dart') || DK.marks.some(m => m.t === t)) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > 125) continue; const an = Math.max(0, Math.acos(clamp(A.dot(P.fwd) / Math.max(L, .01), -1, 1)) - Math.atan(t.radius / Math.max(L, .1))); if (an > wide) continue; const s = an + L * .001 + (t.kind === 'mine' ? .1 : 0); if (s < bs && world.clear(P.pos, B.copy(t.pos).addScaledVector(A.normalize(), -t.radius * .9), .03)) { bs = s; best = t; } }
    if (!best) { DK.t = .04; return; } DK.t = .07; const n = DK.marks.length; DK.marks.push({ t: best, k: 0, seed: rnd() }); snd('lock', { gain: .6, rate: pitch(NOTES[n]) }); snd('chorus-lock', { gain: .35, rate: pitch(NOTES[n]) });
  }
  // The marks, once: one dart each, and what is left over goes round again. More than six open a second handful. The autopilot has no thumb to hold, so its hand opens by itself
  T.marks = () => {
    if (!T.on('darts')) return null; let M = DK.marks; if (G.demo) { M = []; for (const t of G.targets) if (M.length < 6 && LIVING(t) && want(t, 'dart') && t.pos.distanceTo(P.pos) < 70 && A.subVectors(t.pos, P.pos).normalize().dot(P.fwd) > .6 && world.clear(P.pos, t.pos, .05)) M.push({ t }); }
    M = M.filter(m => m.t.alive); DK.marks = []; if (!M.length) return null; const n = M.length > 6 ? 12 : 6; if (n > 6 && !G.demo) hand.ammo = Math.max(0, hand.ammo - 1); return Array.from({ length: n }, (_, i) => M[i % M.length].t);
  };
  // Gives a marked dart the way to its target when rock stands between: aim is where to fly
  T.lead = (d, aim, dt) => {
    if ((d.look = (d.look || 0) - dt) <= 0) { d.look = .12; if (world.clear(d.pos, d.target.pos, .15)) d.path = null; else if (!d.path && G.time - routeT > .05) { routeT = G.time; d.path = world.route(d.pos, d.target.pos)?.map(p => p.clone()) || null; } } const p = d.path; if (!p?.length) return; while (p.length > 1 && (p[0].distanceTo(d.pos) < 5 || world.sd(d.pos.x, d.pos.y, d.pos.z) > 1 && world.clear(d.pos, p[1], .4))) p.shift(); aim.copy(p[0]);
  };
  function drawHand(dt) {
    if (dt > 0 && !DK.seen && DK.on) { DK.on = false; DK.marks.length = 0; } if (dt > 0) DK.seen = false; DK.k = damp(DK.k, DK.on ? 1 : 0, 14, dt); if (DK.k < .02) return; const c = hand.color, M = DK.marks; for (let i = M.length - 1; i >= 0; i--) if (!M[i].t.alive || M[i].t.pos.distanceTo(P.pos) > 170) M.splice(i, 1);
    const R = 30; sigil.put(SG.sweep, A.copy(P.pos).addScaledVector(P.fwd, R), Math.tan(wide) * R * 1.09, c, 1.2 * DK.k, M.length / 12, most() / 12, R - 8);
    for (let i = 0; i < M.length; i++) { const m = M[i], t = m.t; m.k = Math.min(1, m.k + dt * 7); sigil.put(SG.hand, t.pos, t.radius * 1.5 + .9, c, 1.3 * DK.k, smooth(0, 1, m.k), m.seed + i, t.radius + .6); const x = Math.cos((i + .5) / 6 * TAU) * .8, y = Math.sin((i + .5) / 6 * TAU) * .5; muzzle(x, y - .5, 2, B); spark1(B, c, .34 + .1 * Math.sin(gfx.time * 9 + i)); } // the darts wait round the nose, one lit for each mark
    if (M.length) gfx.addLight(muzzle(0, -.4, 2.4, A), c, 8 + 4 * M.length, 11);
  }
  const spark1 = (p, c, w) => { glow.put(GLOW.soft, p, p, w * .42, c, .7 * DK.k); core.put(0, p, P.fwd, .11 * DK.k, .022, c, .9 * DK.k); };

  // ================================================================ KINDLE. What burns runs to its own, and takes the fire along
  const litAt = new WeakMap(), leaps = [], fresh = t => G.time - (litAt.get(t) ?? -99) > 8;
  // Called for each burning thing, each frame. heat(t, n) sets something alight; burnOf(t) says whether it already is
  T.wild = (b, dt, heat, burnOf) => {
    const t = b.t; if (!T.on('kindle') || !LIVING(t) || b.heat < 1) return; if (b.wild === undefined) { b.wild = 0; b.seek = 0; b.to = null; b.leap = .5; if (!litAt.has(t) || fresh(t)) litAt.set(t, G.time); } b.wild += dt; const runs = t.push && !t.boss && t.kind !== 'mine' && t.vel; if (b.to && (!b.to.alive || burnOf(b.to))) b.to = null;
    if ((b.seek -= dt) <= 0) { b.seek = .25; let bs = runs ? 46 : 17; b.to = null; for (const o of G.targets) { if (o === t || !LIVING(o) || o.kind === 'mine' || burnOf(o) || !fresh(o)) continue; const L = o.pos.distanceTo(t.pos) - o.radius - t.radius; if (L < bs && fair(o) && world.clear(t.pos, o.pos, .05)) { bs = L; b.to = o; } } } const o = b.to; if (!o || b.wild > 7) return; b.last = G.time; // carrying it, it does not go out
    A.subVectors(o.pos, t.pos); const L = A.length(), gap = L - o.radius - t.radius; A.divideScalar(L || 1); if (runs) { t.push(B.copy(A).multiplyScalar(105 * dt)); C.copy(t.pos).addScaledVector(t.vel, -.16); glow.put(GLOW.flame, C, t.pos, t.radius * 1.5, FIRE, 1, 0, b.seed); }
    const reach = clamp(1 - gap / (runs ? 22 : 17)); if (reach > .02) { F.copy(t.pos).lerp(o.pos, .5); F.y += L * .16 + Math.sin(gfx.time * 5 + b.seed * 20) * .8; sheet.put(SH.fire, t.pos, o.pos, .7 + t.radius * .35, FIRE, 1.2, .25 + .75 * reach, 0, b.seed, F); }
    if (gap < 3.6 || !runs && (b.leap -= dt) <= 0) { b.leap = .7; litAt.set(o, G.time); heat(o, Math.max(4, b.heat * .7)); b.to = null; b.seek = .15; snd('kindle-stick', { pos: o.pos, gain: 1, rate: .7 }); G.fx.sparks(A.copy(o.pos).lerp(t.pos, .4), B.subVectors(o.pos, t.pos).normalize(), 18, { color: FIRE, speed: 16, spread: .7, life: .7, size: .06 }); spark(GLOW.star, o.pos, FIRE, 3 + o.radius, .22, 1.1); leaps.push({ a: v3().copy(t.pos), t: o, age: 0, seed: rnd() }); }
  };
  function stepLeaps(dt) { for (let i = leaps.length - 1; i >= 0; i--) { const l = leaps[i]; l.age += dt; const f = l.age / .45; if (f >= 1) { leaps.splice(i, 1); continue; } A.copy(l.a).lerp(l.t.pos, .5); A.y += 1.5 + l.a.distanceTo(l.t.pos) * .2; sheet.put(SH.fire, l.a, l.t.pos, 1.1, FIRE, 1.6 * (1 - f), Math.min(1.1, f * 5), 0, l.seed, A); } }

  // ================================================================ SINGULARITY. It keeps what it swallows, and throws it where you look
  const jets = [], thrown = [];
  T.hole = (h, dt, o) => {
    if (!T.on('singularity')) return; const p = h.pos, at = W.aimTarget; if (at?.alive && at.pos.distanceTo(p) > at.radius + 7) D.copy(at.pos); else D.copy(P.pos).addScaledVector(P.fwd, Math.max(AIM.distanceTo(P.pos), p.distanceTo(P.pos) + 14)); D.sub(p).normalize(); /* never back at the ship, though the sights may rest on something nearer */ if (!h.out) h.out = v3().copy(D); const an = Math.acos(clamp(h.out.dot(D), -1, 1)); if (an > .001) { if (an > 3) h.out.addScaledVector(P.up, .1); h.out.lerp(D, Math.min(1, 7 * dt / an)).normalize(); } h.n.lerp(h.out, 1 - Math.exp(-5 * dt)).normalize(); /* the whirl turns to face the way it will throw */
    const n = Math.min(24, h.ate || 0), f = clamp(.3 + n / 14); const L0 = world.raycast(p, h.out, 60, 0), L = L0 < 0 ? 60 : L0; A.copy(p).addScaledVector(h.out, 3.6); B.copy(p).addScaledVector(h.out, Math.max(5, L)); sheet.put(SH.sight, A, B, .55 + .03 * n, GOLD, 2.6 * o, f); if (L0 > 0) { glow.put(GLOW.star, B, B, 2.2, GOLD, .9 * o); rib.put(RIB.orbit, B, h.out, .07, GOLD, 1.4 * o, 1.6, 0, gfx.time % 1); }
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + gfx.time * (4.4 - (i % 3) * .6), R = 6 + (i % 4) * .6; U.crossVectors(h.n, Math.abs(h.n.y) < .9 ? Y : X).normalize(); V.crossVectors(h.n, U); C.copy(p).addScaledVector(U, Math.cos(a) * R).addScaledVector(V, Math.sin(a) * R); B.copy(p).addScaledVector(U, Math.cos(a - .34) * R).addScaledVector(V, Math.sin(a - .34) * R); glow.put(GLOW.flame, B, C, .75, W.threatColor, 1.5 * o, 0, i * .17); glow.put(GLOW.star, C, C, 1.3, W.threatColor, 1.3 * o, .1, i * .37); core.put(1, C, U, .22, .20, W.threatColor); } // what it has eaten circles it: count it before you let go
  };
  T.hurl = h => {
    if (!T.on('singularity') || !h.out) return; const p = v3().copy(h.pos), d = v3().copy(h.out), n = 8 + Math.min(24, h.ate || 0), r = world.raycast(p, d, 62, .1), L = r < 0 ? 62 : r; jets.push({ a: p, b: v3().copy(p).addScaledVector(d, L), age: 0, seed: rnd(), w: 1.5 + .05 * n }); snd('nova', { pos: p, gain: 1, rate: .55 }); U.crossVectors(d, Math.abs(d.y) < .9 ? Y : X).normalize(); V.crossVectors(d, U); const u = U.clone(), v = V.clone();
    for (const t of [...G.targets]) if (LIVING(t) && !spare(t)) { const s = nearSeg(t.pos, p, jets[jets.length - 1].b, C); if (C.distanceTo(t.pos) < t.radius + 2.4 && s * L > 3) strike(t, 95, A.copy(t.pos).addScaledVector(d, -t.radius * .9), d, 'singularity'); }
    for (let i = 0; i < n; i++) { const a = i * 2.39996, q = .035 + .10 * Math.sqrt(i / n); A.copy(d).addScaledVector(u, Math.cos(a) * q).addScaledVector(v, Math.sin(a) * q); fling(B.copy(p).addScaledVector(d, 2 + rnd() * 3).addScaledVector(u, Math.cos(a) * 1.4).addScaledVector(v, Math.sin(a) * 1.4), A, i < (h.ate || 0) ? W.threatColor : i % 2 ? VIOLET : HOT, { speed: 118 + rnd() * 30, dmg: 24, kind: 'singularity', turn: 1.9, life: 1.1, w: 1.25, reach: 60 }); }
    for (const t of G.targets) if (LIVING(t) && t.push && t.vel && !t.boss && t.kind !== 'mine' && t.pos.distanceTo(p) < t.radius + 9 && thrown.length < 10) thrown.push({ t, d: v3().copy(d).addScaledVector(u, (rnd() - .5) * .16).addScaledVector(v, (rnd() - .5) * .16).normalize(), age: 0, hit: false }); if (r > 0) { kit.scorch(jets[jets.length - 1].b, 1, 1.2); G.fx.impact(jets[jets.length - 1].b, world.normal(jets[jets.length - 1].b, N), 'rock', 1); }
  };
  // Machines caught in it go too, and hurt whatever they meet
  function stepThrown(dt) {
    for (let i = thrown.length - 1; i >= 0; i--) { const q = thrown[i], t = q.t; q.age += dt; if (!t.alive || q.age > .75) { thrown.splice(i, 1); continue; } if (dt <= 0) continue; t.vel.copy(q.d).multiplyScalar(82); A.copy(t.pos).addScaledVector(q.d, -7); glow.put(GLOW.flame, A, t.pos, t.radius * 1.6, VIOLET, 1.2, 0, .3); if (rnd() < .5) gfx.addLight(t.pos, VIOLET, 60, 15); let met = null; for (const o of G.targets) if (o !== t && LIVING(o) && !thrown.some(z => z.t === o) && o.pos.distanceTo(t.pos) < o.radius + t.radius + 1) { met = o; break; } const wall = world.sd(t.pos.x + q.d.x * (t.radius + 1.6), t.pos.y + q.d.y * (t.radius + 1.6), t.pos.z + q.d.z * (t.radius + 1.6)) < 0; if (!met && !wall) continue;
      thrown.splice(i, 1); B.copy(t.pos).addScaledVector(q.d, t.radius); if (met) strike(met, 90, B, q.d, 'singularity'); strike(t, 80, B, D.copy(q.d).negate(), 'singularity'); t.vel?.multiplyScalar(-.2); G.fx.impact(B, D.copy(q.d).negate(), 'metal', 1); spark(GLOW.ring, B, VIOLET, 5, .35, 1); snd('explode-s', { pos: B, gain: .8, rate: .8 }); }
    for (let i = jets.length - 1; i >= 0; i--) { const j = jets[i]; j.age += dt; const f = j.age / .8; if (f >= 1) { jets.splice(i, 1); continue; } sheet.put(SH.jet, j.a, j.b, j.w * 1.7 * (1 + f), VIOLET, 2.6 * kit.calm() + .5, f, 0, j.seed); if (f < .4) glow.put(GLOW.star, j.b, j.b, 7 * (1 - f), GOLD, 1.2 - f * 2); const L = j.a.distanceTo(j.b); for (let k = 0; k < 4; k++) gfx.addLight(A.copy(j.a).lerp(j.b, (k + .5) / 4), VIOLET, 260 * (1 - f) * (1 - f), Math.min(34, 14 + L * .3), k === 1); }
  }

  // ================================================================ HALO. Caught with the trigger still held, the blades stay and circle
  const blades = T.blades = []; let throwOne = null, orbitT = 0, guardA = 0;
  // A blade comes home. True if it stays to keep watch
  T.keep = throwIt => { if (!T.on('halo') || !W.firing || W.current().id !== 'halo' || P.light < 2) return false; throwOne = throwIt; blades.push({ pos: v3().copy(P.pos).addScaledVector(P.fwd, 5), cool: 0, cut: .1, flash: 1, k: 0, spin: rnd() * 6 }); return true; };
  // The trigger is let go: they all leave at once, the way you look
  T.letFly = () => { const n = blades.length; if (!n) return; for (const b of blades) throwOne?.(b.pos); blades.length = 0; if (n > 1) { snd('halo', { gain: .7, rate: .8 }); G.fx.ring?.(muzzle(0, -.3, 4, A), P.fwd, def('halo').color, 4, .35); } };
  function stepBlades(dt) {
    const n = blades.length; if (!n) return; const c = def('halo').color, ck = P.chaseK || 0; if (dt > 0) { P.light = Math.max(0, P.light - cost(1.5) * n * dt); if (!P.alive) { blades.length = 0; return; } if (P.light < 1 || !W.firing || W.current().id !== 'halo') { T.letFly(); return; } } guardA += dt * 3.3; orbitT -= dt;
    for (let i = 0; i < n; i++) { const b = blades[i], a = guardA + i * TAU / n, R = lerp(3.0, 4.6, ck), z = lerp(4.3, 1.2, ck); b.k = Math.min(1, b.k + dt * 4); b.cool -= dt; b.cut -= dt; b.flash = Math.max(0, b.flash - dt * 4); b.spin += dt * 30; A.copy(P.pos).addScaledVector(P.right, Math.cos(a) * R * 1.22).addScaledVector(P.up, Math.sin(a) * R * .80 - .1).addScaledVector(P.fwd, z + Math.sin(a * 2) * .4); b.pos.lerp(A, b.k >= 1 ? 1 : 1 - Math.exp(-16 * dt)); if (b.pos.distanceToSquared(A) > 90) b.pos.copy(A);
      if (dt > 0 && b.cut <= 0) { let best = null, bd = 7.5; for (const t of G.targets) if (LIVING(t) && want(t, 'halo')) { const d = t.pos.distanceTo(P.pos) - t.radius; if (d < bd) { bd = d; best = t; } } if (best) { b.cut = .32; b.flash = 1; D.subVectors(best.pos, P.pos).normalize(); B.copy(best.pos).addScaledVector(D, -best.radius * .9); strike(best, 26, B, D, 'halo'); G.fx.beam?.(b.pos, B, c, .20, .14); G.fx.sparks(B, D, 9, { color: c, speed: 20, spread: .5, life: .4, size: .05 }); snd('halo-bounce', { pos: B, gain: .5, rate: 1.3 }); } else b.cut = .08; }
      N.subVectors(b.pos, P.pos).normalize().addScaledVector(P.fwd, -1.1).normalize(); const k = (b.cool > 0 ? .55 : 1.25) + b.flash * 1.4, s = (.62 + .30 * ck) * (.6 + .4 * b.k); kit.haloBlade(b.pos, N, b.spin, s, k); if (i < 2) gfx.addLight(b.pos, c, 15 * k, 11); }
    for (let i = 0; i < 2; i++) { A.copy(P.pos).addScaledVector(P.fwd, lerp(4.3, 1.2, ck)); rib.put(RIB.orbit, A, P.fwd, .045, c, .55, lerp(3.3, 5, ck), i, (guardA / TAU * (i ? 1 : -1) + i * .5) % 1); }
    kit.eachShot(q => { if (q.kind > 1) return false; const d2 = q.pos.distanceToSquared(P.pos); if (d2 > 95) return false; A.subVectors(P.pos, q.pos); if (A.dot(q.vel) < 0) return false; let best = null, bd = 1e9; for (const b of blades) if (b.cool <= 0 && b.k > .5) { const d = b.pos.distanceToSquared(q.pos); if (d < bd) { bd = d; best = b; } } if (!best) return false; best.cool = .36; best.flash = 1; G.fx.beam?.(best.pos, q.pos, c, .14, .16); spark(GLOW.star, q.pos, c, 2.4, .18, 1.1); spark(GLOW.ring, q.pos, c, 2.2, .3, .9); G.fx.sparks(q.pos, A.normalize().negate(), 8, { color: q.color, speed: 15, spread: .7, life: .4, size: .05 }); snd('halo-catch', { pos: q.pos, gain: .45, rate: 1.4 + rnd() * .2 }); return true; }); // each blade stops one shot, then needs a moment
  }

  // ================================================================ ARC. The return stroke: back the way it came, and a charge left behind in the metal
  const charged = []; let arcAt = -9;
  T.arc = (chain, ticked, dt, muz) => {
    if (!T.on('arc')) return; arcAt = G.time; const seed = Math.floor(gfx.time * 27); for (let i = chain.length - 1; i >= 0; i--) {
      const t = chain[i]; if (!t.alive) continue; const next = i ? chain[i - 1] : null; A.copy(next ? next.pos : muz); D.subVectors(A, t.pos).normalize(); B.copy(t.pos).addScaledVector(D, -t.radius * .7); if (ticked) { strike(t, i ? .4 : 1, B, D, 'arc'); if (!t.alive) continue; } /* it comes from behind, where there is no armour */ C.copy(t.pos).addScaledVector(D, t.radius * .8); const L = C.distanceTo(A); if (next) { rib.put(RIB.arc, C, A, .62, AMBER, 1.7, .07 * L + .8, (seed * 2.3 + i * 11.7) % 241); rib.put(RIB.arc, C, A, .26, AMBER, 1.1, .10 * L + 1, (seed * 1.7 + i * 5.3) % 239); } else if ((seed + i) % 4) rib.put(RIB.arc, C, A, .40, AMBER, 1.3, .05 * L + .6, (seed * 5.1) % 233);
      if (t.kind === 'chime') continue; let q = charged.find(z => z.t === t); if (!q) { if (charged.length >= 12) continue; q = { t, q: 0, at: 0, pos: v3(), seed: rnd(), full: false }; charged.push(q); } q.at = G.time; q.q = Math.min(1, q.q + dt * (t.armor ? 1 : .6)); if (q.q >= 1 && !q.full) { q.full = true; snd('lock', { pos: t.pos, gain: .8, rate: 1.8 }); spark(GLOW.ring, t.pos, GOLD, t.radius + 2, .3, 1); } }
  };
  function stepCharges(dt) {
    const held = G.time - arcAt < .12; let k = 0; for (let i = charged.length - 1; i >= 0; i--) {
      const z = charged[i], t = z.t; if (t.alive) z.pos.copy(t.pos); if (!t.alive && z.q < .15 || t.alive && t.pos.distanceTo(P.pos) > 160) { charged.splice(i, 1); continue; } if (held && t.alive) { if (G.time - z.at > 3.5) z.q -= dt * .5; if (z.q <= 0) { charged.splice(i, 1); continue; } sigil.put(SG.charge, t.pos, t.radius * 1.35 + .7, AMBER, 1.1 + .7 * z.q, z.q, z.seed, t.radius + .4); if (z.q > .2 && k < 6) crawl(t.pos, t.radius, z); if (k++ < 5) gfx.addLight(t.pos, GOLD, (20 + 70 * z.q) * (.6 + .5 * rnd()), 13); continue; }
      if (held && !z.wait) z.wait = .06; z.wait = (z.wait ?? .05 + .055 * i) - dt; sigil.put(SG.charge, z.pos, t.radius * 1.35 + .7, AMBER, 2.4, z.q, z.seed, t.radius + .4); if (z.wait > 0) continue; charged.splice(i, 1); if (z.q < .12) continue; goOff(z);
    }
  }
  // Short sparks between two places on the metal, new ones several times a second
  function crawl(p, r, z) { const h = Math.floor(gfx.time * 16 + z.seed * 9), f = n => { const x = Math.sin(h * 12.9898 + n * 78.233 + z.seed * 40) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }; for (let j = 0; j < 2; j++) { A.set(f(j * 6 + 1), f(j * 6 + 2), f(j * 6 + 3)).normalize(); B.copy(A).add(C.set(f(j * 6 + 4), f(j * 6 + 5), f(j * 6 + 6)).multiplyScalar(.9)).normalize(); A.multiplyScalar(r * 1.12).add(p); B.multiplyScalar(r * 1.12).add(p); rib.put(RIB.arc, A, B, .24 + .16 * z.q, AMBER, .8 + z.q, r * .3, (h * 1.3 + j * 40) % 200); } }
  function goOff(z) {
    const t = z.t, p = v3().copy(z.pos), q = z.q; snd('arc', { pos: p, gain: 1, rate: .55 }); snd(q > .8 ? 'explode-m' : 'explode-s', { pos: p, gain: .45 + .4 * q, rate: 1.4 }); spark(GLOW.star, p, GOLD, 4 + 6 * q, .24, 1.3 * (.6 + q)); spark(GLOW.ring, p, GOLD, 4 + 7 * q, .42, 1); G.fx.flash?.(p, GOLD, 260 * q + 60, 22, .22); gfx.shock(p, 10 + 16 * q, .035 * q * kit.calm(), .35); G.fx.sparks(p, Y, Math.round(8 + 22 * q), { color: GOLD, speed: 24, spread: 3, life: .6, size: .055 });
    if (t.alive) { if (t.fwd) D.copy(t.fwd).negate(); else D.subVectors(P.pos, p).normalize(); strike(t, (8 + 24 * q * q) * (t.boss ? .45 : 1), A.copy(p).addScaledVector(D, -t.radius * .9), D, 'arc'); } let n = 0; for (const o of [...G.targets]) { if (o === t || !LIVING(o) || n >= 3 || !want(o, 'arc')) continue; const L = o.pos.distanceTo(p) - o.radius; if (L > 15 || !world.clear(p, o.pos, .02)) continue; n++; D.subVectors(o.pos, p).normalize(); A.copy(o.pos).addScaledVector(D, -o.radius * .9); G.fx.arc?.(p, A, GOLD, .5, .24); strike(o, 2 + 3 * q, A, D, 'arc'); }
    for (let i = 0; i < 3 - n; i++) { D.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); const r = world.raycast(p, D, 16, 0); G.fx.arc?.(p, A.copy(p).addScaledVector(D, r > 0 ? r : 7), GOLD, .34, .2); }
  }

  // ================================================================ SEEDSTONE. Strike a spire and it leaves as needles, away from the blow
  // True when the spire has had enough. The crystal's own bursting never sets off the next one: only the pilot does
  T.splinter = (s, n, d, kind) => {
    if (kind === 'seedstone' || !d || !T.on('seedstone') || s.g < .6 || d.lengthSq() < .01) return false; s.struck = (s.struck || 0) + n; s.heat = 1; if (s.struck < 17) return false; const c = def('seedstone').color; A.copy(d).normalize(); U.crossVectors(A, Math.abs(A.y) < .9 ? Y : X).normalize(); V.crossVectors(A, U); const w = Math.round(9 + s.len * .5); for (let i = 0; i < w; i++) { const a = i * 2.39996, q = .30 * Math.sqrt((i + .5) / w); B.copy(s.a).addScaledVector(s.dir, s.len * (.25 + .75 * (i + rnd()) / w)); D.copy(A).addScaledVector(U, Math.cos(a) * q).addScaledVector(V, Math.sin(a) * q); if (world.sd(B.x, B.y, B.z) > -2) fling(B.addScaledVector(A, s.r * 1.2 + .4), D, c, { speed: 105 + rnd() * 45, dmg: 23, kind: 'seedstone', turn: 2.4, life: .75, w: 2.1, reach: 55, pass: .09 }); }
    B.copy(s.a).addScaledVector(s.dir, s.len * .6); snd('tidebow', { pos: B, gain: .7, rate: 1.5 }); G.fx.ring?.(B, A, c, 6, .3); G.fx.sparks(B, A, 22, { color: c, speed: 40, spread: .35, life: .45, size: .05 }); gfx.shock(B, 14, .03 * kit.calm(), .3); return true;
  };
  // Thin hoops climb a spire that is ready to be struck
  T.vein = (s, c, lit) => { if (s.g < 1 || !T.on('seedstone')) return; for (let i = 0; i < 2; i++) { const f = (gfx.time * .42 + s.seed + i * .5) % 1; A.copy(s.a).addScaledVector(s.dir, s.len * (.08 + .80 * f)); rib.put(RIB.orbit, A, s.dir, .05, c, 1.7 * Math.sin(f * Math.PI) * lit, s.r * (1.28 - .75 * f * f), i, (gfx.time * .9 + s.seed) % 1); } };

  // ================================================================ TIDEBOW. A perfect shot leaves its line standing in the air
  const lines = [], RING = 5;
  T.bow = s => { if (!T.on('tidebow')) return; const a = v3().copy(s.pos).addScaledVector(s.dir, 4); lines.push({ s, a, b: v3().copy(s.pos), age: 0, pluck: 1, when: new Map(), seed: rnd(), up: v3(), len: 0, me: 0 }); let n = 0; for (let i = lines.length - 1; i >= 0; i--) if (++n > 3) lines[i].age = Math.max(lines[i].age, RING - .6); };
  function stepLines(dt) {
    const c = def('tidebow').color; for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i]; if (l.s) { l.b.copy(l.s.pos); if (l.s.mode !== 0) { l.s = null; for (const t of G.targets) if (LIVING(t)) { nearSeg(t.pos, l.a, l.b, C); if (C.distanceTo(t.pos) < t.radius + 2) l.when.set(t, G.time); } } } l.age += dt; l.pluck = Math.max(0, l.pluck - dt * 1.7); l.len = l.a.distanceTo(l.b); if (l.age >= RING || !l.s && l.len < 5) { G.fx.burst(A.copy(l.a).lerp(l.b, .5), c, 8, 3, { life: .8 }); lines.splice(i, 1); continue; } if (l.len < 2) continue;
      if (dt > 0 && !l.s) { for (const t of G.targets) { if (!LIVING(t) || spare(t)) continue; const f = nearSeg(t.pos, l.a, l.b, C); if (C.distanceTo(t.pos) > t.radius + .9 || G.time - (l.when.get(t) ?? -9) < .4) continue; l.when.set(t, G.time); l.pluck = 1; D.subVectors(t.pos, C); if (D.lengthSq() < .01) D.copy(t.vel || Y); D.normalize(); strike(t, 36, C, D, 'tidebow'); G.fx.sparks(C, D, 14, { color: c, speed: 20, spread: .8, life: .45, size: .05 }); spark(GLOW.star, C, c, 3, .18, 1.1); snd('echo-right', { pos: C, gain: .6, rate: pitch(NOTES[Math.min(7, Math.floor(f * 8))]) }); } if (P.alive) { nearSeg(P.pos, l.a, l.b, C); if (C.distanceTo(P.pos) < 1.8) { if (!l.me) snd('echo-right', { gain: .25, rate: pitch(-5) }); l.me = 1; l.pluck = Math.max(l.pluck, .8); } else l.me = 0; } }
      const f = Math.min(1, (RING - l.age) * 1.4), k = f * (.85 + .15 * Math.sin(gfx.time * 5 + l.seed * 9)); S.subVectors(l.b, l.a).normalize(); l.up.set(0, -1, 0).addScaledVector(S, S.y); if (l.up.lengthSq() < .05) l.up.copy(P.right); l.up.normalize(); const grow = smooth(0, .8, l.age); sheet.put(SH.string, l.a, l.b, .34 + .22 * l.pluck, c, 1.2 * k, l.pluck, .05 + .55 * l.pluck * l.pluck, l.seed); sheet.put(SH.curtain, l.a, l.b, 0, c, .95 * k * (1 + l.pluck), 0, 0, l.seed, U.copy(l.up).multiplyScalar(7.5 * grow)); sheet.put(SH.curtain, l.a, l.b, 0, c, .45 * k * (1 + l.pluck), 0, 0, l.seed + .4, U.copy(l.up).multiplyScalar(-3.2 * grow));
      for (const e of [l.a, l.b]) glow.put(GLOW.soft, e, e, .8, c, k); const n = Math.min(5, 1 + Math.floor(l.len / 16)); for (let j = 0; j < n; j++) gfx.addLight(A.copy(l.a).lerp(l.b, (j + .5) / n), c, (34 + 60 * l.pluck) * f, 17);
    }
    if (lines.length) kit.eachShot(q => { if (q.kind > 1) return false; for (const l of lines) { if (l.s) continue; nearSeg(q.pos, l.a, l.b, C); if (C.distanceToSquared(q.pos) > 1.4 + q.size) continue; l.pluck = Math.max(l.pluck, .5); spark(GLOW.star, q.pos, c, 2, .16); spark(GLOW.ring, q.pos, c, 1.8, .26, .8); return true; } return false; });
  }

  const TA = createTempersA(kit, T);
  // ---------------------------------------------------------------- every frame, between levels
  T.step = dt => { if (dt > 0) { if (!PR.seen && PR.rest > 0) { if (PR.split) fade3(); PR.split = 0; PR.rest = 0; PR.t = null; } PR.seen = false; } stepFlung(dt); stepSuns(dt); drawHand(dt); stepLeaps(dt); stepThrown(dt); stepBlades(dt); stepCharges(dt); stepLines(dt); TA.step(dt); };
  T.clear = () => { while (flung.length) spareF.push(flung.pop()); for (const f of spareF) f.t = null; PR.rest = PR.split = 0; PR.t = null; for (const a of arms3) a.t = a.on = null; suns.length = leaps.length = jets.length = thrown.length = blades.length = charged.length = lines.length = 0; DK.on = false; DK.marks.length = 0; DK.k = 0; arcAt = -9; routeT = 0; TA.clear(); };
  T.reset = () => { lent.clear(); }; G.events.on('state', ({ state }) => { if (state === 'menu') lent.clear(); }); // what the demo was lent does not stand in your songbook
  T.live = { flung, suns, jets, thrown, blades, charged, lines, leaps, PR, DK, arms3, a: TA.live }; // for tests
  { const more = deepest(kit, T), { step, clear } = T; T.step = dt => { step(dt); more.step(dt); }; T.clear = () => { clear(); more.clear(); }; Object.assign(T.live, more.live); }
  { const more = sung(kit, T), { step, clear } = T; T.step = dt => { step(dt); more.step(dt); }; T.clear = () => { clear(); more.clear(); }; T.weigh = more.weigh; T.felt = more.felt; Object.assign(T.live, more.live); }
  { const more = shone(kit, T), { step, clear } = T; T.step = dt => { step(dt); more.step(dt); }; T.clear = () => { clear(); more.clear(); }; Object.assign(T.live, more.live); }
  return T;
}
