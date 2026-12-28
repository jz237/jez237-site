// Acceptance from the static gallery. The public build is unchanged.
// Observe the frame a browser transmits to its renderer and drive only its normal controls.
import {chromium} from 'playwright'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {serve} from './server.mjs'
import {fork} from 'node:child_process'
import {cpus} from 'node:os'
let heat
import {runPlayer} from './path.mjs'
import assert from 'node:assert/strict'
function atFourK(frame){
 const [,,w,h,n]=frame
 if(w!==3840||h!==2160)return false
 const [ink,expected]=frame.slice(-2)
 if(ink===-1)return n===8294400
 // Each retro surface is generated at the game's exact grid dimensions.
 // A scaled 3D frame or dissolve can never pass this check as pixel art.
 if(ink!==expected||![0,1,2].includes(ink))return false
 const width=Math.round(16/9*12.4*[15,19,29][ink])
 return n===width*Math.round(width*9/16)
}
const macro=process.argv.includes('--macro'),pacing=process.argv.includes('--pacing')
const [track='release',mode='desktop',domain='local']=process.argv.slice(2)
const portrait=mode.startsWith('portrait'),landscape=mode.startsWith('landscape'),mobile=portrait||landscape
const modern=mode.includes('modern'),borrow=modern||mode.includes('borrow'),hunt=mode.includes('hunt')
const base='qa/rounds/'+track+'/'+mode
mkdirSync(base,{recursive:true})
const galleryRoot=existsSync('site/demos/catalog.json')?'site':'../..'
const web=domain==='local'?serve(galleryRoot,0):domain==='build'?serve(galleryRoot,0,'build'):null
if(web&&!web.listening)await new Promise(resolve=>web.once('listening',resolve))
const origin=web?'http://127.0.0.1:'+web.address().port:domain
const url=origin+'/demos/level-one-forever/'
const browserName=process.argv.includes('--edge')?'msedge':'chrome'
const dpi=mobile?1.5:Number(process.argv.find(f=>f.startsWith('--dpi='))?.slice(6)||1)
const browser=await chromium.launch({channel:browserName,headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const size=portrait?{width:390,height:844}:landscape?{width:844,height:390}:process.argv.includes('--uhd')?{width:3840/dpi,height:2160/dpi}:macro?{width:1920,height:1080}:{width:1440,height:900}
const p=await browser.newPage({viewport:size,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:dpi})
console.log('Browser',browserName,browser.version(),'logical viewport',size,'device scale',dpi)
const network=[],errors=[],notes=[],events=[],missed=[]
const load=[]
let previous
function sample(){
 const point=cpus().reduce(([idle,total],{times:t})=>[idle+t.idle,total+t.idle+t.user+t.sys+t.nice+t.irq],[0,0])
 if(previous&&point[1]>previous[1])load.push([Date.now(),Math.round(100*(1-(point[0]-previous[0])/(point[1]-previous[1])))])
 previous=point
}
sample()
const processTime=[],browserCDP=await browser.newBrowserCDPSession()
let lastIds=''
let lastSum,accessing=false
async function measureHost(){
 sample()
 if(accessing)return
 accessing=true
 try{
   const {processInfo}=await browserCDP.send('SystemInfo.getProcessInfo')
   const ids=processInfo.map(r=>r.id).sort((a,b)=>a-b).join(' ')
   if(ids!==lastIds&&process.argv.includes('--cpu-group')){
     writeFileSync(base+'/test-processes.txt',ids)
     lastIds=ids
   }
   const at=Date.now(),cpu=processInfo.reduce((n,p)=>n+p.cpuTime,0)
   if(lastSum&&cpu>=lastSum.cpu&&at>lastSum.at)processTime.push([at,+((cpu-lastSum.cpu)*1000/(at-lastSum.at)).toFixed(3)])
   lastSum={at,cpu}
 }catch{}finally{accessing=false}
}
const timer=setInterval(process.argv.includes('--meter')?measureHost:sample,173)
timer.unref()
p.on('pageerror',e=>errors.push(e.stack?.slice(0,480)))
p.on('console',m=>{if(['error','warning'].includes(m.type()))notes.push([m.type(),m.text().slice(0,230)])})
p.on('response',r=>{
 if(r.url().startsWith(url)||r.url().includes('assets/level-one-forever.jpg'))network.push([r.status(),r.url()])
})
p.on('requestfailed',r=>{if(r.url().startsWith(url))missed.push([r.url(),r.failure()?.errorText])})
if(process.argv.includes('--high'))await p.addInitScript(()=>localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'})))
await p.addInitScript(()=>{
  if(!location.pathname.endsWith('/demos/level-one-forever/'))return
  window.sight={times:[],count:0,graphics:false,arrivals:[],failures:[],slow:[]}
  if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
    new PerformanceObserver(list=>list.getEntries().forEach(frame=>sight.slow.push(frame.toJSON()))).observe({type:'long-animation-frame',buffered:true})
  }
  // The game's listener may send a new pose before this listener gets
  // the earlier reply. Match each measured surface to its own pose.
  const grids=new Map()
  const post=Worker.prototype.postMessage
  Worker.prototype.postMessage=function(m,...args){
    if(m?.op==='open'){
      this.addEventListener('message',e=>{
        const data=e.data,obs=window.sight
        if(data?.op==='ready')obs.graphics=true
        if(data?.op==='drawn')obs.arrivals.push([performance.now(),data.delta,data.width,data.height,data.outputPixels,performance.now()-data.stamp,data.extra||0,data.ink??-1,grids.get(data.stamp)??-2])
        if(data?.op==='drawn')grids.delete(data.stamp)
        if(data?.op==='error')obs.failures.push(data.error)
      })
    }
    if(m?.op==='frame'&&m.state?.hero){
      const o=window.sight,now=performance.now()
      grids.set(m.stamp,!m.lens.fixed&&!m.lens.compare&&m.state.era===m.state.goal?m.state.era:-1)
      if(o.last)o.times.push([now,now-o.last,m.state.phase,m.state.past,m.state.era,m.state.hero.x,m.state.falls])
      o.state={...m.state,hero:{...m.state.hero}}
      o.count++;o.last=now
    }
    return Reflect.apply(post,this,[m,...args])
  }
  if(window.AudioContext){
    const Native=window.AudioContext
    window.AudioContext=class extends Native{
      constructor(...args){super(...args);window.sight.audio=this}
    }
    const decode=Native.prototype.decodeAudioData
    Native.prototype.decodeAudioData=function(...args){
      const result=Reflect.apply(decode,this,args)
      result?.then?.(()=>window.sight.clips=(window.sight.clips||0)+1,()=>window.sight.badDecode=true)
      return result
    }
  }
})
const snap=async name=>pacing&&name!=='issue'?undefined:p.screenshot({path:base+'/'+name+'.jpg',quality:macro?97:90,timeout:9000})
const tap=async selector=>{const m=p.locator(selector);if(mobile)await m.tap({timeout:7500});else await m.click({timeout:7500})}
const read=()=>p.evaluate(()=>{
 const s=sight.state
 if(!s)return null
 const {time,phase,t,past,age,gates,auto,era,hero,stars,falls,wheel,borrowed,sink,elapsed}=s
 return {time,phase,t,past,age,auto,era,hero,stars,falls,wheel,gates,borrowed,sink,elapsed}
})
const down=new Set()
const key=async(id,on)=>{
 if(down.has(id)===!!on)return
 if(on){down.add(id);await p.keyboard.down(id)}else{down.delete(id);await p.keyboard.up(id)}
}
try{
 const gallery=await p.goto(origin+'/demos/',{waitUntil:'domcontentloaded',timeout:35000})
 assert.equal(gallery.status(),200)
 const launch='a.primary[href="level-one-forever/"]'
 await p.locator(launch).waitFor({timeout:11500})
 const card=p.locator('article.demo-card').filter({has:p.locator(launch)})
 await card.scrollIntoViewIfNeeded()
 await card.locator('img').evaluate(img=>img.decode())
 if(!pacing)await card.screenshot({path:base+'/card.jpg',quality:92})
 const galleryInfo=await card.evaluate(n=>({id:n.dataset.id,title:n.querySelector('h2').innerText,width:n.querySelector('img').naturalWidth,height:n.querySelector('img').naturalHeight,link:n.querySelector('a.primary').href}))
 assert.equal(galleryInfo.width,1680);assert.equal(galleryInfo.link,url)
 await p.locator('#filters input[name=q]').fill('Level One, Forever',{timeout:8000})
 await p.locator('select[name=control]').selectOption(mobile?'touch':'keyboard')
 await p.waitForFunction(()=>document.querySelectorAll('article.demo-card').length===1)
 console.log('Found',galleryInfo,'via',p.url())
 await tap(launch)
 await p.waitForURL(url,{waitUntil:'domcontentloaded',timeout:35000})
 const build=await p.evaluate(()=>[document.title,typeof window.playtest,document.querySelector('script[type=module][src*="adventure.js"]').src])
 assert.equal(build[1],'undefined')
 const expected=readFileSync('build/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
 assert.equal(build[2],url+expected)
 await p.waitForFunction(()=>!document.body.classList.contains('booting')&&window.sight?.count>3,null,{timeout:50000})
 await snap('title')
 console.log('Game',build)
 await tap('#begin')
 if(modern){await tap('.tick[data-id="4"]');await p.waitForFunction(()=>sight.state.era===4)}
 if(process.argv.includes('--pressure')){
   heat=fork(new URL('./pressure.mjs',import.meta.url),['112'],{windowsHide:true})
   await p.waitForTimeout(3300)
 }
 const capture=process.argv.includes('--viz')?await (await import('./display.cjs')).default.startDisplay(browserCDP,p):null
 const fingers=await p.context().newCDPSession(p)
 const points=await p.evaluate(()=>['left','right','jump'].map((id,n)=>{
   const b=document.getElementById(id).getBoundingClientRect()
   return {x:b.x+b.width*.5,y:b.y+b.height*.5,id:n+1}
 }))
 const touch=async(id,on)=>{
   if(down.has(id)===!!on)return
   if(on)down.add(id);else down.delete(id)
   await fingers.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints:on?[...down].map(i=>points[i]):[points[id]]})
 }
 let prev='',start=Date.now(),command=runPlayer(hunt,modern),shots=new Set(),lastPress=-1,result,lastMove=-1,oldX=-10
 const hit=new Set(),pic=[['mono',s=>s.hero.x>4],['8-bit',s=>s.hero.x>55],['16-bit',s=>s.hero.x>104],['early-3d',s=>s.hero.x>185],['modern',s=>s.hero.x>205],['updraft',s=>s.hero.x>255],['bell',s=>s.phase==='return'],['home',s=>s.phase==='home'],['flight',s=>s.phase==='reveal'&&s.t>8.5]]
 while(Date.now()-start<153000){
   const s=await read();result=s
   if(s.phase==='end')break
   if(s.falls>=4||errors.length>1)throw Error('Route failed near '+s.hero.x)
   if(Math.abs(s.hero.x-oldX)>.12){oldX=s.hero.x;lastMove=s.time}
   if(s.phase==='out'&&s.time-lastMove>6.5)throw Error('Stopped near '+s.hero.x)
   const change=[s.phase,s.past,s.age,s.gates,s.stars,s.borrowed,s.wheel].join('/')
   if(prev!==change){
    prev=change
    const row=[+s.elapsed.toFixed(2),+s.hero.x.toFixed(2),change]
    console.log(...row);events.push(row)
   }
   const act=command(borrow&&s.borrowed>=0?{...s,past:s.borrowed}:s)
   let {axis,jump,held,era}=act
   if(era!=null){
     if(mobile){
       const rect=await p.locator(era===-1?'#auto':borrow?'#borrow':'.tick[data-id="'+era+'"]').boundingBox()
       // A confirmed touch can change the HUD one refresh before the
       // next renderer snapshot arrives. Never tap an acknowledged move twice.
       if(!rect&&borrow&&await p.locator('.tick.borrowed[data-id="'+era+'"]').count()===1){
         await p.waitForTimeout(12)
         continue
       }
       if(!rect)throw Error('Missing era control at '+s.hero.x)
       points[3]={id:4,x:rect.x+rect.width*.5,y:rect.y+rect.height-6}
       await touch(3,true);await touch(3,false)
     }else await p.keyboard.press(borrow?'KeyB':'Digit'+(era+1))
   }
   if(s.sink>0){axis=0;jump=false;held=false}
   if(jump&&!held&&s.time-lastPress<.09)jump=false
   if(mobile){await touch(0,axis<0);await touch(1,axis>0);await touch(2,!!jump||!!held)}
   else{await key('ArrowLeft',axis<0);await key('ArrowRight',axis>0);await key('Space',!!jump||!!held)}
   if(jump)lastPress=s.time
   hit.add(s.past)
   for(let [name,trigger] of pic)if(!shots.has(name)&&trigger(s)){
     shots.add(name);await snap(name);break
   }
   await p.waitForTimeout(['return','reveal'].includes(s.phase)?92:15)
 }
 if(capture){
    const viz=await capture()
    writeFileSync(base+'/viz.json',JSON.stringify({url,build,mode,browserName,dpi,quality:process.argv.includes('--high')?'High':'Auto',...viz}))
    console.log('Display',JSON.stringify(viz.report))
 }
 await p.waitForTimeout(555)
 const stat=await p.evaluate(()=>{
   const s=sight,frames=s.times.filter(q=>q[2]!=='start').map(q=>q[1]).sort((a,b)=>a-b)
   return {footer:document.getElementById('results').textContent,phase:document.body.dataset.phase,
     completed:JSON.parse(localStorage.getItem('lof.progress')),audio:s.audio?.state,decoded:s.clips,badDecode:s.badDecode,
     graphics:s.graphics,failures:s.failures,rendered:s.arrivals.length,frames:s.count,p50:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)],p99:frames[Math.floor(frames.length*.99)],max:frames.at(-1),
     resourceBytes:performance.getEntriesByType('resource').reduce((n,s)=>n+s.transferSize,0)}
 })
 await snap('finish')
 console.log('Final',result.phase,result.falls,result.gates,result.stars,stat.footer,'frames',stat.rendered,'audio',stat.audio,stat.decoded,'p95',stat.p95)
 sample()
 const pace=await p.evaluate(()=>({traces:sight.times,arrivals:sight.arrivals,slow:sight.slow,origin:performance.timeOrigin}))
 pace.system=load;pace.browserCores=processTime;pace.cores=cpus().length
 writeFileSync(base+'/timings.json',JSON.stringify(pace))
 if(process.argv.includes('--high')&&process.argv.includes('--uhd')){
   assert.ok(pace.arrivals.length>500)
   assert.ok(pace.arrivals.slice(12).every(atFourK))
 }
 const during=pace.traces.filter(x=>x[2]!=='start'&&x[4]>=3.5).map(x=>x[1]).sort((a,b)=>a-b)
 if(during.length)console.log('Modern frame intervals', [0.5,.95,.99,1].map(p=>during[Math.floor((during.length-1)*p)].toFixed(2)), 'over 50ms',during.filter(d=>d>50).length)
 let evidence={url,build,galleryInfo,stat,events,network,missed,notes,errors,result}
 const report=()=>writeFileSync(base+'/verified.json',JSON.stringify(evidence,null,2))
 report()
 assert.equal(result.phase,'end');assert.equal(stat.phase,'end')
 assert.equal(result.gates,15);assert.equal(result.wheel,true)
 assert.equal(stat.completed.phase,'end');assert.equal(stat.completed.stars,result.stars)
 if(hunt)assert.equal(result.stars,31)
 if(!modern)assert.equal(hit.size,5)
 else assert.deepEqual([...hit],[4])
 assert.equal(stat.graphics,true);assert.ok(stat.rendered>750);assert.equal(stat.audio,'running')
 assert.ok(stat.decoded>=20&&!stat.badDecode)
 assert.equal(stat.failures.length+missed.length+errors.length,0)
 assert.equal(network.filter(([code])=>code>=400).length,0)
 await tap('#ride')
 if(macro&&!pacing){
   await p.waitForTimeout(650)
   await snap('uncovered')
   if(result.stars===31){
     await tap('#lightSwitch')
     await p.waitForTimeout(2400)
     await snap('day')
   }
 }
 await tap('#inspect');await p.waitForTimeout(975)
 await snap('inspect')
 if(macro&&!pacing){
   for(const [i,label] of ['eye','keeper','beacon','village'].entries()){
     if(i)await tap('#subject')
     await p.waitForTimeout(850);await snap(label)
     for(let j=0;j<(portrait?(i===1?8:14):(i===1?6:12));j++)await tap('#lensMore')
     await p.waitForTimeout(1630)
     await snap(label+'-macro')
     const fx=Math.round(size.width*.557),fy=Math.round(size.height*.427)
     if(mobile)await p.touchscreen.tap(fx,fy)
     else await p.mouse.click(fx,fy)
     assert.ok(await p.locator('#focusMark').evaluate(e=>e.style.left!==''&&e.style.top!==''))
     await p.waitForTimeout(725)
     await snap(label+'-focus')
     if(!mobile){
       const a=size.width/2,b=size.height*.44
       await p.mouse.move(a,b);await p.mouse.down()
       await p.mouse.move(a+(i===0?-125:188),b+(i===2?64:-27),{steps:19});await p.mouse.up()
       await p.waitForTimeout(1441)
       await snap(label+'-oblique')
     }
   }
   await tap('#subject')
   await p.waitForTimeout(330)
 }
 await tap('#compare');await p.waitForTimeout(310)
 await snap('compare')
 await tap('#lensBack');await tap('#showEnd')
 await p.reload({waitUntil:'domcontentloaded'})
 await p.locator('#resumeSave').waitFor({timeout:20000})
 evidence.savedLabel=await p.locator('#resumeSave').innerText()
 assert.equal(evidence.savedLabel,'Revisit')
 await tap('#resumeSave')
 await p.waitForFunction(()=>sight.state?.phase==='home',null,{timeout:39000})
 evidence.resumed=await read()
 await snap('revisit')
 report()
 assert.equal(evidence.resumed.stars,result.stars)
 console.log('Verified',url,mode,'revisit',evidence.resumed.stars,'errors',errors,notes.slice(0,3))
}catch(e){
 console.log('Issue',e.message,p.url(),errors.slice(0,3),notes.slice(0,3),missed.slice(0,3))
 await snap('issue').catch(()=>{})
 writeFileSync(base+'/issue.json',JSON.stringify({errors,notes,network,missed,events},null,2))
 throw e
}finally{clearInterval(timer);if(heat?.connected)heat.send('stop');await browser.close();web?.close()}
