// Measure the little scale on the caudal peduncle against the rendered
// triangles. Perimeter samples must be under the skin. Check both sides.
import {makeModel} from './src/fish.js';
const P=v(),a=v(),b=v(),c=v();
let bad=0,total=0;
for(const kind of [2,7,10])for(const level of [false,'portrait']){
 const g=makeModel(kind,level).body;
 const {position,feature}=g.attributes;
 const x0=kind===10?-.361:kind===7?-.303:-.344,x1=kind===7?-.229:-.245;
 const faces=[];
 for(let i=0;i<g.index.count;i+=3){
   const id=g.index.getX(i);
   if(feature.getX(id)!==0)continue;
   const ids=[id,g.index.getX(i+1),g.index.getX(i+2)];
   if(ids.every(n=>position.getX(n)<x0)||ids.every(n=>position.getX(n)>x1))continue;
   if(ids.every(n=>position.getY(n)<-.017)||ids.every(n=>position.getY(n)>.017))continue;
   faces.push(ids);
 }
 function height(){
   let z=-1;
   for(const [i,j,k] of faces){
     a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,j);c.fromBufferAttribute(position,k);
     const det=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
     if(Math.abs(det)<1.e-13)continue;
     const u=((b.y-c.y)*(P.x-c.x)+(c.x-b.x)*(P.y-c.y))/det;
     const w=((c.y-a.y)*(P.x-c.x)+(a.x-c.x)*(P.y-c.y))/det;
     if(u<-.0001||w<-.0001||u+w>1.0001)continue;
     z=Math.max(z,Math.sign(P.z)*(a.z*u+b.z*w+c.z*(1.-u-w)));
   }
   return Math.abs(P.z)-z;
 }
 let worst=-1,peak=0,exposed=0,n=0,at;
 for(let i=0;i<position.count;i++){
   if(feature.getX(i)!==16)continue;
   P.fromBufferAttribute(position,i);
   const gap=height();
   const u=feature.getY(i),t=feature.getZ(i);
   if(!Number.isFinite(gap)||gap>.006)bad++;
   if(Math.min(u,t)===0||Math.max(u,t)===1){
     if(gap>worst){worst=gap;at=[u,t]}
     if(gap>.00005)bad++;
   }else if(gap>.0001)exposed++;
   if(gap>peak)peak=gap;
   n++;total++;
 }
 console.log({kind,level,n,exposed,peak,worst,at});
 if(peak<.0008||!n||exposed/n<.25)bad++;
}
console.log({bad,total});
if(bad)process.exitCode=1;
