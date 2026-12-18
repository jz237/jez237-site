// Rasterize the triangles under the goby to a fine height field for the
// clearance test. Use the actual near index and tolerate either winding.
import {scatter} from '../src/fragments.js';
import {v} from '../src/base.js';

export function rubbleHeights(w,r){
 w.mobile=!!process.env.MOBILE;
 const clusters=scatter(w,r).filter(m=>m.name.endsWith('_0'));
 const ppm=8000,x=-.367,z=1.404,W=4136,H=3210;
 const map=new Float32Array(W*H).fill(-10);
 const a=v(),b=v(),c=v();
 let n=0;
 for(const {geometry} of clusters){
   const {position,life}=geometry.attributes,idx=geometry.index.array;
   for(let i=0;i<idx.length;i+=3){
     if(life.getX(idx[i])!==9)continue;
     a.fromBufferAttribute(position,idx[i]);b.fromBufferAttribute(position,idx[i+1]);c.fromBufferAttribute(position,idx[i+2]);
     const x0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-x)*ppm)),x1=Math.min(W-1,Math.floor((Math.max(a.x,b.x,c.x)-x)*ppm));
     const z0=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-z)*ppm)),z1=Math.min(H-1,Math.floor((Math.max(a.z,b.z,c.z)-z)*ppm));
     if(x0>x1||z0>z1)continue;
     b.sub(a);c.sub(a);
     const det=b.x*c.z-c.x*b.z;
     if(Math.abs(det)<1.e-16)continue;
     n++;
     for(let iz=z0;iz<=z1;iz++){
       const v=z+iz/ppm-a.z;
       for(let ix=x0;ix<=x1;ix++){
         const u=x+ix/ppm-a.x;
         const s=(u*c.z-v*c.x)/det,t=(v*b.x-u*b.z)/det;
         if(s<0||t<0||s+t>1)continue;
         const at=iz*W+ix;
         map[at]=Math.max(map[at],a.y+s*b.y+t*c.y);
       }
     }
   }
 }
 let count=0,low=1,world,tested=0,touch=0;
 return {
   check(p,time,part){
     const ix=Math.round((p.x-x)*ppm),iz=Math.round((p.z-z)*ppm);
     if(ix<0||iz<0||ix>=W||iz>=H)throw Error('Goby outside test area');
     const y=map[iz*W+ix];
     tested++;
     if(y< -7||y<r.sandSkin(p.x,p.z))return;
     count++;
     const gap=p.y-y;
     if(gap<-.00008)touch++;
     if(gap<low){
       low=gap;
       world=[+time.toFixed(4),...p.toArray().map(a=>+a.toFixed(5)),part];
     }
   },
   report(){
     console.log({triangles:n,tested,count,mm:low*1000,world,touch});
     if(!n||!tested||touch||!Number.isFinite(low))process.exitCode=1;
   }
 };
}
