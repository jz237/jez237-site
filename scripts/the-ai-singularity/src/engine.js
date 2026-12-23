// Frame graph: shadows -> environment cube -> wet reflection -> mirror -> world -> air -> glass -> cabin -> lens.
import * as THREE from 'three';
import { U, NOISE, LIGHT, v2, v3 } from './common.js';

const HF = THREE.HalfFloatType;
export const TIERS = {
  high: { px: 1920 * 1080 * 1.35, sky: .8, msaa: 4, refl: .5, vol: .5, volN: 20, head: 1536, light: 2048, env: 192, bokeh: 1 },
  medium: { px: 1600 * 900, sky: .66, msaa: 2, refl: .4, vol: .4, volN: 14, head: 1024, light: 1536, env: 128, bokeh: 1 },
  low: { px: 1280 * 720, sky: .5, msaa: 0, refl: .33, vol: .33, volN: 9, head: 768, light: 1024, env: 96, bokeh: 0 }
};

export const FSQ_V = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`;
export class Pass {
  constructor(fragmentShader, uniforms = {}, o = {}) {
    this.mat = new THREE.ShaderMaterial({ vertexShader: FSQ_V, fragmentShader: 'precision highp float;varying vec2 vUv;\n' + fragmentShader, uniforms, depthTest: o.depth ?? false, depthWrite: o.depth ?? false, blending: o.blending ?? THREE.NoBlending, transparent: !!o.blending });
    if (o.depth) this.mat.depthFunc = THREE.AlwaysDepth;
    this.scene = new THREE.Scene(); this.q = new THREE.Mesh(Pass.geo, this.mat); this.q.frustumCulled = false; this.scene.add(this.q); this.u = uniforms;
  }
  draw(r, target, clear = false) { r.setRenderTarget(target); if (clear) r.clear(); r.render(this.scene, Pass.cam); }
}
Pass.geo = new THREE.PlaneGeometry(2, 2); Pass.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export class Engine {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.autoClear = false; r.info.autoReset = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.sortObjects = true;
    this.near = new THREE.Scene(); this.far = new THREE.Scene(); this.cabin = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(50, 16 / 9, .05, 900); this.farCam = new THREE.PerspectiveCamera(50, 16 / 9, .02, 6000);
    this.cabCam = new THREE.PerspectiveCamera(50, 16 / 9, .02, 12);
    this.mirCam = new THREE.PerspectiveCamera(16, 3.6, .3, 900);
    this.headCam = new THREE.PerspectiveCamera(58, 2, .5, 140); this.lightCam = new THREE.OrthographicCamera(-70, 70, 40, -10, -260, 420);
    for (const c of [this.near, this.far, this.cabin]) c.matrixWorldAutoUpdate = true;
    this.fx = { exposure: 1, bloom: .12, vignette: .35, grain: .035, black: 0, cabin: 1, glass: 1, dof: 0, focus: 20, shutter: .5, tint: [1, 1, 1], air: 1, mirror: 1, refl: 1, farMesh: 0, near: 1, sat: 1, heat: 0 };
    this.tierName = 'high'; this.w = this.h = 0; this.envFace = 0; this.stats = { calls: 0, tris: 0 };
    this._passes();
  }
  dispose() { for (const t of this.targets || []) t.dispose(); }
  rt(w, h, o = {}) { const t = new THREE.WebGLRenderTarget(Math.max(4, Math.round(w)), Math.max(4, Math.round(h)), { type: HF, format: THREE.RGBAFormat, minFilter: o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: !!o.mip, depthBuffer: !!o.depth, samples: o.samples || 0 }); if (o.depthTex) { t.depthTexture = new THREE.DepthTexture(t.width, t.height, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; } this.targets.push(t); return t; }
  shadowRT(w, h) { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true, type: THREE.UnsignedByteType }); t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; this.targets.push(t); return t; }
  size(cssW, cssH, dpr, tier = this.tierName, drs = 1) {
    const Q = TIERS[tier]; let w = cssW * dpr, h = cssH * dpr; const k = Math.min(1, Math.sqrt(Q.px / (w * h))) * drs; w = Math.round(w * k / 2) * 2; h = Math.round(h * k / 2) * 2;
    if (w === this.w && h === this.h && tier === this.tierName && this.targets) return false;
    this.dispose(); this.targets = []; this.tierName = tier; this.Q = Q; this.w = w; this.h = h;
    this.r.setPixelRatio(1); this.r.setSize(w, h, false);
    this.world = this.rt(w, h, { depth: true, depthTex: true, samples: Q.msaa }); this.comp = this.rt(w, h, { depth: true, samples: Q.msaa, mip: false });
    this.worldBlur = this.rt(w / 4, h / 4, { mip: true }); this.dofRT = this.rt(w, h);
    this.farRT = this.rt(w * Q.sky, h * Q.sky); this.refl = this.rt(w * Q.refl, h * Q.refl, { depth: true, mip: true }); this.vol = this.rt(w * Q.vol, h * Q.vol); this.vol2 = this.rt(w * Q.vol, h * Q.vol); this.cloudRT = this.rt(w * Q.vol, h * Q.vol); this.glRT = this.rt(w * .5, h * .5); this.glRT2 = this.rt(w * .5, h * .5);
    this.mirror = this.rt(900, 250, { depth: true, samples: Q.msaa ? 4 : 0 });
    this.bl = []; for (let i = 0, a = w / 2, b = h / 2; i < 7; i++, a /= 2, b /= 2) this.bl.push(this.rt(a, b));
    this.headS = this.shadowRT(Q.head, Q.head / 2); this.lightS = this.shadowRT(Q.light, Q.light);
    if (this.env) this.env.dispose(); this.env = new THREE.WebGLCubeRenderTarget(Q.env, { type: HF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.envDirty = 6;
    U.uHeadS.value = this.headS.depthTexture; U.uLS.value = this.lightS.depthTexture; U.uEnv.value = this.env.texture; U.uRes.value.set(w, h);
    const a = w / h; for (const c of [this.cam, this.farCam, this.cabCam]) c.aspect = a;
    return true;
  }
  _passes() {
    const n = null, s = v => ({ value: v });
    this._dof(); this.copy = new Pass('uniform sampler2D t;uniform float k;void main(){gl_FragColor=texture2D(t,vUv)*k;}', { t: s(n), k: s(1) });
    this.farBlit = new Pass('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);vec2 e=px;c+=texture2D(t,vUv+e*vec2(-.25,-.25)).rgb+texture2D(t,vUv+e*vec2(.25,-.25)).rgb+texture2D(t,vUv+e*vec2(-.25,.25)).rgb+texture2D(t,vUv+e*vec2(.25,.25)).rgb;gl_FragColor=vec4(c*.25,1.);}', { t: s(n), px: s(v2()) });
    this.volP = new Pass(`${NOISE}${LIGHT}
uniform sampler2D tD;uniform mat4 iVP;uniform float N,uS,air;uniform highp sampler3D uNoise3;
float hg(float c,float g){return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.0796;}
void main(){float z=texture2D(tD,vUv).r;vec4 p=iVP*vec4(vUv*2.-1.,min(z,.99999)*2.-1.,1.);vec3 E=p.xyz/p.w-uCam;float far=length(E);vec3 d=E/far;
 float J=h21(gl_FragCoord.xy+fract(uClock*7.)*61.);vec3 o=vec3(0.);float T=1.;
 float mx=min(far,130.);float n=N;float k=uFog.x*air;
 for(float i=0.;i<n;i++){float a=(i+J)/n;float t=mx*a*a;float dt=mx*2.*a/n;vec3 P=uCam+d*t;float dens=k*exp(-uFog.y*max(P.y,0.));
  vec3 q=vec3(P.x,P.y*1.6,P.z-uS)*.045;float nn=texture(uNoise3,q+vec3(uClock*.006,0.,0.)).r;dens*=.35+1.5*nn;
  vec3 L;vec3 e=headAt(P,L);vec3 S=vec3(0.);if(e.x>1e-4)S+=e*headShadow(P)*hg(dot(d,-L)*-1.,.55)*.55;
  if(uLCol.x>1e-4)S+=uLCol*lightShadow(P,J)*(hg(dot(d,uLDir),.62)*.034+.0016);
  if(uSpot.w>0.)S+=practical(P,uSpot,uSpotC,L)*.08;if(uSpot2.w>0.)S+=practical(P,uSpot2,uSpot2C,L)*.08;
  o+=T*S*dens*dt;T*=exp(-dens*dt*.6);}
 gl_FragColor=vec4(o,T);}`, { tD: s(n), iVP: s(new THREE.Matrix4()), N: s(20), air: s(1), ...pick(['uCam', 'uHeadP', 'uHeadD', 'uHeadI', 'uLDir', 'uLCol', 'uAmb', 'uFogC', 'uSpotC', 'uSpot2C', 'uFog', 'uSpot', 'uSpot2', 'uLSoft', 'uSweep', 'uEnvI', 'uWet', 'uT', 'uClock', 'uHeadS', 'uLS', 'uHeadVP', 'uLVP', 'uEnv', 'uS', 'uNoise3', 'uCarSh', 'uCarSrc']) });
    this.volBlur = new Pass(`uniform sampler2D t,tD;uniform vec2 e;uniform vec2 nf;float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){float z0=lin(texture2D(tD,vUv).r);vec4 c=vec4(0.);float w=0.;for(int i=-3;i<=3;i++){vec2 u=vUv+e*float(i);float z=lin(texture2D(tD,u).r);float k=exp(-float(i*i)*.16)*exp(-abs(z-z0)/(z0*.12+.3));c+=texture2D(t,u)*k;w+=k;}gl_FragColor=c/w;}`, { t: s(n), tD: s(n), e: s(v2()), nf: s(v2(.05, 900)) });
    this.glassExtra = { uGlass: s(new THREE.Matrix4()), uGlass2: s(new THREE.Matrix4()), uDrop: s(1) };
    // the water on the glass, drawn small and then put out of focus: the eye is on the road
    this.glassP = new Pass(`${NOISE}
uniform mat4 iVP,uGlass,uGlass2;uniform vec3 uCam;uniform float uClock,uDrop,uLean,uRain,uWiper,uSide;
float gCyc=0.;
float wiped(vec2 p){float o=1.;for(int k=0;k<2;k++){vec2 c=k==0?vec2(-.62,-.03):vec2(.02,-.03);vec2 q=p-c;float r=length(q),a=atan(q.y,q.x);float in_=smoothstep(.10,.13,r)*smoothstep(.70,.685,r)*smoothstep(.02,.07,a)*smoothstep(2.62,2.56,a);float T=2.9;float sw=uWiper;float since=sw>0.?mod(uClock-a*.24,T):sw>-1.5?99.:sw>-2.5?99.:max(-sw-3.-a*.12,-1.);float cv=sw>-1.5?.015+.42*smoothstep(.15,T*1.5,since):sw>-2.5?.80:since<0.?.80:.03+.42*smoothstep(4.,60.,since);o=min(o,mix(1.,cv,in_));if(in_>.5)gCyc=sw>0.?floor((uClock-a*.24)/T):since>0.&&sw<-2.5?1.:0.;if(sw<-1.5&&in_>.5)o=cv;}return o;}
// Water on glass, in glass metres. xyz: normal xy and thickness; w: mist left between beads
float bead(vec2 q,vec2 c,float r,float s,out vec2 n){vec2 d=q-c;d.y*=(d.y>0.?.62:1.)-.20*s;d+=(vec2(vn(q*310.),vn(q*290.+7.))-.5)*r*.62;float l=length(d)/r;n=vec2(0.);if(l>=1.)return 0.;float h=sqrt(1.-l*l);n=d/r*(1.1-.35*h);return smoothstep(0.,.62,h);}
vec3 water(vec2 p,float cov,float sd){vec3 o=vec3(0.);vec2 g=vec2(uLean*.55,-1.);vec2 n;float rush=sd*clamp(uSide/60.,0.,1.);p.x+=rush*.0016*sin(uClock*47.+p.y*60.);
 for(int L=0;L<4;L++){float sc=L==0?.0058:L==1?.0105:L==2?.019:.036;float dens=(L==0?.34:L==1?.34:L==2?.26:.15)*(.35+1.3*vn(p*vec2(17.,11.)+float(L)*5.))*(1.-.62*rush);vec2 q=p;q.x+=uLean*p.y*.0;
  vec2 i0=floor(q/sc);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 id=i0+vec2(a,b);vec2 h=h22(id+float(L)*37.+gCyc*13.7);float ph=h21(id*1.7+float(L)*11.+gCyc*5.3);float life=9.+ph*17.;float age=fract(uClock/life+ph);float k=smoothstep(0.,.04,age)*smoothstep(1.,.93,age);
   if(h21(id+5.3+floor(uClock/life+ph)*3.1)>dens*uRain*cov*(L>1?cov:1.))continue;float r=sc*(.09+.33*h.x*h.x)*k;vec2 c=(id+.2+.6*h)*sc;float e=bead(q,c,r,uLean,n);if(e>0.){o.xy=n;o.z=max(o.z,e);}}}
 // runners: stop, start, leave a trail
 for(int L=0;L<2;L++){float w=L==0?.034:.057;vec2 dir=normalize(mix(vec2(uLean*1.35,-1.+uLean*.55),vec2(1.,-.10),rush));vec2 ax=vec2(-dir.y,dir.x);vec2 q=vec2(dot(p,ax),dot(p,dir));float id=floor(q.x/w);float h=h11(id*7.13+float(L)*91.);if(h>mix(.40*uRain*cov*cov,.85*min(1.,uRain*2.),rush))continue;float T=uClock*(.35+h)*(1.+uLean*2.5+rush*14.)+h*77.;float len=.62;float y=mod(q.y+h*3.,len);float s=fract(T*.13);float head=len*(s+.03*sin(s*39.)+.018*sin(s*83.));float x=(q.x/w-id-.5)*w+.006*sin(q.y*41.+h*9.)+.003*sin(q.y*97.);
  float e=bead(vec2(x,y-head),vec2(0.),.0068+.003*h,0.,n);if(e>0.){vec2 m=ax*n.x+dir*n.y;o.xy=m;o.z=max(o.z,e);}
  float d=head-y;if(d>0.&&d<.30){float tw=.0034*(1.-d/.30)*(.55+.9*vn(vec2(q.y*70.,h*50.)));float k=smoothstep(tw,0.,abs(x))*smoothstep(.22,.5,vn(vec2(q.y*46.,h*9.)));if(k>0.&&o.z<.2){o.xy=ax*(x/tw)*.7;o.z=max(o.z,k*.55*(1.-d/.30));}}}
 return o;}
void main(){vec4 P4=iVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(P4.xyz/P4.w-uCam);vec3 g0=(uGlass*vec4(uCam,1.)).xyz,gd=(uGlass*vec4(d,0.)).xyz;float on=0.,side=0.;vec2 gp=vec2(0.);
 if(uDrop>0.&&abs(gd.z)>1e-3){float t=-g0.z/gd.z;gp=g0.xy+gd.xy*t;if(t>0.&&g0.z>0.&&abs(gp.x)<.86&&gp.y>-.12&&gp.y<1.2)on=1.;}
 if(on<.5&&uDrop>0.){vec3 h0=(uGlass2*vec4(uCam,1.)).xyz,hd=(uGlass2*vec4(d,0.)).xyz;float t=-h0.z/hd.z;vec2 q=h0.xy+hd.xy*t;if(t>0.&&abs(q.x)<1.1&&q.y>-.1&&q.y<.8){on=1.;side=1.;gp=q+vec2(3.7,1.3);}}

 vec3 w=vec3(0.);if(on>.5){float cov=side>.5?.30:wiped(gp);w=water(gp,cov,side);}gl_FragColor=vec4(w.xy*w.z,w.z,1.);}`, { iVP: s(new THREE.Matrix4()), uSide: s(0), uWiper: s(1), ...this.glassExtra, ...pick(['uCam', 'uClock', 'uLean', 'uRain']) });
    this.glassB = new Pass('uniform sampler2D t;uniform vec2 e;void main(){vec4 c=texture2D(t,vUv)*.227;c+=(texture2D(t,vUv+e*1.385)+texture2D(t,vUv-e*1.385))*.316;c+=(texture2D(t,vUv+e*3.231)+texture2D(t,vUv-e*3.231))*.0703;gl_FragColor=c;}', { t: s(n), e: s(v2()) });
    this.compP = new Pass(`${NOISE}
uniform sampler2D t,tV,tD,tB,tG;uniform mat4 iVP,VP,uGlass,uGlass2;uniform vec3 uCam;uniform float move,uClock,uDrop,uLean,uSpeed,uRain,uWipe,uWiper,uSide;uniform vec2 res,uShift;uniform vec3 uLDir,uLCol;uniform samplerCube uEnv;uniform float uEnvI,look;
vec4 W(vec2 u){vec4 v=texture2D(tV,u);return vec4(texture2D(t,u).rgb*mix(1.,v.a,.35)+v.rgb,1.);}
void main(){vec4 P4=iVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(P4.xyz/P4.w-uCam);vec2 uv=vUv;vec3 wat=vec3(0.);vec3 g0=(uGlass*vec4(uCam,1.)).xyz,gd=(uGlass*vec4(d,0.)).xyz;float on=0.,side=0.;vec2 gp=vec2(0.);
 if(uDrop>0.&&abs(gd.z)>1e-3){float t=-g0.z/gd.z;gp=g0.xy+gd.xy*t;if(t>0.&&g0.z>0.&&abs(gp.x)<.86&&gp.y>-.12&&gp.y<1.2)on=1.;}
 if(on<.5&&uDrop>0.){vec3 h0=(uGlass2*vec4(uCam,1.)).xyz,hd=(uGlass2*vec4(d,0.)).xyz;float t=-h0.z/hd.z;vec2 q=h0.xy+hd.xy*t;if(t>0.&&abs(q.x)<1.1&&q.y>-.1&&q.y<.8){on=1.;side=1.;gp=q+vec2(3.7,1.3);}}
 vec3 c;vec3 add=vec3(0.);float haze=0.;
 if(on>.5){vec4 wq=texture2D(tG,uv);wat=vec3(wq.xy/max(wq.z,.02),wq.z*uWipe);
  // thin film and dust between beads catches light
  float film=vn(gp*vec2(9.,130.))*.5+vn(gp*420.)*.5;haze=.028+.03*film;}
 if(wat.z>.02){vec3 gx=side>.5?vec3(0.,0.,-1.):normalize((vec4(1.,0.,0.,0.)*uGlass).xyz),gy=side>.5?vec3(0.,1.,0.):normalize((vec4(0.,1.,0.,0.)*uGlass).xyz);vec3 nrm=wat.x*gx+wat.y*gy;vec3 rd=normalize(d-nrm*.62);
  vec4 q=VP*vec4(uCam+rd*60.,1.);vec2 su=q.xy/q.w*.5+.5;float in_=q.w>0.?smoothstep(0.,.04,su.x)*smoothstep(1.,.96,su.x)*smoothstep(0.,.04,su.y)*smoothstep(1.,.96,su.y):0.;
  vec3 e=textureLod(uEnv,rd,1.5).rgb*uEnvI;vec3 inn=textureLod(tB,clamp(su,.002,.998),3.).rgb;float rim=smoothstep(.45,1.15,length(wat.xy));c=mix(max(e,inn*.85),inn,in_)*(1.-.34*rim);
  // light from behind us, turned round inside the bead
  vec3 rr=normalize(-d+nrm*1.5);add=textureLod(uEnv,rr,2.).rgb*uEnvI*.030+uLCol*pow(max(dot(rr,uLDir),0.),20.)*.16*smoothstep(.2,.9,wat.z);
  vec3 b=W(uv).rgb;c=mix(b,c,smoothstep(.02,.80,wat.z)*.86);add*=.6*smoothstep(.02,.85,wat.z);}
 else{
  // shutter: world points slide back along the road during the exposure
  float z=texture2D(tD,uv).r;float still=step(5.,texture2D(t,uv).a);vec4 w=iVP*vec4(uv*2.-1.,z*2.-1.,1.);vec3 wp=w.xyz/w.w;vec2 vel=uShift;if(z<.99999&&still<.5){vec4 a=VP*vec4(wp-vec3(0.,0.,move),1.);if(a.w>.05)vel+=uv-(a.xy/a.w*.5+.5);}
  float l=length(vel*res);vel*=min(1.,res.y*.085/max(l,1e-4));
  if(l>1.2){float J=h21(gl_FragCoord.xy+fract(uClock)*17.);c=vec3(0.);float s=0.;for(int i=0;i<11;i++){vec2 q=clamp(uv+vel*((float(i)+J)/11.-.5),.001,.999);float ow=1.-step(5.,texture2D(t,q).a)*(1.-still);vec3 k=W(q).rgb*ow;c+=k;s+=ow;}c/=max(s,1e-3);if(s<.5)c=W(uv).rgb;}else c=W(uv).rgb;}
 if(haze>0.){vec3 b=textureLod(tB,uv,3.2).rgb;c=mix(c,b,haze);c+=(textureLod(uEnv,vec3(0.,.35,.94),5.).rgb*uEnvI)*haze*.10;}
 gl_FragColor=vec4(c+add,1.);}`, { t: s(n), tV: s(n), tD: s(n), tB: s(n), tG: s(n), iVP: s(new THREE.Matrix4()), VP: s(new THREE.Matrix4()), move: s(0), res: s(v2()), uShift: s(v2()), look: s(1), uWipe: s(1), uWiper: s(1), uSide: s(0), ...this.glassExtra, ...pick(['uCam', 'uClock', 'uLean', 'uSpeed', 'uRain', 'uLDir', 'uLCol', 'uEnv', 'uEnvI']) });
    this.blurDown = new Pass('uniform sampler2D t;uniform vec2 e;uniform float first;vec3 S(vec2 o){vec3 c=texture2D(t,vUv+o*e).rgb;if(first>0.){float m=max(c.r,max(c.g,c.b));c*=1./(1.+m*.02);}return c;}void main(){vec3 c=S(vec2(0.))*.125+(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.125+(S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,-2.))+S(vec2(0.,2.)))*.0625+(S(vec2(-2.,-2.))+S(vec2(2.,-2.))+S(vec2(-2.,2.))+S(vec2(2.,2.)))*.03125;gl_FragColor=vec4(max(c,0.),1.);}', { t: s(n), e: s(v2()), first: s(0) });
    this.blurUp = new Pass('uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*.25;c+=(texture2D(t,vUv+e*vec2(1.,0.)).rgb+texture2D(t,vUv-e*vec2(1.,0.)).rgb+texture2D(t,vUv+e*vec2(0.,1.)).rgb+texture2D(t,vUv-e*vec2(0.,1.)).rgb)*.125+(texture2D(t,vUv+e).rgb+texture2D(t,vUv-e).rgb+texture2D(t,vUv+e*vec2(1.,-1.)).rgb+texture2D(t,vUv+e*vec2(-1.,1.)).rgb)*.0625;gl_FragColor=vec4(c*k,k);}', { t: s(n), e: s(v2()), k: s(.6) }, { blending: THREE.CustomBlending });
    Object.assign(this.blurUp.mat, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, transparent: true });
    this.final = new Pass(`${NOISE}
uniform sampler2D t,tB;uniform vec2 res;uniform float exposure,bloom,vignette,grain,black,uClock,sat;uniform vec3 tint;uniform vec4 veil;
vec3 agx(vec3 v){const mat3 a=mat3(.842479,.0423283,.0423756,.0784336,.878469,.0784336,.0792237,.0791661,.879143);v=a*v;v=clamp(log2(max(v,1e-10)),-12.47393,4.026069);v=(v+12.47393)/16.5;
 vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;return v;}
vec3 agxI(vec3 v){const mat3 a=mat3(1.19688,-.0528969,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989612,1.15107);v=a*v;return pow(max(v,0.),vec3(2.2));}
void main(){vec2 p=vUv*2.-1.;vec3 c=texture2D(t,vUv).rgb;vec3 b=texture2D(tB,vUv).rgb;c=mix(c,b,bloom);
 float v=dot(p*vec2(1.,.8),p*vec2(1.,.8));c*=mix(1.,1./pow(1.+v*.55,2.),vignette);c*=exposure*tint;c=mix(c,veil.rgb,veil.a);
 c=agx(c);float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*(1.17*sat);c=pow(max(c,0.),vec3(1.12));c=agxI(c);
 c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
 float g=h21(gl_FragCoord.xy+fract(uClock*3.7)*211.)+h21(gl_FragCoord.yx+fract(uClock*5.1)*173.)-1.;float lm=dot(c,vec3(.3333));c+=g*grain*(.25+.75*sqrt(clamp(lm,0.,1.)))*(1.-lm*.6);
 c*=1.-black;c+=(h21(gl_FragCoord.xy*1.37)-.5)/255.*step(.001,1.-black);gl_FragColor=vec4(c,1.);}`, { t: s(n), tB: s(n), res: s(v2()), exposure: s(1), bloom: s(.1), vignette: s(.3), grain: s(.03), black: s(0), sat: s(1), tint: s(v3(1, 1, 1)), veil: s(new THREE.Vector4()), uClock: U.uClock });
  }
  _dof() { this.dofP = new Pass(`uniform sampler2D t,d;uniform vec2 nf,res;uniform float fo,k;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float coc(vec2 u){float z=texture2D(d,u).r;z=nf.x*nf.y/(nf.y-z*(nf.y-nf.x));return clamp(k*(1.-fo/z),-15.,15.)*1.;}
void main(){float c0=coc(vUv);vec3 s=texture2D(t,vUv).rgb;float w=1.;float a=h(gl_FragCoord.xy)*6.283;float R=max(abs(c0),6.);if(abs(c0)<.6)R=5.;for(int i=0;i<42;i++){float r=sqrt((float(i)+.5)/42.)*R;float an=a+float(i)*2.39996;vec2 u=vUv+vec2(cos(an),sin(an))*r/res;float c=coc(u);float m=c>c0+1.?min(abs(c),max(abs(c0),.0)):abs(c);float q=smoothstep(r-1.,r+1.,m);vec3 v=min(texture2D(t,u).rgb,vec3(24.));s+=v*q;w+=q;}gl_FragColor=vec4(s/w,1.);}`, { t: { value: null }, d: { value: null }, nf: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() }, fo: { value: 1 }, k: { value: 0 } }); }
  /** Hand the programs to the driver a few at a time: browsers compile them on several threads, and Chrome on Windows resets the graphics card if the queue is too long. */
  async compileAll(film, on) {
    const r = this.r, S = new THREE.Scene(), seen = new Set(), cam = this.cam; const add = (o, m) => { if (!m || seen.has(m)) return; seen.add(m); const q = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : new THREE.Mesh(o.geometry, m); q.frustumCulled = false; S.add(q); };
    for (const root of [this.near, this.far, this.cabin]) root.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) { add(o, m); add(o, m.userData.shadow); } }); const P = [this.copy, this.dofP, this.farBlit, this.volP, this.volBlur, this.glassP, this.glassB, this.compP, this.blurDown, this.blurUp, this.final, film.sky.p, film.sky.c, film.sky.r, ...film.reveal.clouds.passes]; for (const p of P) add(p.q, p.mat);
    r.setRenderTarget(this.world); const all = [...seen]; const gl = r.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile'); const kids = [...S.children], N = 12; S.clear(); const t0 = performance.now(); let next = 0, open = [], done = 0; while (next < kids.length || open.length) { while (next < kids.length && open.length < N) { const q = kids[next++], one = new THREE.Scene(); one.add(q); r.compile(one, cam); const p = r.properties.get(q.material).currentProgram; if (p && !(this._pg || (this._pg = new Set())).has(p)) { this._pg.add(p); open.push(p); } else done++; } open = open.filter(p => { const ok = !ext || gl.isContextLost() || gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR); if (ok) done++; return !ok; }); on(done / kids.length); if (performance.now() - t0 > 120000) break; await new Promise(q => setTimeout(q, open.length ? 6 : 0)); } r.setRenderTarget(null);
  }
  swap(root, kind) { // draw with each material's shadow twin
    this._sw = this._sw || new Map(); const m = this._sw; m.clear();
    root.traverseVisible(o => { if (!o.isMesh && !o.isInstancedMesh) return; const s = o.material.userData?.shadow; if (!s || o.userData[kind] === false) { m.set(o, null); o.visible = false; } else { m.set(o, o.material); o.material = s; } });
  }
  unswap() { for (const [o, k] of this._sw) if (k) o.material = k; else o.visible = true; }
  render(P) {
    const r = this.r, f = this.fx; r.info.reset();
    if (f.black >= .9999) { r.setRenderTarget(null); r.setClearColor(0, 1); r.clear(); this.stats.calls = 0; return; }
    U.uMotion.value = U.uSpeed.value; const cam = this.cam; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    U.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    this.farCam.fov = this.cabCam.fov = cam.fov; for (const c of [this.farCam, this.cabCam]) { c.quaternion.copy(cam.quaternion); c.position.copy(cam.position); if (c === this.farCam) { c.position.multiplyScalar(.001); c.position.y += .002; } c.updateProjectionMatrix(); c.updateMatrixWorld(); }
    const VP = this._vp = (this._vp || new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), iVP = this._ivp = (this._ivp || new THREE.Matrix4()).copy(VP).invert();
    // shadows
    const hc = this.headCam, hp = U.uHeadP.value, hd = U.uHeadD.value; hc.position.copy(hp); hc.up.set(0, 1, 0); hc.lookAt(hp.x + hd.x, hp.y + hd.y, hp.z + hd.z); if (P.lamp) { hc.position.copy(P.lamp); hc.up.set(0, 0, 1); hc.lookAt(P.lamp.x, P.lamp.y - 1, P.lamp.z); hc.fov = 102.7; hc.aspect = 1.6; hc.near = .35; hc.far = 3.2; } else { hc.fov = 58; hc.aspect = 2; hc.near = .5; hc.far = 140; } hc.updateProjectionMatrix(); hc.updateMatrixWorld(); U.uHeadVP.value.multiplyMatrices(hc.projectionMatrix, hc.matrixWorldInverse);
    const lc = this.lightCam, ld = U.uLDir.value, c0 = P.shadowCenter; lc.position.copy(c0); lc.up.set(0, 1, 0); lc.lookAt(c0.x - ld.x, c0.y - ld.y, c0.z - ld.z); const sw = P.shadowW || 70; lc.left = -sw; lc.right = sw; lc.top = P.shadowT || 40; lc.bottom = P.shadowB || -14; lc.updateProjectionMatrix(); lc.updateMatrixWorld(); U.uLVP.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse);
    r.setClearColor(0xffffff, 1);
    if (f.near) {
      if (U.uHeadI.value.x > 0 || P.lamp) { this.swap(this.near, 'castHead'); r.setRenderTarget(this.headS); r.clear(); r.render(this.near, hc); this.unswap(); }
      if (U.uLCol.value.x > 1e-4) { this.swap(this.near, 'castLight'); r.setRenderTarget(this.lightS); r.clear(); r.render(this.near, lc); this.unswap(); }
    }
    r.setClearColor(0, 0);
    // environment: the sky and the Light only, two faces a frame unless something jumped
    if (P.sky) { const n = this.envDirty > 0 ? 6 : 2; for (let i = 0; i < n; i++) { P.sky.face(r, this.env, this.envFace, i === n - 1); this.envFace = (this.envFace + 1) % 6; } this.envDirty = 0; }
    // wet road reflection
    const reflOn = f.refl && f.near && U.uWet.value > .01;
    if (reflOn) { U.uFlip.value = -1; r.setRenderTarget(this.refl); r.clear(); P.sky.reflect(r, this.refl, iVP); r.setRenderTarget(this.refl); this.hide(this.near, 'inRefl'); r.render(this.near, cam); this.unhide(); U.uFlip.value = 1; }
    // rear-view mirror
    if (f.mirror && f.cabin && P.mirror) { const m = this.mirCam; m.position.copy(P.mirror.pos); m.quaternion.copy(P.mirror.quat); m.updateProjectionMatrix(); m.updateMatrixWorld(); const keep = U.uCam.value.clone(); U.uCam.value.copy(m.position); r.setRenderTarget(this.mirror); r.clear(); P.sky.view(r, this.mirror, m, 1); r.setRenderTarget(this.mirror); this.hide(this.near, 'inMirror'); r.render(this.near, m); this.unhide(); U.uCam.value.copy(keep); }
    if (P.prepare) P.prepare(r, (rr, c) => { this.sky2(P, rr, c); });
    // world
    P.sky.view(r, this.farRT, cam, 0);
    r.setRenderTarget(this.world); r.clear(); this.farBlit.u.t.value = this.farRT.texture; this.farBlit.u.px.value.set(1 / this.farRT.width, 1 / this.farRT.height); this.farBlit.draw(r, this.world);
    if (f.farMesh) { r.setRenderTarget(this.world); r.render(this.far, this.farCam); r.clearDepth(); }
    if (f.near) { r.setRenderTarget(this.world); r.render(this.near, cam); }
    const shown = f.cloud ? f.cloud.draw(this, iVP, cam) : this.world.texture;
    // air
    const V = this.volP.u; V.tD.value = this.world.depthTexture; V.iVP.value.copy(iVP); V.N.value = this.Q.volN; V.air.value = f.air; this.volP.draw(r, this.vol);
    const B = this.volBlur.u; B.tD.value = this.world.depthTexture; B.nf.value.set(cam.near, cam.far); B.t.value = this.vol.texture; B.e.value.set(1 / this.vol.width, 0); this.volBlur.draw(r, this.vol2); B.t.value = this.vol2.texture; B.e.value.set(0, 1 / this.vol.height); this.volBlur.draw(r, this.vol);
    this.copy.u.t.value = shown; this.copy.draw(r, this.worldBlur);
    // glass, shutter
    const C = this.compP.u; C.t.value = shown; C.tV.value = this.vol.texture; C.tD.value = this.world.depthTexture; C.tB.value = this.worldBlur.texture; C.iVP.value.copy(iVP); C.VP.value.copy(VP); C.res.value.set(this.w, this.h); C.move.value = P.gentle ? 0 : U.uSpeed.value * f.shutter / 60; C.uDrop.value = f.glass; C.look.value = P.glassSide || 1; C.uWipe.value = P.wipe ?? 1;
    if (f.glass > 0) { const G = this.glassP.u; G.iVP.value.copy(iVP); G.uSide.value = C.uSide.value; G.uWiper.value = C.uWiper.value; this.glassP.draw(r, this.glRT); const B2 = this.glassB.u, k = this.h / 1080; B2.t.value = this.glRT.texture; B2.e.value.set(k * 1.75 / this.glRT.width, 0); this.glassB.draw(r, this.glRT2); B2.t.value = this.glRT2.texture; B2.e.value.set(0, k * 1.75 / this.glRT.height); this.glassB.draw(r, this.glRT); C.tG.value = this.glRT.texture; }
    r.setRenderTarget(this.comp); r.clear(); this.compP.draw(r, this.comp);
    if (f.cabin) { r.setRenderTarget(this.comp); r.render(this.cabin, this.cabCam); }
    // a real aperture: what is not at the focus distance spreads into soft discs
    this.lens = this.comp; if (f.dof > .01) { const D = this.dofP.u; D.t.value = this.comp.texture; D.d.value = this.world.depthTexture; D.nf.value.set(cam.near, cam.far); D.fo.value = f.focus; D.k.value = f.dof * .0105 * this.h; D.res.value.set(this.w, this.h); this.dofP.draw(r, this.dofRT); this.lens = this.dofRT; }
    // lens
    let src = this.lens; for (let i = 0; i < this.bl.length; i++) { const d = this.bl[i], u = this.blurDown.u; u.t.value = src.texture; u.first.value = i ? 0 : 1; u.e.value.set(1 / src.width, 1 / src.height); this.blurDown.draw(r, d); src = d; }
    for (let i = this.bl.length - 1; i > 0; i--) { const u = this.blurUp.u; u.t.value = this.bl[i].texture; u.e.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); u.k.value = .55 + .03 * i; this.blurUp.draw(r, this.bl[i - 1]); }
    const F = this.final.u; F.t.value = this.lens.texture; F.tB.value = this.bl[0].texture; for (const k of ['exposure', 'bloom', 'vignette', 'grain', 'black', 'sat']) F[k].value = f[k]; F.tint.value.set(...f.tint); F.veil.value.set(...(f.veil || [0, 0, 0, 0])); this.final.draw(r, null);
    this.stats.calls = r.info.render.calls; this.stats.tris = r.info.render.triangles;
  }
  sky2(P, r, c) { const t = r.getRenderTarget(), f = r.getActiveCubeFace(); const u = P.sky.p.u; c.updateMatrixWorld(); u.iVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).invert(); u.eye.value.setFromMatrixPosition(c.matrixWorld); u.flip.value = 1; r.setRenderTarget(t, f); r.render(P.sky.p.scene, Pass.cam); }
  hide(root, flag) { this._hd = []; root.traverseVisible(o => { if (o.userData[flag] === false) this._hd.push(o); }); for (const o of this._hd) o.visible = false; }
  unhide() { for (const o of this._hd) o.visible = true; }
}
function pick(k) { const o = {}; for (const n of k) o[n] = U[n]; return o; }
