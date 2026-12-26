// Worker deliberately receives blobs, not URLs. No secondary network stack.
// Serial conversion avoids a burst of 50 full-size images on a small device.
let tail=Promise.resolve();
self.onmessage=({data:{id,blob,options,cut=[]}})=>{
 tail=tail.then(async()=>{
  try{
   const sheet=await createImageBitmap(blob,...cut,options);
   self.postMessage({id,sheet},[sheet])
  }catch{self.postMessage({id})}
 })
};
