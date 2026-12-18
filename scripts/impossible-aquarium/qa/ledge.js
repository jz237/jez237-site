// The high-detail rock needs exactly two faces per edge, no split
// boundary, finite normals and a continuous contact field on both rigs.
import assert from 'node:assert/strict';
const display=r.display,edge=new Map();
const index=(display.nearIndex||display.index).array;
const {position,normal,refined,rounded,colony,occ}=display.attributes;
const n=position.count;
assert.equal(occ.count,n);assert.equal(colony.count,n);
const vertex=(p,i)=>{
   p.fromBufferAttribute(position,i);
   if(rounded)p.add(tmp.fromBufferAttribute(rounded,i));
   return p;
};
let orientation=0,negative=0,sliver=0,world=0,area=0,missing=0,least=1;
function link(i,j){
   const id=n*Math.min(i,j)+Math.max(i,j);
   const now=edge.get(id)||0;
   edge.set(id,now+(i<j?1:10));
}
const tmp=v(),a=v(),b=v(),c=v(),average=v(),surf=v(),N=refined||normal;
for(let i=0;i<n;i++){
   const p=vertex(a,i);
   const k=b.fromBufferAttribute(N,i).lengthSq();
   if(!Number.isFinite(p.x+p.y+p.z+k)||k<.667||k>1.46)missing++;
}
for(let j=0;j<index.length;j+=3){
   const x=index[j],y=index[j+1],z=index[j+2];
   link(x,y);link(y,z);link(z,x);
   vertex(a,x);vertex(b,y);vertex(c,z);
   surf.crossVectors(b.sub(a),c.sub(a));
   const size=surf.length();
   world+=size;
   if(Math.abs(a.x+.166)>.144||Math.abs(a.y+1.174)>.144||Math.abs(a.z+.453)>.185)continue;
   area+=size;
   const k=average.fromBufferAttribute(N,x).add(tmp.fromBufferAttribute(N,y)).add(tmp.fromBufferAttribute(N,z));
   const dot=surf.normalize().dot(k.normalize());
   if(dot<0)negative++;
   if(dot<.625)orientation++;
   if(size<1e-11)sliver++;
   least=Math.min(dot,least);
}
let loose=0;
for(const [id,val] of edge)if(val!==11){
  loose++;
  if(loose<6){
     const i=Math.floor(id/n),j=id-i*n;
     console.log('edge',i,j,val,pt(vertex(a,i)),pt(vertex(b,j)));
  }
}
console.log({n,triangles:index.length/3,added:index.length/3-r.geo.index.count/3*(rounded?4:1),edges:edge.size,world,area,least,loose,missing,negative,orientation,sliver});
assert.equal(loose+negative+sliver+missing,0);
