// A scheduler yield alone can continue before paint. This also lets the
// compositor submit the photograph while GL links the next shot. Keep the
// timeout for tabs hidden after the first visibility check.
export async function pauseForPaint(guard){
 if(!document.hidden)await new Promise(done=>{
  const frame=requestAnimationFrame(()=>{
   clearTimeout(timer);setTimeout(done,0)
  });
  const timer=setTimeout(()=>{cancelAnimationFrame(frame);done()},86);
 });
 await guard.ready()
}

// CPU submission time badly underestimates the queued work. A 20 ms burst
// used to commit over twenty million pixels and stall at the paving stones.
async function spool(renderer,photos,guard){
 let start=performance.now(),pixels=0;
 for(const image of photos){
  if(document.hidden)break;
  const cost=image.image.width*image.image.height;
  if(pixels&&(pixels+cost>3330000||performance.now()-start>5.1)){
   await pauseForPaint(guard);
   if(document.hidden)break;
   pixels=0;start=performance.now()
  }
  renderer.initTexture(image);
  pixels+=cost
 }
}
export async function preflight(renderer,scene,camera,film,fibers,guard){
 if(document.hidden)return;
 const photos=new Set(film.stock);
 if(fibers)for(const plate of fibers.stock)photos.add(plate);
 scene.traverse(object=>{
  if(!object.material)return;
  const pages=Array.isArray(object.material)?object.material:[object.material];
  for(const m of pages)if(m.map?.image&&!m.map.isRenderTargetTexture)photos.add(m.map)
 });
 // Let the old compositor finish before queueing the shader batch.
 // On immediate entry, Chrome can drain its entire GL queue when the
 // previous page's layer tree retires, about 1 s after navigation.
 // On a cold visit the network already spans that interval. On a hot
 // visit only submission waits; the shot, controls and speech are live.
 const free=1090-performance.now();
 if(free>0&&!document.hidden)await new Promise(r=>setTimeout(r,Math.min(free,575)));
 await guard.ready();
 await spool(renderer,photos,guard);
 await pauseForPaint(guard);
 if(document.hidden)return;
 // Match the render target (and therefore transfer function) of each shot.
 film.begin();
 const jobs=[renderer.compileAsync(scene,camera)];
 if(fibers){film.valley();jobs.push(fibers.warm(renderer))}
 renderer.setRenderTarget(null);jobs.push(film.warm());
 await Promise.all(jobs);await guard.ready()
}
