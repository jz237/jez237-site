import * as T from 'three';
import { V } from './math.js';
import { photometer } from './daylight.js';
import { Temporal, reconstruction } from './temporal.js';
const vs = `varying vec2 vUV;
void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const common = `
varying vec2 vUV;
uniform vec2 px;
uniform sampler2D image,depth;
uniform float nearZ,farZ;
uniform vec4 lens;
float viewZ(vec2 uv){
 float d=texture2D(depth,uv).x;
 return nearZ*farZ/(farZ-d*(farZ-nearZ));
}
vec3 point(vec2 uv){return vec3(uv*lens.xy+lens.zw,-1.)*viewZ(uv);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
`;
const shafts =
  common +
  `
uniform mat4 toSun;
uniform highp sampler2DShadow sunDepth;
uniform vec3 sun;
uniform float volume,glow;
void main(){
 vec3 end=point(vUV);
 vec3 dir=normalize(end);
 float dist=min(48.,length(end));
 vec3 p=(toSun*vec4(0.,0.,0.,1.)).xyz*.5+.5;
 vec3 dp=mat3(toSun)*dir*(dist/40.);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 p+=dp*jitter;
 float sum=0.;
 for(int i=0;i<20;i++){
  sum+=texture(sunDepth,p);p+=dp;
 }
 float halo=pow(max(dot(dir,sun),0.),4.);
 float shaft=sum*dist*.0016*(.23+.84*halo)*volume;
 vec3 bloom=vec3(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec3 q=texture2D(image,vUV+px*vec2(float(i),float(j))*2.35).rgb;
  bloom+=q*smoothstep(.72,1.,luma(q));
 }
 gl_FragColor=vec4(bloom*(glow/9.),shaft);
}
`;
const final =
  common +
  `
uniform sampler2D mist,lux;
uniform float eyeResponse;
uniform float uGrade,ao,blur,focus,high,hasMist,pre,historyTarget;
vec3 fc(vec2 uv){return texture2D(image,uv).rgb;}
float sat(float x){return clamp(x,0.,1.);}
${reconstruction}
vec3 fAA(vec2 p,vec3 c){
 vec3 tl=fc(p+px*vec2(-1.,1.)),tr=fc(p+px),bl=fc(p-px),br=fc(p+px*vec2(1.,-1.));
 float a=luma(tl),b=luma(tr),d=luma(bl),e=luma(br),m=luma(c);
 float mn=min(min(a,b),min(m,min(d,e))),mx=max(max(a,b),max(m,max(d,e)));
 if(mx-mn<max(.05,.09*mx))return c;
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 dir=px*clamp(dir/(min(abs(dir.x),abs(dir.y))+.032*(a+b+d+e)+.006),vec2(-6.),vec2(6.));
 vec3 r=.5*(fc(p-dir*.16666)+fc(p+dir*.16666));
 vec3 s=.5*r+.25*(fc(p-dir*.5)+fc(p+dir*.5));
 return mix(c,luma(s)<mn||luma(s)>mx?r:s,.859);
}
float obscurance(vec2 uv,vec3 P,float z){
 vec2 rx=vec2(px.x,0.),ry=vec2(0.,px.y);
 vec3 l=P-point(uv-rx),r=point(uv+rx)-P;
 vec3 d=P-point(uv-ry),t=point(uv+ry)-P;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
 vec2 a=vec2(.517,.856);
 float acc=0.;
 float range=clamp(.56/(z*lens.y),px.y*5.,px.y*58.);
 for(int i=0;i<12;i++){
  float q=(float(i)+1.)/12.;
  vec2 delta=a*(px.y*1.44+range*q*q)*vec2(px.x/px.y,1.);
  vec3 v=point(uv+delta)-P;
  float m=dot(v,v);
  acc+=max(0.,dot(n,v)*inversesqrt(max(m,1.e-9))-.091)*clamp(1.-m*3.8,0.,1.);
  a=mat2(-.73737,.67549,-.67549,-.73737)*a;
 }
 return min(.48,acc*.159);
}
void main(){
 vec2 p=vUV;
 vec3 P=point(p);float z=-P.z;
 vec4 color=texture2D(image,p);
 vec3 c=color.rgb;
 if(high>.5&&refine<.5)c=mix(color.rgb,fAA(p,color.rgb),contribution>.05&&color.a>.5?.31:1.);
 if(blur>.01){
  float r=sat(abs(z-focus)/max(.002,z)*blur)*4.*(color.a>.5?1.:1.-color.a/.48);
  vec2 d=vec2(.915,.402);
  vec3 q=c;float cnt=1.;
  for(int i=0;i<8;i++){
   vec2 t=p+px*d*r*sqrt((float(i)+1.)*.125);
   float w=smoothstep(z*.67,z*.91,viewZ(t));
   q+=fc(t)*w;cnt+=w;d=mat2(-.73737,.67549,-.67549,-.73737)*d;
  }
  c=q/cnt;
 }
 if(ao>.0&&color.a>.5&&z<76.)c*=1.-ao*obscurance(p,P,z);
 if(hasMist>.5){
  vec4 s=texture2D(mist,p)*4.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(mist,p+vec2(float(i),float(j))*px*4.6);
  s/=13.;
  c+=s.rgb*.149*(1.-c*.52)+s.a*vec3(.79,.625,.416)*(1.-.58*c)*(color.a>.5?1.:1.-sat(color.a/.48));
 }
 if(pre>.5){gl_FragColor=vec4(c,1.);return;}
 // Preserve black, white and highlight headroom. Apply this once,
 // outside portal precorrection, for a single adapting pair of eyes.
 if(eyeResponse>.5){
   vec2 reading=texture2D(lux,vec2(.5)).rg;
   float exposure=reading.x+reading.y/255.-.5;
   c+=exposure*c*max(vec3(0.),1.-c)*1.234;
 }
 // A very slight print curve, never a replacement for scene lighting.
 vec3 printColor=c*(1.052-.048*c)-.012+vec3(.012,.013,.012)*(1.-c);
 float vig=dot(p-.5,p-.5);
 printColor*=1.-.425*vig*vig-.124*vig;
 c=mix(c,printColor,uGrade);
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 c=stabilise(c,color.rgb,color.a,z);
 // Only history textures carry log depth in alpha. Three requests an
 // alpha-capable context even for an opaque renderer; premultiplied output
 // must not let z brighten a PNG or expose the page under a non-TAA frame.
 gl_FragColor=vec4(c+(noise-.5)/255.,historyTarget>.5?encodeZ(z):1.);
}
`;
export class Post {
  constructor() {
    this.hd = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) });
    this.low = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const u = (this.u = {});
    for (const [k, value] of Object.entries({
      image: this.hd.texture,
      depth: this.hd.depthTexture,
      mist: this.low.texture,
      px: new T.Vector2(),
      lens: new T.Vector4(),
      toSun: new T.Matrix4(),
      sun: V(),
      sunDepth: null,
      nearZ: 0.02,
      farZ: 220,
      pre: 0,
      historyTarget: 0,
      hasMist: 1,
      volume: 1,
      glow: 1,
      uGrade: 1,
      priorLux: null,
      lux: null,
      eyeResponse: 1,
      deltaLux: -1,
      ao: 1,
      blur: 0,
      focus: 4,
      high: 1,
    }))
      u[k] = { value };
    this.temporal = new Temporal(vs, u);
    const shader = (fragmentShader) =>
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: vs,
        fragmentShader,
        depthWrite: false,
        depthTest: false,
      });
    this.mist = shader(shafts);
    this.meter = shader(photometer);
    this.readings = [0, 1].map(
      () =>
        new T.WebGLRenderTarget(1, 1, {
          depthBuffer: false,
          minFilter: T.NearestFilter,
          magFilter: T.NearestFilter,
        })
    );
    this.read = 0;
    this.meterReset = true;
    this.beauty = shader(final);
    this.tri = new T.Mesh(new T.PlaneGeometry(2, 2), this.beauty);
    this.tri.frustumCulled = false;
    this.cam = new T.Camera();
  }
  resize(w, h) {
    if (w !== this.hd.width || h !== this.hd.height) this.temporal.forget();
    this.hd.setSize(w, h);
    this.low.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    this.u.px.value.set(1 / w, 1 / h);
  }
  run(renderer, r, cam, options, out = null, weight = 1) {
    const u = this.u,
      p = cam.projectionMatrix.elements;
    u.lens.value.set(2 / p[0], 2 / p[5], (p[8] - 1) / p[0], (p[9] - 1) / p[5]);
    u.nearZ.value = cam.near;
    u.farZ.value = cam.far;
    u.pre.value = +!!out;
    u.uGrade.value = +options.grade;
    u.blur.value = options.dof ? 0.49 * weight : 0;
    u.focus.value = options.focus || 4;
    u.ao.value = options.level > 0 ? 0.817 * weight : 0;
    u.high.value = +(options.level > 0 && !out);
    u.hasMist.value = +(!!r.shadow && ((options.bloom && !out) || options.beams));
    if (u.hasMist.value) {
      u.sunDepth.value = r.shadow.depthTexture;
      u.volume.value = options.beams ? weight * (r.id === 'F' ? 0.18 : 1) : 0;
      u.glow.value = options.bloom && !out ? 1 : 0;
      u.sun.value.copy(r.sun).transformDirection(cam.matrixWorldInverse);
      u.toSun.value.multiplyMatrices(r.u.uShadowVP.value, cam.matrixWorld);
      this.tri.material = this.mist;
      renderer.setRenderTarget(this.low);
      renderer.render(this.tri, this.cam);
    }
    u.eyeResponse.value = +(!out && options.adaptation !== false);
    if (u.eyeResponse.value) {
      const dt = options.lightDt ?? 0.016;
      if (this.meterReset || dt > 0) {
        u.deltaLux.value = this.meterReset ? -1 : dt;
        u.priorLux.value = this.readings[this.read].texture;
        this.read ^= 1;
        this.tri.material = this.meter;
        renderer.setRenderTarget(this.readings[this.read]);
        renderer.render(this.tri, this.cam);
        this.meterReset = false;
      }
      u.lux.value = this.readings[this.read].texture;
    }
    const next = this.temporal.accumulate(cam, r.id, this.hd);
    u.historyTarget.value = +!!next;
    this.tri.material = this.beauty;
    renderer.setRenderTarget(next || out);
    renderer.render(this.tri, this.cam);
    if (next) {
      this.tri.material = this.temporal.present;
      renderer.setRenderTarget(out);
      renderer.render(this.tri, this.cam);
    }
  }
}
