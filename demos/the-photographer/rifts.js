import * as T from 'three';
import {random,smooth} from './grain.js';
import {mat} from './batch.js';
import {visible} from './stockroom.js';
import {farStreet,cutFace} from './far-bank.js';
import {tow} from './tow.js';
import {faults,scar,breach,downStreet} from './cracks.js';
export {scar,breach};
const sin=Math.sin,pigments=new Map();
// Each slice is a cut through the same photographic board. Use an
// elevation projection for the plies so they don't bunch at the tip.
const thread=(x,h,i)=>.515+.464*Math.max(.018,Math.min(.988,
 .765+h*1.077+.038*sin(x*3.064+i)+.013*sin(14.67*x+h*6.82)));
const warp=x=>x*.814+.016*sin(x*7.49);
function crest(x,i,side){
 if(i===5){
  const roll=.496+.148*sin(x*1.78+.3)+.092*sin(x*3.972)+.081*sin(x*9.731);
  const tuft=.0041*sin(13.51*x+.2)+.0023*sin(41*x)+.0024*sin(25*x);
  const depth=.882+.152*sin(2.21*x+.05)+.219*sin(x*4.639);
  return {roll,tuft,depth}
 }
 const a=x*2.6+i*19+side*6.1;
 const roll=.85+.25*sin(a*1.3)+.149*sin(a*3.15)+.122*sin(a*7.2);
 const tuft=.014*sin(a*7.91)+.008*sin(a*16.4);
 const depth=1+.176*sin(a*.86)+.124*sin(a*2.75);
 return {roll,tuft,depth}
}
// Ribbons share their edge points, including the front wall, pulp strata and skyward curls.
class Ribbons{
 constructor(scene,m){
  this.coarse=[];this.scene=scene;this.material=m;this.p=[];this.col=[];this.uv=[];this.index=[];this.warp=Array.from({length:5},()=>[]);this.prev=new Float32Array(5).fill(-1);
 }
 addEdge(p){
  const {x,y,z,dy=0,dz=0,k,u=x/3.7,v=-z/3.7,c='#ffffff'}=p;
  const j=this.p.length;
  if(k===5)this.p.push(x,y+dy,z+dz);
  else this.p.push(x,y,z);
  this.uv.push(u,v);
  const shade=pigments.get(c)||new T.Color(c);
  if(!pigments.has(c))pigments.set(c,shade);
  const light=p.light??1;
  this.col.push(shade.r*light,shade.g*light,shade.b*light);
  if(k!==5&&(dy||dz))this.warp[k].push(j,y,z,dy,dz);
 }
 strip(a,b){
  const start=this.p.length/3;
  for(let j=0;j<a.length;j++){
   this.addEdge(a[j]);this.addEdge(b[j]);
   const i=start+j*2;if(j>0)this.index.push(i-2,i,i-1,i-1,i,i+1)
  }
 }
 shell(rows,n){
  // At distance retain an unbroken outline and four main strata. Reuse
  // the same tips as the near version; no duplicate position buffers.
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j];
   for(let k=0;k<n-1;k++){
    const r=a+k*2,t=b+k*2;
    this.coarse.push(r,r+2,t,t,r+2,t+2)
   }
  }
 }
 focus(near){
  if(!this.reduced)return;
  const wanted=near?this.full:this.reduced;
  if(this.geo.index!==wanted)this.geo.setIndex(wanted)
 }
 finish(shadow=true){
  const g=this.geo=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
  if(this.coarse.length){
   g.setIndex(this.coarse);this.reduced=g.index;this.coarse=null
  }
  g.setIndex(this.index);this.full=g.index;
  if(!this.material.isMeshBasicMaterial)g.computeVertexNormals();
  g.computeBoundingSphere();g.boundingSphere.radius+=3;
  this.warp=this.warp.map(arr=>Float32Array.from(arr));
  this.material.side=T.DoubleSide;
  const mesh=this.mesh=new T.Mesh(g,this.material);mesh.receiveShadow=shadow;
  this.scene.add(mesh);this.p=this.uv=this.col=this.index=null;
 }
 update(heals){
  const p=this.geo.attributes.position;
  for(let k=0;k<5;k++){
   if(heals[k]===this.prev[k])continue;
   this.prev[k]=heals[k];
   const f=1-heals[k],arr=this.warp[k];if(!arr.length)continue;
   for(let i=0;i<arr.length;i+=5){
    const j=arr[i];p.array[j+1]=arr[i+1]+arr[i+3]*f;p.array[j+2]=arr[i+2]+arr[i+4]*f;
   }
   p.needsUpdate=true;
  }
 }
}
function strip(scene,sheet,banks,a,b,level,scale,returnX=0){
 const dx=b-a,steps=Math.ceil(dx*22);
 const xs=Array.from({length:steps+1},(_,j)=>a+dx*j/steps);
 // Run the last flagstones under the recessed thresholds. Preserve every
 // existing cut station, then continue the gouges into the setback too.
 if(returnX<0)xs.unshift(returnX,(returnX+a)/2);
 if(returnX>0)xs.push(b+.045,b+.09,b+.135,b+.18,returnX);
 const n=xs.length-1;
 const edge=(x,z,dz=0,k=0)=>({x,y:level,z,dz,k,u:x/scale,v:-z/scale});
 let back=xs.map(x=>edge(x,70));
 for(const i of downStreet){
  const wave=xs.map(x=>scar(i,x));
  // The paving is still ink at the crest: bend the printed surface
  // itself until the last white fibers break through. All strips can
  // relax to the same original plane without changing their UV scale.
  const bank=side=>wave.map(({z,w,k},j)=>{
   const x=xs[j],f=smooth(.006,.276,w);
   return edge(x,z+side*.429*f*crest(x,i,side).depth,w*side,k)
  });
  const near=bank(1),far=bank(-1);
  sheet.strip(back,near);
  // Keep one unworn point at the tip, but build nothing under intact paper.
  const first=wave.findIndex(q=>q.w>.0001);
  if(first<0){back=far;continue}
  let end=n;while(end>first&&wave[end].w<=.0001)end--;
  const from=Math.max(0,first-1),cut=wave.slice(from,end+2);
  const pulp=banks[i];
  for(const side of i===5?[1]:[-1,1]){
   let top=(side>0?near:far).slice(from,end+2);
   for(const [dist,lift] of [[.253,.009],[.107,.047],[.042,.104],[.016,.144]]){
    const row=cut.map(({z,w,k},j)=>{
     const x=xs[from+j],f=smooth(.006,.276,w);
     const {roll,tuft,depth}=crest(x,i,side);
     const a=edge(x,z+side*(dist-.016)*f*depth,(w+.016*f*depth)*side,k);
     a.dy=f*lift*(roll+tuft*6);
     return a
    });
    if(side>0)sheet.strip(top,row);else sheet.strip(row,top);
    top=row
   }
   const nodes=cut.map(({z,w,k},j)=>{
    const x=xs[from+j],f=smooth(.006,.276,w);
    const {roll,tuft,depth}=crest(x,i,side);
    const base=level-.019;
    return (h,d,col,v)=>({
     x,y:base,z,k,dy:(.019+(h>0?h*roll:h)+tuft*Math.exp(-Math.abs(h)*5))*f,
     dz:(w+d*f*depth+tuft*f*.66)*side,u:warp(x),v:thread(x,h,i),c:col
    })
   });
   const rows=[pulp.p.length/3];let layer=0;
   const stock=i===5?['#e3e2dd','#fffefa','#faf1e7','#b3a390','#e9e4d4','#cdbfae',
    '#938575','#e2d1b8','#d5c1a8','#897061','#736051','#917f71','#6d554c','#47392f',
    '#342820','#241e18','#18120f','#100c09','#030302']:null;
   let prev=top.map(p=>({...p,u:warp(p.x),v:thread(p.x,.144,i),c:stock?'#a7a7a1':'#cab48c'}));
   for(const [h,d,c,v] of [[.148,.013,'#f7ead1',.87],[.164,-.008,'#fffced',.828],
    [.143,-.034,'#fff1cf',.795],[.12,-.025,'#9c6a43',.749],
    [.099,-.033,'#efe1c8',.70],[.028,.015,'#c39568',.62],[-.039,.024,'#876347',.57],
    [-.084,-.018,'#cea47e',.51],[-.114,-.011,'#f0cb9d',.486],
    [-.164,.017,'#956337',.43],[-.213,.051,'#77452b',.36],[-.268,.031,'#bc9166',.30],
    [-.308,.02,'#815535',.28],[-.373,.061,'#684937',.216],[-.46,.116,'#583b26',.13],
    [-.56,.098,'#4c3126',.078],[-.73,.121,'#422a1c',-.025],
    [-1.38,.17,'#1d120b',-.23],[-5.9,.27,'#020201',-1.1]]){
    if([0,2,7,10,14,18].includes(layer))rows.push(pulp.p.length/3+1);
    layer++;
    const next=nodes.map(make=>make(h,d,stock?stock[layer-1]:c,v));pulp.strip(prev,next);prev=next;
   }
   pulp.shell(rows,cut.length);
   whiskers(pulp,nodes,cut,side,i);
   tow(pulp,cut.map(({w,z,k},j)=>({x:xs[from+j],z,k,w,y:level})),side,i);
   // At a curb the paper steps down; keep a layered wall across that step.
   for(const j of [0,nodes.length-1]){
    if(Math.abs(xs[from+j])<9)continue;
    const edge=nodes[j],center={x:xs[from+j],z:cut[j].z,k:cut[j].k};
    const wall=[],lip=[];
    for(const [h,c] of [[0,'#665344'],[-.11,'#48311f'],[-.52,'#271910'],[-1.3,'#080605'],[-6,'#040302']]){
     const a=edge(h,-.033,c,h);
     wall.push({...a,y:level+h-.025,dy:0,dz:(cut[j].w+.52)*side});
     lip.push({...center,y:level+h-.025,c,u:a.u+1,v:h});
    }
    pulp.strip(wall,lip)
   }
  }
  back=far;
 }
}
export function makeRifts(scene,roadMat,walkMat,cotton,stockEdge){
 const ground=new Ribbons(scene,roadMat),walk=new Ribbons(scene,walkMat);
 const layers=new T.MeshBasicMaterial({map:cotton,vertexColors:true});
 const rag=new T.MeshBasicMaterial({map:stockEdge,vertexColors:true,fog:false});
 const pulp=Array.from({length:faults.length},(_,i)=>new Ribbons(scene,i===5?rag:layers));
 const curb=new Ribbons(scene,mat(null));
 // The void must be opaque even at oblique angles along a torn kerb.
 const voidFloor=new T.Mesh(new T.PlaneGeometry(62,159),
  new T.MeshBasicMaterial({color:0x030201,fog:false}));
 voidFloor.rotation.x=-Math.PI/2;voidFloor.position.set(0,-4.85,-40);
 scene.add(voidFloor);
 for(const side of [-1,1]){
  const wall=new T.Mesh(new T.PlaneGeometry(138,6),new T.MeshBasicMaterial({color:0x0e0a07,fog:false,side:T.DoubleSide}));
  wall.position.set(side*11.53,-2.87,-38);wall.rotation.y=Math.PI*.5;scene.add(wall)
 }
 strip(scene,ground,pulp,-6.5,6.5,.001,1.94);
 strip(scene,walk,pulp,-11.54,-6.5,.15,3.15,-11.64); // Palace front at −11.608
 strip(scene,walk,pulp,6.5,11.54,.15,3.15,11.765); // Post office at +11.718
 for(const x of [-6.5,6.5]){
  let back={x,z:70};
  function wall(a,b){
   curb.strip([{...a,y:.15,c:'#bcb2a0'},{...b,y:.15,c:'#bcb2a0'}],
              [{...a,y:0,c:'#433e34'},{...b,y:0,c:'#433e34'}])
  }
  for(const i of downStreet){
   const {z,w,k}=scar(i,x);wall(back,{x,z,k,dz:w});back={x,z,k,dz:-w}
  }
 }
 const cliff=new Ribbons(scene,rag),fringe=new Ribbons(scene,rag);
 const roadTail=new Ribbons(scene,roadMat),walkTail=new Ribbons(scene,walkMat);
 farStreet(roadTail,walkTail,curb,scene,stockEdge);
 roadTail.finish();walkTail.finish();
 cutFace(cliff,fringe);
 // Original fibre and emulsion occupy the top 896 rows of the joint sheet.
 // Rebase the fracture only. Paving on both banks uses independent mapping.
 for(const part of [cliff,fringe,pulp[5]]){
  for(let i=1;i<part.uv.length;i+=2){
   part.uv[i]=(640+896*Math.max(.01,Math.min(.99,part.uv[i])))/1536;
  }
 }
 cliff.finish(false);fringe.finish(false);
 cliff.mesh.name='City Hall • torn plies';fringe.mesh.name='City Hall • lifted fibres';
 const ribbons=[ground,walk,curb,...pulp];
 const clip=new T.Frustum(),vp=new T.Matrix4();
 const end=[pulp[5],roadTail,walkTail,cliff,fringe];
 const heals=new Float32Array(5).fill(1);
 for(const piece of ribbons){
  piece.finish();
  // Every moving point follows a line segment between the damaged
  // surface and the flattened print. Keep both ends inside the test.
  const p=piece.geo.attributes.position;
  const swept=new T.Box3().setFromBufferAttribute(p);
  piece.update([0,0,0,0,0]);
  piece.mesh.userData.sweep=swept.union(new T.Box3().setFromBufferAttribute(p))
 }
 ground.mesh.name='Setts under the tracks';walk.mesh.name='Sidewalk flags';
 for(const [i,bank] of pulp.entries())bank.mesh.name='Paper • '+(i===5?'terminal edge':'tear '+i);
 // A sphere around the broad cut reaches 16 m up the track.
 // The exact static boxes exclude the whole back bank on the return.
 for(const part of end)part.geo.computeBoundingBox();
 return {lens(camera){
  const radius=14.9/Math.tan(camera.fov*Math.PI/360);
  const close=90+camera.position.z < radius*1.54;
  cliff.focus(close);roadTail.focus(close);walkTail.focus(close);
  clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const part of end){
   part.mesh.visible=(part!==fringe||close)&&clip.intersectsBox(part.geo.boundingBox)
  }
  let scan=Infinity;
  for(let i=0;i<faults.length;i++){
   const dist=Math.abs(camera.position.z-faults[i][0]);
   pulp[i].focus(dist<radius+2.8);
   if(i!==5&&pulp[i].mesh.visible)scan=Math.min(scan,dist)
  }
  visible(cotton,scan);
  visible(stockEdge,end.some(e=>e.mesh.visible)?Math.abs(camera.position.z+85):Infinity)
 },update(h){
  let changed=false;
  for(let j=0;j<5;j++)if(heals[j]!==h[j])changed=true;
  if(!changed)return;
  heals.set(h);
  for(const piece of ribbons)piece.update(h);
  for(let i=0;i<faults.length;i++)pulp[i].mesh.visible=i===5||h[faults[i][2]]<1;
 },open:(x,z)=>breach(x,z,heals)};
}

// Tapering splinters of rag paper. Only their first few millimetres catch the light.
function whiskers(pulp,nodes,wave,side,i){
 const r=random(901+i*21+side*39);
 for(let j=1;j<nodes.length-1;j++){
  if(wave[j].w<.12||r()<.26)continue;
  const len=.021+.18*r()**2,fuzz=.15+r()*.04,width=.002+r()*.009;
  const tip=nodes[j](fuzz+len*(r()-.5),-.019-len,'#efd6b7',.74);
  const a=nodes[j](fuzz-.022,.015,'#fffde2',.76);
  const b=nodes[j](fuzz,-.027,'#fff9da',.74);
  tip.x+=(r()-.5)*len;tip.u+=len;
  const t={...tip,x:tip.x+.00027};
  pulp.strip([a,b,tip],[{...a,x:a.x+width},{...b,x:b.x+width*.8},t]);
 }
}
