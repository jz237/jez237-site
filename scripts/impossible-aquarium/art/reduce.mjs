// Reduce the offline field mesh without moving any vertices off its surface.
// Reads [vertexCount, targetTriangleCount, xyz float32, triangle indices uint32].
import {MeshoptSimplifier as simplify} from 'three/addons/libs/meshopt_simplifier.module.js';
import {readFileSync} from 'node:fs';
await simplify.ready;
const file=readFileSync(0);
const count=file.readUInt32LE(0),target=file.readUInt32LE(4);
const positions=new Float32Array(file.buffer,file.byteOffset+8,3*count);
const faces=new Uint32Array(file.buffer,file.byteOffset+8+12*count,(file.length-8-12*count)/4);
let indices,error;
const pins=new Uint8Array(count);
for(let attempt=0;attempt<12;attempt++){
 [indices,error]=simplify.simplifyWithAttributes(faces,positions,3,new Float32Array(0),0,[],pins,3*target,.016,['RegularizeLight']);
 // Preserve fine handles where edge collapse otherwise makes four faces
 // share an edge. Only the high curvature patches need their original rings.
 const edgeUse=new Map(),contact=new Set();
 for(let j=0;j<indices.length;j++){
   const a=indices[j],b=indices[(j%3)===2?j-2:j+1],key=Math.min(a,b)*count+Math.max(a,b);
   const previous=edgeUse.get(key)||0;edgeUse.set(key,previous+1);
   if(previous>=2){contact.add(a);contact.add(b)}
 }
 console.error('Vertices requiring original rings',contact.size);
 if(!contact.size)break;
 for(let i=0;i<2;i++){
   const ring=new Set(contact);
   for(let j=0;j<faces.length;j+=3){
     const a=faces[j],b=faces[j+1],c=faces[j+2];
     if(ring.has(a)||ring.has(b)||ring.has(c)){contact.add(a);contact.add(b);contact.add(c)}
   }
 }
 let extra=0;
 for(const k of contact){extra+=1-pins[k];pins[k]=1}
 if(!extra)break;
}
console.error('Relative edge error',error.toFixed(6));
process.stdout.write(Buffer.from(indices.buffer,indices.byteOffset,indices.byteLength));
