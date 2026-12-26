import * as T from 'three';
import {terminus} from './cracks.js';
import {Batch,vec} from './batch.js';
import {runs,aperture} from './focal.js';

export const railSpan=9;
const bolt=new T.CylinderGeometry(1,1,1,6);
const plate=new T.BoxGeometry();
export function rails(stem,side){
 const x=.76*side,z=terminus(x);
 // The old granite bedding comes to pieces slightly before the rails do.
 function bed(offset,width,height,end,paint){
  const len=69.5-end;
  stem.add(plate,x+side*offset,height-.007,(69.5+end)*.5,len,.014,width,paint,null,
   [0,Math.PI/2,0],[.71,.031,len*1.07,.108])
 }
 bed(0,.21,.009,z+.39,0x655753);
 bed(.019,.055,.011,z+.51,0x47393b);
}
// The shop reflections and wide-angle views never need every hex nut.
// Index each pair of chairs by station once; a lens selects a contiguous run.
export function fastenings(root,stem){
 const nuts=new Batch(stem.flat);
 const rows=[];
 for(let t=-87;t<=27;t+=3){
  const splice=t%railSpan===0;
  const start=nuts.parts.get(nuts.flat)?.ix.length||0;
  for(const side of [-1,1]){
   const x=.76*side;
   if(t<terminus(x)+.65)continue;
   for(const s of [-1,1]){
    const u=x+s*side*(s===1?.098:.089);
    stem.add(plate,u,.0095,t,.063,.019,splice?.162:.101,0xb6b4a7,null,null,[.74+.21*s,.024,.084,.145]);
    for(const q of splice?[-.044,.044]:[0]){
     const roll=(t*.626+side+q*13)*s;
     nuts.add(bolt,u,.021,t+q,.019,.005,.019,0x85817d,null,[0,roll,0],[.3,.031,.08,.112]);
     nuts.add(bolt,u,.028,t+q,.014,.011,.014,0xccb699,null,[0,roll-.104,0],[.1+.032*s,.235,.04,.123]);
    }
   }
  }
  const end=nuts.parts.get(nuts.flat)?.ix.length||0;
  if(end>start)rows.push({t,start,end})
 }
 const group=nuts.flush(root,false);
 group.name='Market Street • rail bolts';
 const mesh=group.children[0];
 mesh.onBeforeRender=(renderer,scene,cam)=>{
  const z=cam.position.z;
  const r=cam.layers.isEnabled(6)?0:Math.min(35,8.68/Math.tan(cam.fov*Math.PI/360));
  let lo=Infinity,hi=0;
  for(const {t,start,end} of rows)if(Math.abs(t-z)<r){lo=Math.min(lo,start);hi=end}
  mesh.geometry.setDrawRange(hi?lo:0,hi?hi-lo:0)
 }
}
export function billets(map){
 const b=new Batch(new T.MeshPhongMaterial({
  map,vertexColors:true,specular:0x555352,shininess:26
 }));
 b.skim=[];scuff(b.flat);
 return b
}
export function ironwork(batch,root,label){
 const group=batch.flush(root,false);
 group.name='City Hall • '+label;
 const mesh=group.children[0],g=mesh.geometry;
 runs(g,Array.from(g.index.array),batch.skim);
 aperture(mesh,9.7)
}
// Cross section, millimetres clockwise from the inner shoulder.
// Second lip takes the wheel flange. Index 0 oxide, 1 tread, 2 fresh break.
const section=[
 [-68,29],[-66,35,1],[-62,38,1],[-54,39,1],[-24,38,1],[-9,36,1],
 [-5,33,1],[-3,29,1],[-3,-3],[1,-8],[39,-8],[44,-5],[52,25],
 [56,29,1],[67,30,1],[76,27],[79,20],[78,-17],[72,-21],
 [-2,-29],[-8,-33],[-9,-86],[-5,-91],[44,-101],[48,-105],
 [48,-114],[-96,-114],[-96,-105],[-92,-101],[-38,-91],[-33,-86],
 [-33,-32],[-38,-25],[-62,-16],[-68,-9]
];
const up=vec(0,1,0);
const stops=[0,.85,1.5,1.81,1.95,2.04,2.13,2.22,2.3];
const cuts=T.ShapeUtils.triangulateShape(section.map(([x,y])=>new T.Vector2(x,y)),[]);
function sweep(b,curve,side,far=false,straight=0){
 const len=curve.getLength(),sign=far?-1:1,hand=side*sign;
 const p=[],uv=[],shade=[],idx=[],N=section.length;
 const offset=(side<0?.18:1.396)+(far?.119:0);
 const rings=[];
 const steps=far?25:27;
 const stations=far?[0]:stops.slice();
 const first=stations.at(-1);
 for(let i=1;i<=steps;i++)stations.push(first+(len-.024-first)*i/steps);
 stations.push(len-.006,len);
 if(straight)stations.splice(0,stations.length,-straight,0);
 const count=stations.length;
 for(let j=0;j<count;j++){
  const s=stations[j],d=len-s;
  const axis=straight?vec(0,0,-sign):curve.getTangentAt(s/len);
  const center=straight?curve.getPointAt(0).addScaledVector(axis,s):curve.getPointAt(s/len);
  const across=vec().crossVectors(axis,up).normalize().multiplyScalar(sign);
  const sky=vec().crossVectors(across,axis).multiplyScalar(sign);
  // Twist is confined to unsupported steel.
  const twist=.104*side*Math.max(0,1-d/.61)**2;
  across.applyAxisAngle(axis,twist);sky.applyAxisAngle(axis,twist);
  const row=section.map(([x,y],k)=>{
   const fault=.0105*Math.sin(x*1.124+y*3.777+offset)+.006*Math.cos(y*2.26+x*.129)
    +.074*side*x*.001+.17*y*.001;
   const advance=fault*Math.max(0,1-d/.064);
   return center.clone().addScaledVector(across,x*.001*side)
    .addScaledVector(sky,y*.001).addScaledVector(axis,advance);
  });
  rings.push(row)
 }
 const tri=(a,c,d)=>{if(hand>0)idx.push(a,c,d);else idx.push(a,d,c)};
 const put=(v,x,y,c)=>{p.push(v.x,v.y,v.z);uv.push(x,y);shade.push(c)};
 for(let i=0;i<N;i++){
  const [x,y,bright]=section[i],h=(i+1)%N,[tx,ty]=section[h];
  const polished=!!bright;
  const wear=Math.hypot(x-tx,y-ty);
  const val=polished?[.62,1.18,1.44,1.04,.892,.85,.74,.65,.539,.63,.78,.89,.877][i-1]||.789:
   [.21,.18,.15,.19,.47][i-8]||((i===18||i===31)?.51:.81);
  const vv=polished?.256+.101*((x+68)/148):.019+.051*(.5+.5*Math.sin(i*7.82));
  for(let j=0;j<count;j++){
   const t=offset+stations[j]*(polished?.79:1.53);
   const l=val*(straight?1:j===count-1?1.57:j===count-2?1.07:1);
   const base=shade.length;
   put(rings[j][i],t,vv,l);
   put(rings[j][h],t,vv+Math.min(.119,wear*(polished?.00168:.00124)),l);
   if(j+1<count){
    tri(base,base+1,base+2);tri(base+2,base+1,base+3)
   }
  }
 }
 // Each chip has its own plane: keep the freshly broken face sharp.
 const tip=rings.at(-1);
 if(!straight)for(const [a,c,d] of cuts){
  const k=shade.length,lum=.77+.26*Math.sin(a*17);
  for(const i of [a,c,d]){
   const [x,y]=section[i];
   put(tip[i],(x+106)*.002+offset,.131+y*.001,lum)
  }
  tri(k,k+2,k+1)
 }
 if(b.skim){
  // Coarser strips connect the same vertices, including the sheared tip.
  // Flush() adds every part at the current end of the common vertex buffer.
  const first=(b.parts.get(b.flat)?.p.length||0)/3;
  for(let i=0;i<N;i++){
   if(straight&&i>=17)break;
   const base=first+i*count*2;
   const strand=(a,c,d)=>{if(hand>0)b.skim.push(a,c,d);else b.skim.push(a,d,c)};
   for(let j=0;j<count-1;j+=5){
    const a=base+2*j,c=base+2*Math.min(count-1,j+5);
    strand(a,a+1,c);strand(c,a+1,c+1)
   }
  }
  if(!straight)for(const j of idx.slice(-3*cuts.length))b.skim.push(j+first)
 }
 const g=new T.BufferGeometry();
 for(const [attr,arr,n] of [['position',p,3],['uv',uv,2],['dye',shade,1]])
  g.setAttribute(attr,new T.Float32BufferAttribute(arr,n));
 g.setIndex(idx);g.computeVertexNormals();
 b.add(g,0,0,0,1,1,1,0xfff3e7)
}
export function curl(b,stem,side){
 const x=.76*side,z=terminus(x);
 const rise=side<0?[[.47,.012],[.26,.044],[.1,.118],[-.07,.16],[-.25,.222],
  [-.38,.298],[-.57,.431],[-.78,.493]]:
  [[.47,.01],[.23,.047],[.06,.107],[-.1,.102],[-.27,.052],[-.47,-.105],[-.68,-.345],[-.83,-.44]];
 const run=[[2.71,0],[1.5,0],[.71,0],...rise].map(([s,h])=>{
  const shift=Math.max(0,.056-s);
  return vec(x-side*shift*shift*.087,h,z+s)
 });
 const curve=new T.CatmullRomCurve3(run);
 sweep(b,curve,side);sweep(stem,curve,side,false,69.5-(z+2.71))
}
export function returnRail(b,side,points){
 const curve=new T.CatmullRomCurve3(points.map(({x,y,z})=>vec(x,y,z)));
 sweep(b,curve,side,true);sweep(b,curve,side,true,56.68)
}

// A saw cut is dark across both crowns, not a raised black tie. Fade out
// below a pixel; placing boxes here flickers in the long view from the camera.
function scuff(m){
 m.onBeforeCompile=s=>{
  const carry='varying vec3 girder;\n';
  s.vertexShader=carry+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n girder=position;');
  s.fragmentShader=carry+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float sx=abs(girder.x)-.76;
   float stepZ=fwidth(girder.z)+.00002;
   float seam=mod(girder.z+4.5,9.)-4.5;
   float joint=(1.-smoothstep(.007,.071,stepZ))*step(-82.92,girder.z)*step(girder.z,27.2);
   float load=1.-smoothstep(.0019,.0056,abs(seam));
   float rim=1.-smoothstep(.0008,.0024,abs(seam-.0065));
   float cut=joint*step(-.0681,sx)*step(sx,.0791);
   diffuseColor.rgb*=1.+cut*(rim*.48-load*.965);
   float tie=abs(mod(girder.z+1.5,3.)-1.5);
   float head=length(vec2(sx-(sx<0.?-.089:.098),tie-(abs(seam)<.14?.044:0.)));
   float oxide=1.-smoothstep(.014,.031,head);
   float stain=joint*(1.-smoothstep(.011,.09,abs(seam)));
   float groove=(1.-smoothstep(-.006,.018,girder.y));
   diffuseColor.rgb*=1.-vec3(.17,.24,.33)*stain-vec3(.4,.46,.55)*oxide*(1.-smoothstep(.019,.026,girder.y));
   diffuseColor.rgb*=1.-.37*groove;
  `).replace('#include <specularmap_fragment>',
   '#include <specularmap_fragment>\n specularStrength*=mix(.085,1.,smoothstep(.016,.032,girder.y))*(1.-cut*load);');
 }
}
