import {Trace} from './memory.js'
import {T} from './photon.js'

// Draw into a temporary trace. Cancel never touches the original or its saved copy.
export function editor(commit,hold,resume){
 const box=document.createElement('dialog')
 box.innerHTML='<header>Draw a new signal</header><canvas aria-label="Drawing area"></canvas><footer><button>Cancel</button><button>Clear</button><button disabled>Use drawing</button></footer>'
 document.body.append(box)
 const pad=box.querySelector('canvas'),ctx=pad.getContext('2d'),[cancel,clear,apply]=box.querySelectorAll('button')
 let trace,pen=null,t0,stroke=[]
 function reset(){
  pen=null;stroke=[];trace=new Trace();t0=performance.now()
  pad.width=pad.clientWidth*2;pad.height=pad.clientHeight*2;ctx.scale(2,2)
  ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#ffe5a4';ctx.lineWidth=2.6;ctx.shadowColor='#ff952a';ctx.shadowBlur=9
  apply.disabled=true
 }
 function mark(e,first){
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  let time=(performance.now()-t0)/1000
  const point=[(2*x-b.width)/b.height,1-2*y/b.height,0]
  stroke.push({point,time,w:e.pressure||.6,first})
  if(stroke.length>1500)stroke=stroke.filter((_,i)=>i%2===0)
  if(first){ctx.beginPath();ctx.moveTo(x,y)}
  ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y)
 }
 pad.onpointerdown=e=>{
  if(pen!==null||e.button!==0)return
  pad.setPointerCapture(e.pointerId);pen=e.pointerId;mark(e,true)
 }
 pad.onpointermove=e=>{if(e.pointerId===pen)mark(e,false)}
 pad.onpointercancel=pad.onpointerup=e=>{
  if(e.pointerId!==pen)return
  pen=null
  // Retain even a quick flick. Scale only sub-150 ms strokes to the minimum phrase duration.
  trace=new Trace()
  const duration=stroke.at(-1).time-stroke[0].time
  for(const [i,v] of stroke.entries()){
   const time=duration>0?(v.time-stroke[0].time)*Math.max(1,.16/duration):.16*i/Math.max(1,stroke.length-1)
   trace.record(v.point,2,time,v.w,v.first)
  }
  if(stroke.length>1&&(trace.pending.length<3||trace.pending.at(-1).t<=.14)){
   const a=stroke[0],b=stroke.at(-1)
   trace=new Trace()
   trace.record(a.point,2,0,a.w,true)
   trace.record(a.point.map((x,j)=>(x+b.point[j])/2),2,.08,.6,false)
   trace.record(b.point,2,.16,b.w,false)
  }
  apply.disabled=trace.pending.length<3
 }
 clear.onclick=reset
 cancel.onclick=()=>box.close()
 apply.onclick=()=>{
  trace.commit()
  if(trace.user){commit(trace.events);box.close()}
 }
 box.onclose=resume
 return {open(){hold();box.showModal();reset()},get active(){return box.open}}
}

// Select the nearest visible side of a real memory panel, not a screen-space hotspot.
export function picker(canvas,cam){
 const ray=new T.Raycaster(),p=new T.Vector2()
 let lit=null,press=null
 function hit(e,panels){
  if(!panels)return null
  let rect=canvas.getBoundingClientRect()
  p.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
  ray.setFromCamera(p,cam)
  return ray.intersectObjects(panels,true)[0]?.object.parent??null
 }
 function highlight(a){
  if(lit===a)return
  if(lit)lit.children[0].material.color.setScalar(1)
  lit=a
  if(lit)lit.children[0].material.color.setScalar(1.85)
  canvas.style.cursor=lit?'pointer':''
 }
 return {
  down(e,panels){
   press=null
   let a=hit(e,panels)
   if(!a)return false
   highlight(a);press={id:e.pointerId,x:e.clientX,y:e.clientY,index:panels.indexOf(a)%6}
   return true
  },
  move(e,panels){
   if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9)press=null
   if(e.pointerType==='mouse')highlight(hit(e,panels))
   return !!press
  },
  up(e){
   let a=press;press=null;highlight(null)
   return a&&a.id===e.pointerId&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<=9?a.index:null
  },
  clear(){press=null;highlight(null)}
 }
}
