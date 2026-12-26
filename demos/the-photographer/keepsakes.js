import * as T from 'three';
import {paint,Batch,mat,particle} from './batch.js';
import {smooth} from './grain.js';
import {contact as selectPrints} from './stockroom.js';
import {weddingBand,trolleyFare} from './metal.js';
import {sitting,leaf,boss,stitch,tucked} from './evidence.js';
import {setting,shades} from './benches.js';
import {clues} from './story.js';

function object(i,map,paper,press){
 const b=new Batch(),root=new T.Group(),{w,h,bed}=sitting[i];
 if(i===0){boss(root,map);stitch(b)}
 if(i===1)leaf(b,paper,'ticket',w,h);
 if(i===2)weddingBand(root,map);
 if(i===3){
  leaf(b,paper,'envelope',w,h);
  tucked(b,press,w,h);
  boss(root,map,true)
 }
 if(i===4)trolleyFare(root,map);
 b.flush(root,false);root.position.y=bed;
 return root
}
// The floor contact darkens the gap under the rolled periphery. It
// belongs below the piece, not to the surface printed on the close-up.
function contact(i,shade){
 const {w,h,bed}=sitting[i];
 const shape=i===2?shade.hoop:i%2?shade.card:shade.coin;
 const face=new T.Mesh(new T.PlaneGeometry(w*1.49,h*1.49),shape);
 face.position.set(w*(i%2?.022:.061),bed+.000136,h*(i%2?.041:.081));
 face.rotation.x=-Math.PI/2;
 return face
}
export function makeKeepsakes(scene,evidence,benches,scraps,news){
 const press=mat(news,{side:T.DoubleSide});
 const paper=mat(evidence,{side:T.DoubleSide});
 const strip=new T.Texture(evidence.image);
 const select=selectPrints(evidence,benches,strip);
 if(select){
  strip.colorSpace=evidence.colorSpace;strip.anisotropy=evidence.anisotropy;
  strip.needsUpdate=true
 }
 const tools=select?mat(strip,{side:T.DoubleSide}):paper;
 const shade=shades();
 const radial=paint(128,128,g=>{
  const v=g.createRadialGradient(64,64,0,64,64,64);
  v.addColorStop(0,'#fffadfc9');v.addColorStop(.12,'#f5d17c72');v.addColorStop(.42,'#ffe4a33b');v.addColorStop(1,'#ffce7700');
  g.fillStyle=v;g.fillRect(0,0,128,128)
 });
 const flare=particle(),pieces=clues.map(({x,z,i})=>{
  const item=object(i,evidence,paper,press),holder=new T.Group(),mark=contact(i,shade);
  const mount=setting(i,benches,paper,scraps,shade,tools);
  holder.add(mount,item,mark);scene.add(holder);
  holder.position.set(x,.1515,z);holder.rotation.y=sitting[i].turn;
  const halo=new T.Mesh(new T.PlaneGeometry(1.13,1.13),new T.MeshBasicMaterial({
    map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  halo.rotation.x=-Math.PI/2;halo.position.y=-.00085;
  if(i===0||i===4){
   halo.scale.x=.68;
   halo.rotation.set(-Math.PI/2,0,-holder.rotation.y);
   halo.position.set(-.185,halo.position.y,0).applyAxisAngle(new T.Vector3(0,1,0),-holder.rotation.y)
  }
  holder.add(halo);
  const embers=new T.BufferGeometry(),p=[];
  for(let j=0;j<33;j++)p.push(Math.cos(j*37.8)*.21,(j/32)**1.4*.57+.04,Math.sin(j*8.67)*.19);
  embers.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const gold=new T.Points(embers,new T.PointsMaterial({map:flare,color:0xffde95,size:.053,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false}));
  holder.add(gold);
  return {holder,halo,gold,item,mount,mark}
 });
 return {pieces,update(t,h,reduce,eye){
  const tm=reduce?0:t;
  pieces.forEach(({holder,halo,gold,item,mount,mark},i)=>{
   const d=eye.distanceTo(holder.position),present=h[i]<.15;
   holder.visible=d<26;
   if(!holder.visible)return;
   mount.visible=d<10;
   if(mount.visible)select?.(i);
   item.visible=mark.visible=present&&d<9.5;
   const lights=smooth(.94,2.02,d)*(1-smooth(21,26,d));
   halo.visible=gold.visible=present&&lights>.001;
   if(!present)return;
   const pulse=Math.sin(tm*2.6+i*3);
   halo.material.opacity=lights*(.46+.16*pulse)*(1-h[i]);
   gold.position.y=.064*pulse;gold.rotation.y=tm*.67+i;
   gold.material.opacity=lights*(.81+.19*pulse);
   const lift=smooth(0,.15,h[i]);
   item.position.y=sitting[i].bed+lift*.38;item.rotation.x=lift*1.4;
   item.scale.setScalar(1-lift);mark.scale.setScalar(1-lift)
  })
 }};
}
