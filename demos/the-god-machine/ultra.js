// Hybrid renderer: keep the geometry/depth path identical on both APIs.
// Only light travels back from WebGPU. Never put another swapchain over the film:
// a compositor can present black even when the GPU texture itself is correct.
const code=`
@group(0) @binding(0) var frame: texture_2d<f32>;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var<storage,read_write> scatter: array<u32>;
fn read(p:vec2f)->vec3f{
 let c=textureSampleLevel(frame,samp,p,0.).rgb;
 return c*c;
}
@compute @workgroup_size(8,8)
fn haze(@builtin(global_invocation_id) id:vec3u){
 let res=ceil(vec2f(textureDimensions(frame))/3.);
 if(any(id.xy>=vec2u(res))){ return; }
 let uv=(vec2f(id.xy)+.5)/res;
 var light=vec3f(0.);var beam=vec3f(0.);
 let theta=fract(dot(vec2f(id.xy),vec2f(.6812,.359)))*6.283;var d=vec2f(cos(theta),sin(theta));
 // Follow locally dominant highlights rather than a fixed centre.
 var centroid=vec2f(0.);var norm=.001;
 for(var j=0;j<12;j++){
  let theta=f32(j)*2.39996;
  let tap=vec2f(cos(theta),sin(theta))*(.008+.005*f32(j));
  let power=max(0.,dot(read(uv+tap),vec3f(.22,.71,.07))-.43);
  centroid+=tap*power;norm+=power;
 }
 let line=(centroid/norm)*.039;
 var weight=1.;
 for(var j=0;j<36;j++){
  let x=f32(j)+fract(theta*5.);
  d=vec2f(-.7374*d.x+.6755*d.y,-.6755*d.x-.7374*d.y);
  let r=(.43+x*x*.023)/res;
  let radiance=read(uv+r*d);
  light+=max(vec3f(0.),radiance-.58)*weight;
  let s=read(uv+x*line);
  beam+=max(vec3f(0.),s-.68)*weight;
  weight*=.942;
 }
 // A square-root encoding keeps precision in dim shafts; alpha stores the
 // reference luminance so fast flying objects don't leave light silhouettes.
 let luma=dot(textureSampleLevel(frame,samp,uv,0.).rgb,vec3f(.22,.71,.07));
 let energy=light*.009+beam*.0046;
 scatter[id.x+id.y*u32(res.x)]=pack4x8unorm(vec4f(sqrt(energy*4.),luma));
}`
export async function gpuOptics(canvas,post,onLoss){
 if(!navigator.gpu)return null
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter||adapter.info?.isFallbackAdapter)return null
 const device=await adapter.requestDevice()
 let dead=false,source,scatter,slots=[],bind,width=0,height=0,generation=0,serial=0,shown=0
 function release(){
  generation++
  source?.destroy();scatter?.destroy()
  for(const s of slots)s.buffer.destroy()
  slots=[]
 }
 function close(){
  if(dead)return
  dead=true;release();device.destroy()
 }
 function fail(){if(!dead){close();onLoss()}}
 device.lost.then(fail);device.addEventListener('uncapturederror',fail)
 let pipeline,sampler
 try{
  const module=device.createShaderModule({code})
  const errs=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error')
  if(errs.length)throw Error(errs.map(x=>x.message).join(';'))
  pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'haze'}})
  sampler=device.createSampler({minFilter:'linear',magFilter:'linear'})
 }catch(e){close();throw e}
 if(dead)return null
 const T=GPUTextureUsage,B=GPUBufferUsage
 function allocate(){
  release();post.clearLight()
  width=canvas.width;height=canvas.height
  const size=Math.ceil(width/3)*Math.ceil(height/3)*4
  source=device.createTexture({size:[width,height],format:'rgba8unorm',usage:T.TEXTURE_BINDING|T.COPY_DST|T.RENDER_ATTACHMENT})
  scatter=device.createBuffer({size,usage:B.STORAGE|B.COPY_SRC})
  for(let i=0;i<3;i++)slots.push({busy:false,buffer:device.createBuffer({size,usage:B.COPY_DST|B.MAP_READ})})
  bind=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
   {binding:0,resource:source.createView()},{binding:1,resource:sampler},{binding:2,resource:{buffer:scatter}}]})
 }
 // Non-blocking staging ring. Drop work rather than waiting on the GPU. Old
 // buffers may finish after a resize, toggle, chapter change or lost device.
 async function receive(slot,id,token,time){
  const b=slot.buffer
  try{
   await b.mapAsync(GPUMapMode.READ)
   if(token===generation&&id>shown&&!dead){
    post.receiveLight(new Uint8Array(b.getMappedRange()),Math.ceil(width/3),Math.ceil(height/3),time)
    shown=id
   }
  }catch(e){if(token===generation)fail()}
  finally{if(b.mapState==='mapped')b.unmap();slot.busy=false}
 }
 return {close,present(){
  if(dead||!canvas.width||!canvas.height)return
  try{
   if(canvas.width!==width||canvas.height!==height)allocate()
   const slot=slots.find(s=>!s.busy)
   if(!slot)return
   slot.busy=true
   device.queue.copyExternalImageToTexture({source:canvas},{texture:source},[width,height])
   const encoder=device.createCommandEncoder(),c=encoder.beginComputePass()
   c.setPipeline(pipeline);c.setBindGroup(0,bind);c.dispatchWorkgroups(Math.ceil(width/24),Math.ceil(height/24));c.end()
   encoder.copyBufferToBuffer(scatter,0,slot.buffer,0,slot.buffer.size)
   device.queue.submit([encoder.finish()])
   receive(slot,++serial,generation,post.clock)
  }catch{fail()}
 }}
}
