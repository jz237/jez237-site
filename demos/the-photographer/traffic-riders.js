import * as T from 'three';
import {Batch,texture,basic,vec} from './batch.js';
import {petals,stem} from './carnations.js';
import {occupants} from './saloon.js';
import {visible} from './stockroom.js';
import {hold} from './grip.js';
import {winder} from './winder.js';
import {luminous} from './meter.js';
import {gloves,trim,pleat} from './posy.js';

const {sin,cos,PI}=Math;
// The shoulder is set into the sleeve on the original portrait. The elbow
// and the hand are not on the same layer. In a cab the forearm sweeps
// up to the steering wheel, leaving daylight between arm and waist.
function sleeve(b,side,person,wrist,cloth,elbow){
 const turn=(a,h,z)=>vec(.32+a*side,h,z);
 const guard=person===2;
 const control=guard?[
  vec(-.29+side*.102,1.106,-.804),vec(-.291+side*.136,1.139,-.781+side*.028),
  vec(-.28+side*.158,1.098,-.756+side*.028),
  vec(-.282+side*.175,1.039,-.74+side*.027),
  vec(...elbow),vec(-.278+side*.137,.976,-.674),wrist
 ]:[
  turn(.12,1.147,-.041),turn(.158,1.18,-.03),
  turn(.181,1.155,-.005),turn(.196,1.073,.032),
  turn(.195,1.038,.059),turn(.188,1.036,.092),
  turn(.174,1.08,.161),wrist
 ];
 const path=new T.CatmullRomCurve3(control);
 const p=[],uv=[],dye=[],index=[];
 const rs=guard?[.032,.048,.053,.057,.061,.059,.05,.046,.045,.042,.047,.052,.047,.046,.047,.049,.044]:person?[.027,.058,.061,.054,.053,.043,.041,.04,.042,.038,.036,.032,.032,.029,.026,.032,.023]:
  [.031,.062,.068,.059,.057,.047,.044,.043,.045,.042,.041,.039,.036,.032,.029,.026,.025];
 const along=32,n=16;
 for(let j=0;j<=along;j++){
  const k=j/along,a=path.getPoint(k),t=path.getTangent(k);
  const normal=t.clone().cross(vec(1,0,0)).normalize();
  const run=t.clone().cross(normal).normalize();
  const dot=Math.floor(j*.5);
  const r=(j%2?(rs[dot]+rs[dot+1])*.5:rs[dot])*(1+.013*Math.sin(j*5.3));
  for(let l=0;l<=n;l++){
   const phi=l*2*PI/n,wobble=1+(guard||k<.75?.043:.008)*sin(phi*4+j*1.24);
   const v=a.clone().addScaledVector(normal,r*cos(phi)*wobble).addScaledVector(run,r*sin(phi));
   p.push(v.x,v.y,v.z);
   const h=guard?k:person?k*.899:k<.71?k*.857:.61+(k-.71)*.951;
   const wrap=guard?.875+.119*cos(phi):.892+.078*cos(phi);
   uv.push(wrap,1-(person*576+8+560*h)/1728);
   const sky=(normal.y*cos(phi)+run.y*sin(phi))*.28;
   const outside=(normal.x*cos(phi)+run.x*sin(phi))*side;
   dye.push(.599+sky+.103*outside+.029*sin(j*2.4+phi*2.1));
   if(j&&l){
    const u=j*(n+1)+l,v=u-n-1;
    index.push(v-1,v,u,v-1,u,u-1)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('dye',new T.Float32BufferAttribute(dye,1));g.setIndex(index);
 g.computeVertexNormals();
 b.add(g,0,0,0,1,1,1,0xf9efea,cloth);
 return {p,uv,dye,path,rs}
}

function driver(b,person,cloth,fade){
 let watch;
 for(const side of [-1,1]){
  const a=side===1?.463:.32;
  const origin=vec(.32+side*.149*cos(a),1.115+.11*sin(a),.262+.089*sin(a));
  const ray=vec(side*cos(a),.776*sin(a),.63*sin(a));
  const tan=vec(-side*sin(a),.776*cos(a),.63*cos(a));
  const norm=vec(0,.63,-.776);
  const at=(u,v,d)=>origin.clone().addScaledVector(ray,u).addScaledVector(tan,v).addScaledVector(norm,d);
  const wrist=at(.018,-.065,.044);
  const end=sleeve(b,side,person,wrist,cloth);
  hold(b,side,person,at,end,cloth);
  if(!person&&side===1){
   watch=winder(b,end,m=>fading(m,fade));
  }
 }
 return watch
}

// The guest carries flowers from the stand at the street clock.
function parcel(b,fade,print){
 const paper=fading(petals(print),fade);
 const base=vec(-.278,1.071,-.636);
 const wrap=new T.CylinderGeometry(.086,.026,.175,39,6,true);
 const p=wrap.attributes.position,ink=[];
 for(let j=0;j<p.count;j++){
  const rim=1.-Math.floor(j/40)/6,phi=(j%40)*2*PI/39;
  const fold=pleat(phi,rim)-1;
  p.setXYZ(j,p.getX(j)*(1+fold)+.021*rim,
   p.getY(j)+(.019*sin(3*phi)+.011*cos(2*phi)-.018*cos(phi))*rim**4,
   p.getZ(j)*(1+fold)+.017*rim);
  ink.push(.873+2.4*fold-.128*rim)
 }
 wrap.setAttribute('dye',new T.Float32BufferAttribute(ink,1));wrap.computeVertexNormals();
 const stock=fading(new T.MeshPhongMaterial({map:print,side:T.DoubleSide,vertexColors:true,shininess:6,specular:0x120b09}),fade);
 b.add(wrap,...base.toArray(),1,1,1,0xffe4c4,stock,null,[.01,.012,.98,.474]);
 for(let j=0;j<11;j++){
  const a=j*2.399,r=.0215*Math.sqrt(j);
  const x=base.x+.019+r*cos(a),y=base.y+.139-r*.535+.008*cos(a),z=base.z+.022+r*sin(a);
  const c=[0xffece2,0xff7069,0xfff3e8,0xd93b50,0xffa79f][j%5];
  stem(b,[base.x,1.017,base.z],[x,y,z],.026+(j%3)*.00278,c,a,3+j%2,paper)
 }
 trim(b,m=>fading(m,fade));
}
function fading(m,fade){
 const apply=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+' car glass';
 m.onBeforeCompile=s=>{
  apply.call(m,s);
  if(m.isMeshPhongMaterial)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 nw=inverseTransformDirection(normal,viewMatrix);
   vec3 eye=normalize(vViewPosition);
   float knuckle=pow(clamp(dot(nw,normalize(vec3(.23,.7,.69))),.0,1.),3.);
   float glow=pow(clamp(1.-abs(dot(normal,eye)),.0,1.),2.);
   float sky=.52+.48*nw.y;
   vec3 c=diffuseColor.rgb;
   outgoingLight=outgoingLight*.312+c*(.253+.51*sky*sky+.344*knuckle)+
     (glow*.091+.056*knuckle)*vec3(.98,.823,.625);
   #include <opaque_fragment>`);
  s.uniforms.fade=fade;
  s.fragmentShader='uniform float fade;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`)
 };
 return m
}

export async function motorists(){
 const [map,forms,print]=await Promise.all([
  texture('scene/riders.webp',false,5),
  fetch('seats.json').then(r=>{if(!r.ok)throw Error('Missing car profiles');return r.json()}),
  texture('scene/posy.webp',false,4)
 ]);
 return cars=>{
  const journeys=[];
  for(const [n,v] of cars.filter(v=>v.userData.moving).entries()){
   const positions=[[.32,.732,-.068,1,n]];
   if(!n)positions.push([-.291,.743,-.809,1,2]);
   const tick=occupants(v,map,forms,positions,true);
   const fade=v.userData.fade,lit=fading(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:6,specular:0x19110c}),fade);
   const cloth=fading(basic(map,{side:T.DoubleSide}),fade);
   const b=new Batch(lit);
   const watch=driver(b,n,cloth,fade);laps(b,n);
   if(!n){laps(b,2);parcel(b,fade,print);cradle(b,cloth);luminous(b,m=>fading(m,fade))}
   const small=b.flush(v,false);
   if(watch)small.add(watch.parts);
   const needle=new T.Mesh(new T.BoxGeometry(.0034,.034,.002),
    fading(new T.MeshBasicMaterial({color:0xeb4f2d}),fade));
   needle.position.set(.458,1.106,.448);small.add(needle);
   small.userData.section=(near,age)=>{
    small.visible=near;
    if(!near)return;
    const mph=Math.abs(v.userData.velocity||0)*2.23694;
    needle.position.x=.458-.00276*mph;
    watch?.tick(age)
   };
   journeys.push({v,tick})
  }
  return (t,heals,eye,reduce)=>{
   let d=Infinity;
   for(const {v,tick} of journeys){
    d=Math.min(d,Math.hypot(eye.x-v.position.x,eye.z-v.position.z));
    tick(t,heals,eye,reduce)
   }
   visible(map,d);
   const cab=journeys[0].v.position;
   visible(print,Math.hypot(eye.x-cab.x,eye.z-cab.z+.8))
  }
 }
}

function laps(b,n){
 const guest=n===2;
 const x=guest?-.28:.32,z=guest?-.808:-.069;
 const fabric=[0x212331,0x532d1d,0x9984aa][n];
 const knee=new T.SphereGeometry(1,12,7);
 for(const side of [-1,1]){
  const a=x+.083*side,k=a+.013*side,f=guest?.319:.382;
  b.add(knee,a,.805,z+.144,.095,.093,.224,fabric,null,[-.11,0,0]);
  b.rod([a,.824,z+.118],[k,.844,z+f],.0804,fabric,null,11);
  b.add(knee,k,.841,z+f,.085,.081,.074,fabric);
  b.rod([k,.827,z+f],[k+.014*side,.553,z+f+.068],.063,fabric,null,9)
 }
 if(n)b.add(knee,x,.776,z+.229,.181,.129,.221,fabric)
}
function cradle(b,cloth){
 gloves(b,(s,cuff,elbow)=>sleeve(b,s,2,cuff,cloth,elbow))
}
