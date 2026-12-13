// Check the closed display mesh and a sequence of intermediate surfaces.
// Log triangle winding and the directions of the shading normals.
const R=r.display||r.geo;
const attr=R.attributes;
const smooth=attr.rounded,normal=attr.refined;
const triangles=R.nearIndex?.array||R.index.array;
const H=attr.position.count;
const delta=(a,b)=>a-b;
const pct=a=>{a.sort(delta);return [0,.001,.01,.1,.25,.5,.75,.9,.99,.999,1].map(q=>Math.round(a[Math.floor((a.length-1)*q)]*1000)/1000)};
const edges=new Map();
for(let j=0;j<triangles.length;j++){
  const a=triangles[j],b=triangles[j%3===2?j-2:j+1],key=Math.min(a,b)*H+Math.max(a,b);
  edges.set(key,(edges.get(key)||0)+(a<b?1:-1));
}
const open=[...edges.values()].filter(i=>i!==0).length;
console.log('indices',triangles.length,'verts',H,'mismatched edges',open);
if(open)throw Error('Unpaired edges');
for(const weight of smooth?[0,.25,.5,.75,1]:[0]){
 let flips=0,zero=0,area=0;
 const p=v(),q=v(),z=v(),delta=v(),n=v(),ref=v(),m=v(),flat=v(),e=v();
 const point=(r,k,o)=>r.fromBufferAttribute(attr.position,k).addScaledVector(smooth?delta.fromBufferAttribute(smooth,k):delta,o);
 const shading=(r,k,o)=>r.fromBufferAttribute(attr.normal,k).lerp(normal?delta.fromBufferAttribute(normal,k):r,o);
 const cosine=[],winding=[],lengths=[];
 const wStart=performance.now();
 for(let i=0;i<triangles.length;i+=3){
   const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
   point(p,a,0);point(q,b,0);point(z,c,0);flat.crossVectors(q.sub(p),z.sub(p)).normalize();
   point(p,a,weight);point(q,b,weight);point(z,c,weight);
   m.crossVectors(q.sub(p),z.sub(p));
   const d=m.length();if(d<1e-11)zero++;
   area+=d*.5;
   m.normalize();
   if(m.dot(flat)<0)flips++;
   const align=shading(n,a,weight).add(shading(ref,b,weight)).add(shading(e,c,weight)).normalize().dot(m);
   cosine.push(align);winding.push(m.dot(flat));
   lengths.push(q.length()*1000);
 }
 console.log(weight,{ms:Math.round(performance.now()-wStart),flips,zero,area:round(area),cos:pct(cosine),wind:pct(winding),mm:pct(lengths)});
 if(zero||flips)process.exitCode=1;
}
