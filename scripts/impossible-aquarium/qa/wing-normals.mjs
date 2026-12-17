import assert from 'node:assert/strict';
globalThis.location={search:''};
const {anatomy}=await import('../src/mobula.js');
for(const phone of [true,false]){
 const {g,deform}=anatomy(phone);
 let diff=0,fast=[],full=[];
 for(let i=0;i<16;i++){
   const t=i*1.83;
   const start=performance.now();deform(t,Math.cos(t)*.62,Math.sin(t)*.69,.14);
   fast.push(performance.now()-start);
   const data=g.attributes.normal.array.slice();
   const then=performance.now();
   g.computeVertexNormals();full.push(performance.now()-then);
   const original=g.attributes.normal.array;
   for(let j=0;j<data.length;j++)diff=Math.max(diff,Math.abs(data[j]-original[j]));
 }
 console.log({phone,vertices:g.attributes.normal.count,diff,medianDeformMs:fast.sort((a,b)=>a-b)[8],medianOldNormalsAloneMs:full.sort((a,b)=>a-b)[8]});
 assert.equal(diff,0);
}
