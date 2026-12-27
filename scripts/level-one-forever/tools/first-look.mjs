// Fresh Chrome process, keyboard and pointer input, no screenshots.
// A stationary Macro shot intentionally stops drawing. Report only the
// interval that starts with the first move toward the named subject.
import {startDisplay} from './display.cjs'
import {serve} from './server.mjs'
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [track='check',dir='build',mode='auto',key='visor',gap='900']=process.argv.slice(2)
assert.match(track,/^[a-zA-Z0-9_-]+$/)
assert.ok(['visor','scarf','lamp','laces','badge','gauge'].includes(key))
assert.ok(['high','auto'].includes(mode))
const prefix='qa/rounds/'+track+'/cold/'+mode+'-'+key+'/'
mkdirSync(prefix,{recursive:true})
const live=dir.startsWith('https://')
const web=live?null:serve(dir,0)
if(web&&!web.listening)await new Promise(resolve=>web.once('listening',resolve))
const rev=readFileSync((live?'build':dir)+'/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const errors=[]
try{
 const p=await b.newPage({viewport:{width:3840,height:2160}})
 p.on('pageerror',err=>errors.push(err.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,211))})
 await p.addInitScript(mode=>{
   if(mode==='high')localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'}))
   const j=window.see={poses:[],reply:[],problem:[]}
   const send=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(o,...rest){
     if(o.op==='open')this.addEventListener('message',({data:v})=>{
       if(v.op==='drawn')j.reply.push([performance.now(),v.stamp,v.delta,v.width,v.height,v.outputPixels,v.debt,v.extra])
       if(v.op==='lost'||v.op==='error')j.problem.push(v.op)
     })
     if(o.op==='frame'){
       const v=o.lens
       j.poses.push([performance.now(),v.height,v.zoom,v.pin?.key,v.settled,o.stamp])
     }
     return Reflect.apply(send,this,[o,...rest])
   }
 },mode)
 const url=live?dir+'/demos/level-one-forever/':'http://127.0.0.1:'+web.address().port+'/'
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>see.poses.length>3&&!document.body.classList.contains('booting'),null,{timeout:55000})
 const src=await p.locator('script[src*="adventure.js"]').getAttribute('src')
 assert.ok(src.endsWith(rev))
 const finish=await startDisplay(await b.newBrowserCDPSession(),p,15)
 await p.locator('#begin').click()
 await p.keyboard.press('Digit5');await p.keyboard.press('KeyX')
 await p.locator('#subjects').waitFor()
 await p.keyboard.press('Escape')
 await p.waitForTimeout(Number(gap))
 await p.locator('#macro').click()
 await p.waitForTimeout(140)
 await p.locator('[data-pin="'+key+'"]').click()
 await p.waitForFunction(k=>see.poses.at(-1)[3]===k&&see.poses.at(-1)[4],key,{timeout:19000})
 const base=await p.evaluate(()=>see.poses.at(-1)[2])
 await p.waitForTimeout(1064)
 await p.keyboard.press('KeyV')
 await p.waitForFunction(z=>see.poses.at(-1)[4]&&see.poses.at(-1)[2]>z*1.15,base,{timeout:12000})
 await p.waitForTimeout(718)
 await p.keyboard.press('KeyV')
 await p.waitForFunction(z=>see.poses.at(-1)[4]&&Math.abs(see.poses.at(-1)[2]-z)<.001,base,{timeout:12000})
 await p.waitForTimeout(530)
 const {poses,reply,problem}=await p.evaluate(()=>see)
 const data=await finish()
 const start=poses.find(a=>a[3]===key)[0]
 const stop=poses.find(a=>a[3]===key&&a[4])[0]
 const intervals=data.swaps.slice(1).map((t,i)=>[data.swaps[i]-start,t-data.swaps[i]])
   .filter(([t,ms])=>t+ms>=0&&t<stop-start)
 const peak=rows=>+Math.max(0,...rows.map(a=>a[1])).toFixed(1)
 const first=peak(intervals.filter(r=>r[0]<120))
 const approach=peak(intervals)
 assert.ok(intervals.length>3)
 const late=reply.filter(a=>a[0]>data.startTime&&a[0]-a[1]>=38).map(a=>[Math.round(a[1]-start),+a[2].toFixed(1),Math.round(a[0]-a[1]),Math.round(a[6]),a[3]])
 const view=data.late.filter(a=>a[0]+a[1]>=start&&a[0]<stop).map(a=>[Math.round(a[0]-start),a[1]])
 const critical=late.filter(a=>a[0]>-35&&a[0]<680)
 assert.deepEqual(problem,[])
 assert.deepEqual(errors,[])
 writeFileSync(prefix+'trace.json',JSON.stringify({track,mode,dir,key,start,stop,poses,reply,data,late,critical,view,rev,first,approach}))
 console.log(JSON.stringify({rev,mode,key,first,approach,over50:view.length,intervals:intervals.length}))
}finally{await b.close();web?.close()}
