// The air itself: thousands of drifting specks that wrap round the camera, catch the lantern beam and are pushed about by blasts.
import * as THREE from '../../vendor/three.module.min.js';
import { VOLUME } from './glsl.js'; import { LAMP_GLSL, LAMP_UNIFORMS, FORCE_UNIFORMS } from './particles.js';
// main: the fine stuff. rare: one speck in `share`, larger and with its own habits.
// drift metres/second, sway metres, size metres, lit = how much light it scatters, self = its own glow (HDR)
export const AIR = {
  geode: { style: 0, count: 1, share: .16, drift: [.10, .06, .05], sway: .9, size: .015, rare: .046, lit: 1.2, color: [.85, .78, 1], self: [.42, .16, .85], self2: [.10, .75, .95] },
  nave: { style: 1, count: 1, share: .16, drift: [.07, .16, -.05], sway: 1.6, size: .015, rare: .055, lit: .7, color: [.8, 1, .9], self: [.08, 1, .62], self2: [1, .72, .22] },
  kiln: { style: 2, count: 1, share: .30, drift: [.25, .95, .12], sway: 1.8, size: .020, rare: .026, lit: .8, color: [.55, .5, .48], self: [1, .27, .035], self2: [1, .52, .10] },
  rime: { style: 3, count: 1.25, share: .5, drift: [.42, -1.05, .22], sway: 1.1, size: .017, rare: .060, lit: 1.7, color: [.9, .96, 1], self: [.30, .62, 1], self2: [.5, 1, .8] },
  heart: { style: 4, count: .9, share: .14, drift: [.03, .10, .04], sway: 1.3, size: .017, rare: .034, lit: 1.3, color: [1, .84, .6], self: [1, .60, .16], self2: [.95, .10, .22] }
};
const COUNT = { 64: 1400, 128: 3600, 192: 7000, 256: 12000 };
export class Motes {
  constructor(gfx, noise, forces) {
    this.gfx = gfx; const v = a => new THREE.Vector3(...a), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = 0;
    this.blast = Array.from({ length: 4 }, () => new THREE.Vector4()); this.blastT = new Float32Array(4).fill(-99); this.bi = 0; const U = gfx.U;
    this.mat = gfx.fxMaterial({
      name: 'fx-motes', vertexHead: VOLUME + LAMP_GLSL, uniformsGLSL: `uniform float uStyle,uShare,uSway,uSize,uRare,uLit,uPx,uBox,uGain,uStreak; uniform vec3 uDrift,uTint,uSelf,uSelf2,uCamV; uniform vec4 uLiquid; uniform vec4 uBlast[4]; uniform float uBlastT[4]; ${FORCE_UNIFORMS} ${LAMP_UNIFORMS}`,
      uniforms: { uStyle: 0, uShare: .1, uSway: 1, uSize: .02, uRare: .04, uLit: 1, uPx: .001, uBox: 64, uGain: 1, uStreak: 1, uDrift: v([0, 0, 0]), uTint: v([1, 1, 1]), uSelf: v([0, 0, 0]), uSelf2: v([0, 0, 0]), uCamV: v([0, 0, 0]), uLiquid: U.uLiquid, uBlast: { value: this.blast }, uBlastT: { value: this.blastT }, ...forces, uLampPos: U.uLampPos, uLampDir: U.uLampDir, uLampCol: U.uLampCol },
      varyings: 'vec2 vQ;vec3 vC;float vK;float vR;float vH;', vertex: /* glsl */`
float id=float(gl_InstanceID);vec3 b=h33(vec3(id*1.37+.5,id*.731+9.1,id*.217+3.3)),r=h33(b*791.3+17.);bool rare=r.x<uShare;bool water=uLiquid.z>.5&&uLiquid.z<1.5;float box=rare&&uStyle!=3.?uBox*.8:uBox;
vec3 dr=uDrift*(.5+1.1*r.y)*(rare?1.35:1.);if(uStyle==2.&&!rare)dr*=vec3(1.,-.35,1.);vec3 wr=(b+dr*uTime/box-uEye/box);vec3 sw=sin(vec3(.31,.23,.27)*uTime*(.6+r.yzx)+b.zxy*44.)+.45*sin(vec3(.83,.71,.77)*uTime+b*90.);
vec3 rel=(fract(wr)-.5)*box;vec3 p=uEye+rel+sw*uSway*.6;float edge=max(abs(rel.x),max(abs(rel.y),abs(rel.z)))/box;
for(int i=0;i<4;i++){float a=uTime-uBlastT[i];if(a>4.||a<0.)continue;vec3 d=p-uBlast[i].xyz;float q=length(d);float R=uBlast[i].w;p+=d/(q+.2)*R*.55*exp(-q/R)*(1.-exp(-a*7.))*exp(-a*.9)*smoothstep(4.,3.,a);}
for(int i=0;i<3;i++){if(uWell[i].w<=0.)continue;vec3 d=p-uWell[i].xyz;float q=length(d),k=smoothstep(uWell[i].w*8.,uWell[i].w*1.5,q)*uWellAx[i].w;float a=k*k*4.+uTime*k*2.;vec3 ax=uWellAx[i].xyz;d=d*cos(a)+cross(ax,d)*sin(a)+ax*dot(ax,d)*(1.-cos(a));p=uWell[i].xyz+d*(1.-.45*k);}
float s=sdf(p),ds=distance(p,uEye);float fade=smoothstep(.5,.36,edge)*smoothstep(.0,.6,s)*smoothstep(.9,3.,ds);bool under=water&&p.y<uLiquid.x;if(water&&abs(p.y-uLiquid.x)<.25)fade=0.;
float sz=(rare?uRare:uSize)*(.6+.9*r.z);vec3 lamp=lampAt(p);vec3 L=giAt(p)*.55+lamp*.085;vec3 col=uTint*L*uLit;float kind=0.;float ph=r.y*6.283;
if(rare){vec3 glow=mix(uSelf,uSelf2,step(.68,r.z));
 if(uStyle==0.){float tw=pow(.5+.5*sin(uTime*(1.3+2.2*r.y)+ph),14.);kind=1.;col=col*(.5+7.*tw)+glow*(.10+1.6*tw);}
 else if(uStyle==1.){float pu=.35+.65*pow(.5+.5*sin(uTime*(.6+.5*r.y)+ph),2.);kind=2.;col=col*.4+glow*pu*1.15;}
 else if(uStyle==2.){float fl=.5+.5*sin(uTime*(5.+9.*r.y)+ph);kind=3.;col=glow*(1.6+4.2*fl);}
 else if(uStyle==3.){kind=4.;col*=1.25;}
 else{float pu=pow(.5+.5*sin(uTime*(.8+r.y)+ph),4.);kind=r.z>.68?3.:1.;col=col*(.6+3.*pu)+glow*(.35+2.2*pu)*(1.+1.5*uBeat);}}
else if(uStyle==2.){kind=5.;}
if(under&&uStreak>5.)fade=0.; /* rain ends at the water */ if(under){kind=rare?6.:0.;col=rare?(giAt(p)+lamp*.1)*1.4+uSelf*.05:uTint*L*.8;if(rare){sz*=.85;col*=.65;fade*=smoothstep(3.,9.,ds);}}
float px=ds*uPx;float wd=max(sz,px*.85);col*=min(1.,sz*sz/(wd*wd)*1.6+.06)*fade*exp(-ds*.016)*uGain;
vec3 to=(uEye-p)/max(ds,.01),rv=dr-uCamV;float rs=length(rv);vec3 ax=rs>1.?rv/rs:vec3(0.,1.,0.);ax-=to*dot(ax,to);float al=length(ax);ax=al>.01?ax/al:normalize(cross(to,vec3(1.,0.,0.)));float len=min(rs*al*.011*uStreak,1.1*max(1.,uStreak*.2))*smoothstep(3.,14.,rs);if(kind==6.)len=0.;vec3 sd=cross(ax,to);col*=wd/(wd+len*.30);
float an=kind==4.||kind==5.?uTime*(.5+r.y)*(r.z>.5?1.:-1.)+ph:0.;vQ=position.xy;pos=p+(sd*position.x*wd+ax*position.y*(wd+len*.5))*(kind==1.?2.6:kind==2.?3.2:1.9);vC=col;vK=kind;vR=an;vH=(1.-smoothstep(0.,.05,len));`,
      clip: 'if(max(vC.r,max(vC.g,vC.b))<.0004)gl_Position=vec4(2.,2.,2.,1.);',
      fragment: /* glsl */`float r2=dot(vQ,vQ),r=sqrt(r2),k=vK,g=0.;if(r>1.)discard;
if(k<.5)g=exp(-r2*5.);
else if(k<1.5){vec2 a=abs(vQ);g=exp(-r2*26.)*1.3+vH*.7*(exp(-a.x*22.)*exp(-a.y*4.5)+exp(-a.y*22.)*exp(-a.x*4.5))*(1.-r);}
else if(k<2.5)g=exp(-r2*30.)*1.6+exp(-r*4.5)*.32*(1.-r);
else if(k<3.5)g=exp(-r2*8.)*1.2+exp(-r2*2.)*.12;
else if(k<4.5){float a=atan(vQ.y,vQ.x)+vR;float arm=pow(abs(cos(a*3.)),18.)*smoothstep(1.,.2,r)+.8*pow(abs(cos(a*3.+1.57)),8.)*smoothstep(.62,.1,r);g=mix(exp(-r2*5.),arm*.9+exp(-r2*22.),vH);}
else if(k<5.5){float cs=cos(vR),sn=sin(vR);vec2 q=mat2(cs,-sn,sn,cs)*vQ;q.y*=1.+1.4*abs(sin(vR*1.7));g=smoothstep(.75,.35,length(q)+.2*sin(atan(q.y,q.x)*3.));}
else{float e=smoothstep(.55,.85,r)*smoothstep(1.,.88,r);g=e*.7+exp(-dot(vQ-vec2(-.3,.35),vQ-vec2(-.3,.35))*40.)*1.6;}
c.rgb=vC*g*soft(.25);` });
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; m.visible = false; gfx.fScene.add(m); this.last = new THREE.Vector3(); this.camV = new THREE.Vector3(); this.set(AIR.geode);
  }
  set(a) { this.air = a; const u = this.mat.uniforms; u.uStyle.value = a.style; u.uShare.value = a.share; u.uSway.value = a.sway; u.uSize.value = a.size; u.uRare.value = a.rare; u.uLit.value = a.lit; u.uGain.value = a.gain ?? 1; u.uStreak.value = a.streak ?? 1; u.uDrift.value.set(...a.drift); u.uTint.value.set(...a.color); u.uSelf.value.set(...a.self); u.uSelf2.value.set(...a.self2); }
  shove(p, size) { const i = this.bi++ % 4; this.blast[i].set(p.x, p.y, p.z, size); this.blastT[i] = this.gfx.time; }
  // Every drawn frame, after the camera has settled
  draw(dt) {
    const g = this.gfx, c = g.camera, u = this.mat.uniforms; u.uPx.value = 2 * Math.tan(c.fov * Math.PI / 360) / g.h; this.mesh.geometry.instanceCount = Math.round((COUNT[g.q.particles] || 3600) * this.air.count);
    const V = this.camV, L = this.last; if (g.reset || dt <= 0) V.set(0, 0, 0); else { const k = Math.min(1, dt * 12), x = (c.position.x - L.x) / dt, y = (c.position.y - L.y) / dt, z = (c.position.z - L.z) / dt; if (x * x + y * y + z * z < 14400) { V.x += (x - V.x) * k; V.y += (y - V.y) * k; V.z += (z - V.z) * k; } else V.set(0, 0, 0); } L.copy(c.position); u.uCamV.value.copy(V);
  }
  clear() { this.blastT.fill(-99); this.mesh.visible = false; }
}
