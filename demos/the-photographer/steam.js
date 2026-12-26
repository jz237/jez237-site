import * as T from 'three';
import {meals} from './settings17.js';
import {smooth} from './grain.js';

// Each wisp rises from the *coffee*, not from a position on the glass.
// A small cross-draught lifts the two streams toward the open door.
export function steam(scene,booth){
 const {cloud,uniforms}=ribbons(meals.map(([u,z,,lip])=>[-1.12+u,1.106+(lip?.069:.078),z]));
 cloud.applyMatrix4(booth);
 cloud.frustumCulled=false;cloud.renderOrder=1;
 cloud.name='Coffee • backlit steam';scene.add(cloud);
 return (distance,t,heals,reduce)=>{
  const k=(1-smooth(4.1,9.6,distance))*heals[2];
  cloud.visible=k>.003&&!reduce;
  if(!cloud.visible)return;
  uniforms.time.value=t;uniforms.heat.value=k
 }
}

export function ribbons(sources){
 const p=[],uv=[],phase=[],indices=[];
 for(const [x,y,z] of sources){
  for(let j=0;j<3;j++){
   const root=p.length/3;
   for(let n=0;n<=18;n++){
    const v=n/18;
    for(const sign of [-1,1]){
     p.push(x+(j-1)*.016,y,z+.005*Math.sin(j*3.55));
     uv.push(sign,v);phase.push(15.08+j*2.28+x*21)
    }
    const k=root+n*2;
    if(n>0)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setIndex(indices);
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('breath',new T.Float32BufferAttribute(phase,1));
 const uniforms={time:{value:0},heat:{value:0}};
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
  vertexShader:`
   uniform float time;
   attribute float breath;
   varying vec3 steam;
   void main(){
    float v=uv.y;
    float f=v*7.1-time*1.97+breath;
    float lift=.16+.025*sin(breath);
    vec3 w=position;
    w.y+=v*lift;
    float wobble=.87*sin(f)+.56*cos(f*2.1+breath);
    float twist=.64*sin(f*1.14);
    float face=.011+.009*v+.004*sin(f*1.49);
    w.x+=uv.x*face*cos(twist)+.013*wobble*v+.022*v*v;
    w.z+=uv.x*face*sin(twist)+.021*v*sin(f*1.22);
    steam=vec3(uv,f);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
   }`,
  fragmentShader:`
   uniform float heat;
   varying vec3 steam;
   void main(){
    float v=steam.y,f=steam.z;
    float r=abs(steam.x+.1*cos(f*2.66));
    float w=exp(-r*r*7.)*.73+.27*exp(-r*r*3.);
    float a=smoothstep(.013,.24,v)*(1.-smoothstep(.31,.985,v));
    float d=.62+.28*sin(f)+.1*cos(f*3.+.89);
    gl_FragColor=vec4(.91,.85,.77,.235*heat*a*d*w);
    #include <colorspace_fragment>
   }`
 });
 mat.forceSinglePass=true;
 return {cloud:new T.Mesh(geo,mat),uniforms}
}
