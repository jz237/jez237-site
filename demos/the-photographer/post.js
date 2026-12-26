import * as T from 'three';
import {smooth} from './grain.js';
import {garment} from './garment.js';
import {texture} from './batch.js';
import {paperShade,clothShade} from './fingertips.js';
import {satchel} from './carrier.js';
import {contacts} from './grounding.js';
import {readTogether} from './reading.js';

// The same impression pinned into the envelope and kept in the album.
// A spine compressed in the middle; the four corners lift off the stack.
function ledger(map){
 const p=[],uv=[],colors=[],indices=[],fold=[],release=[];
 for(let side=0;side<4;side++){
  const n=side<2?44:18,m=side<2?20:10;
  const start=p.length/3;
  for(let j=0;j<=m;j++){
   const v=j/m;
   for(let i=0;i<=n;i++){
    const u=i/n;
    const x=(u-.5)*.432,y=(.5-v)*.346;
    const k=.156-Math.abs(x);
    const crease=.0031*Math.exp(-Math.abs(x)*214);
    const waviness=Math.sin(19*x+4*v)*Math.sin(26*y+3*u+.67);
    const outside=smooth(.126,.175,Math.abs(y));
    const arch=smooth(0,.149,k),sag=1-.35*v;
    const roll=.031*arch*sag-crease+.003*waviness*smooth(0,.061,k);
    const z=-roll+(.004*waviness+.011*u*v)*outside-.0013*side;
    const px=x+side*.00052+y*.0067*side,py=y-.00042*side;
    p.push(px,py,z);
    // Two independent deformations, both zero under the supporting hands.
    fold.push(0,0,arch*(.012-.021*v)+.0056*outside*waviness);
    const fell=smooth(.033,.247,x)*smooth(.23,1,v);
    release.push(-.004*fell,.008*fell,-.061*fell);
    // Narrow advertisements and the edge of the next sheet show through
    // on the reverse. Only the leading leaf has the front-page masthead.
    const back=side%2;
    const s=back?.03+((1-u)*2.94%1)*.291:u;
    const t=back?.556+.37*v:v;
    uv.push((9+1223*s)/1536,1-(9+980*t)/1536);
    const tone=(1-.096*side)*(1-.143*smooth(.023,0,Math.abs(x))-.059*outside
     -.12*smooth(.146,.046,k)*smooth(-.059,.062,k)+.047*waviness*arch);
    colors.push(tone,tone*.996,tone*.954);
    if(i===0||j===0)continue;
    const d=start+j*(n+1)+i,b=d-n-1;
    if(back)indices.push(b-1,b,d-1,d-1,b,d);
    else indices.push(b-1,d-1,b,d-1,d,b)
   }
  }
 }
 const shape=new T.BufferGeometry();
 for(const [name,a,s] of [['position',p,3],['uv',uv,2],['color',colors,3]])
  shape.setAttribute(name,new T.Float32BufferAttribute(a,s));
 shape.setIndex(indices);
 shape.morphTargetsRelative=true;
 shape.morphAttributes.position=[fold,release].map(b=>new T.Float32BufferAttribute(b,3));
 return new T.Mesh(shape,new T.MeshBasicMaterial({map,vertexColors:true}))
}

export async function readers(){
 const [patterns,map]=await Promise.all([
  fetch('edition.json').then(r=>r.json()),texture('scene/edition.webp',false,5)
 ]);
 return async(scene,news,breathe)=>{
  const pair=[];
  for(const spec of patterns){
   pair.push(garment(spec,map));await breathe()
  }
  const root=new T.Group(),page=ledger(news);
  const blouse=clothShade(pair[1].mesh.material,patterns[1]);
  const press=paperShade(page.material);
  root.add(pair[0].mesh,pair[1].mesh,page);
  root.position.set(9.425,.15,-58.115);root.rotation.y=-.825;
  scene.add(root);
  pair[0].mesh.position.x=-.552;
  pair[1].mesh.position.x=.552;pair[1].mesh.rotation.y=Math.PI;
  const bag=satchel(pair[0].pivot.back,map,patterns[0],news);
  const ground=contacts(root,pair,true);
  const marks={x:-.552,counter:.552,z:0},feet={l:{lift:0,x:-.524},r:{lift:0,x:-.552}};
  const p=new T.Vector3();
  let age=0,last=0;
  function update(t,heals,camera,reduce,take){
   const delta=Math.max(t-last,0);last=t;
   if(!reduce)age+=delta*smooth(.025,.93,heals[3]);
   const eye=camera.position;
   p.copy(eye).sub(root.position).applyAxisAngle(T.Object3D.DEFAULT_UP,.825);
   const range=Math.hypot(p.x,p.z);
   root.visible=range<70;
   if(!root.visible)return;
   readTogether(pair,page,take??age);
   press.value=page.morphTargetInfluences[1];
   blouse.value=smooth(.87,.998,pair[1].mesh.morphTargetInfluences[0]);
   bag(range*Math.min(1,camera.fov/63));
   const focus=8.62*Math.min(2.48,63/camera.fov);
   const fades=[];
   for(const player of pair){
    const d=Math.hypot(p.x-player.mesh.position.x,p.z);
    const clear=take!=null||d>.237;
    player.mesh.visible=clear;
    player.resolution(d<focus);
    fades.push(clear?1:0)
   }
   ground(marks,feet,...fades,range<23,range<23)
  }
  return {root,pair,page,update}
 }
}
