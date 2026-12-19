// A nursery of small attached animals, from a few millimetres across
// to complete colonies. Only the sites and colour inheritance are stored.
import * as T from 'three';
import {sightlines} from './sightlines.js';
import {v,up,unit,TAU} from './base.js';
import {suspend} from './ampullae.js';
import {speckles} from './ectoderm.js';
import {terraces} from './coenosarc.js';
import {recoil} from './recoil.js';
import {fanworms} from './spirals.js';
import {porites} from './porites.js';
import {inflate} from './unpack.js';
import bytes from './data/garden.gz';
import {polypary,waveforms} from './polypary.js';
import {strains,feedingVertex,feedingFragment} from './symbiosis.js';

export async function reefLife(){
 const data=await inflate(bytes);
 const [count,support]=new Uint32Array(data,0,2);
 return {count,points:new DataView(data,8,count*16),roots:new Uint8Array(data,8+count*16,support*4)};
}

// The dense mesh splits each original triangle into four. Carry the
// stain and the soft contact pattern across the same pairs of indices.
function attachment(reef,roots){
 const g=reef.display;
 let pigment=roots;
 if(g.nearIndex||g.edges){
    pigment=new Uint8Array(g.attributes.position.count*4);
    pigment.set(roots);
    const big=reef.geo.index.array,small=(g.seams||g.nearIndex)?.array;
    function seam(i,a,b){
       for(let j=0;j<4;j++)pigment[4*i+j]=(pigment[4*a+j]+pigment[4*b+j]+1)>>1;
    }
    if(small)for(let i=0;i<big.length;i+=3){
       const a=big[i],b=big[i+1],c=big[i+2];
       seam(small[4*i+1],a,b);seam(small[4*i+4],b,c);seam(small[4*i+2],c,a);
    }
    const extra=g.edges||[];
    const n=g.attributes.position.count-extra.length/2;
    for(let i=0;i<extra.length;i+=2)seam(n+(i>>1),extra[i],extra[i+1]);
    g.seams=null;g.edges=null;
 }
 g.setAttribute('colony',new T.BufferAttribute(pigment,4,true));
}

const heights=[.717,.297,.652,1.03,1.04,.546,.78,.743,.884];
function nursery(w,points,kind,start,end){
 const n=end-start;
 const full=new Float32Array(n*16);
 const paints=new Uint8Array(11*n);
 const item=new T.Object3D(),colour=new T.Color(),normal=v();
 // The radius is conserved at every distance. Store the culling centre
 // slightly out from the wall, so a curling arm can enter the view first.
 const centres=new Float32Array(n*4);
 for(let j=0;j<n;j++){
   const i=(start+j)*16;
   const variant=points.getUint8(i+12),s=(points.getUint8(i+13)+.5)/256;
   const t=points.getUint8(i+14)/255,light=points.getUint8(i+15);
   const r=points.getUint16(i+6,true)/140000;
   const h=.861+.296*t;
   for(let a=0;a<3;a++){
     item.position.setComponent(a,points.getInt16(i+a*2,true)/5812);
     normal.setComponent(a,points.getInt8(i+8+a)/127);
   }
   normal.normalize();
   item.position.addScaledVector(normal,-Math.min(.0037,.077*r));
   item.quaternion.setFromUnitVectors(up,normal);item.rotateY(s*TAU);
   item.scale.set(r*(.921+.169*t),h*r,r*(1.062-.139*t));
   item.updateMatrix();item.matrix.toArray(full,j*16);
   item.position.addScaledVector(normal,r*h*heights[kind]).toArray(centres,4*j);
   centres[4*j+3]=r;
   // Store linear light in normalized bytes. The two last components
   // carry the phase of this head and the light at the foothold.
   for(let k=0;k<3;k++){
     const hex=strains[kind][variant][k];
     colour.setHex(hex);
     colour.multiplyScalar((.736+.532*t)*(.834+.207*light/255));
     const ix=j*11+3*k;
     paints[ix]=Math.min(255,Math.round(255*colour.r));
     paints[ix+1]=Math.min(255,Math.round(255*colour.g));
     paints[ix+2]=Math.min(255,Math.round(255*colour.b));
   }
   paints[j*11+9]=points.getUint8(i+13);
   paints[j*11+10]=light;
 }
 const mat=new T.ShaderMaterial({vertexShader:feedingVertex,fragmentShader:feedingFragment,
   side:T.DoubleSide,defines:kind===2?{HOST:1,BULB:1}:kind===3?{BULB:1}:{},uniforms:{...w.U,family:unit(kind),buttonMap:unit(w.U.coats.value.zoanthus)}});
 const make=level=>{
   const g=polypary(kind,level),m=new T.InstancedMesh(g,mat,n);
   const buffer=k=>new T.InstancedBufferAttribute(new Uint8Array(k*n),k,true).setUsage(T.DynamicDrawUsage);
   const ids=new Int32Array(n).fill(-1);
   const matrix=m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   const base=m.instanceColor=buffer(3),rim=buffer(4),centre=buffer(4);
   g.setAttribute('pointing',rim);g.setAttribute('throat',centre);
   m.name=waveforms[kind]+' '+level;m.count=0;
   m.frustumCulled=false;
   w.land.add(m);
   return {m,ids,matrix,base,rim,centre,count:0,lo:n,hi:0};
 };
 const levels=Array.from({length:5},(_,i)=>make(i));
 const last=new Int8Array(n);
 const blockedAt=new Uint32Array(n),occluded=new Uint8Array(n),sight=sightlines();
 const wide=kind===2||kind===3||kind===6;
 const large=kind===2||kind===3||kind===4;
 const edges=wide?[0,1.856,5.51,18.79,59.36]:
   kind===1?[0,1.51,4.83,16.14,49.5]:[0,2.316,7.16,19.14,59.5];
 function push(l,j){
   const k=l.count++;
   if(l.ids[k]===j)return;
   l.ids[k]=j;l.lo=Math.min(k,l.lo);l.hi=k+1;
   const m=l.matrix.array;
   for(let i=0;i<16;i++)m[16*k+i]=full[16*j+i];
   const b=l.base.array,r=l.rim.array,c=l.centre.array,offset=j*11;
   for(let i=0;i<3;i++){
     b[k*3+i]=paints[offset+i];
     r[k*4+i]=paints[offset+3+i];
     c[k*4+i]=paints[offset+6+i];
   }
   r[k*4+3]=paints[offset+9];c[k*4+3]=paints[offset+10];
 }
 function upload(l){
   l.m.count=l.count;l.m.visible=l.count>0;
   if(l.lo<l.hi){
     for(const a of [l.matrix,l.base,l.rim,l.centre]){
       a.clearUpdateRanges();
       a.addUpdateRange(l.lo*a.itemSize,(l.hi-l.lo)*a.itemSize);
       a.needsUpdate=true;
     }
   }
   l.lo=n;l.hi=0;l.count=0;
 }
 function draw(cam,pixels,secondary,outside,bake){
   const keep=!cam.userData?.prime;
   const eye=cam.position;
   const e=cam.matrixWorldInverse.elements;
   const sx=Math.abs(cam.projectionMatrix.elements[0]),sy=Math.abs(cam.projectionMatrix.elements[5]);
   const ox=cam.projectionMatrix.elements[8],oy=cam.projectionMatrix.elements[9];
   const hx=Math.hypot(sx,1+Math.abs(ox)),hy=Math.hypot(sy,1+Math.abs(oy));
   const clip=!outside&&!bake;
   if(clip&&!secondary)sight.advance(eye);
   // Secondary views are filtered again by the water surface. Reserve
   // the densest tips for colonies large enough to resolve them.
   const photo=w.U.photo.value&&!secondary;
   const bias=photo?(outside?1.27:1.):(secondary?.36:w.mobile?.71:w.U.low.value>.5?.76:1.)*(outside?.94:1.);
   const minimum=secondary?1.176:w.mobile?.827:.489;
   for(let j=0;j<n;j++){
     const k=j*4,s=centres[k+3];
     if(bake){push(levels[wide?2:s>.046?1:0],j);continue}
     const x=centres[k]-eye.x,y=centres[k+1]-eye.y,z=centres[k+2]-eye.z;
     const radius=s*(large?2.01:1.571);
     const depth=-x*e[2]-y*e[6]-z*e[10];
     if(clip){
       if(depth<-radius||Math.abs(sx*(x*e[0]+y*e[4]+z*e[8])-ox*depth)>depth+hx*radius||
         Math.abs(sy*(x*e[1]+y*e[5]+z*e[9])-oy*depth)>depth+hy*radius)continue;
     }
     const dist=outside?Math.sqrt(x*x+y*y+z*z):depth;
     const projected=pixels*.5*bias*s/Math.max(.018,dist-.621*radius);
     const r=photo?projected:projected*(.73+.27*Math.min(1,projected/84));
     if(r<minimum)continue;
     if(clip&&!secondary&&depth>.94&&r>2.6){
       const g=sight.groups[j&7];
       if(blockedAt[j]!==g.serial){
         const origin=g.eye;
         blockedAt[j]=g.serial;
         occluded[j]=+w.blocked(origin,centres[k]-origin.x,centres[k+1]-origin.y,centres[k+2]-origin.z,radius*1.42+.04);
       }
       if(occluded[j])continue;
     }
     let l=r>edges[4]?4:r>edges[3]?3:r>edges[2]?2:r>edges[1]?1:0;
     const old=last[j];
     if(!secondary){
       if(old===l+1&&r>.869*edges[old])l=old;
       if(old===l-1&&r<1.082*edges[l])l=old;
       if(keep)last[j]=l;
     }
     push(levels[l],j);
   }
   for(const l of levels)upload(l);
 }
 return {draw,levels,count:n,centres,full,phase:index=>paints[index*11+9]/255};
}

// Short-range signed clearances in front of the ledges. The crown, not
// the invisible foot inside the stone, takes up swimming space. Index
// every head once. A search only needs the nearby non-empty cells.
function canopy(patches,count){
 const spans=[.964,.97,1.017,1.103,.943,.752,1.016,.874,.701,1];
 const N=48,M=N*N;
 const offsets=new Int32Array(M*N+1),entries=new Float32Array(count*4);
 const grid=x=>Math.max(0,Math.min(N-1,Math.floor(4*x+24)));
 const heights=new Float32Array(M*N);
 let largest=0;
 for(const {centres} of patches){
    for(let i=0;i<centres.length;i+=4)offsets[grid(centres[i])+N*grid(centres[i+1])+M*grid(centres[i+2])]++;
 }
 for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
 for(let k=0;k<patches.length;k++){
   const {centres}=patches[k];
   for(let i=0;i<centres.length;i+=4){
     const x=centres[i],y=centres[i+1],z=centres[i+2],r=centres[i+3]*spans[k];
     const j=grid(x)+N*grid(y)+M*grid(z),q=4*--offsets[j];
     heights[j]=Math.max(heights[j],r);largest=Math.max(largest,r);
     entries[q]=x;entries[q+1]=y;entries[q+2]=z;entries[q+3]=r;
   }
 }
 // Return 'limit' if no part of the canopy is in range. When requested
 // supply the outward direction for a lens or a swimming fish.
 return function room(p,limit,direction){
   const {x,y,z}=p;
   if(y>2.6||y< -5.1)return limit;
   const span=limit+largest;
   const lo=grid(x-span),hi=grid(x+span),to=grid(y+span),top=grid(z+span);
   let hit=-1,space=limit;
   for(let h=grid(z-span);h<=top;h++)for(let i=grid(y-span);i<=to;i++){
      const base=h*M+i*N;
      for(let j=base+lo;j<=base+hi;j++){
         if(heights[j]+space<=0||offsets[j]===offsets[j+1])continue;
         const a=4*offsets[j+1];
         for(let k=4*offsets[j];k<a;k+=4){
            const r=entries[k+3],reach=space+r;
            const dx=x-entries[k];if(Math.abs(dx)>=reach)continue;
            const dz=z-entries[k+2];if(Math.abs(dz)>=reach)continue;
            const dy=y-entries[k+1],d2=dx*dx+dy*dy+dz*dz;
            if(d2>=reach*reach)continue;
            hit=k;space=Math.sqrt(d2)-r;
         }
      }
   }
   if(direction&&hit>=0){
     direction.set(x-entries[hit],y-entries[hit+1],z-entries[hit+2]);
     if(direction.lengthSq()<1.e-10)direction.copy(up);
     direction.normalize();
   }
   return space;
 };
}

export function grow(w,{count,points,roots}){
 const patches=[],sway=recoil(w);
 suspend(w.U);
 w.U.crownGrain=unit(speckles());
 w.U.cradle=unit(new T.Vector4(20,20,20,0));
 w.U.reaching=unit(Array.from({length:4},()=>new T.Vector4(0,0,0,-1)));
 w.U.companions=unit(Array.from({length:4},()=>new T.Vector4(20,20,20,0)));
 attachment(w.reef,roots);
 w.reef.rock.material.uniforms.mantle.value=w.U.coats.value.encrusted;
 let i=0;
 for(let k=0;k<waveforms.length;k++){
   const start=i;
   while(i<count&&points.getUint8(i*16+11)===k)i++;
   patches.push(nursery(w,points,k,start,i));
 }
 const rockwork=porites(w),spirals=fanworms(w,rockwork);
 let shelves;
 const finish=()=>shelves??=terraces(w);
 if(w.plants)finish();
 const room=canopy(patches.concat(rockwork),count+rockwork.centres.length/4);
 function detail(cam,pixels,secondary,outside,bake=false){
   rockwork.detail(cam,pixels,secondary);
   spirals.detail(cam,pixels,secondary,outside,bake);
   for(const g of patches)g.draw(cam,pixels,secondary,outside,bake);
   shelves.detail(cam,pixels,secondary,outside,bake);
   w.hosts?.arms.detail(cam,secondary||outside||bake);
 }
 return {patches,count,detail,room,rockwork,spirals,sway,finish,get shelves(){return shelves}};
}
