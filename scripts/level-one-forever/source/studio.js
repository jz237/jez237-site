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
        postMessage({op:'ready',gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
      }else if(op==='size'){
        scene.quality=quality;scene.scale=data.scale
        scene.size(width,height,ratio)
      }else if(op==='frame'){
        Object.assign(scene.view,data.lens)
        const t=performance.now()
        scene.draw(data.state,null)
        const delta=performance.now()-t
        postMessage({op:'drawn',...(import.meta.env.DEV?{layers:scene.still.count}:{}),delta,stamp:data.stamp,width:scene.modernRT.width,height:scene.modernRT.height})
      }
    }catch(e){postMessage({op:'error',error:String(e)})}
  }
}
