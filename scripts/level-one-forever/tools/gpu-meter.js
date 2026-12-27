// Loaded only by the local diagnostic browser, before the unmodified module.
;(()=>{
  const context=OffscreenCanvas.prototype.getContext
  const send=self.postMessage
  const markers=[]
  let gl,last=0
  OffscreenCanvas.prototype.getContext=function(...args){
    const got=Reflect.apply(context,this,args)
    if(args[0]==='webgl2'&&got&&!gl)gl=got
    return got
  }
  self.postMessage=function(d,...rest){
    if(d?.op==='drawn'&&gl){
      const t=performance.now()
      let n=0
      while(markers.length){
        const sync=markers[0]
        const status=gl.clientWaitSync(sync.token,0,0)
        if(status===gl.TIMEOUT_EXPIRED)break
        n++;gl.deleteSync(sync.token);markers.shift()
      }
      const waiting=markers.length,delay=waiting?t-markers[0].now:0
      if(waiting<24){
        const token=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
        markers.push({token,now:t})
      }
      d.observe=[waiting,+delay.toFixed(1),n,+(performance.now()-t).toFixed(2),Math.round(t-last)]
      last=t
    }
    return Reflect.apply(send,this,[d,...rest])
  }
})()
