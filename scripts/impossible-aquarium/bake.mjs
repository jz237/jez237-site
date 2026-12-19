// Generate deterministic hot-path data for hosted builds. The file
// edition keeps the same procedural fallback, including lower-end GPUs.
import {readFileSync as read} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';

export async function samples(snapshot){
 const program=await build({stdin:{contents:`
 import {decode,sediment} from './src/geology.js';
 import {scatterGeometry} from './src/fragments.js';
 import {erode} from './src/erosion.js';
 import {lip} from './src/lip.js';
 export async function run(){
   const s=await decode(),{geometry,...surface}=sediment(s),trace=[];
   Object.assign(s,surface,{display:lip(erode(s.geo)),sand:{geometry,material:{uniforms:{}}}});
   scatterGeometry({mobile:false,trace},s,[]);
   return [new Float64Array(trace),geometry.attributes];
 }`,resolveDir:process.cwd()},plugins:[{name:'rock',setup(b){
   b.onLoad({filter:/geology[.]js$/},({path})=>({contents:read(path,'utf8')+'\nexport {decode};'}));
 }}],alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,format:'iife',globalName:'terrain',loader:{'.gz':'base64','.webp':'empty'}});
 const terrain=Function('location',program.outputFiles[0].text+';return terrain;')({search:'',protocol:'file:'});
 const [table,arrays]=await terrain.run();
 if(snapshot){
   // Delta-coded Float32 heights and occlusion. Coordinates in the
   // horizontal plane are exactly recoverable from the radial grid.
   const n=arrays.position.count,bytes=Buffer.alloc(n*8);
   for(const [channel,a] of [arrays.position,arrays.occ].entries()){
     const bits=new Uint32Array(a.array.buffer);
     let last=0;
     for(let i=0;i<n;i++){
       const word=bits[i*a.itemSize+(channel?0:1)],d=(word-last)|0;
       last=word;
       for(let k=0;k<4;k++)bytes[(channel*4+k)*n+i]=d>>>(8*k);
     }
   }
   snapshot(gzipSync(bytes,{level:7}));
 }
 if(!table.length||table.length%6)throw Error('Invalid hit table');
 return gzipSync(Buffer.from(table.buffer),{level:8});
}

export function edges(){
 const b=gunzipSync(read('src/data/stone.gz')),n=b.readUInt32LE(0),m=b.readUInt32LE(4)*3;
 const offset=8+9*n;
 const ids=new Map(),bytes=[],face=[];
 // Encode the first appearance as zero. Most other edges were visited
 // in an adjacent triangle and their distance fits in a single byte.
 let at=0;
 for(let i=0;i<m;i++){
   const j=offset+i;
   at+=b[j]|b[j+m]<<8|b[j+2*m]<<16|b[j+3*m]<<24;
   face.push(at);
   if(face.length<3)continue;
   for(let k=0;k<3;k++){
     const a=face[k],c=face[(k+1)%3],key=Math.min(a,c)*n+Math.max(a,c);
     const id=ids.get(key);
     if(id===undefined){ids.set(key,ids.size);bytes.push(0);continue}
     let d=ids.size-id;
     while(d>127){bytes.push(128|(d&127));d>>>=7}
     bytes.push(d);
   }
   face.length=0;
 }
 if(ids.size!==m/2)throw Error('Non-manifold reef');
 return gzipSync(Buffer.from(bytes),{level:9});
}

export async function stock(){
 // Execute the very same animal builders as the worker.
 const program=await build({entryPoints:['src/nursery-worker.js'],bundle:true,format:'iife',write:false,
   alias:{three:'three/src/Three.Core.js'},loader:{'.webp':'empty','.gz':'empty'},target:'es2021'});
 let group;
 const env={postMessage(data){group=data},close(){}};
 Function('self','location',program.outputFiles[0].text)(env,{search:'',protocol:'file:'});
 await env.onmessage({data:{section:'ledge',skip:true,revision:'bake'}});
 // Transpose each attribute into byte planes of component deltas.
 // This is lossless even for normals, UV coordinates and mouth seams.
 const chunks=[],seen=new Map();
 function block(array,size=1){
   const key=createHash('sha256').update(array).digest('hex');
   if(seen.has(key))return seen.get(key);
   const src=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
   const dst=Buffer.allocUnsafe(src.length),step=array.BYTES_PER_ELEMENT*size;
   let p=0;
   for(let c=0;c<step;c++){
     let last=0;
     for(let j=c;j<src.length;j+=step){const v=src[j];dst[p++]=v-last;last=v}
   }
   const index=chunks.length;
   chunks.push(dst);seen.set(key,index);
   return [index,array.constructor.name,src.byteLength,step];
 }
 function mesh(g){
   for(const item of Object.values(g.attributes))item.array=block(item.array,item.size);
   g.index=block(g.index);return g;
 }
 mesh(group[0]);mesh(group[1]);
 for(const [,body,fin] of group[2]){mesh(body);mesh(fin)}
 const header=Buffer.from(JSON.stringify(group)),prefix=Buffer.alloc(4);
 prefix.writeUInt32LE(header.length);
 return gzipSync(Buffer.concat([prefix,header,...chunks]),{level:5});
}
