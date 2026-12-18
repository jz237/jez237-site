import * as T from 'three';
import {v,up,TAU,col,rng,clamp,smooth} from './base.js';
import {bedSite,bedTrace} from './scoop.js';
import {fluted,branch,rubble,spire} from './wrack.js';

// Scatter broken shells, bleached skeletons and fragments of lime. A small
// contact map anchors them in the actual sand mesh, even on a steep ripple.
export function beach(stone,mobile,saved){
 const N=mobile?768:1536,pixel=N/10;
 const values=saved||new Uint8Array(N*N).fill(255);
 const map=new T.DataTexture(values,N,N,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 stone.sand.material.uniforms.contacts={value:map};
 if(saved)return;
 const white=col(0xedd8b7),dusk=col(0x663933);
 function shade(x,z,rx,rz,a,strength){
   const ix=(x+5)*pixel-.5,iz=(z+5)*pixel-.5;
   const sx=pixel*rx,sz=pixel*rz,c=Math.cos(a),s=Math.sin(a);
   let reach=Math.ceil(Math.max(sx,sz)*2.15);
   for(let y=Math.floor(iz)-reach;y<=iz+reach;y++){
     if(y<0||y>=N)continue;
     for(let k=Math.floor(ix)-reach;k<=ix+reach;k++){
       if(k<0||k>=N)continue;
       const dx=k-ix,dz=y-iz;
       const u=(c*dx-s*dz)/sx,w=(s*dx+c*dz)/sz;
       const alpha=strength*Math.exp(-1.07*(u*u+w*w));
       values[y*N+k]*=1-alpha;
     }
   }
 }
 const rot=new T.Quaternion(),q=new T.Quaternion(),normal=v(),point=v(),axis=v();
 // Largest grains settle at the sides of the narrow track through the
 // bank. Distance from the nearest segment keeps rubble clear of the
 // walking legs. Fine grains still scatter over the entire sand bed.
 const circuit=Array.from({length:97},(_,i)=>[-.017+.172*Math.sin(TAU*i/96),-1.17+.725*Math.cos(TAU*i/96)]);
 function trackGap(x,z){
   if(Math.abs(x+.017)>.515||Math.abs(z+1.17)>1.071)return 1;
   let gap=1;
   for(let i=1;i<circuit.length;i++){
     const [a,b]=circuit[i-1],dx=circuit[i][0]-a,dz=circuit[i][1]-b;
     const u=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
     gap=Math.min(gap,Math.hypot(x-a-dx*u,z-b-dz*u));
   }
   return gap;
 }
 function lay(B,id,p,r,tone){
   // The loose sand under the watchman is repeatedly scooped. Larger
   // offcuts collect at the two sides of that shallow trough.
   const bank=bedTrace(p.x);
   if(p.x>bedSite.x-.187&&p.x<bedSite.x+.134&&Math.abs(p.z-bank)<.113+1.218*r)
     p.z=bank+(p.z<bank?-1:1)*(.113+1.218*r);
   const {x,z}=p;
   const near=trackGap(x,z);
   const close=Math.hypot(x-bedSite.x,z-bedSite.z),detail=close<1.05||near<.253;
   const top=detail?stone.sandSkin:stone.sandTop;
   p.y=top(x,z);
   r=Math.min(r,.0021+.51*Math.max(0,near-.122));
   const R=rng(40159+id*7919);
   const scale=clamp(.41+close*1.31,.44,1.);
   r*=scale*(detail?.855:1);
   const hue=tone.clone().lerp(white,R(.17,.65)),brown=hue.clone().lerp(dusk,.45);
   const angle=R(0,TAU),mid=R(.0,1.);
   const dx=top(x-r,z)-top(x+r,z),dz=top(x,z-r)-top(x,z+r);
   normal.set(dx,r*2,dz).normalize();
   rot.setFromUnitVectors(up,normal).multiply(q.setFromAxisAngle(up,angle));
   const space=stone.sandLight(x,z);
   const exposure=.48+.52*space;
   const colour=white.clone();
   const send=(p0,n,hue,u,face)=>{
     point.copy(p0).multiplyScalar(r).applyQuaternion(rot).add(p);
     axis.copy(n).applyQuaternion(rot);
     B.vertex(point,axis,colour.copy(hue).multiplyScalar(exposure),9,u,face,mid);
   };
   const under=Math.hypot((x+.048)*.69,(z-1.726)*1.12);
   const lean=.849+.151*smooth(.09,.194,under);
   const rich=detail&&!mobile&&(close<.607||near<.196);
   const f={B,send,rich,hue,shade:brown,seed:54127+31831*id,lean};
   if(id%5===0||detail&&id%4===1){
     fluted(f);
     shade(x,z,r*.803,r*.827,angle,.76);
   }else if(id%6===0||detail&&id%3===1){
     branch(f);
     shade(x,z,r*.566,r*.965,angle,.791);
   }else if(under>.129&&mid<.321){
     spire(f);
     shade(x,z,r*.852,r*.804,angle,.812);
   }else{
     rubble(f);
     shade(x,z,r*.842,r*1.011,angle,.818);
   }
   if(detail&&r>.01&&near>.122+3.18*r){
     for(let i=0;i<9;i++){
       const a=R(0,TAU),d=R(1.3,2.88)*r,rx=x+d*Math.sin(a),rz=z+d*Math.cos(a);
       // Smaller worn pieces are half buried and grow sparse where the
       // goby is digging. Keep their colours related to the parent.
       const seed=R(.00081,.00322)*(.658+.342*smooth(.062,.138,under));
       const k=i%4;
       const c=(k===0?brown:hue).clone().lerp(white,R(.146,.737));
       const from=B.count;
       const loc=v(rx,top(rx,rz),rz);
       loc.y-=seed*R(.063,.246);
       B.oval(loc,v(seed*R(.65,1.27),R(.377,.715)*seed,R(.511,.862)*seed),c.multiplyScalar(exposure*exposure),9,mid,rich?11:7,rich?7:5,rot);
       for(let j=from;j<B.count;j++){
         const u=3*j,scale=1.+.082*Math.cos(982*B.p[u]+1986*B.p[u+2]);
         B.p[u]=rx+(B.p[u]-rx)*scale;
         B.p[u+2]=rz+(B.p[u+2]-rz)*scale;
         B.form[4*j+2]=-2.16;
       }
       shade(rx,rz,seed*1.46,seed*1.18,a,.424);
     }
   }
 }
 return lay;
}
