// Particles that live on the graphics card. Every particle is one pixel in four state textures; a full-screen pass moves them
// (gravity, drag, curling air, rock, liquid, gravity wells) and two instanced draws show them. The page only writes births.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, VOLUME, FULLVERT } from './glsl.js';

// spark ember glint drop bubble disc live in the glowing pool; smoke and dust in the soft pool
export const KIND = { spark: 0, ember: 1, smoke: 2, glint: 3, bubble: 4, drop: 5, disc: 6, dust: 7 };
const STRIDE = 16;

// ---- a small tiling 3D noise: r, b, a are three independent soft noises (used together as a flow field), g is billowy cells ----
export function bakeNoise(renderer, size = 64) {
  const rt = new THREE.WebGL3DRenderTarget(size, size, size, { depthBuffer: false }); const t = rt.texture;
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.generateMipmaps = false;
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { uZ: { value: 0 } }, fragmentShader: COMMON + /* glsl */`
in vec2 vUv; layout(location=0) out vec4 o0; uniform float uZ;
float tn(vec3 p,float n,float s){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,g);r+=w.x*w.y*w.z*h13(mod(i+g,n)+s);}return r;}
float fb(vec3 u,float s){float a=.5,r=0.,n=4.;for(int i=0;i<4;i++){r+=a*tn(u*n,n,s+float(i)*13.);n*=2.;a*=.52;}return sat((r-.5)*1.5+.5);}
float wo(vec3 u,float n){vec3 p=u*n,i=floor(p),f=fract(p);float d=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(x,y,z);vec3 r=g+h33(mod(i+g,n)+3.7)-f;d=min(d,dot(r,r));}return 1.-sat(sqrt(d));}
void main(){vec3 u=vec3(vUv,uZ);o0=vec4(fb(u,1.),wo(u,4.)*.6+wo(u,8.)*.28+wo(u,16.)*.16,fb(u,41.),fb(u,83.));}` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const s = new THREE.Scene(); s.add(mesh); const cam = new THREE.Camera(), was = renderer.getRenderTarget();
  for (let i = 0; i < size; i++) { m.uniforms.uZ.value = (i + .5) / size; renderer.setRenderTarget(rt, i); renderer.render(s, cam); }
  renderer.setRenderTarget(was); m.dispose(); g.dispose(); return t;
}

// Light from the lantern on a point in open air, as a shader function; needs LAMP_UNIFORMS
export const LAMP_GLSL = /* glsl */`
vec3 lampAt(vec3 p){vec3 l=uLampPos.xyz-p;float d2=dot(l,l),q=d2/(uLampPos.w*uLampPos.w);q=sat(1.-q*q);float c=dot(-normalize(l),uLampDir.xyz),w=smoothstep(uLampDir.w,1.,c);return uLampCol*q*q/(d2*.6+70.)*(w*w*(1.+1.6*smoothstep(.975,1.,c))+.02*smoothstep(-.2,.9,c));}
`;
export const LAMP_UNIFORMS = 'uniform vec4 uLampPos,uLampDir; uniform vec3 uLampCol;';
// Things that push floating matter about: old blasts and gravity wells. Shared by the simulation and the drifting motes.
export const FORCE_UNIFORMS = 'uniform vec4 uWell[3]; uniform vec4 uWellAx[3];';

const SIM = COMMON + VOLUME + /* glsl */`
uniform sampler2D tP,tV,tC,tL; uniform sampler3D tN; uniform float uDt,uAge,uTime; uniform vec4 uLiquid; ${FORCE_UNIFORMS} uniform vec4 uPush[6]; uniform float uPushA[6];
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; layout(location=3) out vec4 o3;
// curl of a three-channel noise: air that swirls but never piles up
vec3 curl(vec3 p){float e=.02;vec3 a=texture(tN,p).rba,x=texture(tN,p+vec3(e,0,0)).rba-a,y=texture(tN,p+vec3(0,e,0)).rba-a,z=texture(tN,p+vec3(0,0,e)).rba-a;return vec3(y.z-z.y,z.x-x.z,x.y-y.x)/e*.18;}
void main(){ivec2 tc=ivec2(gl_FragCoord.xy);vec4 P=texelFetch(tP,tc,0),V=texelFetch(tV,tc,0),C=texelFetch(tC,tc,0),L=texelFetch(tL,tc,0);
 if(L.x<=0.||P.w>=L.x){o0=P;o1=V;o2=C;o3=vec4(0.,L.yzw);return;}
 int k=int(C.w+.5);vec3 p=P.xyz,v=V.xyz;float age=P.w+uAge,t=age/L.x;
 float grav=14.,drag=.5,wind=1.2,bounce=.46,rub=.8,rad=.12;
 if(k==1){grav=-1.1+3.*t;drag=1.5;wind=11.;bounce=.25;}
 else if(k==2){grav=-1.3;drag=1.5;wind=3.4;bounce=0.;rad=min(L.y*.35,1.6);}
 else if(k==3){grav=4.5;drag=1.7;wind=3.;bounce=.55;}
 else if(k==4){grav=-13.;drag=2.8;wind=15.;bounce=.1;}
 else if(k==5){grav=17.;drag=.25;wind=0.;bounce=.12;rub=.3;}
 else if(k==6){grav=0.;drag=.2;wind=1.;bounce=.2;}
 else if(k==7){grav=.9;drag=2.6;wind=2.;bounce=0.;rad=min(L.y*.3,1.2);}
 grav*=L.w;
 bool wet=uLiquid.z>.5&&uLiquid.z<1.5&&p.y<uLiquid.x;
 if(wet&&k!=4){grav*=.18;drag=drag*2.+2.4;if(k==0||k==1)age+=uAge*2.2;}
 for(int i=0;i<6;i++){if(uPushA[i]==0.)continue;vec3 d=p-uPush[i].xyz;float q=length(d);v+=d/(q+.3)*uPushA[i]*exp(-q*q/(uPush[i].w*uPush[i].w))*(k==0||k==5?.15:1.);}
 for(int i=0;i<3;i++){vec4 W=uWell[i];if(W.w<=0.)continue;vec3 d=p-W.xyz,ax=uWellAx[i].xyz;float q=length(d);float in_=smoothstep(W.w*7.,W.w*2.,q)*uWellAx[i].w;if(in_<=0.)continue;
  float h=dot(d,ax);vec3 fl=d-ax*h,rd=fl/(length(fl)+1e-3);vec3 tg=cross(ax,rd);float sp=W.w*4.2*inversesqrt(max(q/W.w,.35));vec3 want=tg*sp-rd*sp*(.20+.25*in_)-ax*h*5.;v=mix(v,want,1.-exp(-uDt*(2.+6.*in_)*in_));grav*=1.-in_;if(q<W.w*.62)age=L.x;}
 v.y-=grav*uDt;if(wind>0.&&uDt>0.)v+=curl(p*.021+vec3(0.,-uTime*.012,L.z*.05))*wind*uDt*6.;v*=exp(-drag*uDt);
 vec3 q=p+v*uDt;float s=sdf(q);
 if(s<rad){vec3 n=sdfN(q);float vn=dot(v,n);
  if(vn<0.){vec3 tan=v-n*vn;float hard=smoothstep(.6,5.,-vn);v=tan*mix(.93,rub,hard)-n*vn*bounce*hard;v+=(h33(vec3(gl_FragCoord.xy,uTime*31.))-.5)*length(tan)*.35*hard;V.w+=hard;}
  if(k==2||k==7)v+=n*(rad-s)*1.5;else{if(k==0&&hard1(v))v*=exp(-uDt*6.);if(k==5&&V.w>1.5)age+=uAge*4.;}
  q+=n*min(rad-s,1.2);if(s<-2.5)age=L.x;}
 if(uLiquid.z>.5){if(k==4){if(q.y>uLiquid.x-.05)age=L.x;}else if(p.y>=uLiquid.x&&q.y<uLiquid.x){if(k==5||uLiquid.z>1.5&&k!=2&&k!=7)age=L.x;else v*=.35;}}
 o0=vec4(q,age);o1=vec4(v,V.w);o2=C;o3=L;}`.replace('void main()', 'bool hard1(vec3 v){return dot(v,v)<9.;}\nvoid main()');

const BIRTH_V = /* glsl */`in vec4 bA,bB,bC,bD; uniform float uW; flat out vec4 A,B,C,D; void main(){A=bA;B=bB;C=bC;D=bD;float i=bA.w,y=floor(i/uW),x=i-y*uW;gl_PointSize=1.;gl_Position=vec4((vec2(x,y)+.5)/uW*2.-1.,0.,1.);}`;
const BIRTH_F = /* glsl */`precision highp float; flat in vec4 A,B,C,D; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; layout(location=3) out vec4 o3; void main(){o0=vec4(A.xyz,0.);o1=vec4(B.xyz,0.);o2=vec4(C.rgb,B.w);o3=D;}`;

// Reads one particle in a vertex shader
const FETCH = /* glsl */`int id=gl_InstanceID+int(uBase),W=int(uW);ivec2 tc=ivec2(id%W,id/W);vec4 P=texelFetch(tP,tc,0),Ve=texelFetch(tV,tc,0),C=texelFetch(tC,tc,0),L=texelFetch(tL,tc,0);float t=L.x>0.?P.w/L.x:2.;vT=t;vK=C.w;vS=L.z;vec2 u=position.xy;vQ=u;vec3 to=uEye-P.xyz;float ds=length(to);to/=max(ds,.01);`;

export class Particles {
  constructor(gfx, noise, forces) {
    this.gfx = gfx; this.max = 4096; this.birth = new Float32Array(this.max * STRIDE); this.n = 0; this.acc = 0; this.time = 0; this.W = 0; this.pushN = 0;
    const U = gfx.U, u = v => ({ value: v }), S = this.S = { tP: u(null), tV: u(null), tC: u(null), tL: u(null), tN: u(noise), uW: u(1), uPx: u(.001), uLampPos: U.uLampPos, uLampDir: U.uLampDir, uLampCol: U.uLampCol, uLiquid: U.uLiquid };
    this.forces = forces; this.uPush = u(Array.from({ length: 6 }, () => new THREE.Vector4())); this.uPushA = u(new Float32Array(6));
    this.sim = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: SIM, uniforms: { ...S, ...forces, tSdf: U.tSdf, uVolO: U.uVolO, uVolN: U.uVolN, uVox: U.uVox, tGi: U.tGi, uGiN: U.uGiN, uGiS: U.uGiS, uGiT: U.uGiT, uAmb: U.uAmb, uTime: U.uTime, uDt: u(0), uAge: u(0), uPush: this.uPush, uPushA: this.uPushA }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    // births
    const ib = this.ib = new THREE.InterleavedBuffer(this.birth, STRIDE); ib.setUsage(THREE.DynamicDrawUsage); const bg = this.bg = new THREE.BufferGeometry();['bA', 'bB', 'bC', 'bD'].forEach((k, i) => bg.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, 4, i * 4))); bg.setDrawRange(0, 0);
    const pts = new THREE.Points(bg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: BIRTH_V, fragmentShader: BIRTH_F, uniforms: { uW: S.uW }, depthTest: false, depthWrite: false, blending: THREE.NoBlending })); pts.frustumCulled = false; this.bScene = new THREE.Scene(); this.bScene.add(pts);
    // draws
    const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = 0; return g; };
    const head = `uniform sampler2D tP,tV,tC,tL; uniform highp sampler3D tN; uniform float uW,uBase,uPx; uniform vec4 uLiquid; ${LAMP_UNIFORMS}`;
    this.hot = new THREE.Mesh(quad(), gfx.fxMaterial({ name: 'fx-hot', uniforms: { ...S, uBase: 0 }, uniformsGLSL: head, vertexHead: VOLUME + LAMP_GLSL, varyings: 'float vT;float vK;float vS;vec2 vQ;vec3 vC;float vA;',
      vertex: /* glsl */`${FETCH}
int k=int(C.w+.5);vec3 v=Ve.xyz;float sp=length(v),sz=L.y,px=ds*uPx;vec3 ax=sp>.4?v/sp:vec3(0.,1.,0.);float len=0.;vec3 col=C.rgb;float fade=1.,m=max(col.r,max(col.g,col.b))+1e-4;vec3 hue=col/m;vA=0.;
// hot things whiten first, then sink through their own hue as they cool
vec3 cool=mix(pow(hue,vec3(1.+t*2.6)),vec3(1.),.65*smoothstep(.16,0.,t))*m;
if(k==0){len=min(sp*.036,4.2);col=cool*pow(1.-t,1.25)*(1.-.75*abs(dot(ax,to))*step(3.,sp));sz*=1.-.45*t;}
else if(k==1){float fl=.55+.45*sin(uTime*(9.+13.*vS)+vS*90.);len=min(sp*.022,1.2);col=cool*fl*smoothstep(1.,.55,t)*smoothstep(0.,.04,t);}
else if(k==3){float tw=pow(.5+.5*sin(uTime*(7.+16.*vS)+vS*70.),6.);sz*=1.6+3.*tw;col=mix(col,vec3(m),.05+.5*tw)*(.2+2.6*tw)*smoothstep(1.,.5,t);ax=normalize(cross(to,vec3(.13,1.,.07)));ax=normalize(cross(ax,to));}
else if(k==4){sz*=(.45+.55*smoothstep(0.,.2,t))*(1.+.18*sin(uTime*11.+vS*40.));vec3 g=giAt(P.xyz)+lampAt(P.xyz)*.12;col=g*(.7+C.rgb)+C.rgb*.10;fade=smoothstep(1.,.92,t);ax=vec3(0.,1.,0.);}
else if(k==5){len=min(sp*.022,1.1);sz*=1.-.4*t;bool melt=uLiquid.z>1.5||m>3.;col=melt?cool*(1.-t):(giAt(P.xyz)*1.6+lampAt(P.xyz)*.35)*(.5+hue)+C.rgb*.04;fade=smoothstep(1.,.7,t);vA=melt?0.:.25;}
else if(k==6){len=min(sp*.085,3.4);col*=smoothstep(0.,.15,t)*smoothstep(1.,.8,t);}
fade*=smoothstep(.5,2.2,ds)*exp(-ds*.0035);
float wd=max(sz,px*1.5);col*=min(1.,sqrt(sz/wd)*1.05)*fade;vC=col;
vec3 sd=cross(ax,to);float sl=length(sd);sd=sl>.02?sd/sl:normalize(cross(to,vec3(.3,.9,.2)));vec3 up=cross(to,sd);
pos=P.xyz-ax*len*.5+sd*u.x*wd*2.+(ax*len*.5+(dot(up,ax)<0.?-up:up)*wd*2.)*u.y;`,
      clip: 'if(vT>=1.)gl_Position=vec4(2.,2.,2.,1.);',
      fragment: /* glsl */`int k=int(vK+.5);float g,r2=dot(vQ,vQ);
if(k==3){vec2 a=abs(vQ);g=exp(-r2*40.)*1.3+.7*exp(-a.x*34.)*exp(-a.y*4.5)*sat(1.-a.y)+.7*exp(-a.y*34.)*exp(-a.x*4.5)*sat(1.-a.x);c.rgb=vC*g;}
else if(k==4){float r=length(vQ)*1.35;float rim=smoothstep(.62,.95,r)*smoothstep(1.04,.96,r);float hi=exp(-dot(vQ-vec2(-.28,.34),vQ-vec2(-.28,.34))*60.);c.rgb=vC*(rim*.55+hi*3.+.05*step(r,1.))*soft(.4);c.a=.12*rim;}
else{float y=sat(vQ.y*.5+.5);float ta=k==0||k==6?mix(1.,pow(y,1.4)*1.25,.9):1.;float nar=1.+1.6*(1.-y)*ta;float e2=sat(1.-vQ.y*vQ.y);e2*=sqrt(e2);g=exp(-vQ.x*vQ.x*9.*nar)*e2*ta;float core=exp(-vQ.x*vQ.x*60.*nar)*ta;c.rgb=vC*(g*.55+core*.95*e2);c.a=vA*g;}` }));
    this.soft = new THREE.Mesh(quad(), gfx.fxMaterial({ name: 'fx-soft', uniforms: { ...S, uBase: 0 }, uniformsGLSL: head, vertexHead: VOLUME + LAMP_GLSL, varyings: 'float vT;float vK;float vS;vec2 vQ;vec3 vC;vec3 vL;vec3 vG;float vA;float vZ;',
      vertex: /* glsl */`${FETCH}
float sz=L.y*(.42+.95*sqrt(t)),a=vS*6.283+P.w*(vS-.5)*.7;vec2 r=vec2(u.x*cos(a)-u.y*sin(a),u.x*sin(a)+u.y*cos(a));vec3 sd=normalize(cross(vec3(0.,1.,.02),to)),up=cross(to,sd);pos=P.xyz+(sd*u.x+up*u.y)*sz;vQ=r;vZ=sz;
// light on the near, upper and right sides, so puffs have a lit side
vec3 g0=giAt(P.xyz);float e=uGiS.x*.6;vec3 gu=giAt(P.xyz+up*e)-giAt(P.xyz-up*e),gr=giAt(P.xyz+sd*e)-giAt(P.xyz-sd*e);vL=g0;vG=vec3(dot(gr,vec3(.33)),dot(gu,vec3(.33)),0.)/(dot(g0,vec3(.33))+.02);float ca=cos(a),sa=sin(a);vG.xy=vec2(vG.x*ca-vG.y*sa,vG.x*sa+vG.y*ca);
vL+=lampAt(P.xyz)*.10*(.5+pow(sat(dot(to,uLampDir.xyz)*-.5+.5),2.));vL*=1./(1.+dot(vL,vec3(.3)));vC=C.rgb;vA=smoothstep(0.,.06,t)*pow(1.-t,1.35)*smoothstep(1.5,5.,ds)*smoothstep(sz*.5,sz*1.6,ds);`,
      clip: 'if(vT>=1.||vA<=0.)gl_Position=vec4(2.,2.,2.,1.);',
      fragment: /* glsl */`float r=length(vQ);if(r>1.)discard;vec3 q=vec3(vQ*.23+vS*7.,vS*3.+vT*.22);float a=texture(tN,q).g,b=texture(tN,q*2.6+vec3(0.,0.,vT*.3)).g;float n=a*.68+b*.32;float d=smoothstep(.0,.62,(1.-r*r)*1.2-(1.-n)*(1.15+.95*vT))*vA*soft(vZ*.8+.3)*(vK>6.?.42:.62);if(d<.003)discard;
vec3 N=vec3(vQ,sqrt(max(0.,1.-r*r)));float lit=max(.25,1.+dot(vG,N)*.9+(n-.5)*2.4);float glow=max(vC.r,max(vC.g,vC.b));vec3 col=min(vC,1.)*vL*lit*1.25;if(glow>1.)col+=(vC-1.)*exp(-vT*9.)*(.3+n);c=vec4(col*d,d);` }));
    this.soft.renderOrder = 5; this.hot.renderOrder = 7; for (const m of [this.hot, this.soft]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; gfx.fScene.add(m); }
    this.pools = [{ mesh: this.hot }, { mesh: this.soft }]; this.resize(); gfx.ahead.push(r => { r.setRenderTarget(this.rt[0]); gfx.tri.material = this.sim; r.compile(gfx.triScene, gfx.triCam); r.compile(this.bScene, gfx.triCam); });
  }
  resize() {
    const W = this.gfx.q.particles; if (W === this.W) return; this.W = W; for (const t of this.rt || []) t.dispose();
    this.rt = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(W, W, { count: 4, type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false }); t.textures[0].type = THREE.FloatType; return t; });
    // rows [0,s) belong to smoke, the rest to sparks. `end` holds when the last particle in each row dies.
    const s = Math.max(4, W >> 4); this.S.uW.value = W; const [h, f] = this.pools; f.row = 0; f.rows = s; h.row = s; h.rows = W - s; for (const p of this.pools) { p.head = 0; p.end = new Float64Array(p.rows); p.mesh.material.uniforms.uBase.value = p.row * W; } this.scale = W / 192; this.clear();
  }
  clear() {
    const r = this.gfx.renderer, was = r.getRenderTarget(), a = r.getClearAlpha(), c = r.getClearColor(this.cc ||= new THREE.Color()); r.setClearColor(0, 0); for (const t of this.rt) { r.setRenderTarget(t); r.clear(true, false, false); } r.setRenderTarget(was); r.setClearColor(c, a);
    this.n = 0; this.acc = 0; this.pushN = 0; this.uPushA.value.fill(0); for (const p of this.pools) { p.head = 0; p.end.fill(-1); p.mesh.geometry.instanceCount = 0; p.mesh.visible = false; }
  }
  // grav scales the kind's own weight (1 = usual)
  emit(kind, x, y, z, vx, vy, vz, r, g, b, life, size, grav = 1) {
    if (this.n >= this.max) return; const P = this.pools[kind === 2 || kind === 7 ? 1 : 0], cap = P.rows * this.W, i = P.head; P.head = (i + 1) % cap; const row = (i / this.W) | 0, e = this.time + this.acc + life; if (P.end[row] < e) P.end[row] = e;
    const B = this.birth; let o = this.n++ * STRIDE; B[o++] = x; B[o++] = y; B[o++] = z; B[o++] = P.row * this.W + i; B[o++] = vx; B[o++] = vy; B[o++] = vz; B[o++] = kind; B[o++] = r; B[o++] = g; B[o++] = b; B[o++] = 0; B[o++] = life; B[o++] = size; B[o++] = Math.random(); B[o] = grav;
  }
  // A one-off shove outward from a point, metres per second at the centre
  push(p, radius, speed) { const i = this.pushN < 6 ? this.pushN++ : 5; this.uPush.value[i].set(p.x, p.y, p.z, radius); this.uPushA.value[i] = speed; }
  // Called once per drawn frame, inside the renderer, when the camera and clock are settled
  draw() {
    this.resize(); const g = this.gfx, r = g.renderer, S = this.S; S.uPx.value = 2 * Math.tan(g.camera.fov * Math.PI / 360) / g.h; let live = this.n > 0; const now = this.time + this.acc;
    for (const p of this.pools) { let top = 0; for (let i = p.rows - 1; i >= 0; i--) if (p.end[i] > now - .05) { top = i + 1; break; } if (!top) p.head = 0; else live = true; p.mesh.geometry.instanceCount = top * this.W; p.mesh.visible = top > 0; }
    if (this.warm > 0) { this.warm--; live = true; for (const p of this.pools) { p.mesh.visible = true; p.mesh.geometry.instanceCount = Math.max(1, p.mesh.geometry.instanceCount); } }
    if (live && (this.acc > 0 || this.n)) {
      const was = r.getRenderTarget(), [a, b] = this.rt, M = this.sim.uniforms; S.tP.value = a.textures[0]; S.tV.value = a.textures[1]; S.tC.value = a.textures[2]; S.tL.value = a.textures[3]; M.uDt.value = Math.min(this.acc, .05); M.uAge.value = this.acc; g.run(this.sim, b);
      if (this.n) { this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, this.n * STRIDE); this.ib.needsUpdate = true; this.bg.setDrawRange(0, this.n); r.render(this.bScene, g.triCam); }
      this.rt.reverse(); r.setRenderTarget(was); this.pushN = 0; this.uPushA.value.fill(0);
    }
    const t = this.rt[0].textures; S.tP.value = t[0]; S.tV.value = t[1]; S.tC.value = t[2]; S.tL.value = t[3]; this.time = now; this.acc = 0; this.n = 0;
  }
}
