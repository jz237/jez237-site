// Welded parametric patches for the ledge animals. Each sweep shares
// its start and end normals, including on the very fine tube feet.
import {v,up,TAU,meshData} from './base.js';
export function patches(){
 const p=[],i=[],marks=[],pivots=[],joins=[];
 function sheet(across,along,point,join=false){
   const n=p.length/3,stride=across+1;
   for(let j=0;j<=along;j++){
     for(let k=0;k<=across;k++){
       const b=n+j*stride+k;
       const [q,a,h]=point(k/across,j/along);
       p.push(q.x,q.y,q.z);
       marks.push(...a);pivots.push(...(h||[0,0,0,0]));
       if(k&&j)i.push(b-stride-1,b-1,b,b-stride-1,b,b-stride);
     }
     if(join)joins.push([n+j*stride,n+j*stride+across]);
   }
 }
 function stem(m,n,axis,paint){
   const X=v(),Z=v();
   let last=-1,centre,r;
   sheet(m,n,(u,t)=>{
     if(t!==last){
       last=t;
       [centre,r]=axis(t);
       const dir=axis(Math.min(1,t+.001))[0].sub(axis(Math.max(0,t-.001))[0]).normalize();
       if(t===0)X.crossVectors(Math.abs(dir.y)<.935?up:v(0,0,1),dir).normalize();
       Z.crossVectors(X,dir).normalize();X.crossVectors(dir,Z).normalize();
     }
     const a=u*TAU;
     const q=centre.clone().addScaledVector(X,r*Math.cos(a)).addScaledVector(Z,r*Math.sin(a));
     return [q,...paint(t,u)];
   },true);
 }
 function build(){
   const geo=meshData(p,i,null,null,{mark:[marks,4],pivot:[pivots,4]});
   const a=geo.attributes.normal;
   const X=v(),Y=v();
   for(const [j,k] of joins){
     X.fromBufferAttribute(a,j).add(Y.fromBufferAttribute(a,k)).normalize();
     a.setXYZ(j,X.x,X.y,X.z);a.setXYZ(k,X.x,X.y,X.z);
   }
   geo.computeBoundingSphere();geo.boundingSphere.radius+=.01;
   return geo;
 }
 return {sheet,stem,build};
}
