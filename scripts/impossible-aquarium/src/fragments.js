import {restoreMesh,storeMesh} from './mesh-store.js';
import * as T from 'three';
import {v,up,col,put,sat,TAU,rng,clamp,mix} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {bed} from './geology.js';
import {beach} from './shells.js';
import {footholds} from './foothold.js';
function unpack(rows){
 return rows.map(({name,attributes,near,far,bounds})=>{
   const g=new T.BufferGeometry();
   for(const [attr,array] of Object.entries(attributes))g.setAttribute(attr,new T.BufferAttribute(array,attr==='life'?4:3));
   g.nearIndex=new T.BufferAttribute(near,1);g.farIndex=new T.BufferAttribute(far,1);
   g.setIndex(g.nearIndex);g.boundingSphere=new T.Sphere().copy(bounds);
   return [name,g];
 });
}

// Read the small settlers independently while the two larger colonies grow.
export function settlersCache(w){
 const key=w.mobile?'settlers-small':'settlers';
 const result=restoreMesh(key);
 let early;
 const load=async(occupied,background)=>{
   const cached=await result;
   if(cached?.contacts&&cached.revision===BEACH_REV&&cached.rows?.length){
     try{
       const pieces=unpack(cached.rows);
       beach(w.reef,w.mobile,cached.contacts);
       w.settlersCache=true;
       return pieces;
     }catch{/* fall through to deterministic construction */}
   }
   const prepared=await early||await background?.(w.reef,occupied);
   if(prepared?.rows?.length){
     w.settlerWorker=true;
     const {rows,contacts}=prepared;
     beach(w.reef,w.mobile,contacts);
     return unpack(rows);
   }
   const pieces=scatterGeometry(w,w.reef,occupied);
   if(typeof BEACH_REV!=='undefined')storeMesh(key,packBeach(w.reef,pieces,BEACH_REV));
   return pieces;
 };
 load.begin=(stone,background)=>{
   early=result.then(cached=>cached?.revision===BEACH_REV&&cached.rows?.length?null:background(stone)).catch(()=>null);
 };
 return load;
}
export function packBeach(stone,pieces,revision){
 const rows=pieces.map(([name,g])=>({name,attributes:Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array])),near:g.nearIndex.array,far:g.farIndex.array,bounds:g.boundingSphere}));
 return {revision,contacts:stone.sand.material.uniforms.contacts.value.image.data,rows};
}
export function scatter(engine,stone,pieces=scatterGeometry(engine,stone)){
 const shader=colonyShader(engine.U);
 return pieces.map(([k,g])=>put(engine.land,g,shader,'Shell fragments and settlers '+k));
}
export function scatterGeometry(engine,stone,occupied=engine.plants?.items){
 let B;
 const denPoint=v(-2.84,-2.57,2.17);
 const R=rng(28142),{pos,normals,ao}=stone;
 const zones=new Map();
 function zone(x,z,h){
   const key=[Math.floor((x+4.5)/3),z<0?0:1,h].join('_');
   if(!zones.has(key))zones.set(key,new MeshBatch(true));
   B=zones.get(key);
 }
 const shellPaint=[0xf6ddab,0xffe8c9,0x90654c,0xbd957e,0x836453,0xf1c795,0xceb19f].map(col);
 const polypPaint=[0xdd5e35,0x819250,0xeca35e,0xe26474,0x8a4576,0xb9572d,0xcb3938,0x285c5b].map(col);
 const lay=beach(stone,engine.mobile);
 // The baked list contains only ray hits, never approximated meshes.
 const hits=engine.hits,settle=hits?null:footholds(stone);
 let cursor=0;
 function nextHit(){
   const i=cursor;cursor+=6;
   if(cursor>hits.length)throw Error('Incomplete surface samples');
   return Number.isNaN(hits[i])?null:{p:v().fromArray(hits,i),n:v().fromArray(hits,i+3)};
 }
 const deep=[[-.24,.53,0],[.17,.924,0],[.58,1.02,0],[.828,.957,0],[.962,.887,.69],[1,.817,1],[.996,.74,.83],[.934,.641,.37],[.71,.564,.06],[.49,.36,0],[.421,.0,0]];
 const short=[[-.29,.61,0],[.371,.963,0],[.792,.971,.0],[.961,.896,.63],[1,.738,1],[.961,.589,.53],[.741,.474,.04],[.52,.0,0]];
 const bag=[[-.28,.49,0],[.297,.894,0],[.598,1,0],[.848,.79,.07],[.934,.338,.36],[1,.271,.82],[.97,.167,.38],[.88,.0,0]];
 function vase(root,upward,width,height,color,wide,seed,closed=false){
   const U=v().crossVectors(upward,Math.abs(upward.x)<.79?v(1,0,0):v(0,0,1)).normalize();
   const V=v().crossVectors(upward,U).normalize();
   const wall=col(closed?0xf5ce9d:0xf7c88d),hue=color.clone();
   const N=wide?23:engine.mobile?9:closed?12:15;
   const rings=closed?bag:wide?deep:short;
   const radial=v(),p=v(),q=v();
   const bent=Math.cos(seed*6.28+root.y*8.34),k=3+Math.floor(3.47*Math.abs(bent));
   for(let j=0;j<rings.length;j++){
     const [h,r,lip]=rings[j],m=B.count;
     const inner=j>=(closed?6:wide?7:5);
     const altitude=h<0?-(height>.019?.0102:.0086):height*h;
     for(let f=0;f<N;f++){
       let az=f*TAU/N,flute=Math.cos(k*az+seed*4.73+.18*h);
       const frill=.116*Math.sin(3.*az+seed*16.4+.316*h)+.064*flute+.061*Math.cos(2*az+7.41*h+seed*3.081);
       radial.copy(U).multiplyScalar(Math.cos(az)).addScaledVector(V,Math.sin(az));
       p.copy(root).addScaledVector(radial,r*width*(1.+frill));
       p.addScaledVector(upward,altitude+width*(.086*flute+.109*Math.sin(az+seed*2.3))*h);
       if(j>1)p.addScaledVector(V,width*.388*h*h*bent).addScaledVector(U,width*.142*h);
       let slope=inner?.084+lip*1.22:lip*1.51-.267+.209*h;
       q.copy(radial).multiplyScalar(inner?-1.:1.);
       if(j===rings.length-1)slope=2.16;
       if(closed&&j===3)slope=1.12;
       q.addScaledVector(upward,slope).normalize();
       const amount=inner?.05+.46*lip:.49+.51*h+.053*flute;
       hue.copy(color).lerp(wall,.019+.461*lip);
       hue.multiplyScalar(amount*(1.+.12*frill+.081*Math.sin(2.32*az+h*.917)));
       B.vertex(p,q,hue,10,h,0,seed);
     }
     if(j)B.join(m-N,N);
   }
 }
 for(let i=0;i<1220;i++){
   const x=R(-4.21,4.21),z=R(-3.19,2.69);
   if(x*x+z*z>13.||z>2.4&&Math.abs(x)<1.2)continue;
   const y=stone.sandTop(x,z),gap=stone.distance(x,y,z);
   if(gap<.0||gap>.5&&R()<.69)continue;
   zone(x,z,0);
   const p=v(x,y,z),size=R(.012,.057)*clamp(1.15-gap,.35,1);
   const color=shellPaint[Math.floor(R(0,shellPaint.length))];
   lay(B,i,p,size,color);
   // Keep subsequent colonies independent of the grain model.
   R();R();R();if(i%5&&i%6)R();
 }
 // On the quieter lee of the shelf small fragments collect in curves
 // left by the previous tide. Keep their random sequence independent.
 const bedR=rng(312035);
 for(let i=0;i<114;i++){
   const t=bedR(0,1.),z=-3.25+t*1.56+bedR(-.18,.18);
   const x=(i%3===0?.275:-.964)+.17*Math.cos(t*10)+bedR(-.21,.22);
   const y=stone.sandTop(x,z);
   if(stone.distance(x,y,z)<.02||Math.hypot(x,y,z)>5.628)continue;
   zone(x,z,0);
   const size=.008+bedR()**2*.043;
   lay(B,i+3171,v(x,y,z),size,shellPaint[i%shellPaint.length]);
 }
 // Colonial tunicates and small calcareous tubes occupy cracks between the show colonies.
 const settlement=new Map();
 const residents=occupied?.filter(o=>o.type==='lobe'||o.type==='flower'||o.type==='cap')||[];
 const delta=v();
 function crowded(q,width){
   for(const site of residents){
     const s=site.size;
     delta.subVectors(q,site.p);
     if(delta.lengthSq()>(s+width)**2)continue;
     const height=delta.dot(site.dir);
     const extent=site.type==='flower'?.39:site.type==='cap'?.676:.771;
     if(height+width<-.067*s||height-width>.516*s)continue;
     if(delta.lengthSq()-height*height<(extent*s+width)**2)return true;
   }
   return false;
 }
 const cellKey=(x,y,z)=>x*16384+y*128+z;
 const cellIndex=p=>p.clone().multiplyScalar(8).floor();
 for(let k=0;k<1190;k++){
   const i=stone.siteIndex(R);
   if(ao[i/3]<96||normals[i+1]<-.65)continue;
   const p=v().fromArray(pos,i),n=v().fromArray(normals,i);
   if(p.y<bed(p.x,p.z)-.02)continue;
   zone(p.x,p.z,p.y<-1.6?0:1);
   const color=polypPaint[Math.floor(R(0,polypPaint.length))],S=R(.026,.148);
   const u=v().crossVectors(n,v(.16,.98,-.17)).normalize(),w=v().crossVectors(n,u);
   const d=Math.min(1.,Math.max(.087,ao[i/3]/255));
   let count=R(4,13),type=k%4;
   for(let j=0;j<count;j++){
     let s=S*R(.093,.302),t=j*2.41;
     const pt=p.clone().addScaledVector(u,Math.sin(t)*.64*S*Math.sqrt(j/count)).addScaledVector(w,Math.cos(t)*.66*S*Math.sqrt(j/count));
     const c=color.clone().multiplyScalar(R(.55,1.46)*d);
     const inCleft=pt.distanceToSquared(denPoint)<.76;
     const detailed=inCleft||Math.abs(pt.x-1.361)<.616&&Math.abs(pt.y+1.841)<.58&&Math.abs(pt.z-1.37)<.565||Math.abs(pt.z+3.277)<.37&&Math.abs(pt.y+1.426)<.34&&Math.abs(pt.x-1.4)<.48;
     // Keep the small clear patch of goniopora free of competitors.
     const garden=Math.hypot(pt.x-1.34,pt.y+1.857,pt.z-1.34);
     const cleft=inCleft&&pt.distanceToSquared(denPoint)<.169;
     const crevice=cleft||pt.x<-.96&&pt.x>-1.72&&Math.hypot(pt.y+3.34,pt.z-2.762)<.204;
     const lobe=type===0||type===3;
     const h=s*(lobe?R(.9,2.71):R(1.04,2.9));
     if(garden<.192||crevice)continue;
     const spot=hits?nextHit():settle(pt,n,Math.min(.04,.013+h*.61),true);
     if(engine.trace){
       if(spot)engine.trace.push(spot.p.x,spot.p.y,spot.p.z,spot.n.x,spot.n.y,spot.n.z);
       else engine.trace.push(NaN,0,0,0,0,0);
       continue;
     }
     if(!spot)continue;
     let width=s*(lobe?(detailed?.81:.964):.734);
     const rad=spot.p.clone().addScaledVector(spot.n,h);
     const middle=spot.p.clone().addScaledVector(spot.n,h*.688);
     if(crowded(rad,width)||crowded(middle,width))continue;
     // Bases can fuse. Leave a little water between neighbouring mouths.
     const max=width;
     const {x,y,z}=cellIndex(rad);
     for(let dx=x-1;dx<=x+1;dx++)for(let dy=y-1;dy<=y+1;dy++)for(let dz=z-1;dz<=z+1;dz++){
       const nearby=settlement.get(cellKey(dx,dy,dz));
       if(!nearby)continue;
       for(const m of nearby){
         const gap=Math.min(m.end.distanceTo(rad),m.mid.distanceTo(rad),m.end.distanceTo(middle),m.mid.distanceTo(middle));
         width=Math.min(width,.784*gap-m.r);
       }
     }
     if(width<max*.6)continue;
     const bucket=cellKey(x,y,z);
     if(!settlement.has(bucket))settlement.set(bucket,[]);
     settlement.get(bucket).push({end:rad,mid:middle,r:width});
     vase(spot.p,spot.n,width,h,c,detailed,j*.163+k*.51,lobe&&!detailed);
   }
 }
 if(engine.trace)return;
 if(hits&&cursor!==hits.length)throw Error('Mismatched surface samples');
 // Tiny secondary colonies live on the cemented lip rather than the
 // mobile sand. Anchor each family directly to the lower shell mesh.
 const lower=stone.sand.geometry.attributes,S=rng(8821),bank=[];
 for(let i=0;i<lower.underside.count;i++){
   if(lower.underside.getX(i)<.36||lower.position.getY(i)>-4.2||lower.position.getZ(i)<1.44)continue;
   if(lower.normal.getY(i)>.23)continue;
   if(Math.abs(lower.position.getX(i))>2.48)continue;
   bank.push(i);
 }
 const chips=[0x7b5346,0x95624a,0x905d62,0xc28571,0xa18465,0x72473f,0x847564].map(col);
 const bulbs=[0xcf622d,0xdb8341,0xba4359,0xe7754d,0x93768f,0xefa977,0xc3a985].map(col);
 for(let k=0;k<(engine.mobile?279:552);k++){
   const i=bank[Math.floor(S()*bank.length)];
   const base=v().fromBufferAttribute(lower.position,i),n=v().fromBufferAttribute(lower.normal,i).normalize();
   const busy=Math.cos(base.x*5.2+base.z*8.47)+Math.sin(base.x*13.2-base.z*2.14);
   if(base.length()>5.864||busy<-.831&&S()>.04||base.z<2.54&&S()<.67)continue;
   const u=v().crossVectors(n,v(.178,.11,1.)).normalize(),w=v().crossVectors(n,u);
   const ang=new T.Quaternion().setFromUnitVectors(up,n);
   const s=S(.009,.034),type=S(),jewel=type<.19;
   zone(base.x,base.z,-1);
   const tone=chips[Math.floor(S()*chips.length)],animal=bulbs[Math.floor(S()*bulbs.length)];
   const spread=Math.floor(S(2,jewel?9:6));
   for(let i=0;i<spread;i++){
     const size=s*S(.223,.77),t=i*2.42,h=i===0?0:S(.46,1.36)*s;
     const q=base.clone().addScaledVector(u,h*Math.sin(t)).addScaledVector(w,h*Math.cos(t));
     q.addScaledVector(n,-.28*size);
     const tint=(jewel?animal:tone).clone().multiplyScalar(S(.38,.81));
     if(jewel){
       const height=size*S(1.1,2.34);
       vase(q,n,size*.61,height,tint,true,S());
       if(i===0&&S()<.21){
         // A few threadlike feeding tentacles in the current.
         for(let k=0;k<13;k++){
           const theta=k*TAU/13;
           const side=v().copy(u).multiplyScalar(Math.cos(theta)).addScaledVector(w,Math.sin(theta));
           const root=q.clone().addScaledVector(n,height*.87).addScaledVector(side,size*.46);
           const tip=root.clone().addScaledVector(side,S(.008,.016)).addScaledVector(n,S(.01,.026));
           const joint=root.clone().lerp(tip,.674).addScaledVector(n,.00341);
           B.tube([root,joint,tip],[.00107,.00061,.00016],animal,col(0xffedc8),2,.0043,5,S());
         }
       }
     }else{
       B.oval(q,v(size*1.41,size*S(.33,.91),size*S(.67,1.34)),tint,9,S(),8,5,ang);
     }
   }
 }
 return [...zones].map(([k,batch])=>[k,batch.make()]);
}
