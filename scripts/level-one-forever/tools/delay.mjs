// Delay exactly one presentation in an isolated QA worker while running
// toward the first obstacle. Press jump while it is still waiting.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [track='20',time='275']=process.argv.slice(2)
const ms=Number(time),base='qa/rounds/'+track+'/interruption'
mkdirSync(base,{recursive:true})
const web=serve('build',0)
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
try{
 const p=await b.newPage({viewport:{width:1920,height:1080}})
 const src=readFileSync('build/studio.js','utf8')
 const code=src.replace('scene.draw(data.state, null);',`
 if(!self.delayed&&data.state.phase==='out'&&data.state.hero.x>=2.81){
   self.delayed=true
   postMessage({op:'waiting',at:data.state.hero.x,time:data.state.time})
   await new Promise(resolve=>setTimeout(resolve,${ms}))
   postMessage({op:'awake'})
 }
 scene.draw(data.state,null);`)
 assert.ok(code!==src&&Number.isFinite(ms))
 await p.route('**/studio.js*',route=>route.fulfill({body:code,contentType:'text/javascript'}))
 await p.addInitScript(()=>{
   const original=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(m,...a){
     if(m?.op==='open')this.addEventListener('message',({data:d})=>{
       if(d.op==='waiting')window.snapshot={...d,wall:performance.now()}
       if(d.op==='awake')snapshot.after={x:playtest.s.hero.x,t:playtest.s.time,now:performance.now()}
     })
     return Reflect.apply(original,this,[m,...a])
   }
 })
 await p.goto('http://127.0.0.1:'+web.address().port+'/')
 await p.waitForFunction(()=>window.playtest?.ready,null,{timeout:28000})
 await p.keyboard.press('Enter');await p.keyboard.press('Digit5')
 await p.waitForFunction(()=>playtest.s.era===4)
 await p.keyboard.down('ArrowRight')
 await p.waitForFunction(()=>window.snapshot)
 await p.waitForTimeout(ms*.5)
 await p.keyboard.press('Space')
 await p.waitForFunction(()=>snapshot.after&&playtest.s.hero.x>5.23)
 const result=await p.evaluate(()=>({
    delay:Math.round(snapshot.after.now-snapshot.wall),advance:snapshot.after.x-snapshot.at,
    sim:snapshot.after.t-snapshot.time,hero:playtest.s.hero,falls:playtest.s.falls
 }))
 writeFileSync(base+'/jump.json',JSON.stringify(result,null,2))
 console.log(result.delay,'ms, moved',result.advance.toFixed(3),'simulated',result.sim.toFixed(3),'y',result.hero.y.toFixed(2),'falls',result.falls)
 assert.ok(result.delay>=ms-14&&result.advance<.4&&result.sim<=.077)
 assert.equal(result.falls,0);assert.ok(result.hero.y>1.502)
}finally{await b.close();web.close()}
