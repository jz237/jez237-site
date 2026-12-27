// Stop the page's event loop during a moving camera (never a resting
// exposure). Independently observe what actually made it to Chrome Viz.
async function glassPressure(p,session,beginDisplay){
 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 await p.evaluate(()=>{
   watch.tasks=[];watch.replies=[];watch.motions=[]
   const original=Worker.prototype.postMessage
   let watching=false
   Worker.prototype.postMessage=function(m,...a){
     if(!watching&&m?.op==='frame'){
       watching=true
       this.addEventListener('message',({data})=>{
         if(data.op==='motion')watch.replies.push([performance.now(),data.stamp,data.camera?.height])
       })
     }
     if(m?.op==='frame'&&m.lens.fixed&&m.lens.pin){
       const v=m.lens
       watch.motions.push([performance.now(),m.stamp,v.height,v.x,v.y,v.zoom,v.settled])
       if(watch.next&&v.zoom!==watch.next.prev&&!v.settled){
         const {cost,key}=watch.next
         watch.next=null
         setTimeout(()=>{
           const start=performance.now()
           let n=0,value=3
           do{
             for(let i=0;i<512;i++)value=Math.sqrt(i+.039+value)
             n++
           }while(performance.now()-start<cost)
           watch.tasks.push([key,start,performance.now(),n])
         },110)
       }
     }
     return Reflect.apply(original,this,[m,...a])
   }
 })
 await p.keyboard.press('KeyX')
 await p.waitForSelector('[data-pin="visor"]',{visible:true})
 await p.click('[data-pin="visor"]')
 await p.waitForFunction(()=>watch.lens?.pin?.key==='visor'&&watch.lens?.settled)
 await wait(1872)
 const finish=await beginDisplay(session,p,50)
 const spans=[],still=[]
 for(const [k,cost] of [310,462,223,644,314,330].entries()){
   const key='Zoom '+(k+1)
   const [from,old]=await p.evaluate(({cost,key})=>{
      const prev=watch.lens.zoom
      watch.next={key,cost,prev}
      return [performance.now(),prev]
   },{cost,key})
   await p.keyboard.press('KeyV')
   await p.evaluate(async old=>{
     const t=performance.now()
     while(!(watch.lens?.zoom!==old&&watch.lens?.settled&&!watch.next)){
       if(performance.now()-t>12700)throw Error('Magnifier input timed out')
       await new Promise(requestAnimationFrame)
     }
   },old)
   const end=await p.evaluate(()=>performance.now())
   spans.push([key,from,end])
   const start=Date.now()
   do{
     await wait(143)
     const info=await p.evaluate(()=>[watch.s.time,watch.lens.zoom,watch.lens.height,watch.renders.at(-1).slice(3,6)])
     if(info[3][2]===8294400&&info[3][0]===3840&&info[3][1]===2160){still.push(info);break}
   }while(Date.now()-start<12000)
   await wait(617)
 }
 const {swaps}=await finish()
 const {tasks,replies,motions}=await p.evaluate(()=>({tasks:watch.tasks,replies:watch.replies,motions:watch.motions}))
 if(still.length!==6||tasks.length!==6||still.some(q=>q[0]!==still[0][0]))throw Error('Missing 4K exposure or changed time')
 const all=[]
 const summary=tasks.map(([key,beg,end],i)=>{
    const span=spans[i]
    const rows=swaps.slice(1).map((t,j)=>[swaps[j],t,t-swaps[j]])
    const visits=rows.filter(([a,b])=>a>=span[1]&&b<=span[2])
    const affected=visits.filter(([a,b])=>a<=end+34&&b>=beg-2)
    const peak=events=>+Math.max(0,...events.map(q=>q[2])).toFixed(2)
    const count=events=>events.filter(v=>v[2]>50).length
    const frames=swaps.filter(t=>t>=beg&&t<=end).length
    all.push(...visits)
    span.push([visits.length,peak(visits),count(visits)])
    return [key,Math.round(end-beg),frames,peak(affected),count(affected)]
 })
 let backsteps=0
 for(const [key,t1,t2] of spans){
   const view=motions.filter(q=>q[0]>=t1&&q[0]<=t2)
   for(const [when,stamp,h] of replies){
     if(when<t1||when>t2||!h)continue
     const after=view.find(q=>q[0]>when)
     const before=view.find(q=>q[1]===stamp)
     if(after&&before&&(after[2]-h)*(h-before[2])< -1e-10)backsteps++
   }
 }
 const travel=await p.evaluate(spans=>spans.map(([_,start,end])=>watch.renders.filter(([t])=>t>=start&&t<=end).map(([t,d,c,x,y,n,m,corner,extra])=>[Math.round(t-start),+d.toFixed(2),+c.toFixed(1),x,y,n,extra])),spans)
 return {spans,summary,travel,replies:replies.filter(r=>!!r[2]),still,backsteps,
   count:all.length,over50:all.filter(a=>a[2]>50).length,peak:+Math.max(...all.map(a=>a[2])).toFixed(2)}
}
module.exports={glassPressure}
