// What stands on the page in the first trouble of the open country, in one draw: three hollow notes that somebody has ringed in red pencil, the ink that fills them, the shadow of the Lantern as large as life and a half, and the line it writes while it moves.
// It is painted by the picture's own depth on whatever is the page there, so the paper may curl as it likes. All places are (u, v): metres from the middle of the sheet, u to the right and v up, as in world/land/string-nodes.js.
// The shadow is no picture: the outline of the ship, wings, rings, horns and all, is thrown on the sheet along the light in every frame. The sun stands square to the page, which is why one may trust one's eye.
import * as THREE from '../../../vendor/three.module.min.js';
import { PAGE } from '../../world/land/string-nodes.js';
import { clamp, damp } from '../../core/noise.js';
export const NOTES = [[-14, -13.5], [2, -17], [15, -10.5]]; // (u, v), the same as HOLLOW in world/landmarks/string-near-ink.js
export const co = Math.cos(PAGE.yaw), si = Math.sin(PAGE.yaw), BIG = 1.5, face = u => 1.9 - 2.2 * Math.sin(u * .09);
export const onPage = (u, v, w, out) => out.set(PAGE.x + u * co - w * si, PAGE.y + v, PAGE.z + u * si + w * co);
// where on the sheet the light that comes past p falls: out (u, v, metres of air between), or false
export function shadowOf(p, sun, out) {
  const x = p.x - PAGE.x, z = p.z - PAGE.z, u = x * co + z * si, w = z * co - x * si, v = p.y - PAGE.y, su = sun.x * co + sun.z * si, sw = sun.z * co - sun.x * si; if (sw < .15) return false;
  let q = u, t = 0; for (let i = 0; i < 3; i++) { t = (w - face(q)) / sw; q = u - su * t; } out.set(q, v - sun.y * t, t); return t > 0 && Math.abs(q) < 25.5 && Math.abs(out.y) < 27.5;
}
// ---- the outline of the ship (game/ship-model.js), a few points of it. Forward is -z
const FORE = [[.50, .24, .34], [1.12, .34, .02], [1.85, .41, .22], [2.45, .40, .74], [2.80, .34, 1.42], [2.60, .33, 1.76], [2.05, .32, 1.50], [1.48, .30, 1.24], [.92, .27, 1.06], [.50, .24, .86]], HIND = [[.45, -.10, .82], [.87, -.13, .82], [1.37, -.18, 1.14], [1.59, -.20, 1.70], [1.47, -.16, 2.44], [1.61, -.08, 3.03], [1.31, -.15, 2.50], [1.19, -.17, 2.04], [.93, -.15, 1.78], [.45, -.10, 1.22]];
const HORN = [[.16, .52, -.95], [.43, .99, -1.13], [.78, 1.26, -.61]], RINGN = 12, POLY = 10, N4 = (POLY * 4 + RINGN + 6) / 2, TRAIL = 24;
const f = x => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };
const HEAD = /* glsl */`
vec2 pt(int i){vec4 q=uPoly[i>>1];return (i&1)==0?q.xy:q.zw;}
float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
float poly(vec2 p,int o){float d=1e9,s=1.;vec2 b=pt(o+${POLY - 1});for(int i=0;i<${POLY};i++){vec2 a=pt(o+i),e=b-a,w=p-a,q=w-e*clamp(dot(w,e)/max(dot(e,e),1e-5),0.,1.);d=min(d,dot(q,q));bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;b=a;}return s*sqrt(d);}
// metres to the edge of the ship's shadow, negative in it
float moth(vec2 p){vec2 F=uShipF.xy;float d=min(cap(p,-F*.86,F*.62,.60,.58),min(cap(p,F*.7,F*1.75,.58,.26),cap(p,-F*1.1,-F*1.36,.44,.34)));
 for(int i=0;i<4;i++)d=min(d,poly(p,i*${POLY})-.045);int o=${POLY * 4};vec2 b=pt(o+${RINGN - 1});for(int i=0;i<${RINGN};i++){vec2 a=pt(o+i);d=min(d,cap(p,a,b,.055,.055));b=a;}
 for(int i=0;i<2;i++){int h=o+${RINGN}+i*3;d=min(d,min(cap(p,pt(h),pt(h+1),.045,.035),cap(p,pt(h+1),pt(h+2),.035,.015)));}return d;}
float bird(vec2 p,float beat){p.x=abs(p.x);float y=.30*beat*p.x;return min(cap(p,vec2(0.,-.42),vec2(0.,.46),.08,.04),max(abs(p.y-.05-y+.35*p.x*p.x)-.21*(1.-p.x),p.x-1.));}
void over(inout vec4 c,vec3 rgb,float a){a=sat(a);c.rgb=rgb*a+c.rgb*(1.-a);c.a=a+c.a*(1.-a);}`;
const FRAG = /* glsl */`
vec3 q=uEye-V*sceneDist(suv)-vec3(${[PAGE.x, PAGE.y, PAGE.z].map(f).join(',')}); vec3 l=vec3(q.x*${f(co)}+q.z*${f(si)},q.y,q.z*${f(co)}-q.x*${f(si)}); float dw=l.z-1.9+2.2*sin(l.x*.09);
if(abs(l.x)>26.4||abs(l.y)>28.3||dw<-1.2||dw>1.6)discard; vec2 p=l.xy; float aa=max(vDepth*.0011,.02),gr=vnoise(vec3(p*5.5,1.)),g2=vnoise(vec3(p*1.3,7.)); vec3 INK=vec3(.010,.010,.026); vec3 glow=vec3(0.);
float ash=smoothstep(.5,-.6,dw-1.);
// ---- the line the shadow has written: broad where it went slowly, thin where it flew. It dries, and is gone
{ float best=9.,age=0.; for(int i=0;i<${TRAIL - 1};i++){ if(i+1>=uTrailN)break; vec4 a=uTrail[i],b=uTrail[i+1]; if(b.w<0.)continue; vec2 e=b.xy-a.xy,w=p-a.xy; float t=clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.),d=length(w-e*t)-mix(a.w,max(b.w,0.),t); if(d<best){best=d;age=mix(a.z,b.z,t);} }
 if(best<.5){float k=(1.-smoothstep(.55,1.,age))*smoothstep(aa,-aa,best+(gr-.5)*.10); over(c,mix(INK,vec3(.05,.035,.09),smoothstep(0.,.5,age)),k*mix(.93,.60,age)); } }
// ---- the three notes. The note itself stays where it is printed; it is the ring round it that comes to meet the shadow
for(int i=0;i<3;i++){ vec4 A=uNote[i],B=uNoteB[i]; vec2 o=p-(i==0?vec2(${NOTES[0].map(f).join(',')}):i==1?vec2(${NOTES[1].map(f).join(',')}):vec2(${NOTES[2].map(f).join(',')})),e=p-A.xy; float r=length(o),q0=length(e),R=A.z,done=B.y; if(q0>R+3.&&r>8.&&(done<0.||abs(o.x-2.6)>4.||o.y<0.||o.y>14.))continue; float sd=float(i)*7.3;
 vec2 h=vec2(o.x*.921+o.y*.390,o.y*.921-o.x*.390); float w=(gr-.5)*.10,outer=(length(h/vec2(3.0,2.05))-1.)*2.05+w,k=.80; vec2 h2=vec2(h.x*k-h.y*.6,h.y*k+h.x*.6); float hole=(length(h2/vec2(2.25,1.22))-1.)*1.22+w*.6;
 float head=max(outer,-hole),lvl=max(A.w,B.z),n=vnoise(vec3(o*1.15,sd))*.6+vnoise(vec3(o*3.1,sd+4.))*.25; // ink runs in from where the shadow lies, in fingers
 vec2 at=clamp((uShip.xy-A.xy)*.35,-1.2,1.2)*(1.-lvl); float run=length((h2-at*(1.-A.w))/vec2(2.25,1.5))+n*.55-.22,front=lvl*1.75-.10,wet=done>=0.?1.:smoothstep(front+.03,front-.05,run)*step(.004,lvl);
 over(c,INK,.93*smoothstep(aa,-aa,head)); over(c,INK,.95*wet*smoothstep(aa,-aa,hole)); glow+=vec3(1.,.55,.18)*exp(-pow((run-front)/.10,2.))*step(.01,lvl)*step(lvl,.99)*step(done,0.)*smoothstep(aa,-aa,hole)*(.5+1.2*B.x);
 if(done>=0.){ float up=min(done*2.6,1.)*11.5,st=max(abs(o.x-2.62+(o.y-1.)*-.02)-.20,max(1.0-o.y,o.y-up)); if(i==1){ vec2 fl=vec2(o.x-2.6,o.y-11.3); float t=clamp(-fl.y/6.,0.,1.),cu=3.1*sin(t*2.3)*(1.-.25*t); st=min(st,max(abs(fl.x-cu)-.62*(1.-t)-.03,max(fl.y,-6.*sat(done*2.2-.8)-fl.y))); } over(c,INK,.95*smoothstep(aa,-aa,st+w)); // now it is a note: it gets its stem
  float sp=vnoise(vec3(normalize(o+1e-4)*3.4,sd))*5.2+1.4,dots=smoothstep(.16,.04,length(fract(o*.62+sd)-.5)*(1.1+n))*step(.74,h12(floor(o*.62+sd)))*step(3.1,r)*step(r,3.+sp); over(c,INK,.85*dots*smoothstep(0.,.12,done)); }
 // the pencil: twice round, not quite the same way twice, as one rings a thing in haste. It takes fire where the shadow is right
 float an=atan(e.y,e.x),hw=.085+.02*g2,go=done<0.?1.:sat(1.-done*.9),grow=done<0.?0.:done*3.; for(int j=0;j<2;j++){ float js=float(j),wb=.22*sin(an*2.+sd+js*2.3)+.10*sin(an*5.-js*4.+sd),Rr=R+grow+wb+js*.18-.1,d=abs(q0-Rr); float pen=smoothstep(hw+aa,hw-aa*.5,d)*smoothstep(.16,.44,gr+.25)*go; over(c,mix(vec3(.44,.035,.022),vec3(1.25,.52,.10),B.x),pen*mix(.80,.95,B.x)); glow+=vec3(1.,.48,.12)*go*exp(-d*d*mix(2.2,.7,B.x))*(.05*(1.+.6*sin(uTime*2.4+sd)*uCalm.x)+B.x*.9); }
 float th=fract(.25-an/6.28318),arc=step(th,A.w)*step(done,0.)*smoothstep(.17+aa,.17-aa,abs(q0-R+.95)); over(c,INK,arc*.9); // how much is written
}
// ---- the light that runs over the sheet when it is whole
if(uFlash.y>0.){ float x=p.x+p.y*.25,s=exp(-pow((x-uFlash.x)/3.2,2.)); glow+=vec3(1.,.66,.28)*s*uFlash.y*(.35+c.a*2.4); }
// ---- shadows: a paper bird, and the ship
if(uBird.z>0.){ vec2 b=p-uBird.xy; float s=uBirdD.z; if(dot(b,b)<s*s*2.){ b=vec2(dot(b,vec2(uBirdD.y,-uBirdD.x)),dot(b,uBirdD.xy))/s; over(c,INK*.8,uBird.z*.74*smoothstep(.09,-.09,bird(b,uBird.w))); } }
if(uShip.z>0.){ vec2 s=(p-uShip.xy)/${f(BIG)}; if(dot(s,s)<14.){ float d=moth(s),so=uShip.w; over(c,INK*.8,uShip.z*.86*smoothstep(so,-so,d)); glow*=1.-.6*uShip.z*smoothstep(so,-so,d); } }
c.rgb+=glow*ash; if(c.a<.003&&dot(glow,vec3(1.))<.002)discard;`;

let set = null; const A = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(), F = new THREE.Vector3(), S = new THREE.Vector3(); // one page in the whole game: what is built once is kept
function build(gfx) {
  const v4 = n => Array.from({ length: n }, () => new THREE.Vector4()), u = { uNote: v4(3), uNoteB: v4(3), uShip: new THREE.Vector4(), uShipF: new THREE.Vector4(), uPoly: v4(N4), uTrail: v4(TRAIL), uTrailN: 0, uBird: new THREE.Vector4(), uBirdD: new THREE.Vector4(0, 1, 1, 0), uFlash: new THREE.Vector4(), uCalm: new THREE.Vector4(1, 0, 0, 0) }, uniforms = {}; for (const k in u) uniforms[k] = { value: u[k] };
  const g = new THREE.BoxGeometry(53, 57, 9), mat = gfx.fxMaterial({ name: 'page-ink', side: THREE.BackSide, depthTest: false, uniforms, uniformsGLSL: `uniform vec4 uNote[3],uNoteB[3],uShip,uShipF,uPoly[${N4}],uTrail[${TRAIL}],uBird,uBirdD,uFlash,uCalm; uniform int uTrailN;`, head: HEAD, fragment: FRAG });
  const m = new THREE.Mesh(g, mat); m.name = 'page ink'; m.position.set(PAGE.x, PAGE.y, PAGE.z); onPage(0, 0, 1.5, m.position); m.rotation.y = -PAGE.yaw; m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.renderOrder = -2; return { mesh: m, u: mat.uniforms, raw: u };
}
export function pageInk(G) {
  const gfx = G.gfx; set ||= build(gfx); const { mesh, u, raw } = set, low = gfx.quality === 'low', most = low ? 12 : TRAIL, T = []; let last = null, step = 0, off = 1, k = 0; gfx.fScene.add(mesh); mesh.visible = true; u.uTrailN.value = 0; raw.uBird.set(0, 0, 0, 0); raw.uShip.set(0, 0, 0, .1); raw.uFlash.set(0, 0, 0, 0); raw.uCalm.x = G.save.settings.reducedMotion || G.save.settings.reducedFlash ? 0 : 1;
  const flat = (x, y, z, i, s = 1, tip = 0) => { const o = raw.uPoly[i >> 1], a = R.x * x * s + U.x * y - F.x * z, b = R.y * x * s + U.y * y - (F.y + tip) * z; if (i & 1) { o.z = a; o.w = b; } else { o.x = a; o.y = b; } };
  // an axis of the ship as it falls on the sheet, along the light
  const lay = (v, out) => { const s = G.open.sun, su = s.x * co + s.z * si, sw = s.z * co - s.x * si, a = v.x * co + v.z * si, w = v.z * co - v.x * si; out.set(a - su / sw * w, v.y - s.y / sw * w, 0); };
  return {
    mesh, note: raw.uNote, more: raw.uNoteB, bird: raw.uBird, way: raw.uBirdD, flash: raw.uFlash, trail: T,
    // at: (u, v, metres of air), k: how much of it there is
    ship(at, on, dt) {
      const P = G.player; k = damp(k, on ? 1 : 0, on ? 14 : 9, dt); if (!on && k < .02) k = 0; raw.uShip.set(at.x, at.y, k * clamp(1.2 - at.z / 260, .25, 1), .035 + at.z * .0022); if (k > 0) {
        lay(P.right, R); lay(P.up, U); lay(P.fwd, F); raw.uShipF.set(-F.x, -F.y, 0, 0); const t = G.gfx.time, beat = raw.uCalm.x * (.05 * Math.sin(t * 2.3) + .03 * Math.sin(t * 5.1) * (P.boosting ? 2.5 : 1)), lift = clamp(-(P.vel.x * P.up.x + P.vel.y * P.up.y + P.vel.z * P.up.z) * .009, -.28, .28) + beat; let i = 0;
        // a ship that flies along the light shows it only the edges of its wings: on the sheet they are tipped up, as one holds a puppet, so that it is a moth from every side
        for (const s of [1, -1]) for (const W of WINGS) for (const p of W) flat(p[0], p[1] + (p[0] - .5) * (p[0] - .3) * (lift + .10), p[2] - .5, i++, s, .85);
        const tilt = t * .35, ct = Math.cos(tilt) * .3, stt = Math.sin(tilt) * .3; for (let j = 0; j < RINGN; j++) { const a = j / RINGN * 6.28318, x = Math.cos(a) * 1.03, y = Math.sin(a) * 1.03; flat(x, y, x * ct + y * stt, i++); }
        for (const s of [1, -1]) for (const p of HORN) flat(p[0], p[1], p[2], i++, s);
      }
      // the line
      for (let q = T.length - 1; q >= 0; q--) if ((T[q].z += dt / 7) >= 1) T.splice(q, 1);
      if (on) { const v = P.speed, w = clamp(.40 - v * .011, .10, .40); step += dt; const d = last ? Math.hypot(at.x - last.x, at.y - last.y) : 9; if (!last || off > .25 || d > 14) { last = add(at.x, at.y, -1); add(at.x, at.y, w); step = 0; } else if (d > 1.1 || step > .3 && d > .25) { last = add(at.x, at.y, w); step = 0; } off = 0; } else { off += dt; if (off > .25) last = null; }
      const n = T.length; for (let q = 0; q < n; q++) raw.uTrail[q].copy(T[q]); if (n && on && last) raw.uTrail[n - 1].set(at.x, at.y, T[n - 1].z, T[n - 1].w); u.uTrailN.value = n;
      mesh.visible = G.gfx.camera.position.distanceToSquared(mesh.position) < 7e4;
    },
    dispose() { mesh.removeFromParent(); }
  };
  // the points are used again, oldest first. w under 0: here the pen was set down anew
  function add(x, y, w) { const o = T.length >= most ? T.shift() : pool.pop() || new THREE.Vector4(); o.set(x, y, 0, w); T.push(o); return o; }
}
const WINGS = [FORE, HIND], pool = [];
