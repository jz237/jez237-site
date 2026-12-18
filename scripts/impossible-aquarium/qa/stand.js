import assert from 'node:assert/strict';
import {nudibranch} from './src/doris.js';
const visitor=nudibranch(w);
const {sets,bundles}=visitor.colony;
const origin=v(),top=v(),sample=v(),axis=v(),tmp=v();
const rock=visitor.ledge;
const cam={position:v(-.22,-1.07,-.49)};
let lowest=1,high=-1,openSpace=1,free=1,diameter=0,depth=1;
const path=Array.from({length:642},(_,i)=>rock.point(v(),rock.length*i/642,7));
for(const [k,group] of sets.entries()){
   const m=bundles[k],g=m.geometry;
   assert.equal(m.count,group.length);
   assert(m.count>=16);
   for(const key in g.attributes)assert(g.attributes[key].array.every(Number.isFinite));
   console.log(m.name,m.count,'animals or outlets,',m.count*g.index.count/3,'triangles');
   for(const {info,mat} of group){
      axis.setFromMatrixColumn(mat,1);
      assert(axis.y>.00019&&mat.determinant()>0,'Siphon orientation');
      const space=tmp.setFromMatrixColumn(mat,0).length();
      for(const fine of (w.mobile?[0]:[0,1])){
         origin.setFromMatrixPosition(mat);
         origin.y+=info[2]*fine;
         top.copy(origin).add(axis);
         diameter=Math.max(diameter,2.*space);
         rock.view(cam,fine);
         const h=(rock.stone(origin.x*1000,origin.z*1000)-1140)*.001;
         const offset=origin.y-h;
         high=Math.max(high,offset);
         lowest=Math.min(lowest,offset);
         depth=Math.min(depth,top.y-(rock.stone(top.x*1000,top.z*1000)-1140)*.001);
         const room=Math.min(w.garden.room(top,.058),w.garden.room(origin,.058));
         free=Math.min(free,room-space);
         for(const p of path){
            const d=top.distanceTo(p);
            openSpace=Math.min(openSpace,d-space);
         }
      }
      const row=Array.from(g.attributes.position.array.slice(0,3));
      const vertex=sample.fromArray(row).applyMatrix4(mat);
      assert(Number.isFinite(vertex.x+vertex.y+vertex.z));
   }
}
console.log({low:lowest,high,depth,openSpace,free,diameter});
assert(openSpace>.01&&free>.008,'Insufficient clearance');
assert(lowest>-.004&&high<0,'Lifted or sunken root');
assert(depth>0,'No visible top');
