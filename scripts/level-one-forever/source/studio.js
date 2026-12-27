import {Director} from './view.js'
import {Journey} from './world.js'
import {Pipeline} from './pipeline.js'
import {Continuity} from './continuity.js'
export {Director}
// Creating, compiling and warming the full scene can take hundreds of milliseconds.
// Keep those tasks off the input, audio and physics thread.
if(typeof document==='undefined'){
  const line=new Continuity()
  let scene
  self.onmessage=async ({data})=>{
    const {op,width,height,ratio,quality}=data
    if(op==='sync'){
      // Ordered after the last completed submission. There is only one
      // reply regardless of how long the window's event loop was busy.
      const same=line.stamp===data.stamp,steps=same?line.steps:0
      const camera=same?line.camera:null
      line.rest()
      postMessage({op:'motion',stamp:data.stamp,start:line.sent,buffer:line.buffer,steps,camera,move:line.move,held:line.held})
      return
    }
    if(op!=='frame')line.rest()
    try{
      if(op==='open'){
        scene=new Director(data.canvas,data.mobile)
        scene.splitPrint=!!data.splitPrint
        if(!scene.r)throw new Error('No GPU context in the worker')
        const gl=scene.r.getContext(),ext=import.meta.env.DEV&&gl.getExtension('WEBGL_debug_renderer_info')
        scene.quality=quality;scene.scale=data.scale;scene.strain=data.strain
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
        scene.pipe=new Pipeline(gl)
        postMessage({op:'ready',limited:!!scene.limitedTransfer,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
      }else if(op==='aim'){
        const pin=scene.aim(data.key,data.side)
        postMessage({op:'aim',number:data.number,pin})
      }else if(op==='flat'){
        scene.splitPrint=false;scene.pair=null;scene.still.reset()
      }else if(op==='handoff'){
        scene.limitTransfers()
      }else if(op==='size'){
        scene.quality=quality;scene.scale=data.scale;scene.strain=data.strain
        scene.size(width,height,ratio)
      }else if(op==='frame'){
        line.rest()
        const pipe=scene.pipe,wait=pipe.available()
        if(wait)await wait
        Object.assign(scene.view,data.lens)
        const t=performance.now()
        const extra=line.accept(scene,data.state,data.stamp)
        const first=scene.r.info.render.frame
        scene.draw(data.state,null)
        const submitted=first!==scene.r.info.render.frame
        if(submitted)pipe.mark(t)
        const delta=performance.now()-t
        const part=scene.still.part,printing=!!scene.still.strips
        scene.still.part=null
        const outputPixels=scene.canvas.width*scene.canvas.height*(scene.still.strips===4?4:1)
        const reply={op:'drawn',extra,part,printing,...(import.meta.env.DEV?{layers:scene.still.count}:{}),delta,stamp:data.stamp,outputPixels,inspect:!!scene.view.fixed,moving:scene.view.fixed&&!scene.view.settled,width:scene.modernRT.width,height:scene.modernRT.height}
        // While an older frame is outstanding the page holds just the
        // newest input. It will send that pose when we return the credit.
        const hold=pipe.available()
        if(hold)await hold
        reply.debt=pipe.read()
        postMessage(reply,part?[part.image]:[])
      }
    }catch(e){line.rest();postMessage({op:'error',error:String(e)})}
  }
}
