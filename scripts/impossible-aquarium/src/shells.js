import * as T from 'three';
import {v,up,TAU,col,rng,clamp,mix} from './base.js';

// Scatter broken shells, bleached skeletons and fragments of lime. A small
// contact map anchors them in the actual sand mesh, even on a steep ripple.
export function beach(stone,mobile){
 const N=mobile?768:1536,pixel=N/10;
 const values=new Uint8Array(N*N);values.fill(255);
 const map=new T.DataTexture(values,N,N,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 stone.sand.material.uniforms.contacts={value:map};
 const white=col(0xeedec3),dusk=col(0x663933),gold=col(0xd79151);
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
   const {x,z}=p;
   const near=trackGap(x,z);
   const close=Math.hypot(x+.08,z-1.73),detail=close<1.05||near<.253;
   const top=near<.319?stone.sandSkin:stone.sandTop;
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
   const local=(a,b,c)=>v(a*r,b*r,c*r).applyQuaternion(rot).add(p);
   const push=(a,b,c,i,j,k,color,h)=>{
     point.set(a*r,b*r,c*r).applyQuaternion(rot).add(p);
     axis.set(i,j,k).normalize().applyQuaternion(rot);
     B.vertex(point,axis,color,9,h,0,mid);
   };
   if(id%5===0||detail&&id%4===1){
     // A chip cut from a fluted scallop. Each radial rib has its own
     // fracture, and the inside of the broken lip carries a pale lining.
     const m=detail?38:19,L=detail?8:4,w=R(.72,1.23),y=R(.04,.27);
     const arc=R(1.17,2.49),flutes=detail?R(10,23):R(5,11);
     const edge=R(-.95,.82),crack=R(.16,.42);
     const ribs=[];
     for(let k=0;k<m;k++){
       const u=k/(m-1)*2-1,a=u*arc*.5;
       const broken=.95+.089*Math.sin(4.23*a+mid*10)+R(-.059,.049)-crack*Math.exp(-((u-edge)**2)*61);
       ribs.push([Math.sin(a),Math.cos(a),broken,Math.sin(a*flutes),Math.cos(a*flutes)]);
     }
     for(let j=0;j<=L+2;j++){
       const h=Math.min(1,j/L),o=B.count,cut=j>L;
       for(let k=0;k<m;k++){
         const [s,c,len,rib,slope]=ribs[k];
         const d=h*len*(j===L+2?.93:1);
         const lip=.064*rib*d,dy=-.11+.395*d*(1.-.64*d)+lip+y*d*d+.017*Math.sin(d*27.);
         let color=hue.clone().lerp(white,.15+.25*h).lerp(brown,.17-.16*rib);
         if(j===L||cut)color=white.clone().lerp(gold,.29);
         push(s*d*w,cut?(j===L+2?-.11:dy-.054):dy,c*d*1.25-.46,
          s*.337-.61*slope*c,cut?.17:1,c*.41+.62*slope*s,color,h);
       }
       if(j)B.join(o-m,m,true);
     }
     shade(x,z,r*.87,r*.75,angle,.69);
   }else if(id%6===0||detail&&id%3===1){
     const m=detail?17:9;
     const length=R(1.26,2.19),tilt=R(.141,.357),width=R(.221,.378);
     const sides=Array.from({length:m},()=>[R(.815,1.16),R(-.15,.096)]);
     for(let j=0;j<6;j++){
       const o=B.count,h=[-.66,-.38,.28,.5,.51,.37][j];
       for(let k=0;k<m;k++){
         const d=k/m*TAU,c=Math.cos(d),s=Math.sin(d);
         const [bump,loss]=sides[k],u=width*bump*[.79,1.14,.91,.83,.49,.33][j];
         const inside=j>=4;
         const color=j===5?dusk:j>=3?white:hue;
         push(c*u,tilt*(h+.32)+s*u,h*length+(j===3||j===4?loss:0),c*(inside?-1:1),s*(inside?-1:1),j>=3?.813:.01,color,.8);
       }
       if(j)B.join(o-m,m);
     }
     if(id%2===0){
       const start=local(.1,.063,-.24),tip=local(.63,.366,.168);
       B.tube([start,start.clone().lerp(tip,.79),tip],[r*.26,r*.211,r*.156],brown,white,9,0,8,mid);
     }
     shade(x,z,r*.52,r*length*.746,angle,.78);
   }else{
     // Weathered grains are embedded at different depths. Neighbouring
     // grains share a parent hue and a preferred direction of fracture.
     const m=detail?13:7,l=detail?7:4,stretch=R(.74,1.358),width=R(.56,1.),height=R(.24,.57);
     const spokes=Array.from({length:m},()=>R(.72,1.11));
     for(let j=0;j<=l;j++){
       const o=B.count,t=j/l,phi=t*2.01-.439;
       for(let k=0;k<m;k++){
         const a=k*TAU/m,rad=spokes[k]*Math.cos(phi);
         const u=Math.cos(a)*rad,v=Math.sin(a)*rad;
         const h=height*(Math.sin(phi)-.117+.084*Math.sin(3.*a+.73)*rad)+.082*v;
         push(u*width,h,v*stretch,u,Math.sin(phi)*1.63,v-.13,hue.clone().lerp(brown,R(.03,.32)),t);
       }
       if(j)B.join(o-m,m);
     }
     shade(x,z,r*width*1.14,r*stretch*1.14,angle,.758);
   }
   if(detail&&r>.01&&near>.122+3.18*r){
     for(let i=0;i<9;i++){
       const a=R(0,TAU),d=R(1.3,2.88)*r,rx=x+d*Math.sin(a),rz=z+d*Math.cos(a);
       const seed=R(.0013,.0054);
       B.oval(v(rx,top(rx,rz),rz),v(seed,.576*seed,.77*seed),i%3===0?brown:hue,9,mid,6,4,rot);
       shade(rx,rz,seed*1.48,seed*1.27,a,.49);
     }
   }
 }
 return lay;
}
