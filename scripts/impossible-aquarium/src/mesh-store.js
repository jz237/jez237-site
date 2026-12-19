// Store only reproducible meshes. Replace the previous entry per device
// and section, even across releases. Storage is optional in private tabs.
const revision=typeof MESH_REV==='string'?MESH_REV:'';
// Each non-rock section carries its own content revision. Keep the
// storage format independent of all geometry and material changes.
const versionOf=key=>key.startsWith('rock')?revision:'rows-2';
let opening;
function database(){
 if(!revision||!globalThis.indexedDB||globalThis.location.protocol==='file:'||globalThis.location.search.includes('nocache'))return Promise.resolve(null);
 return opening??=new Promise(resolve=>{
   const req=indexedDB.open('impossible-aquarium-mesh',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('reef');
   req.onsuccess=()=>resolve(req.result);
   req.onblocked=req.onerror=()=>resolve(null);
 });
}
export async function restoreMesh(key){
 let timer;
 try{
   return await Promise.race([new Promise(resolve=>timer=setTimeout(()=>resolve(null),12500)),(async()=>{
     const db=await database();
     if(!db)return null;
     return new Promise(resolve=>{
       const req=db.transaction('reef').objectStore('reef').getAll(IDBKeyRange.bound([key,0],[key,512]));
       req.onsuccess=()=>{
         const [header,...blocks]=req.result;
         if(header?.revision!==versionOf(key)||blocks.length!==header.blocks)return resolve(null);
         if(blocks.length)header.mesh.rows=blocks.flat();
         resolve(header.mesh);
       };
       req.onerror=()=>resolve(null);
     });
   })()]);
 }catch{return null}finally{clearTimeout(timer)}
}
export async function storeMesh(key,mesh,queued){
 try{
   const db=await database();
   if(!db)return;
   await new Promise(resolve=>{
     const tx=db.transaction('reef','readwrite');
     tx.oncomplete=resolve;
     tx.onabort=tx.onerror=()=>{console.warn('Skipping mesh cache',key,tx.error?.name);resolve()};
     const table=tx.objectStore('reef');
     table.delete(IDBKeyRange.bound([key,0],[key,512]));
     const rows=mesh.rows||[],blocks=Math.ceil(rows.length/8);
     table.put({revision:versionOf(key),blocks,mesh:blocks?{...mesh,rows:null}:mesh},[key,0]);
     for(let i=0;i<blocks;i++)table.put(rows.slice(i*8,i*8+8),[key,i+1]);
     queued?.();
   });
 }catch(e){console.warn('Mesh cache unavailable',key,e.name)} // Quota pressure must never block a visit.
}
