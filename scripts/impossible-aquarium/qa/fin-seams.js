// Compare every fin insertion against the section below it, including
// both sides of the pelvic fins and both lobes of a split tail.
import {makeModel} from './src/fish.js';
import {plan,muscle} from './src/profiles.js';
import {clamp} from './src/base.js';
const digits=x=>+x.toFixed(4);
let tested=0,out=0;
for(const lod of [false,'portrait',true])for(let kind=0;kind<9;kind++){
 const {rows}=plan(kind);
 const profile=u=>{
   let x=clamp(u,0,.999999)*(rows.length-1),k=x|0,t=x-k;
   const a=rows[Math.max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[Math.min(k+2,rows.length-1)];
   return b.map((y,j)=>y+t*.5*(c[j]-a[j]+t*(2*a[j]-5*y+4*c[j]-d[j]+t*(3*(y-c[j])+d[j]-a[j]))));
 };
 const section=x=>{
   let a=0,b=1;
   for(let i=0;i<16;i++){
     const mid=(a+b)/2;
     if(profile(mid)[0]<x)a=mid;else b=mid;
   }
   return profile((a+b)*.5);
 };
 const {feature,position}=makeModel(kind,lod).fin.attributes;
 const stats={};
 for(let i=0;i<feature.count;i++){
   if(feature.getZ(i)>.0001)continue;
   const region=feature.getX(i),u=feature.getY(i);
   if(region===6&&kind===6&&feature.getW(i)<1.1)continue;
   const [x,y,z]=v().fromBufferAttribute(position,i).toArray();
   const [s,top,bottom,width]=section(x);
   const lateral=muscle(kind,x,y,top,bottom,width);
   const gap=region===8?Math.abs(z)-lateral-.003:Math.max(y-top,bottom-y,Math.abs(z)-lateral);
   let a=stats[region]??={n:0,out:0,max:-99,worst:0};
   tested++;a.n++;
   if(!Number.isFinite(gap)||gap>.0005){a.out++;out++}
   if(gap>a.max){a.max=gap;a.worst=u}
 }
 console.log(lod===true?'distant':lod||'hero',kind,Object.entries(stats).map(([k,s])=>[k+'='+s.out+'/'+s.n,digits(s.max),digits(s.worst)].join(' ')).join(' | '));
}
console.log({tested,out});
if(out)process.exitCode=1;
