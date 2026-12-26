// Automatic resolution is a response to sustained load. A single
// interruption can produce a burst of long intervals while the browser
// drains its queue. Don't add a resize to the end of that burst.
export const sampleCount=100
export function nextFactor(factor,frames){
  const late=ms=>ms>36
  const span=frames.findLastIndex(late)-frames.findIndex(late)
  const sorted=frames.slice().sort((a,b)=>a-b)
  const median=sorted[50],p90=sorted[90]
  if(median>22||p90>36&&span>=sampleCount/2)return Math.max(.51,factor-.11)
  if(median<17.4&&p90<19.3)return Math.min(1,factor+.035)
  return factor
}

// Budget in full-resolution pixels. Reflections and both views of a
// split use the same scratch textures. Keep derivative quads intact,
// and retain capacity for small changes in automatic resolution.
export function stripLayout(w,h,environment,previous={}){
  const area=w*h
  const normal=area/(area>4194304?10:12)
  // On desktop group more work between framebuffer changes. Stop
  // growing at six strips for 1080p until the normal budget catches up.
  const desktop=environment>=1024?Math.min(area/6,345600):0
  const needed=Math.max(65536,Math.ceil(Math.max(normal,desktop))+w)
  const shrink=needed<previous.budget/2
  const width=Math.max(w+(w&1),environment,shrink?0:previous.width||0)
  const budget=Math.max(shrink?0:previous.budget||0,needed)
  const height=Math.min(4096,2*Math.max(1,Math.floor(budget/(width*2))))
  return {budget,width,height}
}
