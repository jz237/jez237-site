// The offline edition embeds the same payloads. Older browsers fill the destination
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
 let input;
 if(data.startsWith('./load/')){
   const response=await fetch(data);
   if(!response.ok)throw Error('Failed to load '+data);
   input=response.body;
 }else input=new Blob([decodeBytes(data)]).stream();
 const stream=input.pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer();
}
