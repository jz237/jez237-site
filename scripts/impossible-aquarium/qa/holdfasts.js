// Count actual intersections between each socket and the fan mesh.
// No browser, screen-space masks or textures are involved in this test.
import assert from 'node:assert/strict';
{
 const party=w.plants.fans,branches=w.plants.list.filter(x=>x.name==='Sea fan');
 const cell=.018,coord=x=>Math.floor(x/cell),key=(x,y,z)=>x+1024*y+1048576*z;
 const A=v(),B=v(),C=v(),q=v(),lo=v(),hi=v(),o=v(),axis=v(),foot=v(),Q=new T.Quaternion(),ray=new T.Ray();
 let total=0,errors=0,checks=0,focus;
 for(const [id,m] of branches.entries()){
   const group=party[id],{model,levels,coarse}=group.userData;
   const g=m.geometry,p=g.attributes.position;
   for(const array of [model,coarse,...Object.values(g.attributes).map(a=>a.array)])assert(array.every(Number.isFinite));
   const {count}=group;
   const index=g[process.env.LEVEL||'nearIndex'].array;
   const status=new Int32Array(count),gap=new Float32Array(count).fill(1),target=v(),tri=new T.Triangle(A,B,C);
   const residual=new Float32Array(count).fill(1);
   const grid=new Map(),poses=new Float32Array(6*count);
   for(let i=0;i<count;i++){
     const j=i*16;
     if(!process.env.LEVEL||process.env.LEVEL==='nearIndex')o.fromArray(model,j);
     else o.fromArray(coarse,i*8+(process.env.LEVEL==='midIndex'?0:4));
     Q.fromArray(model,j+4);
     assert(Math.abs(1-Q.lengthSq())<.000001);
     axis.set(0,1,0).applyQuaternion(Q);
     const h=model[j+11];
     const end=foot.copy(o).addScaledVector(axis,-.64*h);
     q.copy(o).addScaledVector(axis,.445*h);
     end.toArray(poses,i*6);axis.toArray(poses,i*6+3);
     if(id===3&&Math.abs(model[j]-1.0733397)<.000001&&Math.abs(model[j+1]+.353374273)<.000001&&Math.abs(model[j+2]+.187011823)<.000001)focus=i;
     lo.copy(end).min(q);hi.copy(end).max(q);
     for(let x=coord(lo.x);x<=coord(hi.x);x++)for(let y=coord(lo.y);y<=coord(hi.y);y++)for(let z=coord(lo.z);z<=coord(hi.z);z++){
       const k=key(x,y,z);
       if(!grid.has(k))grid.set(k,[]);
       grid.get(k).push(i);
     }
   }
   for(let j=0;j<index.length;j+=3){
     A.fromBufferAttribute(p,index[j]);B.fromBufferAttribute(p,index[j+1]);C.fromBufferAttribute(p,index[j+2]);
     lo.copy(A).min(B).min(C);hi.copy(A).max(B).max(C);
     for(let x=coord(lo.x);x<=coord(hi.x);x++)for(let y=coord(lo.y);y<=coord(hi.y);y++)for(let z=coord(lo.z);z<=coord(hi.z);z++){
       const nodes=grid.get(key(x,y,z));
       if(!nodes)continue;
       for(const i of nodes){
         ray.origin.fromArray(poses,i*6);ray.direction.fromArray(poses,i*6+3);
         checks++;
         // The axis of a leaning polyp can graze a triangle. Measure
         // both the crossing along its stalk and the actual Euclidean
         // distance from the seat to the nearest point on the skin.
         if(gap[i]>.0000005){
           ray.at(.852*model[i*16+11],target);
           if(target.x>=lo.x-.000001&&target.y>=lo.y-.000001&&target.z>=lo.z-.000001&&
              target.x<=hi.x+.000001&&target.y<=hi.y+.000001&&target.z<=hi.z+.000001){
              const d=tri.closestPointToPoint(target,q).distanceTo(target);
              gap[i]=Math.min(gap[i],d);
           }
         }
         if(!ray.intersectTriangle(A,B,C,false,q))continue;
         const t=ray.origin.distanceTo(q)/model[i*16+11]-.64;
         if(t>1.817)continue;
         if(t<.445)status[i]=1;
         residual[i]=Math.min(residual[i],Math.abs(t-.212));
       }
     }
   }
   assert(index.length%3===0);
   assert(id!==3||(focus!==undefined&&status[focus]===1),'macro subject');
   const bad=Array.from(status).flatMap((s,i)=>s===0||gap[i]>.000001?[i]:[]);
   const microns=1e6*Math.max(...gap);
   const grazing=residual.filter(x=>x>.013).length;
   for(const l of levels)for(const a of Object.values(l.m.geometry.attributes)){
      assert(a.array.every(Number.isFinite));
   }
   total+=count;errors+=bad.length;
   console.log(JSON.stringify({id,count,miss:bad.length,microns,grazing,examples:bad.slice(0,5),...(id===3?{focus,base:gap[focus],success:status[focus]}:{})}));
 }
 console.log({total,checks,errors,phone:w.mobile});
 assert.equal(errors,0);assert(total>67000);
}
