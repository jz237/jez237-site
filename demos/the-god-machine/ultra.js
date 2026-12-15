// Hybrid renderer: keep the geometry/depth path identical on both APIs.
// WebGPU integrates scattered light at one-third scale, then reconstructs at native resolution.
const code=`
@group(0) @binding(0) var frame: texture_2d<f32>;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var scatter: texture_storage_2d<rgba16float,write>;
@group(0) @binding(3) var aerial: texture_2d<f32>;
fn read(p:vec2f)->vec3f{
 let c=textureSampleLevel(frame,samp,p,0.).rgb;
 return c*c;
}
@compute @workgroup_size(8,8)
fn haze(@builtin(global_invocation_id) id:vec3u){
 let res=vec2f(textureDimensions(scatter));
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
 textureStore(scatter,id.xy,vec4f(light*.009+beam*.0046,1.));
}
@vertex fn triangle(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);
}
@fragment fn expose(@builtin(position) pos:vec4f)->@location(0) vec4f{
 let texel=1./vec2f(textureDimensions(frame));
 let uv=pos.xy*texel;
 let f=read(uv);let dx=vec2f(texel.x,0.);let dy=vec2f(0.,texel.y);
 let box=.25*(read(uv+dx)+read(uv-dx)+read(uv+dy)+read(uv-dy));
 let detail=clamp(.23*(f-box),vec3f(-.021),vec3f(.027));
 let h=texel*3.4;
 let limb=(textureSample(aerial,samp,uv).rgb*2.+textureSample(aerial,samp,uv+h).rgb+textureSample(aerial,samp,uv-h).rgb+textureSample(aerial,samp,uv+vec2f(h.x,-h.y)).rgb+textureSample(aerial,samp,uv+vec2f(-h.x,h.y)).rgb)/6.;
 let colour=max(vec3f(0.),f+detail+limb*(1.-f));
 return vec4f(sqrt(colour),1.);
}`
export async function gpuOptics(canvas,onLoss){
 if(!navigator.gpu)return null
 let adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter||adapter.info?.isFallbackAdapter)return null
 const device=await adapter.requestDevice(),out=document.createElement('canvas')
 let dead=false,source,veil,ca,ra,w=0,h=0
 function close(){
 if(dead)return
 dead=true;out.remove();source?.destroy();veil?.destroy();device.destroy()
 }
 function fail(){if(!dead){close();onLoss()}}
 device.lost.then(fail);device.addEventListener('uncapturederror',fail)
 out.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none'
 const context=out.getContext('webgpu'),format=navigator.gpu.getPreferredCanvasFormat()
 context.configure({device,format,alphaMode:'opaque'})
 const module=device.createShaderModule({code})
 const errs=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error')
 if(errs.length){close();throw Error(errs.map(x=>x.message).join(';'))}
 const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'haze'}})
 const film=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'triangle'},fragment:{module,entryPoint:'expose',targets:[{format}]}})
 const sampler=device.createSampler({minFilter:'linear',magFilter:'linear'})
 function bind(p,id){return device.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:source.createView()},{binding:1,resource:sampler},{binding:id,resource:veil.createView()}]})}
 const U=GPUTextureUsage
 return {close,present(){
 if(dead)return
 try{
 if(canvas.width!==w||canvas.height!==h){
 source?.destroy();veil?.destroy();w=out.width=canvas.width;h=out.height=canvas.height
 source=device.createTexture({size:[w,h],format:'rgba8unorm',usage:U.TEXTURE_BINDING|U.COPY_DST|U.RENDER_ATTACHMENT})
 veil=device.createTexture({size:[Math.ceil(w/3),Math.ceil(h/3)],format:'rgba16float',usage:U.STORAGE_BINDING|U.TEXTURE_BINDING})
 ca=bind(pipeline,2);ra=bind(film,3)
 }
 device.queue.copyExternalImageToTexture({source:canvas},{texture:source},[w,h])
 let encoder=device.createCommandEncoder(),c=encoder.beginComputePass()
 c.setPipeline(pipeline);c.setBindGroup(0,ca);c.dispatchWorkgroups(Math.ceil(w/24),Math.ceil(h/24));c.end()
 let p=encoder.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]})
 p.setPipeline(film);p.setBindGroup(0,ra);p.draw(3);p.end();device.queue.submit([encoder.finish()])
 if(!out.isConnected)canvas.after(out)
 }catch{fail()}
 }}
}
