// A decoded HTMLImageElement may still force a whole WebP decode on the
// thread that paints the next frame. Prepare the GPU's orientation up front.
let capable,lab,disabled=false,number=0;
const jobs=new Map();
function closeLab(){
 disabled=true;lab?.terminate();lab=null;
 for(const resolve of jobs.values())resolve(null);
 jobs.clear()
}
// Ask for the small worker before any image fetches are queued. With HTTP/1
// the worker's first message might otherwise trail the entire storefront.
if(globalThis.Worker&&globalThis.createImageBitmap){
 try{
   lab=new Worker(new URL('./lab.js',import.meta.url),{name:'Market Street • darkroom'});
   lab.onerror=closeLab;lab.onmessageerror=closeLab;
   lab.onmessage=({data:{id,sheet}})=>{
    const job=jobs.get(id);
    if(job){jobs.delete(id);job(sheet)}else sheet?.close()
   }
 }catch{closeLab()}
}else disabled=true;
async function develop(blob,options,cut){
 if(!disabled){
  try{
   const id=number++;
   const image=await new Promise(resolve=>{
    const until=setTimeout(closeLab,12000);
    jobs.set(id,b=>{clearTimeout(until);resolve(b)});
    lab.postMessage({id,blob,options,cut})
   });
   if(image)return image
  }catch{closeLab()}
 }
 return createImageBitmap(blob,...cut,options)
}
async function canFlip(){
 if(!globalThis.createImageBitmap)return false;
 try{
  const c=document.createElement('canvas');c.width=2;c.height=2;
  const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#f00';g.fillRect(0,0,2,1);
  g.fillStyle='#00f';g.fillRect(0,1,2,1);
  const b=await createImageBitmap(c,{imageOrientation:'flipY',premultiplyAlpha:'none'});
  g.drawImage(b,0,0);b.close();
  return g.getImageData(0,0,1,1).data[2]>220
 }catch{return false}
}
// Two contact sheets serve five different stops. Keep the compressed pair
// (1.56 MiB), not two decoded originals, and never re-fetch on each crop.
const sheets=new Map();
async function source(src){
 const res=await fetch(src);
 if(!res.ok)throw Error(src+' HTTP '+res.status);
 return res.blob()
}
function sheet(src){
 if(!sheets.has(src)){
  const blob=source(src);
  blob.catch(()=>sheets.delete(src));sheets.set(src,blob)
 }
 return sheets.get(src)
}
export async function negative(src,limit,cut=[]){
 // The displacement field is read by a canvas before becoming a GL sampler.
 if(src!=='scene/emulsion.webp'&&await (capable??=canFlip())){
  const blob=await (cut.length?sheet(src):source(src));
  try{
   const options={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'};
   if(limit){options.resizeWidth=limit;options.resizeQuality='high'}
   return await develop(blob,options,cut)
  }catch{ /* use the conventional image path on older browsers */ }
 }
 const im=new Image();im.decoding='async';im.src=src;await im.decode();
 if(cut.length){
  const region=document.createElement('canvas');
  region.width=cut[2];region.height=cut[3];
  region.getContext('2d').drawImage(im,...cut,0,0,region.width,region.height);
  return region
 }
 if(!limit||im.width<=limit)return im;
 const scaled=document.createElement('canvas');scaled.width=limit;
 scaled.height=Math.round(im.height*limit/im.width);
 scaled.getContext('2d').drawImage(im,0,0,limit,scaled.height);
 return scaled
}
