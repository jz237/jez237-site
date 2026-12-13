import {makeModel} from './src/fish.js';
let failures=0,tested=0;
for(const level of [false,true,'portrait'])for(let k=0;k<9;k++){
 const g=makeModel(k,level);
 for(const geo of [g.body,g.fin]){
   const {position,feature,normal}=geo.attributes;
   const invalid={};
   tested+=normal.count;
   let count=0;
   for(let j=0;j<normal.count;j++){
     const n=v().fromBufferAttribute(normal,j);
     if(n.lengthSq()>=.001&&n.lengthSq()<=2.)continue;
     const field=feature.getX(j);
     const a=invalid[field]??={count:0,example:pt(v().fromBufferAttribute(position,j))};
     a.count++;count++;
   }
   failures+=count;
   if(count)console.log(level,k,geo===g.fin?'fin':'body',JSON.stringify(invalid));
 }
}
console.log({tested,failures});
if(failures)process.exitCode=1;
