import * as T from 'three';
import {mat,paint} from './batch.js';

// One satin finish for the cases. Reflected bands come from the light
// over the case, the dark transom and the bright square of the window.
function turned(){
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x826a4d});
 m.customProgramCacheKey=()=>'hardware';
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 vEye=normalize(vViewPosition);
   vec3 ray=inverseTransformDirection(reflect(-vEye,normal),viewMatrix);
   float side=abs(ray.x);
   float up=ray.y;
   float shine=.72+.42*up;
   float h=up+.084*ray.z;
   shine-=.53*smoothstep(-.387,-.241,h)*(1.-smoothstep(-.154,-.097,h));
   shine+=.615*smoothstep(-.083,.067,h)*(1.-smoothstep(.24,.302,h));
   shine-=.479*smoothstep(.287,.35,h)*(1.-smoothstep(.417,.563,h));
   float light=pow(max(0.,.69*side+.711*up),42.);
   float line=pow(1.-abs(dot(normal,vEye)),3.);
   vec3 plated=diffuseColor.rgb*(.83*shine+.19+.573*line);
   vec3 spec=vec3(1.,.893,.691)*(2.2*light+.186*line+pow(side,28.)*.87);
   outgoingLight=outgoingLight*.326+plated*.817+spec;
   #include <opaque_fragment>
  `)
 };
 return m
}

function stained(){
 const m=mat(null);
 m.customProgramCacheKey=()=>'walnut';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 grainAt;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n grainAt=position;');
  s.fragmentShader='varying vec3 grainAt;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p0=grainAt;
    float run=p0.z*3.8;
    float cut=p0.x-p0.y*.76;
    float f=cut*42.+.215*sin(run+cut*9.)+.263*sin(8.21*cut+.373*run);
    float soft=1.-smoothstep(.045,.673,fwidth(f));
    float age=sin(f+1.24*sin(f*.36+run*.17));
    float dark=pow(.5+.5*cos(f*4.68+.96*age),7.);
    float comb=.12*cos(f*11.2+.31*run)*soft;
    diffuseColor.rgb*=1.+.152*age+(comb-.22*dark)*soft;
   `)
 };
 return m
}

export function counter(){
 const grain=stained(),gold=turned();
 const map=paint(128,128,g=>{
  const r=g.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,col]of [[0,'#19100dd9'],[.61,'#170e0ab2'],[.85,'#1d160c3f'],[1,'#180f0600']])r.addColorStop(stop,col);
  g.fillStyle=r;g.fillRect(0,0,128,128)
 });
 const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const shadow=(b,x,y,z,w,d)=>b.plane(x,y+.00062,z,w,d,0xffffff,shade,[-Math.PI*.5,0,0]);
 return {grain,gold,shadow}
}
