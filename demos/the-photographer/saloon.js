// One carriage, nine sitters. The outlines in forms.json give the left
// and right limits of each exposure, then the back and front of its
// profile, in millimeters from crown to lap. No view-facing planes.
import * as T from 'three';
import {texture} from './batch.js';
import {finishTram} from './tram-trim.js';
import {visible} from './stockroom.js';
export async function commuters(){
 const [map,forms,finish,dispatch,cards,notices]=await Promise.all([texture('scene/saloon.webp',false,5),
  fetch('forms.json').then(r=>{if(!r.ok)throw Error('Missing carriage profiles');return r.json()}),texture('scene/tramwork.webp',false,5),
  texture('scene/dispatch.webp',false,5),texture('scene/carcards.webp',false,5),texture('scene/smallads.webp',false,6)]);
 return tram=>{
  finishTram(tram,finish,dispatch,cards,notices);
  const tick=occupants(tram,map,forms,tram.userData.sitters);
  return (t,heals,eye,reduce)=>{
   visible(cards,Math.hypot(eye.x,Math.max(0,Math.abs(tram.position.z-eye.z)-4.15)));
   const station=eye.z-tram.position.z;
   visible(notices,Math.min(Math.hypot(eye.x-.797,station-1.025),
    Math.hypot(eye.x+.039,station+5.784)));
   const target=Math.min(Math.abs(Math.abs(station)-4.92),Math.abs(station-1.01),Math.abs(station+1.782));
   visible(dispatch,Math.hypot(eye.x,target));
   visible(finish,Math.hypot(eye.x,Math.max(0,Math.abs(tram.position.z-eye.z)-5.7)));
   const drive=tram.userData;
   drive.controls.value.set(drive.power||0,drive.valve||0,drive.direction);
   tick(t,heals,eye,reduce)
  }
 }
}

// Both rolls have three rows, photographed straight on, in profile,
// and from behind. The smaller cars use the fourth cell for cuffs.
export function occupants(tram,map,forms,sitters,motor=false){
  const positions=[],tex=[],light=[],projection=[],joints=[],seat=[],close=[],far=[];
  const n=32;
  for(const [x,y,z,d,i] of sitters){
   const [height,rows]=forms[i],base=positions.length/3;
   const pilot=!motor&&(i===0||i===5),reader=!motor&&i===2;
   const yaw=motor?[.027,-.049,-.361][i]:[0,.18,-.054,-.305,.07,0,-.145,-.313,.123][i];
   const sx=Math.sin(yaw),cz=Math.cos(yaw);
   const phase=i*21.83147;
   for(const [k,[l,r,b,f]] of rows.entries()){
    const a=k/(rows.length-1),py=(1-a)*height*.001;
    for(let j=0;j<=n;j++){
     const u=j/n,theta=(u-.5)*2*Math.PI;
     const sin=Math.sin(theta),cos=Math.cos(theta);
     const stand=pilot?T.MathUtils.smoothstep(a,.424,.761):0;
     // The reader's hands and paper have their own geometry now.
     const reach=reader?T.MathUtils.smoothstep(a,.524,.686):0;
     const front=f-Math.max(stand,reach)*Math.max(0,f-187);
     const xx=(l+r+sin*(r-l))*.0005*(1-.232*stand-.216*reach),zz=(b+front+cos*(front-b))*.0005;
     positions.push(x+d*(xx*cz+zz*sx),y+py,z+d*(zz*cz-xx*sx));
     if(motor)tex.push((168+162.5*sin)/1344,1-(i*576+7.5+560*a)/1728);
     else{
      const baseU=(i%3)*672+112;
      const seam=reader&&a>.642?.625+.017*Math.cos((a-.642)*21.1):a;
      tex.push((baseU+107.5*sin)/2016,1-(Math.floor(i/3)*576+7.5+560*seam)/1728)
     }
     projection.push(sin,cos,sx*d,cz*d);
     seat.push(x+d*sx*.104,z+d*cz*.104,(r-l)*(1-.232*stand-.216*reach),Math.max(1,front-b));
     // Occlusion from seats and the soffit of the roof. Glancing light
     // warms the sleeves near the open windows.
     const out=sin*d*Math.sign(x);
     const strength=pilot?(.275+.396*Math.min(1,py*2))*(1-.78*stand):motor?
      (.244+.62*Math.min(1,py*2.28))*(.84+.139*cos+.132*out)*(1-.18*Math.max(0,1-a*7)):
      (.21+.46*Math.min(1,py*1.61))*(.762+.197*cos+.14*out);
     light.push(strength,strength*.969,strength*.884);
     joints.push(motor?Math.min(1,Math.max(0,py-.245)*1.726):Math.min(1,py*1.23),phase,pilot?2*d:d);
    }
   }
   for(const lag of [1,4]){
    const ids=lag===1?close:far;
    for(let k=0;k<rows.length-1;k+=lag)for(let j=0;j<n;j+=lag){
     const a=base+k*(n+1)+j,b=a+lag*(n+1);
     ids.push(a,b,a+lag,a+lag,b,b+lag)
    }
   }
  }
  const geo=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',positions,3],['uv',tex,2],['color',light,3],['sway',joints,3],['exposures',projection,4],['seat',seat,4]])
   geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  geo.setIndex(close.concat(far));geo.computeBoundingSphere();
  const material=new T.MeshBasicMaterial({map,vertexColors:true});
  const mesh=new T.Mesh(geo,material);
  mesh.name=motor?'In the car':'No. 17 • in the saloon';
  mesh.userData.section=near=>geo.setDrawRange(near?0:close.length,near?close.length:far.length);
  mesh.userData.section(true);tram.add(mesh);
  return motion(tram,map,material,motor)
}
function motion(tram,map,material,motor){
 const clock={value:0},motion={value:0};
 const car=tram.userData;
 material.onBeforeCompile=s=>{
  s.uniforms.roll={value:motor?new T.Vector3(162.5/1344,336/1344,1.347):new T.Vector3(107.5/2016,224/2016,1.932)};
  s.uniforms.trip=clock;s.uniforms.motion=motion;s.uniforms.fade=car.fade;
  s.vertexShader='uniform vec3 roll;uniform float motion,trip;attribute vec3 sway;attribute vec4 exposures,seat;varying vec3 negativeUV; varying float uniformHem;\n'+s.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 sight=normalize(-(modelViewMatrix*vec4(seat.x,roll.z,seat.y,1.)).xyz);
    vec3 across=mat3(modelViewMatrix)*vec3(exposures.w,0.,-exposures.z);
    vec3 towards=mat3(modelViewMatrix)*vec3(exposures.z,0.,exposures.w);
    float look=dot(towards,sight);
    float heightInFrame=fract((1.-uv.y)*3.);
    float pilot=step(1.5,abs(sway.z));
    uniformHem=pilot*step(1.8,roll.z)*smoothstep(.595,.701,heightInFrame);
    vec2 face=normalize(vec2(dot(across,sight),look)+vec2(.0001));
    // Take a horizontal section through the sitter. The support of its
    // ellipse in the screen tangent gives the span of both exposures.
    vec2 axis=exposures.xy;
    float base=uv.x-axis.x*roll.x;
    vec2 tang=normalize(vec2(face.y,-face.x)*seat.zw);
    float u=dot(tang,axis);
    float a=sign(face.y)*u,b=-sign(face.x)*u;
    float forward=abs(face.y);
    float choose=smoothstep(.516,.636,forward);
    // Pull both views toward the common three-quarter exposure:
    // brow, nearer eye, ear. Don't move the chin separately from the face.
    float headshot=1.-smoothstep(.302,.426,heightInFrame);
    float narrow=1.-b*b;
    float side=sign(face.x*face.y);
    float aim=step(0.,face.y)*(.24+.76*headshot);
    float pivot=1.-smoothstep(.006,.095,abs(forward-.576));
    float matchView=aim*(.51+.49*pivot);
    a+=side*narrow*(.543+.104*b)*matchView*(1.-smoothstep(.605,.997,forward));
    b+=narrow*(.476-.047*b)*matchView*smoothstep(.034,.586,forward);
    a=clamp(a,-.985,.985);b=clamp(b,-.985,.985);
    negativeUV=vec3(base+roll.y+roll.x*b,base+(face.y<0.?2.*roll.y:0.)+roll.x*a,choose);
    float head=sway.x*sway.x*motion;
    transformed.z+=head*sign(sway.z)*(.011*sin(trip*2.26+sway.y)+.013*sin(trip*.98));
    transformed.x+=head*(.017*cos(trip*1.47+sway.y)+.005*sin(trip*7.));
    transformed.y+=head*(.004*cos(trip*2.92+sway.y));`);
  s.fragmentShader='uniform float fade;varying vec3 negativeUV; varying float uniformHem;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    // Through the sash, the profile is paramount; through the windscreen,
    // use the other camera. Blend across a short range of incidence.
    vec4 sideShot=texture2D(map,vec2(negativeUV.x,vMapUv.y));
    vec4 straight=texture2D(map,vec2(negativeUV.y,vMapUv.y));
    vec4 exposure=mix(sideShot,straight,negativeUV.z);
    // The cuffs now reach the two levers, not the lapel.
    exposure.rgb=mix(exposure.rgb,vec3(.013,.023,.042),uniformHem);
    diffuseColor*=exposure;`)
   .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`)
 };
 return (time,heals,eye,reduce)=>{
  if(!motor)visible(map,Math.hypot(eye.x,Math.max(0,Math.abs(tram.position.z-eye.z)-6)));
  clock.value=time;
  motion.value=reduce?0:motor?.166*heals[2]+.326*Math.min(1,car.velocity*.34):.31*heals[2]+.69*Math.min(1,car.velocity*.38)
 }
}
