// What the machines of the open ground leave on it: the Cutpurse's hand (every finger feels about by itself), the red rim it gives the glory round your shadow, the Heliotrope's burning patch and its scorched trail,
// the lid that the Fermata closes over your light. One draw for all of it, laid on whatever is under it by the picture's own depth, as open-shadows.js does. Everything is asked for again in each frame.
//   marks(G).put(kind, pos, size, { yaw | dir, n, sun, lean, k, a, b, c, d })   pos lies on the ground, n is its normal (none: up), size half the width in metres, k how strong 0..1
//   sun: laid along the light and not along the normal, so it is as long as a shadow is at this hour, and whoever looks down the light (as the pilot does at his own shadow) sees its true shape. lean 0..1: a little of the normal in that, or an evening shadow has no end
//   HAND a: how far shut, b: the clock its fingers feel by, c: how far it has let go again, finger by finger, d: how red its palm burns · RIM a: seconds · PATCH a: seed · SCORCH a: age 0..1, b: seed · LID a: how far shut
//   flush() at the end of a step, clear() with the hollow
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
export const HAND = 0, RIM = 1, PATCH = 2, SCORCH = 3, LID = 4;
const MAX = 44, v3 = () => new THREE.Vector3(), R = v3(), U = v3(), N = v3(), UP = new THREE.Vector3(0, 1, 0), NONE = {};
const VERT = /* glsl */`vec3 A=cross(iR.xyz,iU.xyz);float h=fract(iU.w)*256.;vP=iP;vR=iR;vU=iU;vO=iO;pos=iP.xyz+(iR.xyz*position.x+iU.xyz*position.y)*iP.w*1.3+A*position.z*h;nrm=A;M=mat4(1.);`;
const HEAD = /* glsl */`
float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
float vein;void bone(vec2 p,vec2 a,vec2 b,float at){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);vein=max(vein,exp(-length(q-d*t)*70.)*(.35+.65*pow(.5+.5*sin((at+t)*5.-uTime*7.),2.)));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// A thin old hand with a lace cuff, about as large as the unit circle, its fingers along +y. Three bones to a finger; the first two are long and thin as the blades of scissors
float hand(vec2 p,float shut,float clk,float let){
 vein=0.;p.y+=.10;float w=.205+.05*smoothstep(-.5,.1,p.y)-.045*smoothstep(-.35,-.62,p.y);float d=cap(p,vec2(0.,-.42),vec2(0.,-.08),.17,.225);d=smin(d,cap(p,vec2(-.02,-.62),vec2(0.,-.40),.105,.15),.06);
 for(int i=0;i<4;i++){float f=float(i),q=f-1.5,o=sat(let*4.6-f),sh=shut*(1.-o),fe=(1.-sh)*sin(clk*1.55+f*2.2)+.35*sin(clk*3.7+f*4.1),up=(1.-sh)*max(0.,sin(clk*2.3+f*1.7));
  float ang=q*mix(.235,.10,sh)+.13*fe*(1.-.6*sh),ln=(i==1?1.10:i==0?1.0:i==2?.98:.76)*(1.-.20*up);vec2 a=vec2(q*.130,.085-.028*q*q),b=a+vec2(sin(ang),cos(ang))*.33*ln*(1.-.18*sh);ang-=q*.10-(.42*sh+.12*up)*sign(q+.2);vec2 c1=b+vec2(sin(ang),cos(ang))*.27*ln*(1.-.38*sh);ang-=(.75*sh)*-sign(q+.2)+.05*fe;vec2 e=c1+vec2(sin(ang),cos(ang))*.25*ln*(1.-.45*sh);
  float g=min(cap(p,a,b,.056,.036),min(cap(p,b,c1,.047,.027),cap(p,c1,e,.036,.003)));d=smin(d,g,.05);bone(p,a*.4+vec2(0.,-.25),a,0.);bone(p,a,b,1.);bone(p,b,c1,2.);bone(p,c1,e,3.);}
 {float o=sat(let*4.6-4.),sh=shut*(1.-o),fe=(1.-sh)*sin(clk*1.2+5.);vec2 a=vec2(-.17,-.30),b=a+vec2(-.20+.03*fe,.15+.06*sh),c1=b+vec2(-.11+.20*sh,.18),e=c1+vec2(-.03+.24*sh+.04*fe,.17);d=smin(d,min(cap(p,a,b,.078,.048),min(cap(p,b,c1,.052,.032),cap(p,c1,e,.036,.004))),.06);bone(p,vec2(0.,-.3),b,0.);bone(p,b,c1,1.);bone(p,c1,e,2.);}
 // the cuff: a bell of lace with a row of holes and a scalloped hem
 float y=p.y+.60,cw=.155-y*.62;float sc=.035*abs(sin(p.x*19.));float cu=max(max(abs(p.x)-cw,y-.02),-y-.24-sc);vec2 h=vec2(fract(p.x*8.8+.5)-.5,(y+.155)*8.8);cu=max(cu,.26/8.8-length(h)/8.8);h=vec2(fract(p.x*17.)-.5,(y+.058)*17.);cu=max(cu,.24/17.-length(h)/17.);
 return min(d,cu);}`;
const FRAG = /* glsl */`vec3 A=cross(vR.xyz,vU.xyz),q=uEye-V*sceneDist(suv)-vP.xyz;float h=fract(vU.w)*256.,d=dot(q,A);if(abs(d)>h)discard;vec2 u=vec2(dot(q,vR.xyz),dot(q,vU.xyz))/vP.w;float k=vR.w*(1.-smoothstep(h*.7,h,abs(d))),far=distance(uEye,vP.xyz),px=far*.0016/vP.w;int id=int(vU.w);
if(max(abs(u.x),abs(u.y))>1.3)discard;
if(id==0){float s=hand(u,vO.x,vO.y,vO.z),e=.012+px;s+=(vnoise(vec3(u*5.,uTime*.9))-.5)*.035;float a=k*(1.-smoothstep(-e,e,s)),pen=k*.38*(1.-smoothstep(0.,.10,s))/* the half shade round it */;a=max(a*.95,pen);vec2 w=u-vec2(0.,-.24);float g=exp(-dot(w,w)*46.);c=vec4(vec3(.006,.005,.012)*a+vec3(1.,.055,.030)*vO.w*k*(g*2.6+g*g*4.+vein*.9)*(.85+.15*sin(uTime*9.)),a);}
else if(id==1){float r=length(u),an=atan(u.y,u.x);vec2 d2=u/max(r,1e-3);float n=vnoise(vec3(d2*1.7,uTime*.5)),n2=vnoise(vec3(d2*4.3+5.,uTime*.3)),w=max(.010+.022*n2,px*.9);/* drawn once round with a wet pen: thin here, fuller there, never thinner than one can see */float t=abs(r-.74-(n-.5)*.07),a=smoothstep(w+px,w-px,t),b=.55*smoothstep(.006+px*1.6,.006,abs(r-.655-(n2-.5)*.03))*smoothstep(.42,.62,vnoise(vec3(d2*2.6+9.,uTime*.7)));/* and a hair of it inside, that breaks off and goes on */a=max(a,b)*k*(.80+.20*sin(uTime*8.));c=vec4(vec3(.80,.022,.018)*a,a*.88);}
else if(id==2){float r=length(u),b=smoothstep(1.,.55,r+.10*(vnoise(vec3(u*3.,uTime*1.3+vO.x))-.5));vec2 w=u*2.6+vec2(vnoise(vec3(u*2.1,uTime*.8)),vnoise(vec3(u.yx*2.1+4.,uTime*.7)))*1.5;float n=vnoise(vec3(w,uTime*.55+vO.x)),m=vnoise(vec3(w*2.1+3.,uTime*.8));float ca=pow(1.-abs(2.*n-1.),7.)+.55*pow(1.-abs(2.*m-1.),9.);c=vec4(vec3(1.,.74,.38)*k*b*(1.3+5.5*ca)+vec3(1.,.42,.10)*k*3.*exp(-pow((r-.92)*11.,2.)),0.);}
else if(id==3){float n=vnoise(vec3(u*2.6,vO.y*9.))*.7+vnoise(vec3(u*7.,vO.y*5.))*.3,r=length(u)+(n-.5)*.75,a=smoothstep(1.,.42,r)*k*.86,age=vO.x;float rim=smoothstep(.11,.0,abs(r-.88+age*.5))*exp(-age*7.)*smoothstep(.35,.6,vnoise(vec3(u*11.,uTime*.7)));float em=exp(-age*11.)*smoothstep(.55,.8,vnoise(vec3(u*8.,uTime*.5+4.)))*smoothstep(1.,.3,r);c=vec4(vec3(.012,.008,.006)*a+vec3(1.,.24,.045)*k*(rim*5.+em*4.),a);}
else{float r=length(u),y=u.y,x=u.x,op=(1.-vO.x),li=1.-x*x,top=op*.92*li,bot=-op*.62*li;float a=max(smoothstep(-.03,.03,y-top),smoothstep(-.03,.03,bot-y));float la=smoothstep(.022+px,.0,abs(fract(x*7.+.5)-.5)/7.)*step(y,top)*step(top-.20*li,y)*step(.02,op);a=max(a,la);a*=smoothstep(1.02,.93,r)*k*.93;c=vec4(vec3(.006,.005,.012)*a,a);}
if(c.a+max(c.r,max(c.g,c.b))<.004)discard;`;
const made = new WeakMap();
export function marks(G) {
  let S = made.get(G); if (S) return S; const g = new THREE.InstancedBufferGeometry(), b = new THREE.BoxGeometry(2, 2, 2), A = {}, gfx = G.gfx; let n = 0;
  for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, b.attributes[k]); g.setIndex(b.index); for (const k of ['iP', 'iR', 'iU', 'iO']) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0;
  const m = new THREE.Mesh(g, gfx.fxMaterial({ name: 'ground-marks', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iP,iR,iU,iO;', varyings: 'vec4 vP; vec4 vR; vec4 vU; vec4 vO;', vertex: VERT, head: HEAD, fragment: FRAG })); m.name = 'ground marks'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = -4; m.visible = false; m.userData.keep = true; gfx.fScene.add(m);
  S = {
    mesh: m, get count() { return n; },
    put(kind, p, size, o = NONE) {
      const k = clamp(o.k ?? 1); if (n >= MAX || k < .01) return; const g0 = o.n || UP; let h = Math.max(3, size * .85); N.copy(g0); if (o.sun) { N.copy(o.sun).addScaledVector(g0, o.lean || 0); if (N.dot(g0) < .12) N.addScaledVector(g0, .12 - N.dot(g0)); N.normalize(); const c = Math.max(.1, N.dot(g0)); h = Math.min(250, size * 1.25 * Math.sqrt(1 - c * c) / c + 3); } if (o.dir) U.copy(o.dir); else U.set(Math.sin(o.yaw || 0), 0, Math.cos(o.yaw || 0)); U.addScaledVector(N, -U.dot(N)); if (U.lengthSq() < 1e-4) U.set(N.z, N.x, N.y).addScaledVector(N, -(N.z * N.x + N.x * N.y + N.y * N.z)); U.normalize(); R.crossVectors(U, N);
      A.iP.setXYZW(n, p.x, p.y, p.z, size); A.iR.setXYZW(n, R.x, R.y, R.z, k); A.iU.setXYZW(n, U.x, U.y, U.z, kind + h / 256); A.iO.setXYZW(n, o.a || 0, o.b || 0, o.c || 0, o.d || 0); n++;
    },
    flush() { g.instanceCount = n; m.visible = n > 0; if (n) for (const k in A) A[k].needsUpdate = true; n = 0; }, clear() { n = 0; g.instanceCount = 0; m.visible = false; }
  };
  made.set(G, S); return S;
}
