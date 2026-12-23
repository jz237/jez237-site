// Instrument compile and link latency in a local, fresh Chrome session.
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
const server=serve(0)
const w=+process.env.STUDY_WIDTH||1280
const {page,browser,errors}=await openBrowser({w,h:+process.env.STUDY_HEIGHT||(w<630?844:Math.round(w*9/16))})
try{
 const base='http://127.0.0.1:'+server.address().port+'/'
 await page.addInitScript(()=>{
   const gl=WebGL2RenderingContext.prototype
   const map=new WeakMap(),names=new WeakMap()
   window.profile=[]
   function log(what,...args){window.profile.push([Math.round(performance.now()),what,...args])}
   for(const key of ['shaderSource','compileShader','attachShader','linkProgram','getProgramParameter','useProgram','drawArrays','drawElements','readPixels']){
     const orig=gl[key]
     gl[key]=function(...args){
       let [p,q]=args
       if(key==='shaderSource'&&q.includes('out vec4')){
         const id=q.includes('uLampPower')?(q.includes('#define TIDAL')?'star+disk':'disk'):
           q.includes('skyMap=')?'trace':q.includes('uFade')?'grade':q.includes('uOpaque')?'brass':
           q.includes('out vec4 spread')?'gather':q.includes('uFirstSum')?'compose':q.includes('skyLight(')?'sky':'pass'
         map.set(p,id+' '+q.length)
       }
       if(key==='attachShader'&&map.has(q))names.set(p,map.get(q))
       if(key==='linkProgram')log('link',names.get(p))
       const start=performance.now(),out=orig.apply(this,args),t=performance.now()-start
       if(key==='getProgramParameter'&&q===37297&&out&&!this.last?.has(p)){
         this.last??=new WeakSet()
         this.last.add(p)
         log('ready',names.get(p))
       }
       if(t>9)log(key,Math.round(t),names.get(p)||map.get(p))
       return out
     }
   }
 })
 await page.goto(base+'?inspect=1')
 if(process.env.STUDY_WIDTH){
   await page.waitForFunction(()=>document.body.classList.contains('chart')||window.ready)
   const ms=await page.evaluate(()=>Math.round(performance.now()))
   console.log('Chart available',ms+'ms')
   await page.waitForTimeout(1250)
   mkdirSync(evidence,{recursive:true})
   await page.screenshot({path:resolve(evidence,'study-'+w+'.png')})
 }
 await page.waitForFunction(()=>window.ready||!document.querySelector('#failure').hidden,undefined,{timeout:110000})
 const result=await page.evaluate(()=>({id:player.build,ms:Math.round(performance.now()),lines:window.profile.splice(0)}))
 console.log(result)
 if(process.argv[2]==='tide')console.log(await page.evaluate(async()=>{
   const t=performance.now()
   player.frozen=true
   await player.prepareGiant()
   player.v.start('tide',0);player.v.updateLook(0);player.draw(player.v.scene());player.flush()
   return {ms:Math.round(performance.now()-t),lines:window.profile}
 }))
 if(errors.length)throw Error(errors.join(' '))
}finally{await browser.close();server.close()}
