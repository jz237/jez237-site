import {chromium,firefox,webkit} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const [track='04-crossing',mode='chrome']=process.argv.slice(2)
const mobile=mode.includes('phone'),engine=mode.split('-')[0]
const base='qa/rounds/'+track+'/engine-'+mode
mkdirSync(base,{recursive:true})
const web=serve('build',0)
const c=await ({firefox,webkit}[engine]||chromium).launch({headless:true,...(['firefox','webkit'].includes(engine)?{}:{channel:engine,args:['--use-angle=d3d11',...(mode.includes('fallback')?['--disable-webgl']:[])]})})
const size=mobile?{width:393,height:852}:{width:1280,height:720}
const p=await c.newPage({viewport:size,...(mobile?{hasTouch:true,deviceScaleFactor:2}:{}),ignoreHTTPSErrors:false})
await p.addInitScript(mode=>{
 window.long=[]
 if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>window.long.push(...list.getEntries().map(e=>[e.startTime,e.duration,e.name]))).observe({type:'longtask',buffered:true})
 if(mode.includes('silence')){window.AudioContext=null;window.webkitAudioContext=null}
 if(mode.includes('nogpu')){window.Worker=class{postMessage(){}}}
},mode)
const errors=[],warnings=[],obs=[]
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')(m.type()==='error'?errors:warnings).push(m.text().slice(0,270))})
p.on('pageerror',e=>errors.push(e.stack?.slice(0,180)||String(e)))
const snap=async (name,delay=100)=>{
 await p.waitForTimeout(delay)
 const r=await p.evaluate(name=>{
 let {s,audio,r,ready}=playtest
 let gl=r.r?.getContext(),ext=gl?.getExtension('WEBGL_debug_renderer_info')
 return {name,at:performance.now(),era:s.era,x:s.hero.x,y:s.hero.y,feet:s.hero.feet,falls:s.falls,load:r.loaded,ready,gl:r.gpu,direct:r.directReason,drawn:r.rendered,audioClass:typeof window.AudioContext,canPlay:new Audio().canPlayType('audio/mpeg'),media:audio.clips?[...audio.clips].map(c=>[c.el.paused,c.el.currentTime,c.el.volume]):null,error:r.error,context:audio.ctx?.state,voice:!!audio.narrator,decoded:Object.keys(audio.buffers),width:r.modernRT?.width,height:r.modernRT?.height,draws:r.r?.info.render.calls}
 },name)
 obs.push(r);console.log(name,r.at.toFixed(0),r.era,r.x.toFixed(1),r.load,r.error,r.context,r.decoded.length)
 await p.screenshot({path:base+'/'+name+'.jpg',quality:92})
}
try{
 await p.goto('http://127.0.0.1:'+web.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.playtest,null,{timeout:9000})
 if(mode.includes('wait'))await p.waitForTimeout(530)
 await p.keyboard.down('ArrowRight')
 await p.waitForTimeout(490)
 await p.keyboard.press('Space')
 if(mode.includes('nogpu'))await p.waitForTimeout(1930)
 else await p.waitForFunction(()=>playtest.s.hero.x>13.4||playtest.s.falls>0,null,{timeout:14000})
 await p.keyboard.up('ArrowRight')
 await snap('earlyInput')
 if(mode.includes('nogpu')){const info=await p.evaluate(()=>[playtest.recent.filter(a=>a[1]>31),window.long]);console.log(info);process.exitCode=0;await c.close();web.close();process.exit(0)}
 await p.waitForFunction(()=>playtest.ready,null,{timeout:30000})
 await snap('ready')
 for(const [i,name] of ['8bit','16bit','1997','today'].entries()){
    await p.keyboard.press('Digit'+(i+2))
    await snap(name,815)
 }
 await p.locator('#inspect').click()
 await p.locator('#timelineSwitch').click()
 await snap('inspect',700)
 await p.locator('.tick').nth(1).click()
 await snap('peekRetro',700)
 await p.locator('.tick').nth(4).click()
 await snap('peekModern',700)
 await p.locator('#lensBack').click()
 await p.setViewportSize({width:size.height,height:size.width})
 await snap('rotated',450)
 await p.setViewportSize(size)
 await snap('restored',440)
 const {rows,drawn,long}=await p.evaluate(()=>({rows:playtest.recent,drawn:playtest.r.history,long:window.long}))
 console.log('long',long,rows.filter(a=>a[1]>50).map(a=>[Math.round(a[0]),Math.round(a[1])]))
 const times=rows.filter(a=>a[4]!=='start').map(a=>a[1]).sort((a,b)=>a-b)
 const stats={frames:rows.length,p95:times[Math.floor(times.length*.95)],p99:times[Math.floor(times.length*.99)],max:times.at(-1),maxDuringJump:Math.max(...rows.filter(a=>a[0]<2650&&a[4]==='out').map(a=>a[1])),above50:times.filter(x=>x>50).length}
 console.log(stats,errors.slice(0,3),warnings.slice(0,2),obs.at(-1).gl)
 writeFileSync(base+'/run.json',JSON.stringify({size,errors,warnings,obs,stats,rows,drawn,long},null,1))
 if(errors.length)process.exitCode=1
}finally{console.log(errors.slice(0,2));await c.close();web.close()}
