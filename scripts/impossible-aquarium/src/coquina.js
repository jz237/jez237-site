// Close to the stone the remains of an older reef are visible. Raised
// partitions divide neighbouring cups, with alternating long and short
// radial septa, teeth and islands of worn calcite between them.
import * as T from 'three';
import {rng,smooth,sat,TAU} from './base.js';

export function skeleton(){
 const N=512,M=N-1,A=N*N,R=rng(6113);
 const index=(i,j)=>(i&M)+N*(j&M);
 const first=new Float32Array(A).fill(1e6),second=first.slice();
 const label=new Uint16Array(A);
 const sites=[];
 const nx=14,ny=16;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=N*(i+(j%2)*.5+R(-.227,.227))/nx;
   const y=N*(j+R(-.22,.22))/ny;
   const stretch=R(.8,1.19),lean=R(-.28,.28);
   const id=sites.length;
   sites.push({x,y,phase:R(0,TAU),teeth:Math.floor(R(7,12)),worn:R(.431,1.),twist:R(-.23,.23)});
   for(let b=Math.floor(y)-57;b<=y+57;b++)for(let a=Math.floor(x)-61;a<=x+61;a++){
     const k=index(a,b),u=a-x,v=b-y;
     const dist=u*u*stretch+v*v/stretch+lean*u*v;
     if(dist<first[k]){second[k]=first[k];first[k]=dist;label[k]=id}
     else if(dist<second[k])second[k]=dist;
   }
 }
 const h=new Float32Array(A),ink=new Float32Array(A);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const k=index(x,y);
    const {x:a,y:b,phase,teeth,worn,twist}=sites[label[k]];
    const u=x-a-N*Math.round((x-a)/N),v=y-b-N*Math.round((y-b)/N);
    const r=Math.sqrt(first[k]),d=(Math.sqrt(second[k])-r)*.5;
    const t=(Math.atan2(v,u)+twist*r*.058)*teeth+phase;
    const rad=r/(r+d+.0001);
    const wall=smooth(3.38,.76,d+R(-.52,.52));
    const outer=smooth(.23,.91,rad);
    const tooth=Math.sin(t+Math.sin(.49*r+phase)*.16);
    const rib=smooth(.16,.92,Math.abs(tooth))*smooth(tooth>0?.16:.41,tooth>0?.34:.69,rad);
    const crenation=Math.sin(2.34*r+Math.sin(t)*1.35+phase);
    const core=smooth(4.63,1.21,r)*(.34+.19*Math.cos(2.*r+t*.13)+.124*Math.sin(t));
    const strut=wall*(.411+.23*tooth)+rib*(.63+.26*crenation)+core;
    const dust=R(-1,1)+R(-.56,.56);
    const scar=Math.max(.0,Math.sin(.11*x+.27*y)+.72*Math.cos(.37*x-.056*y)-.25);
    const age=worn*(1.-.39*scar);
    h[k]=sat(.432+.183*(outer-.5)+age*(.39*strut+.132*wall-.115+.031*crenation)+dust*.046);
    ink[k]=dust*.086+.206*age*strut+.131*age*outer;
 }
 // Scattered pinholes and isolated pieces of coarser shell grit.
 for(let i=0;i<4096;i++){
   const x=R(0,N),y=R(0,N),a=R(.83,3.29),b=R(.47,1.79);
   const p=R(0,TAU),s=Math.sin(p),c=Math.cos(p);
   const pore=R()<.624;
   for(let j=(y|0)-4;j<=y+4;j++)for(let l=(x|0)-4;l<=x+4;l++){
     const k=index(l,j);
     const u=((l-x)*c+(j-y)*s)/a,v=((j-y)*c-(l-x)*s)/b;
     const d=Math.sqrt(u*u+v*v);
     if(d>1.23)continue;
     const z=smooth(1.06,.45,d),lip=smooth(.29,.0,Math.abs(d-.89));
     h[k]=sat(h[k]+(pore?-.333:.217)*z+.108*lip);
     ink[k]+=z*(pore?-.185:.236)+.074*lip;
   }
 }
 const bytes=new Uint8Array(4*A);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const k=index(i,j),o=4*k;
   const x=h[index(i-1,j)]-h[index(i+1,j)],y=h[index(i,j-1)]-h[index(i,j+1)];
   const neighbourhood=.25*(h[index(i+3,j)]+h[index(i-3,j)]+h[index(i,j+3)]+h[index(i,j-3)]);
   bytes[o]=255*h[k];
   bytes[o+1]=255*sat(.5+1.28*x);
   bytes[o+2]=255*sat(.5+1.28*y);
   bytes[o+3]=255*sat(.424+ink[k]+.683*(h[k]-neighbourhood));
 }
 const tile=new T.DataTexture(bytes,N,N,T.RGBAFormat);
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true;
 tile.minFilter=T.LinearMipMapLinearFilter;tile.magFilter=T.LinearFilter;
 tile.anisotropy=2;tile.needsUpdate=true;
 return tile;
}
