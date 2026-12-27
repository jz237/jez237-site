import * as T from './three.module.min.js';
import {mesh,clamp,step,sin,cos} from './shapes.js';
// The wind front crosses the house. The higher tips and the lighter
// snow are the first to move; house fronts and trunks stay anchored.
export function gust(t){
  return .44*sin(.413*t)+.21*sin(.82*t+.234)+Math.pow(.5+.5*cos(.265*t+1.547),5)*sin(1.312*t);
}
export const windGLSL=`
float crosswind(float t){
  return .44*sin(.413*t)+.21*sin(.82*t+.234)+pow(.5+.5*cos(.265*t+1.547),5.)*sin(1.312*t);
}`;
// A bead first grows in a strip of condensation; once heavy enough it
// follows a winding track, leaving a narrow clear path and a wet edge.
// All distances are in metres on the pane, never in screen coordinates.
export const condensation=`
uniform float wintry,frostAge;
vec4 runners(vec2 w,vec2 count,vec2 span){
  vec2 size=span/count;
  vec2 f=mod(w,size);
  vec2 frame=floor(w/size);
  float q=frame.x*37.+frame.y*19.+span.y*18.;
  float lane=floor(9.8*f.x);
  float n=fract(sin(97.31*lane+q)*2746.4);
  float elapsed=fract(wintry*(.084+.091*n)+n*9.18);
  float rate=smoothstep(.28,.986,elapsed);
  float p=(.85+.25*n)*(rate*.69+.31*rate*rate);
  float height=size.y*(.934-p);
  float centre=(lane+.173+.594*n)/9.8+.0028*sin(66.*f.y+q)+.00141*sin(135.*f.y+n);
  float x=f.x-centre,y=f.y-height;
  float useful=smoothstep(.021,.05,f.y)*(1.-smoothstep(.87,.962,f.y/size.y))*
    smoothstep(.012,.033,min(f.x,size.x-f.x));
  useful*=smoothstep(.002,.218,elapsed)*(1.-smoothstep(.892,.999,elapsed))*(1.-smoothstep(.008,.021,fwidth(w.x)));
  float r=(.0029+.0037*n)*(.46+.64*smoothstep(.013,.26,elapsed));
  vec2 a=vec2(x,y*(y>0.?.48+.51*(1.-rate):.862))/r;
  float filmEdge=1.-smoothstep(.00013,.0015+fwidth(w.x),abs(abs(x)-r*.543));
  float clear=(1.-smoothstep(.0012,r*1.4,abs(x)))*smoothstep(-.013,.016,y)*(1.-smoothstep(.009,.224,y));
  float head=1.-smoothstep(.39,1.36,length(a));
  float shine=exp(-16.*dot(a-vec2(-.35,.29),a-vec2(-.35,.29)));
  return useful*vec4(clear,head,shine+.317*clear*filmEdge,head*clamp(a.x,-1.,1.));
}`;
export function weatherfront(scene,panes,noise){
  const age={value:0},settle={value:0},drifts=[];
  for(const [i,{zone,m,u,w,h}] of panes.entries()){
    u.wintry=age;u.frostAge=settle;
    const g=new T.PlaneGeometry(w-.112,.181,118,18);
    g.rotateX(-Math.PI/2);
    const shader=new T.ShaderMaterial({
      uniforms:{buildup:settle,dust:{value:noise},width:{value:w},sideSeed:{value:i*.794}},
      side:T.DoubleSide,
      vertexShader:`uniform float buildup,width,sideSeed;
        varying vec3 at;varying float thick;
        void main(){
          vec3 p=position;
          float bank=.702+.131*sin(10.43*p.x+sideSeed)+.091*cos(26.16*p.x+uv.y*.791)+.059*sin(p.x*47.7+sideSeed+uv.y*6.);
          float rolled=smoothstep(0.,.397,uv.y)*(1.-smoothstep(.724,1.,uv.y));
          float deep=.73+1.214*pow(abs(p.x)/width*2.,3.);
          float frost=(.009+.007*cos(p.x*29.61)+buildup*bank*deep);
          float banked=mix(.24,.95,rolled);
          p.y+=frost*banked+.0018*sin(p.x*86.+p.z*34.);
          p.z+=.009*sin(27.*p.x+2.*sideSeed)*uv.y;
          thick=banked;at=p;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`uniform sampler2D dust;
        varying vec3 at;varying float thick;
        void main(){
          vec3 n=normalize(cross(dFdx(at),dFdy(at)));
          float sky=.64+.31*max(0.,dot(n,normalize(vec3(-.7,1.,-.17))));
          float crystals=texture2D(dust,at.xz*1.78).r;
          vec3 c=mix(vec3(.198,.278,.362),vec3(.656,.819,.929),.146+.81*thick);
          c*=sky*(.82+.294*crystals);
          c+=vec3(.126,.128,.141)*smoothstep(.786,.973,crystals);
          gl_FragColor=vec4(c,1.);
        }`
    });
    const drift=mesh(scene,g,shader);drift.name=zone+' · outside drift';
    drift.position.copy(m.position);
    drift.position.y+=.057-h*.5;
    drift.position.addScaledVector(new T.Vector3(0,0,1).applyQuaternion(m.quaternion),-.094);
    drift.quaternion.copy(m.quaternion);drift.frustumCulled=false;drifts.push(drift);
  }
  function update(dt,quiet=false){
    if(!quiet)age.value+=dt;
    // Integrated snowfall mass: the derivative remains positive, even
    // in a lull. A finite sill fills from the corners, not without limit.
    const t=age.value,water=t+1.237*(1.-cos(.357*t))+.365*sin(.693*t);
    settle.value=quiet?.049:.131*(1.-Math.exp(-.025*water));
  }
  function reset(){age.value=settle.value=0}
  return {update,reset,drifts,state:()=>({time:age.value,bank:settle.value,wind:gust(age.value)})};
}
