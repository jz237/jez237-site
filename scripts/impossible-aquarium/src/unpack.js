// Assets are embedded to keep file://, local servers and the hosted
// edition on the same loading path. Old browsers can fill the destination
// byte array directly without a callback and a temporary JavaScript array.
export function decodeBytes(data){
 let bytes;
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data);
 else{
   const s=atob(data);
   bytes=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
 }
 return bytes;
}
export async function inflate(data){
 const stream=new Blob([decodeBytes(data)]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer();
}
