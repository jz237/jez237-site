// Every small colony on limestone starts with one ring tucked under
// the surface. Count those rings in the finished mesh, then look for
// the surface immediately above each one along its stalk.
import {scatter} from './src/fragments.js';
import {footholds} from './src/foothold.js';
const g=r.display,fine=g.attributes.position.array.slice();
for(let j=0;j<fine.length;j++)fine[j]+=g.attributes.rounded.array[j];
const near={pos:fine,normals:Float32Array.from(g.attributes.refined.array,x=>x/127),geo:{index:g.nearIndex}};
for(const [mobile,source] of [[false,r],[true,r],[false,near]]){
 w.mobile=mobile;
 const settle=footholds(source);
 const groups=scatter(w,mobile?{...r,display:r.geo}:r);
 let total=0,above=0,shallow=0,missing=0,deepest=0,invalid=0;
 for(const mesh of groups){
    if(mesh.name.endsWith('_-1'))continue;
    const {position,life,normal}=mesh.geometry.attributes;
    const a=v(),b=v(),q=v(),axis=v();
    for(let i=0;i<position.count;i++){
       if(!Number.isFinite(q.fromBufferAttribute(position,i).lengthSq()+axis.fromBufferAttribute(normal,i).lengthSq()))invalid++;
       if(life.getX(i)!==10||life.getY(i)>=0||i>0&&life.getX(i-1)===10&&life.getY(i-1)<0)continue;
       let count=0;a.set(0,0,0);b.set(0,0,0);
       for(;life.getY(i+count)<0;count++)a.add(q.fromBufferAttribute(position,i+count));
       for(let j=0;j<count;j++)b.add(q.fromBufferAttribute(position,i+count+j));
       axis.subVectors(b,a).normalize();a.divideScalar(count);
       const hit=settle(a,axis,.024);
       total++;
       if(!hit){if(!mobile)console.log('unsupported',pt(a),pt(axis),count);missing++;continue}
       const h=q.subVectors(hit.p,a).dot(axis);
       if(h<0){if(!mobile)console.log('above',pt(a),pt(axis),count,h);above++;}else if(h<.002)shallow++;
       deepest=Math.max(deepest,h);
    }
 }
 console.log({refined:source===near,mobile,total,above,shallow,missing,deepest,invalid});
 if(invalid||total<1200||missing+above>0)process.exitCode=1;
}
