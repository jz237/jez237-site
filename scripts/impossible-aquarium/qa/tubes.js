// Check every colony's own foothold, each bore in that surface,
// geometry at every detail level and the shared pressure response.
import assert from 'node:assert/strict';
import {footholds} from './src/foothold.js';
import {unfurl} from './src/spirals.js';
const {room,spirals:s,rockwork:g}=w.garden;
const {geometry}=g.rock,contact=footholds(r);
const q=v(),ray=new T.Raycaster(),x=v(),y=v();
const report={colonies:s.colonies.length,worms:s.animals.length,
 holes:0,off:0,bad:0,detached:0,buried:0,max:0,min:0,angles:0};
const errors=[];
for(const l of s.levels){
 const mesh=l.mesh.geometry;
 for(const a of Object.values(mesh.attributes))assert.ok(a.array.every(Number.isFinite));
 const vertexCount=mesh.attributes.position.count;
 assert(mesh.index.array.every(i=>i<vertexCount));
}
for(const [i,o] of s.colonies.entries()){
 const snap=contact(o.p,o.n,.013,false);
 if(!snap||snap.p.distanceTo(o.p)>.0021){report.off++;errors.push(['root',i])}
 assert.ok(room(o.p,.013)<-.035);
 for(const [j,a] of o.bases.entries()){
    assert.ok(room(a.centre,.001)<0);
    const n=a.dir;
    const root=a.root;
    const length=a.length;
    ray.set(q.copy(root).addScaledVector(n,length*.411),x.copy(n).negate());
    let height=Infinity;
    for(const hit of ray.intersectObject(g.rock,false)){
       const f=y.subVectors(hit.point,root).dot(n)/length;
       if(Math.abs(f)<Math.abs(height))height=f;
    }
    if(!Number.isFinite(height)){report.holes++;errors.push(['bore',i,j]);continue}
    if(height<-.105){report.detached++;errors.push(['gap',i,j,round(height)])}
    if(height>.093){report.buried++;errors.push(['plug',i,j,round(height)])}
    report.min=Math.min(report.min,height);report.max=Math.max(report.max,height);
    for(let j=0;j<16;j++){
       const angle=2*Math.PI*j/16;
       q.copy(a.centre).addScaledVector(a.across,.474*length*Math.sin(angle))
           .addScaledVector(a.down,.369*length*Math.cos(angle));
       ray.set(q,x.copy(n).negate());
       const spot=ray.intersectObject(g.rock,false)[0];
       if(spot&&spot.distance<length*.19){report.angles++;errors.push(['hidden',i,a.j,j])}
    }
 }
}
for(const [i,o] of s.colonies.entries()){
   s.update(0,true);
   const a=o.bases[0];
   s.touch(a.centre,5.4,.38);
   const snapshots=s.snapshot(5.81);
   for(const b of o.bases){
      assert.equal(unfurl(b,5.21),1);
      if(unfurl(b,5.81)>.003){
         report.bad++;errors.push(['no trigger',i,b.j,round(b.centre.distanceTo(a.centre))]);
      }
      assert.equal(unfurl(b,13.654),1);
   }
   for(const b of o.bases){
      s.recall(snapshots,5.81);
      const mid=unfurl(b,8.41);
      s.touch(b.centre,8.41,.38);
      assert(Math.abs(unfurl(b,8.41)-mid)<.001);
   }
   s.recall(snapshots,5.81);
   assert.deepEqual(s.snapshot(5.81),snapshots);
}
console.log(report,errors.slice(0,28));
for(const k of ['off','holes','detached','buried','angles','bad'])assert.equal(report[k],0,k);
