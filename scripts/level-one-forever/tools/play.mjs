import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {runPlayer} from './path.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
const track=process.argv[2]||'00-draft',mode=process.argv[3]||'desktop'
const modern=mode.includes('modern'),borrow=mode.includes('borrow')||modern
const portrait=mode.startsWith('portrait'),mobile=portrait||mode.startsWith('landscape')
const controller=mode.startsWith('controller')
const base='qa/rounds/'+track+'/'+mode
mkdirSync(base,{recursive:true})
const web=serve('build',0)
const c=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const macro=mode.includes('macro')
const size=portrait?{width:390,height:844}:mobile?{width:844,height:390}:macro?{width:1920,height:1080}:{width:1440,height:900}
const p=await c.newPage({viewport:size,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?1.5:1,ignoreHTTPSErrors:false})
await p.addInitScript(()=>{
  window.slowFrames=[]
  if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
    new PerformanceObserver(list=>{
      for(const e of list.getEntries())slowFrames.push(e.toJSON())
    }).observe({type:'long-animation-frame',buffered:true})
  }
})
if(process.argv.includes('--direct'))await p.addInitScript(()=>{HTMLCanvasElement.prototype.transferControlToOffscreen=undefined})
if(controller)await p.addInitScript(()=>{
  const pad={axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false})),mapping:'standard',connected:true}
  window.testPad=pad
  Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad,null,null]})
})
const record=process.argv.includes('--meter')?await (await import('./observe.mjs')).measure(p):null
const all=[],errors=[],log=[],network=[]
p.on('console',m=>{if(['warning','error'].includes(m.type())){console.log(m.type(),m.text().slice(0,300));errors.push(m.text())}})
p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,490));errors.push(String(e))})
p.on('response',r=>network.push([r.url(),r.status()]))
const snap=async name=>{if(process.argv.includes('--pacing')&&name!=='stuck')return;await p.screenshot({path:base+'/'+name+'.jpg',quality:macro?96:91})}
let down=new Set(),wait=ms=>p.waitForTimeout(ms)
const key=async (id,on)=>{if(down.has(id)===!!on)return
 if(on){down.add(id);await p.keyboard.down(id)}else{down.delete(id);await p.keyboard.up(id)}
}
const data=()=>p.evaluate(()=>{
 let {s,ready,audio,paused,inspect,r}=window.playtest
 return {ready,time:s.time,elapsed:s.elapsed,phase:s.phase,t:s.t,h:s.hero,active:s.active,past:s.past,auto:s.auto,era:s.era,age:s.age,far:s.far,stars:s.stars,wheel:s.wheel,mill:s.mill,gates:s.gates,sink:s.sink,falls:s.falls,paused,inspect,loaded:r.loaded,error:r.error,ctx:audio.ctx?.state,music:[...audio.layers].filter(x=>x[1].goal>0).map(x=>x[0]),screen:document.getElementById('help').hidden?'':document.getElementById('help').innerText}
})
const marks=[['mono',s=>s.phase==='out'&&s.h.x>1],['firstJump',s=>s.h.x>=5&&s.h.x<6],['dawn8',s=>s.era>.32&&s.era<.89],['bit8',s=>s.h.x>46],['bit16',s=>s.h.x>92],['ferry',s=>s.h.x>111],['early',s=>s.h.x>153],['mill',s=>s.h.x>173],['lift',s=>s.h.x>182],['today',s=>s.h.x>203],['span',s=>s.h.x>209],['wall',s=>s.h.x>225],['sail',s=>s.h.x>253],['seal',s=>s.h.x>277.3],['bell',s=>s.phase==='return'&&s.t<1.55],['wind',s=>s.phase==='return'&&s.t>6],['home',s=>s.phase==='home'],['tower',s=>s.phase==='reveal'&&s.t>2.4],['rise',s=>s.phase==='reveal'&&s.t>6.4],['wake',s=>s.phase==='reveal'&&s.t>11.9],['end',s=>s.phase==='end']]
try{
 await p.goto('http://127.0.0.1:'+web.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.playtest?.ready,null,{timeout:25000})
 await wait(320)
 await snap('start')
 const gpu=await p.evaluate(()=>{return window.playtest.r.gpu})
 console.log(gpu,size)
 if(!mobile)await p.keyboard.press('Enter')
 else await p.locator('#begin').tap()
 if(modern){
   if(mobile)await p.locator('.tick').nth(4).tap()
   else await p.keyboard.press('Digit5')
   await p.waitForFunction(()=>playtest.s.era===4)
 }
 if(controller){
   for(let n of [9,9,5,4,3]){
     await p.evaluate(n=>testPad.buttons[n].pressed=true,n)
     await wait(70)
     await p.evaluate(n=>testPad.buttons[n].pressed=false,n)
     await wait(55)
     console.log('pad',n,(await data()).past,(await data()).paused)
   }
   await wait(455)
 }
 let route=runPlayer(mode.includes('hunt'),modern),last='',seen=new Set(),start=Date.now(),visits=0
 let client=await p.context().newCDPSession(p)
 const controlPoints=await p.evaluate(()=>['left','right','jump'].map((id,i)=>{let r=document.getElementById(id).getBoundingClientRect();return {x:r.x+r.width*.5,y:r.y+r.height*.5,id:i+1}}))
 const touches=new Set()
 async function touch(i,on){
   if(touches.has(i)===!!on)return
   if(on)touches.add(i);else touches.delete(i)
   await client.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints:on?[...touches].map(k=>controlPoints[k]):[controlPoints[i]]})
 }
 let was=false,lastPress=-1,lastX=-99,lastMove=0
 while(Date.now()-start<144000){
   let s=await data()
   s.hero=s.h
   if(errors.length>7||s.falls>=4)break
   if(Math.abs(s.h.x-lastX)>.12){lastMove=s.time;lastX=s.h.x}
   if(s.phase==='out'&&s.time-lastMove>5){console.log('Stopped at',s.h.x,s.h.y,await p.evaluate(()=>[...document.querySelectorAll('.down')].map(n=>n.id)));break}
   const id=[s.phase,s.h.feet,s.past,s.h.jumps,!!s.sink].join(' ')
   if(last!==id){
    const row=[s.time.toFixed(2),id,s.h.x.toFixed(2),s.h.y.toFixed(2),s.gates,s.stars]
    all.push(s);log.push(row);console.log(row.join(' '));last=id
   }
   let {axis,jump,held,era}=route(borrow?{...s,past:s.active}:s)
   if(era!=null&&!controller){
    if(mobile){
      const target=await (era===-1?p.locator('#auto'):borrow?p.locator('#borrow'):p.locator('.tick').nth(era)).boundingBox()
      if(!target)throw new Error('Missing era touch target')
      controlPoints[3]={x:target.x+target.width/2,y:target.y+target.height-6,id:4}
      await touch(3,true);await touch(3,false)
    }
    else await p.keyboard.press(borrow?'KeyB':'Digit'+(1+era))
   }
   if(s.sink>0){axis=0;held=false;jump=false}
   if(jump&&!held&&s.time-lastPress<.09)jump=false
   if(controller){
     await p.evaluate(([direction,hop,borrow])=>{
       testPad.axes[0]=direction
       testPad.buttons[0].pressed=hop
       testPad.buttons[2].pressed=borrow
     },[axis,!!jump||!!held,era!=null])
   }else if(mobile){
     await touch(0,axis<0);await touch(1,axis>0);await touch(2,!!jump||!!held)
   }else{
     await key('ArrowLeft',axis<0);await key('ArrowRight',axis>0);await key('Space',!!jump||!!held)
   }
   if(jump)lastPress=s.time
   for(const [name,fn] of marks){
    if(seen.has(name)||!fn(s))continue
    seen.add(name)
    await snap(name);break
   }
   if(s.phase==='end'){await wait(300);break}
   await wait(s.phase==='reveal'||s.phase==='return'?88:16)
 }
 if(record)writeFileSync(base+'/observe.json',JSON.stringify(await record()))
 const result=await data()
 writeFileSync(base+'/slow.json',JSON.stringify(await p.evaluate(()=>window.slowFrames)))
 writeFileSync(base+'/progress.json',await p.evaluate(()=>localStorage.getItem('lof.progress')||'null'))
 if(modern&&all.some(a=>a.past!==4))throw Error('Unrequested change of era')
 const {rows,drawn,direct,frames}=await p.evaluate(()=>({rows:playtest.recent,drawn:playtest.r.history,direct:playtest.r.directReason,frames:playtest.r.rendered}))
 const stats={}
 for(let k=0;k<5;k++){
   const series=rows.filter(a=>a[4]!=='start'&&Math.round(a[3])===k).map(r=>r[1]).sort((a,b)=>a-b)
   if(!series.length)continue
   const at=f=>series[Math.min(series.length-1,Math.floor(series.length*f))]
   stats[k]={frames:series.length,median:at(.5),p95:at(.95),p99:at(.99),max:at(1),above50:series.filter(x=>x>50).length}
 }
 console.log(result.phase,result.gates,result.falls,result.stars,result.ctx,stats)
 writeFileSync(base+'/run.json',JSON.stringify({gpu,size,result,stats,errors,network,log,all,rows,drawn,direct,frames},null,1))
 if(result.phase!=='end'||errors.length||result.gates!==15||mode.includes('hunt')&&result.stars!==31)process.exitCode=1
 if(result.phase!=='end')await snap('stuck')
 if(mode.includes('tour')&&result.phase==='end'){
  const tour=[]
  async function button(id,delay=100){
    let el=p.locator(id)
    if(mobile)await el.tap({timeout:3000})
    else await el.click({timeout:3000})
    await wait(delay)
  }
  async function look(name){
    const ui=await p.evaluate(()=>{
      let s=playtest.s,v=playtest.lens
      let boxes=[...document.querySelectorAll('#hud button,#bottom,#glass,#pair,#showEnd,#walk,#jump,.row button,#help,#finish p')].map(el=>[el.id,el.getBoundingClientRect()]).filter(([id,r])=>r.width&&r.height)
      let problems=[]
      for(let [i,[id,a]] of boxes.entries()){
        if(a.x<-.1||a.right>innerWidth+.1||a.y<-.1||a.bottom>innerHeight+.1)problems.push('offscreen '+id)
        for(let [j,b] of boxes.slice(i+1))if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)problems.push(id+' overlaps '+j)
      }
      return {era:s.era,phase:s.phase,night:s.night,stars:s.stars,subject:v.subject,zoom:v.zoom,layers:playtest.r.layers,settled:v.settled,problems}
    })
    tour.push({name,...ui});await snap(name)
  }
  await look('recap')
  if(macro)await wait(480)
  await button('#ride',310);await look('free')
  if(result.stars===31){await button('#lightSwitch',2570);await look('sunrise')}
  await button('#inspect',850);await look('eye')
  const study=async (n,steps=4)=>{
    for(let i=0;i<steps;i++)await button('#lensMore',65)
    await p.waitForFunction(()=>playtest.lens.settled&&
      playtest.r.layers>=(playtest.r.mobile?8:16),null,{timeout:6000})
    await wait(60);await look(n+'-macro')
    const x=size.width*.558,y=size.height*.41
    if(!mobile)await p.mouse.click(x,y)
    else await p.touchscreen.tap(x,y)
    if(!await p.evaluate(()=>playtest.lens.manualFocus))throw Error('Manual focus failed at '+n)
    await wait(733);await look(n+'-focus')
    if(!mobile){
     await p.mouse.move(size.width*.5,size.height*.4);await p.mouse.down()
     await p.mouse.move(size.width*.5+(n==='eye'?-91:121),size.height*.4+(n==='beacon'?56:-24),{steps:16});await p.mouse.up()
     await wait(1540);await look(n+'-side')
    }
  }
  if(macro)await study('eye',portrait?10:9)
  for(let n of ['hero','beacon','village']){
    await button('#subject',787);await look(n)
    if(macro)await study(n,portrait?(n==='hero'?8:14):n==='hero'?6:12)
  }
  await button('#compare',250);await look('then-now')
  await button('#timelineSwitch');await look('scrubber')
  for(let i of [0,1,2,3,4]){await button('.tick[data-id="'+i+'"]',610);await look('alt-'+i)}
  await button('#lensBack',1040);await look('reset-view')
  await button('#showEnd');await button('#explore',810);await look('explore')
  await button('#pause');await button('#restart');await button('#restart',441);await look('new-game')
  console.log('tour',tour.filter(f=>f.problems.length).map(f=>[f.name,f.problems]))
  writeFileSync(base+'/tour.json',JSON.stringify({tour,errors},null,1))
  if(errors.length||tour.some(x=>x.problems.length))process.exitCode=1
 }
}finally{await c.close();web.close()}
