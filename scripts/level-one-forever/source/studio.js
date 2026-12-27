import {Director} from './view.js'
import {Journey} from './world.js'
export {Director}
// Creating, compiling and warming the full scene can take hundreds of milliseconds.
// Keep those tasks off the input, audio and physics thread.
if(typeof document==='undefined'){
  let scene
  self.onmessage=async ({data})=>{
    const {op,width,height,ratio,quality}=data
    try{
      if(op==='open'){
        scene=new Director(data.canvas,data.mobile)
        scene.splitPrint=!!data.splitPrint
        if(!scene.r)throw new Error('No GPU context in the worker')
        const gl=scene.r.getContext(),ext=import.meta.env.DEV&&gl.getExtension('WEBGL_debug_renderer_info')
        scene.quality=quality;scene.scale=data.scale
        scene.size(width,height,ratio)
        data.canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();postMessage({op:'lost'})})
        const beginning=new Journey()
        scene.draw(beginning,0,true)
        await scene.load(beginning,n=>postMessage({op:'progress',n}))
        scene.draw(beginning,0,true)
        if(scene.error)throw new Error(scene.error)
        // Finish the first canvas handoff while the playable Mono layer
        // is still visible. Input should not queue behind a startup swap.
        if(scene.limitedTransfer)await new Promise(done=>setTimeout(done,36))
        postMessage({op:'ready',limited:!!scene.limitedTransfer,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
      }else if(op==='aim'){
        const pin=scene.aim(data.key,data.side)
        postMessage({op:'aim',number:data.number,pin})
      }else if(op==='flat'){
        scene.splitPrint=false;scene.pair=null;scene.still.reset()
      }else if(op==='handoff'){
        scene.limitTransfers()
      }else if(op==='size'){
        scene.quality=quality;scene.scale=data.scale
        scene.size(width,height,ratio)
      }else if(op==='frame'){
        Object.assign(scene.view,data.lens)
        const t=performance.now()
        scene.draw(data.state,null)
        const delta=performance.now()-t
        const part=scene.still.part,printing=!!scene.still.strips
        scene.still.part=null
        const outputPixels=scene.canvas.width*scene.canvas.height*(scene.still.strips===4?4:1)
        postMessage({op:'drawn',part,printing,...(import.meta.env.DEV?{layers:scene.still.count}:{}),delta,stamp:data.stamp,outputPixels,inspect:!!scene.view.fixed,moving:scene.view.fixed&&!scene.view.settled,width:scene.modernRT.width,height:scene.modernRT.height},part?[part.image]:[])
      }
    }catch(e){postMessage({op:'error',error:String(e)})}
  }
}
