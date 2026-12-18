// A one-texel focus puller. Read depth entirely on the GPU, reject the
// brightest point, holes and the sky. In flight give the eye more freedom;
// in a shot with a designated subject retain the director's distance bias.
import {T} from './atelier.js?v=70'
import {flight} from './flight.js?v=70'
import {reel} from './director.js?v=70'
import {pressure} from './fault.js?v=70'
export function meter(renderer,u,cam){
 const prev=new T.Matrix4(),now=new T.Matrix4(),reproject=new T.Matrix4()
 const exposure=new T.Vector4(),fault=new T.Vector2()
 const size=renderer.domElement
 const meters=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter}))
 let slot=0,frame=-1,at=-100,last,width,height,lastFocus=1
 let mean={value:null},advance={value:1},automatic={value:0}
 const capture=location.search==='?capture'
 Object.assign(u,{mean,advance,automatic,reproject:{value:reproject},exposure:{value:exposure},fault:{value:fault}})
 const screen=new T.Scene()
 const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   uniform sampler2D depth,mean;uniform float focus,near,far,advance,automatic;
   void main(){
    float mass=0.,amount=0.,anchor=log2(max(.015,focus));
    vec2 r=vec2(1.,0.);
    for(int i=0;i<21;i++){
     float w=float(i)/20.;
     float d=texture2D(depth,.5+r*sqrt(w)*vec2(.057,.079)).r;
     float z=near*far/(far-d*(far-near));
     float key=log2(max(.015,z));
     float error=abs(key-anchor);
     float keep=(1.-smoothstep(.9*far,.99*far,z))*(1.-.74*w);
     keep*=mix(1.-smoothstep(.85,2.72,error),.86,automatic);
     mass+=keep*key;amount+=keep;
     r=mat2(-.737,.676,-.676,-.737)*r;
    }
    float bias=mix(.61,.95,automatic)*smoothstep(.36,6.7,amount);
    float dst=mix(anchor,mass/max(.0001,amount),bias);
    vec2 last=texture2D(mean,vec2(.5)).rg;
    float old=24.*(last.r+last.g/255.)-9.;
    float focusStop=mix(old,dst,advance);
    float code=clamp((focusStop+9.)/24.,0.,.999999);
    gl_FragColor=vec4(floor(code*255.)/255.,fract(code*255.),0.,1.);
   }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 return (scene,camera,focus)=>{
  const time=performance.now()/1000,dt=time-frame
  const stable=last===scene&&width===size.width&&height===size.height&&dt>0&&dt<.12&&
   Math.abs(at-reel.seconds)<.17&&Math.abs(Math.log2(focus/lastFocus))<1.1&&!capture
  now.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  reproject.copy(now).invert().premultiply(prev)
  exposure.set(stable&&!reduced.matches?Math.min(.66,.00742/dt):0,0,0,0)
  prev.copy(now);frame=time;last=scene;width=size.width;height=size.height;lastFocus=focus;at=reel.seconds
  advance.value=stable?1-Math.exp(-dt*(flight.detached?8.1:12.7)):1
  automatic.value=flight.detached?1:0
  const {lag,sign}=pressure(reel.base)
  fault.set(lag,reduced.matches?0:sign)
  mean.value=meters[slot].texture
  slot^=1
  renderer.setRenderTarget(meters[slot]);renderer.render(screen,cam)
  mean.value=meters[slot].texture
 }
}
