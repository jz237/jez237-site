// Display the already graded film frames on a separate animation clock.
// Only the renderer can make pictures. This worker owns their presentation
// until the next user intervention. No readback, encoding or interpolation.
let canvas,output,epoch,frame,last,painted,reportedAt,activityAt,inspect=false
const pending=[],samples=[]
function report(){
  if(samples.length)postMessage({epoch,samples:samples.splice(0)})
}
function clear(){
  if(frame!=null)cancelAnimationFrame(frame)
  frame=null
  for(const item of pending)item.image.close()
  pending.length=0
  report()
  last=-Infinity
  painted=0
  reportedAt=null
  // Preserve the last displayed image until the page has composited the
  // live camera again. Resizing here can flash an empty canvas on pause.
}
function paint(time){
  frame=null
  const now=performance.timeOrigin+time
  let selected
  // The two rAF clocks can have different phases. Select the closest
  // frame, skipping obsolete pictures after a late display callback.
  while(pending.length&&pending[0].at<=now+pending[0].step*.5){
    selected?.image.close()
    selected=pending.shift()
  }
  if(selected){
    output.transferFromImageBitmap(selected.image)
    last=selected.at
    if(painted++%12===0){
      const period=reportedAt==null?null:(now-reportedAt)/12
      postMessage({epoch,lit:true,period,queued:pending.length})
      reportedAt=activityAt=now
    }else if(now-activityAt>500){
      // A busy device can take longer than the watchdog interval to
      // finish twelve pictures. Keep the timing windows independent.
      postMessage({epoch,alive:true})
      activityAt=now
    }
    if(inspect){
      samples.push([now,selected.t,selected.at,pending.length,performance.now()-time,epoch])
      if(samples.length>=30)report()
    }
  }
  // Keep the callback registered during a shortage. Re-registering
  // only on message arrival can miss the first available refresh.
  if(epoch!=null)frame=requestAnimationFrame(paint)
}
self.onmessage=({data})=>{
  if(data.canvas){
    canvas=data.canvas
    inspect=data.inspect
    output=canvas.getContext('bitmaprenderer',{alpha:false})
    if(!output||!self.requestAnimationFrame){postMessage({failed:true});return}
    postMessage({ready:true})
  }else if(data.start){
    clear()
    epoch=data.epoch
    if(canvas.width!==data.w)canvas.width=data.w
    if(canvas.height!==data.h)canvas.height=data.h
  }else if(data.stop){
    clear()
    epoch=null
  }else if(data.image){
    if(data.epoch!==epoch||data.at<=last||pending.length>=data.bound){
      data.image.close()
      return
    }
    // Snapshot promises may resolve out of order.
    let i=pending.length
    while(i>0&&pending[i-1].at>data.at)i--
    if(i&&pending[i-1].at===data.at){data.image.close();return}
    pending.splice(i,0,data)
    if(frame==null)frame=requestAnimationFrame(paint)
  }
}
