// Check that optimisations to static meshes preserve every byte.
// Node follows the production geometry path but never uploads a buffer.
import {createHash} from 'node:crypto';
import {scatter} from './src/fragments.js';
import {nocturne} from './src/night.js';
import {forest} from './src/forest.js';
import {station} from './src/shrimp.js';
w.mobile=!!process.env.MOBILE;
w.mist=new T.Group();
w.fragments=scatter(w,w.reef);
w.station=station(w);w.forest=forest(w);w.night=nocturne(w);
const map=new Map(),sums={},byName={},seen=new Set();
let bytes=0,draws=0,attributes=0;
for(const root of [w.land,w.mist,w.fauna]){
 root.traverse(m=>{
   const g=m.geometry;
   if(!g)return;
   const key=m.name||m.parent?.name||m.type;
   if(!map.has(key))map.set(key,createHash('sha256'));
   const hash=map.get(key);
   draws++;
   for(const [name,attr] of Object.entries({index:g.index,near:g.nearIndex,medium:g.midIndex,far:g.farIndex,...g.attributes,matrices:m.instanceMatrix,tints:m.instanceColor})){
     if(!attr||!process.env.ALL&&seen.has(attr))continue;
     seen.add(attr);attributes++;
     const a=attr.array;
     if(!a||!Number.isFinite(a.byteLength))throw Error('Missing '+name+' in '+key);
     hash.update(name+':'+a.constructor.name+':'+a.byteLength);
     hash.update(a);
     bytes+=a.byteLength;
     byName[name]=(byName[name]||0)+a.byteLength;
   }
 });
}
for(const [name,hash] of map)sums[name]=hash.digest('hex');
console.log(JSON.stringify({bytes,draws,attributes,byName,sums},null,2));
