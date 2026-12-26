import * as T from 'three';
import {exposureUniforms,paperExposure,throughValley} from './exposure.js';
import {rim,dampAir} from './tide.js';
import {closeFocus,develop} from './aperture.js';
import {bath,dyes} from './development.js';
import {clues} from './story.js';
import {clamp,smooth} from './grain.js';
const vertexShader=`
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const fragmentShader=`
${exposureUniforms}
uniform sampler2D colorMap,depthMap,paper;
uniform vec2 pixel,inset;
uniform mat4 viewToWorld,clipToView;
uniform float time,restored,macro,stillness,heal[5];
uniform vec4 packageAt;
uniform vec2 origin[5];
varying vec2 uv0;
float hash(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
}
float clouds(vec2 p){return noise(p)*.56+noise(p*2.4+5.)*.28+noise(p*5.3)*.16;}
${dampAir}
${closeFocus}
float luma(vec3 c){return dot(c,vec3(.258,.645,.097));}
vec3 soften(vec2 uv){
 vec3 c=texture2D(colorMap,uv).rgb;
 vec3 n=texture2D(colorMap,uv+vec2(0.,pixel.y)).rgb;
 vec3 s=texture2D(colorMap,uv-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(colorMap,uv+vec2(pixel.x,0.)).rgb;
 vec3 w=texture2D(colorMap,uv-vec2(pixel.x,0.)).rgb;
 float dx=abs(luma(e-w)),dy=abs(luma(n-s));
 vec3 near=dy>dx?(e+w)*.5:(n+s)*.5;
 return mix(c,near,.33*smoothstep(.035,.32,min(dx,dy)));
}
float stain(vec3 eye,vec3 ray,float dist,float z,float seed){
 float s=(z-eye.z)/(ray.z+(ray.z<0.?-.00001:.00001));
 if(s<0.||s>dist+3.)return 0.;
 vec3 p=eye+ray*s;
 vec2 a=(p.xy-vec2(3.*sin(seed),2.))*vec2(.115,.25);
 float w=clouds(a*1.32+vec2(time*.038,seed));
 float v=length(a)+w*.58+noise(a*15.+seed)*.065;
 float edge=smoothstep(.85,.99,v)*(1.-smoothstep(1.,1.12,v));
 float veil=1.-smoothstep(.71,1.17,v);
 return ((.12+.47*w)*veil+.135*edge)*smoothstep(0.,5.,s)*smoothstep(-3.,2.,dist-s);
}
void main(){
 vec2 uv=uv0;
 float depth=texture2D(depthMap,uv).r;
 vec4 v=clipToView*vec4(uv*2.-1.,depth*2.-1.,1.);
 vec3 p=(viewToWorld*vec4(v.xyz/v.w,1.)).xyz;
 vec3 eye=viewToWorld[3].xyz;
 vec3 dir=p-eye;float range=max(.001,length(dir));dir/=range;
 vec2 q=uv/pixel;
 float pulp=texture2D(paper,q/1342.).r;
 float grit=hash(floor(q)+floor(time*12.)*stillness);
 ${bath}
 ${throughValley}
 if(iris.y>0.)c=focus(c,uv,p,-v.z/v.w,grit);
 // Output in photographic density space; keep town shadows open and grade the sunlit faces.
 c=max(c,vec3(0.));c=c*(1.17+.1*c)/(1.+.27*c);
 vec3 rgb=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41666667))-.055,step(.0031308,c));
 float grey=luma(rgb);
 vec3 grade=mix(vec3(grey),rgb,1.09);
 grade+=vec3(.015,.006,-.016)*smoothstep(.42,.92,grey)+vec3(-.013,.001,.014)*(1.-smoothstep(.12,.5,grey));
 float mono=.085+grey*.855;
 vec3 silver=vec3(mono*1.034,mono*.972,mono*.858)+vec3(.015,.003,-.003);
 silver+=vec3(.28,.196,.13)*(pulp-.76);
 ${dyes}
 ${develop}
 if(macro<.999&&restored<.999){
  float mist=stain(eye,dir,range,-37.2,19.)*(1.-heal[1])+
    stain(eye,dir,range,-55.7,4.)*(1.-heal[2])+
    stain(eye,dir,range,-73.4,2.)*(1.-heal[3]);
  col=mix(col,vec3(.87,.765,.605),min(.60,mist)*(1.-macro));
  float wet=(1.-heal[0])*(1.-macro);
  if(min(eye.x,p.x)< -4.84)col=spillAt(col,eye,dir,range,wet,true);
  if(max(eye.x,p.x)>2.67)col=spillAt(col,eye,dir,range,wet,false);
 }
 vec2 vgn=(uv-.5)*vec2(1.26,1.);
 float corner=dot(vgn,vgn);
 col*=1.-corner*(.23+fade*.2);
 col+=ring*vec3(.22,.158,.084)+vec3((grit-.5)*(.022+fade*.052));
 // No fixed screen corners. The lowest stratum and the missing east
 // wall receive no image. Keep them black through the silver bath.
 if(macro<.999&&(p.y< -4.7||(p.z< -85.18&&p.y<7.3)||(p.y>4.1&&abs(p.x-10.82)<.024))){
  float missing=(1.-smoothstep(.00045,.006,luma(c)))*(1.-weight);
  col=mix(col,vec3(.015,.012,.009)+.007*(grit-.5),missing);
 }
 ${paperExposure}
 gl_FragColor=vec4(col,1.);
}
`;
export function makeFilm(renderer,paper,small,print,reduce){
 const target=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),
  colorSpace:T.SRGBColorSpace,depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
 target.samples=small?0:2;
 const macroTarget=reduce?null:new T.WebGLRenderTarget(2,2,{colorSpace:T.SRGBColorSpace});
 const scan=reduce?null:new T.CanvasTexture(print.canvas);
 if(scan){scan.minFilter=T.LinearFilter;scan.generateMipmaps=false}
 const uniforms={},u={colorMap:target.texture,depthMap:target.depthTexture,paper,tea:rim(),
  macroMap:macroTarget?.texture||paper,printMap:scan||paper,clock:0,paperCoverage:new T.Vector2(1,1),paperCenter:new T.Vector2(.5,.5),
  pixel:new T.Vector2(),inset:new T.Vector2(),clipToView:new T.Matrix4(),viewToWorld:new T.Matrix4(),
  time:0,restored:0,macro:1,stillness:1,iris:new T.Vector4(0,0,0,0),
  packageAt:new T.Vector4(),origin:clues.map(k=>new T.Vector2(k.x,k.z)),heal:new Float32Array(5)};
 for(const [key,value] of Object.entries(u))uniforms[key]={value};
 const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false}));
 quad.frustumCulled=false;screen.add(quad);cam.position.z=1;
 let retired=false;
 return {
  surfaces:[screen,target,macroTarget],
  resize(w,h){
   if(target.width!==w||target.height!==h){
    // A rotation during the paper shot disposes both street attachments.
    // Never let the sampler upload the old-sized depth image in between.
    target.setSize(w,h);
    target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
   }
   u.pixel.set(1/w,1/h);u.inset.set(w,h);
   if(!retired)macroTarget?.setSize(w,h)
  },
  valley(){renderer.setRenderTarget(macroTarget)},
  retire(){
   if(retired)return;
   retired=true;scan?.dispose();macroTarget?.dispose();
   uniforms.macroMap.value=uniforms.printMap.value=paper
  },
  stock:[paper,u.tea,scan].filter(Boolean),
  warm(){return renderer.compileAsync(screen,cam)},
  begin(){renderer.setRenderTarget(target)},
  async expose(){
   const {width:w,height:h}=target;
   const frame=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
   const rgba=new Uint8Array(w*h*4);
   const before=renderer.getRenderTarget();
   try{
    let reading;
    try{
     renderer.setRenderTarget(frame);renderer.render(screen,cam);
     reading=renderer.readRenderTargetPixelsAsync(frame,0,0,w,h,rgba)
    }finally{renderer.setRenderTarget(before)}
    await reading;
    return renderer.getContext().isContextLost()?{}:{w,h,rgba}
   }finally{frame.dispose()}
  },
  show(camera,t,r,fibers,discovery,reduce,clock,subject,delivery){
   u.packageAt.set(delivery.x,delivery.z,delivery.counter,delivery.at);
   if(subject)u.iris.set(subject.gap+(subject.i===2?.011:0),subject.amount,subject.ink,subject.i);
   else u.iris.y=0;
   uniforms.colorMap.value=fibers>=1?paper:target.texture;
   uniforms.depthMap.value=fibers>=1?paper:target.depthTexture;
   uniforms.clock.value=clock;u.paperCoverage.fromArray(print.field);u.paperCenter.fromArray(print.center);
   u.clipToView.copy(camera.projectionMatrixInverse);u.viewToWorld.copy(camera.matrixWorld);
   u.heal.set(discovery);
   uniforms.time.value=t;uniforms.restored.value=r;
   uniforms.macro.value=fibers;uniforms.stillness.value=reduce?0:1;
   renderer.setRenderTarget(null);renderer.render(screen,cam)
  }
 };
}
