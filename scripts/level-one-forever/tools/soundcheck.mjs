import {chromium,webkit,firefox} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const [track='05-ready',engine='chrome']=process.argv.slice(2)
const root='qa/rounds/'+track+'/audio-'+engine
mkdirSync(root,{recursive:true})
const web=serve('build',0),browser=await ({webkit,firefox}[engine]||chromium).launch({headless:true,...(engine.startsWith('chrome')?{channel:'chrome'}:{})})
const p=await browser.newPage({viewport:{width:1240,height:700}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(engine=>{
  window.mixTrace=[]
  if(engine==='chrome-media')window.AudioContext=null
  if(window.AudioContext){
    const make=AudioContext.prototype.createGain
    AudioContext.prototype.createGain=function(){
      const g=make.apply(this,arguments)
      if(!window.recorded&&typeof MediaRecorder!=='undefined'){
        window.recorded=[]
        const dest=this.createMediaStreamDestination()
        window.analyser=this.createAnalyser()
        g.connect(dest);g.connect(analyser)
        const recorder=window.recorder=new MediaRecorder(dest.stream)
        recorder.ondataavailable=e=>recorded.push(e.data)
        window.stopped=new Promise(res=>recorder.onstop=res)
        recorder.start(500)
      }
      return g
    }
  }else{
    let play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('error',()=>mixTrace.push(['error',this.error?.code,this.error?.message]))
      this.addEventListener('timeupdate',()=>mixTrace.push(['time',this.currentTime,this.duration,this.volume]))
      const task=play.apply(this,arguments)
      task?.catch(e=>mixTrace.push(['rejected',e.message]))
      return task
    }
  }
},engine)
try{
 await p.goto('http://127.0.0.1:'+web.address().port+'/')
 await p.waitForFunction(()=>window.playtest?.ready)
 const metrics=[]
 await p.locator('#begin').click()
 const sample=async (title,duration=1800)=>{
   await p.waitForTimeout(duration)
   const q=await p.evaluate(()=>{
    let a=playtest.audio
    let v=new Float32Array(512)
    if(window.analyser)analyser.getFloatTimeDomainData(v)
    return {type:a.ctx?.state,media:!!a.clips,clips:a.clips?.size,peak:Math.max(...v.map(Math.abs)),playing:[...a.layers.entries()].filter(([k,x])=>x.goal>0).map(([k,x])=>[k,x.clip?.el?.currentTime||x.g?.gain?.value]),events:mixTrace.slice(-3)}
   })
   metrics.push([title,q]);console.log(title,JSON.stringify(q).slice(0,340))
 }
 await sample('mono',450)
 await p.keyboard.press('Space')
 for(let i=2;i<=5;i++){
  await p.keyboard.press('Digit'+i)
  await sample('era-'+i,engine==='chrome'?2890:1130)
 }
 await p.keyboard.press('Space')
 await sample('jump',521)
 await p.keyboard.press('KeyM')
 await sample('mute',694)
 await p.keyboard.press('KeyM')
 await sample('unmute',820)
 if(await p.evaluate(()=>!!window.recorder)){
   const raw=await p.evaluate(async()=>{
    recorder.stop();await stopped
    const b=new Blob(recorded,{type:recorder.mimeType})
    let u=new Uint8Array(await b.arrayBuffer()),s=''
    for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768))
    return btoa(s)
   })
   writeFileSync(root+'/mix.webm',Buffer.from(raw,'base64'))
   let info=execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,sample_rate,channels','-of','json',root+'/mix.webm']).toString()
   console.log(info)
 }
 writeFileSync(root+'/report.json',JSON.stringify({metrics,errors,events:await p.evaluate(()=>mixTrace)},null,1))
}finally{await browser.close();web.close()}
