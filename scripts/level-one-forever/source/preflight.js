import * as T from 'three'
// compileAsync links the programs but doesn't draw or transfer the unseen
// geometry. Visit every tile once on a tiny offscreen target, including the
// shadow casters, the reverse of the bridge and the optional close views.
export function prime(d,stage,rt){
  const r=d.r,s=stage.scene,gl=r.getContext()
  const scratch=new T.WebGLRenderTarget(12,12,{type:rt.texture.type,format:rt.texture.format,samples:rt.samples})
  const hidden=[],culled=[]
  const automatic=r.shadowMap.autoUpdate
  s.traverse(o=>{
    if(!o.visible){hidden.push(o);o.visible=true}
    if(o.geometry&&o.frustumCulled){culled.push(o);o.frustumCulled=false}
  })
  r.shadowMap.autoUpdate=false
  r.setRenderTarget(scratch)
  const detail=stage.detail
  // Load the macro index as well as the two running indices. The
  // first zoom should not have to upload a new mesh.
  detail.update({zoom:8,fixed:true},'fine',1)
  r.render(s,stage.camera)
  if(detail.variants.length){
    // Preload the lighter water grid as well as both grades of hardware.
    // The default desktop combination uses the fine grid and light fittings.
    for(const quality of ['fine','light']){
      detail.update({zoom:1},quality,1)
      r.render(s,stage.camera)
    }
    if(detail.water?.length){
      detail.reflected(true)
      r.render(s,stage.camera)
      detail.reflected(false)
    }
    detail.update({zoom:1},d.quality,d.scale)
  }
  r.setRenderTarget(null)
  r.shadowMap.autoUpdate=automatic
  for(const o of hidden)o.visible=false
  for(const o of culled)o.frustumCulled=true
  scratch.dispose()
  gl.flush()
}

// Keep the splash interactive until the warm-up commands have left the GPU
// queue. Never call finish or block the browser waiting on a sync object.
export async function drained(gl){
  const checkpoint=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(!checkpoint)return
  gl.flush()
  const stop=performance.now()+480
  do{
    await new Promise(done=>setTimeout(done,6))
  }while(gl.clientWaitSync(checkpoint,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<stop)
  gl.deleteSync(checkpoint)
}
