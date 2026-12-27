// Trace the time while the camera is changing pose. A settled inspection
// view intentionally stops generating pictures once the exposure is complete.
async function driveClose(p,session,beginDisplay){
 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 await wait(810)
 await p.evaluate(()=>{
    addEventListener('click',e=>{
      if(e.target.closest('[data-pin]'))watch.input=performance.now()
    },true)
    addEventListener('pointerdown',()=>watch.down=performance.now(),true)
 })
 const finish=await beginDisplay(session,p)
 const spans=[],still=[]
 let ordinal=0
 const settle=async(key,moved)=>{
   const pose=await p.evaluate(async({key,moved})=>{
     const obs=window.watch
     const start=moved?obs.down:obs.input
     let first=performance.now(),m=0
     do{
       await new Promise(requestAnimationFrame)
       if(!obs.lens.settled)m++
       if(performance.now()-first>5000)throw Error('Camera settling timeout')
     }while(obs.lens.pin?.key!==key||!obs.lens.settled||m<1)
     return [key+(moved?' orbit':''),start,performance.now(),m]
   },{key,moved})
   if(!pose[1])throw Error('No input timestamp')
   spans.push(pose)
   await wait(1450)
   const full=await p.evaluate(()=>[watch.lens.pin?.key,watch.lens.settled,watch.s.time,watch.renders.at(-1).slice(3,6),watch.lens.orbit])
   if(!full[1]||full[0]!==key||full[3][2]!==8294400||full[3][0]!==3840||full[3][1]!==2160||moved&&Math.abs(full[4])<.01)throw Error('Missing 4K view '+JSON.stringify(full))
   still.push(full)
 }
 for(const key of ['visor','gauge','lamp','scarf','badge','laces']){
    if(!ordinal)await p.keyboard.press('KeyX')
    else await p.click('#macro')
    await p.waitForSelector('[data-pin="'+key+'"]',{visible:true})
    await p.click('[data-pin="'+key+'"]')
    await settle(key,false)
    if(!(ordinal%2)){
      await p.mouse.move(2050,975)
      await p.mouse.down()
      for(let i=1;i<=32;i++){
         await p.mouse.move(2050-i*5,975+i*2)
         await wait(12)
      }
      await p.mouse.up()
      await settle(key,true)
      await p.mouse.click(1753,983)
      await wait(1440)
    }
    ordinal++
 }
 await p.keyboard.press('Escape')
 await wait(500)
 const back=await p.evaluate(()=>[watch.s.time,watch.lens.fixed,watch.errs])
 if(back[0]<=still[0][2]||back[1]||back[2].length||still.some(a=>a[2]!==still[0][2]))throw Error('Check frozen clock and resume')
 const {swaps}=await finish()
 const all=[],boundaries=[],samples=[]
 const frames=await p.evaluate(()=>watch.renders)
 const stats=list=>{
   const s=list.slice().sort((a,b)=>a-b)
   return [list.length,...[.5,.95,.99,1].map(k=>+s[Math.floor((s.length-1)*k)].toFixed(2)),s.filter(t=>t>50).length]
 }
 for(const span of spans){
    const [k,beg,end]=span,row=swaps.filter(t=>t>=beg&&t<=end)
    if(row.length<4)throw Error('No swaps during '+k)
    const intervals=row.slice(1).map((m,i)=>m-row[i])
    boundaries.push(+Math.max(row[0]-beg,end-row.at(-1)).toFixed(2))
    span.push(stats(intervals))
    const slow=intervals.map((d,i)=>[row[i]-beg,d]).filter(r=>r[1]>48)
    if(slow.length||boundaries.at(-1)>50){
       const pulse=frames.filter(r=>r[0]>beg-62&&r[0]<end+76).map(q=>[q[0]-beg,q[1],q[2],q[3]])
       samples.push({k,elapsed:Math.round(end-beg),slow:slow.map(q=>q.map(Math.round)),start:row.slice(0,7).map(t=>Math.round(t-beg)),end:row.slice(-5).map(t=>Math.round(t-end)),worker:pulse.filter(q=>Math.abs(q[0])<125||slow.some(v=>Math.abs(q[0]-v[0])<90)).map(q=>q.map(Math.round))})
    }
    all.push(...intervals)
 }
 return {spans,summary:stats(all),boundaries,still,back,samples}
}
module.exports={driveClose}
