import * as T from 'three';
import {smooth} from './grain.js';

// The thumb no longer opposes the fingers once the newsprint is free.
// These offsets live in hand space, including the little enamel nail.
export function unfold(shape,panels,at){
 const p=shape.attributes.position;
 const loose=new Float32Array(p.count*3);
 let start=0,which=-1;
 for(const [,name,n,,rows]of panels){
  const count=(n+1)*rows.length;
  if(name==='lhand'){
   which++;
   for(let j=start;j<start+count;j++){
    const x=p.getX(j)-at.x;
    const z=p.getZ(j)-at.z;
    const k=j*3;
    if(which>=5){
     const t=smooth(.012,.084,x);
     loose[k]=-.024*t;loose[k+1]=-.022*t;
     loose[k+2]=(.019+z*.049)*t
    }else if(which){
     const t=smooth(.064,.137,x),hook=smooth(.102,.14,x);
     loose[k]=-.002*hook;
     loose[k+1]=[0,.0096,.0055,.0076,.011][which]*hook;
     loose[k+2]=[0,.009,.002,-.004,-.013][which]*t
    }
   }
  }
  start+=count
 }
 shape.morphTargetsRelative=true;
 shape.morphAttributes.position=[new T.BufferAttribute(loose,3)]
}

// A contact print of the same gesture. Use the blouse's own coordinates,
// so the shadow follows her lean and never projects onto a moving arm.
export function clothShade(mat,pattern){
 const prior=mat.onBeforeCompile;
 const [u,v,w,h]=pattern.panels.find(p=>p[1][0]==='back')[0];
 const box={value:new T.Vector4(u,2048-v-h,w,h).divideScalar(2048)};
 const hold={value:0};
 const pt=new T.Vector3(),rot=new T.Quaternion().setFromEuler(new T.Euler(0,-.581,2.095,'ZYX'));
 const print=(x,y,z)=>{
  pt.set(x,y,z).applyQuaternion(rot);
  return new T.Vector2(pt.z-.069+.0037,pt.y+1.216-.0041)
 };
 const palm={value:print(.054,0,0)};
 const tips={value:[
  print(.132,.004,.037),print(.138,.002,.011),
  print(.133,.004,-.013),print(.122,.008,-.041),print(.078,.001,.037)
 ]};
 mat.onBeforeCompile=s=>{
  prior(s);Object.assign(s.uniforms,{held:hold,shirt:box,palm,tips});
  s.vertexShader='varying vec3 cotton;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n cotton=position;');
  s.fragmentShader=`uniform float held;
   varying vec3 cotton;
   uniform vec4 shirt;
   uniform vec2 palm,tips[5];
   float shadeFrom(vec2 p,vec2 a,vec2 b,float r){
    vec2 d=b-a;float u=clamp(dot(p-a,d)/dot(d,d),0.,1.);
    float dist=length(p-a-d*u);
    return 1.-smoothstep(.26*r,1.46*r,dist);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(held>.002 && cotton.x>.021 && cotton.y>1.11 && cotton.y<1.39){
    vec2 useUv=(vMapUv-shirt.xy)/shirt.zw;
    if(min(useUv.x,useUv.y)>0.&&max(useUv.x,useUv.y)<1.){
     vec2 p=cotton.zy;
     float reach=shadeFrom(p,vec2(-.072,1.191),palm,.046);
     for(int j=0;j<5;j++){
      vec2 from=palm+(tips[j]-palm)*.208;
      reach=max(reach,shadeFrom(p,from,tips[j],.017));
     }
     float rim=shadeFrom(p,vec2(-.071,1.188),vec2(.002,1.297),.066);
     diffuseColor.rgb*=1.-held*(reach*.277+rim*.107);
    }
   }`)
 };
 return hold
}
export function paperShade(mat){
 const lift={value:0};
 mat.onBeforeCompile=s=>{
  s.uniforms.leaveThumb=lift;
  s.vertexShader='varying vec3 sheet;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n sheet=position;');
  s.fragmentShader='uniform float leaveThumb;varying vec3 sheet;\n'+s.fragmentShader.replace(
    '#include <color_fragment>',`#include <color_fragment>
    vec2 grip=abs(sheet.xy)-vec2(.222,.084);
    float thumb=1.-smoothstep(.57,1.63,length(grip/vec2(.024,.013)));
    float palm=1.-smoothstep(.21,1.34,length((grip-vec2(.017,.021))/vec2(.052,.061)));
    float press=sheet.x>0.&&sheet.y<0.?1.-leaveThumb:1.;
    diffuseColor.rgb*=1.-press*(.294*thumb+.221*palm);
   `)
 };
 return lift
}
