import {openBrowser,evidence} from './browser.mjs'
import {curve} from '../src/composition.js'
import {crossing} from '../src/course.js'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
const cfg=JSON.parse(process.argv[2]||'{}')
const {w=1920,h=1080,name='crossing',clip=false,record=false,audio=true,mode='crossing',stop=clip?451:mode==='film'?720:mode==='cinema'?180:480,start=clip?389:mode==='film'||mode==='cinema'?0:360}=cfg
// A continuous move of the eye only. No change to the simulated observer,
// emitter tables, retarded times, handedness, lensing or clock. Capture
// one second of extra screen time on either end for accurate muxing.
const moves=[
  [389,0,1,106,-6],[390,0,1,106,-6],[394,-78,5,87,-3],[397,-166,4,68,0],
  [399,-180,2.8,64,0],[400,-180,2.8,64,0],[403,-87,5,82,-2],[405.5,-25,.8,31,0],
  [407.5,-18.14,-1.33,5.4,0],...crossing.filter(k=>k[0]>=410&&k[0]<=440),
  [445,0,1,103,-5],[451,5,2,107,-6]
]
const guide=clip?Array.from({length:Math.ceil((stop-start)*60)+2},(_,i)=>curve(moves,start+i/60)):null
const root=resolve(evidence,name),path=x=>resolve(root,x)
mkdirSync(root,{recursive:true})
const server=cfg.url?null:serve(0)
if(server&&!server.listening)await new Promise(resolve=>server.once('listening',resolve))
const base=cfg.url||'http://127.0.0.1:'+server.address().port+'/'
const {browser,page,errors}=await openBrowser({w,h,extra:['--autoplay-policy=no-user-gesture-required']})
const bootTime=Date.now()
try{
  const client=await page.context().newCDPSession(page)
  const system=await browser.newBrowserCDPSession()
  const gpuPid=(await system.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='GPU')?.id
  if(gpuPid)writeFileSync(path('gpu.pid'),String(gpuPid))
  await client.send('Network.setCacheDisabled',{cacheDisabled:true})
  await client.send('Performance.enable')
  await page.goto(base+'?inspect=1')
  await page.waitForFunction(()=>window.player?.ready||!document.getElementById('failure').hidden,null,{timeout:60000})
  const data=await page.evaluate(()=>({build:player.build,gpu:player.device,resolution:[player.w,player.h],browser:navigator.userAgent}))
  console.log(data)
  const load=Date.now()-bootTime
  if(/swiftshader|software|llvmpipe/i.test(data.gpu))throw Error('No hardware renderer')
  if(cfg.warm)await page.evaluate(()=>{
    const a=player
    a.frozen=true
    a.v.start('crossing')
    for(const t of [362,377,382,410,460]){
      a.v.seek(t);a.v.updateLook(0)
      a.draw(a.v.scene())
    }
    a.frozen=false
  })
  await page.evaluate(async({audio,narration})=>{
    player.frozen=true
    player.controls.sound(audio)
    if(audio){
      await player.audio.start()
      if(narration){
        player.voice.enabled=true
        player.voice.load()
        await player.voice.job
        if(!player.voice.buffer)throw Error('Narration failed to decode')
      }
      const buffers=[]
      const recorder=window.recorder=new MediaRecorder(player.audio.audioTap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000})
      recorder.ondataavailable=e=>buffers.push(e.data)
      window.getAudio=()=>new Promise(resolve=>{
        recorder.onstop=async()=>{
          const bytes=new Uint8Array(await new Blob(buffers).arrayBuffer())
          let s=''
          for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.subarray(i,i+16000))
          resolve(btoa(s))
        }
        recorder.stop()
      })
    }
  },{...cfg,audio})
  const frames=[]
  if(record){
    const folder=path('frames')
    if(existsSync(folder))throw Error('Use a new recording directory')
    mkdirSync(folder)
    client.on('Page.screencastFrame',({data,sessionId,metadata})=>{
      client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
      const file='frames/'+String(frames.length).padStart(6,'0')+'.jpg'
      writeFileSync(path(file),Buffer.from(data,'base64'))
      frames.push({file,time:metadata.timestamp})
    })
    await client.send('Page.startScreencast',{format:'jpeg',quality:95,maxWidth:w,maxHeight:h,everyNthFrame:cfg.every||1})
  }
  const t0=await page.evaluate(({mode,start,stop,clip,cfg,guide})=>{
    const a=player,v=a.v
    a.controls.run(mode,start,false)
    a.quality=cfg.quality||'hd'
    a.rescale()
    v.readout=cfg.readout??clip
    v.glow=cfg.glow!==false
    v.comfort=false
    a.stats=[]
    a.controls.hidden=!cfg.overlays
    a.controls.activeAt=-10000
    if(cfg.captions!=null)a.controls.captions(cfg.captions)
    document.body.classList.add('quiet')
    a.last=null
    const marks=window.marks=[]
    const spoken=window.spoken=[]
    const pairs=window.pairs=[]
    if(clip){
      v.guide=()=>{
        const t=Math.min(guide.length-1.001,Math.max(0,60*(v.t-start)))
        const i=Math.floor(t)
        const [yaw,pitch,fov,roll]=guide[i].map((x,j)=>x+(guide[i+1][j]-x)*(t-i))
        return {yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180,fov,roll:roll*Math.PI/180}
      }
    }
    v.updateLook(0)
    a.draw(v.scene())
    a.controls.update(v.scene(),performance.now())
    const gl=a.gpu.gl
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return new Promise(resolve=>{
      // Let the actual player chrome finish fading before the clock runs.
      setTimeout(()=>requestAnimationFrame(now=>{
        const t0=performance.timeOrigin+now
        window.startTime=t0
        if(window.recorder)window.recorder.start(1000)
        v.playing=true
        a.frozen=false
        a.last=now
        window.recordDone=false
        let last=null,second=0,wall=performance.now()
        function measure(at){
          const dt=at-now
          const cue=a.voice?.current?.cue?.id
          if(cue&&spoken.at(-1)?.cue!==cue)spoken.push({cue,t:v.t})
          if(!!a.scene.stationLight!==!!pairs.at(-1)?.split)pairs.push({t:v.t,split:!!a.scene.stationLight})
          if(last==null||v.t>=second||v.t>=stop||!v.playing){
            marks.push({at:dt,film:v.t,r:a.scene.F.r,watch:a.scene.left,mem:performance.memory?.usedJSHeapSize,tex:a.gpu.renderer.info.memory.textures,width:a.w,height:a.h,frame:a.stats.length})
            second=Math.floor(v.t)+1
          }
          if(v.t>=stop||v.ended){
            a.frozen=true
            window.recordDone=true
            window.endTime=performance.timeOrigin+at
            return
          }
          last=dt
          requestAnimationFrame(measure)
        }
        requestAnimationFrame(measure)
        resolve(t0)
      }),850)
    })
  },{mode,start,stop,clip,cfg,guide})
  console.log('Starting live run',name,start,stop)
  const readings=[]
  for(;;){
    await delay(cfg.poll||500)
    const info=await page.evaluate(()=>({done:window.recordDone,t:player.v.t,latest:marks.at(-1)}))
    if(info.done)break
    if(errors.length||Date.now()-t0>(stop-start+30)*1000)throw Error('Playback failed at '+info.t)
    if(readings.length===0||readings.at(-1).t+15<=info.t){
      console.log(info.latest,record?frames.length+' images':'')
      const perf=await client.send('Performance.getMetrics')
      readings.push({t:info.t,...Object.fromEntries(perf.metrics.map(m=>[m.name,m.value]))})
    }
  }
  if(record)await client.send('Page.stopScreencast')
  if(audio){
    const encoded=await page.evaluate(()=>getAudio())
    writeFileSync(path('mix.webm'),Buffer.from(encoded,'base64'))
  }
  const details=await page.evaluate(()=>({samples:player.stats,marks:window.marks,endTime:window.endTime,
    spoken:window.spoken,pairs:window.pairs,webgl:player.gpu.gl.getError(),drawBuffer:[player.gpu.gl.drawingBufferWidth,player.gpu.gl.drawingBufferHeight]}))
  const stats=values=>{
    const v=values.slice().sort((a,b)=>a-b)
    return {count:v.length,p50:v[Math.floor(v.length*.5)],p95:v[Math.floor(v.length*.95)],p99:v[Math.floor(v.length*.99)],stalls50:v.filter(x=>x>50.1).length,stalls100:v.filter(x=>x>100.1).length,max:v.at(-1)}
  }
  const result={...data,gpuPid,version:browser.version(),config:cfg,source:base,start,stop,load,t0,wall:details.endTime-t0,stats:stats(details.samples),readings,errors,...details}
  // Keep UI intervals separate from worker presentation deadlines.
  // The first few frames and interactive views use the direct canvas.
  if(mode==='film'){
    const projection=await page.evaluate(()=>player.projection?.samples??[])
    if(projection.length>1){
      const dt=[]
      let takes=1
      for(let i=1;i<projection.length;i++){
        const a=projection[i-1],b=projection[i]
        if(a[5]===b[5])dt.push(b[0]-a[0])
        else takes++
      }
      result.presentation={...stats(dt),takes,seconds:dt.reduce((a,b)=>a+b,0)/1000}
      const columns=['refreshMs','filmSeconds','pictureDueMs','reserveFrames','callbackDelayMs','take']
      writeFileSync(path('display.json'),JSON.stringify({columns,projection}))
      console.log('Display worker',result.presentation)
    }
  }
  writeFileSync(path('run.json'),JSON.stringify(result,null,2))
  console.log('Complete',result.wall,result.stats,errors)
  if(record){
    writeFileSync(path('frames.json'),JSON.stringify(frames))
    if(clip)writeFileSync(path('camera.json'),JSON.stringify(moves))
    const valid=frames.filter(f=>f.time*1000>=t0-8&&f.time*1000<result.endTime+8)
    const lines=['ffconcat version 1.0']
    valid.forEach((f,i)=>{
      const duration=(valid[i+1]?.time||result.endTime*.001)-f.time
      lines.push("file '"+f.file+"'","option framerate 1000","duration "+Math.max(.001,duration).toFixed(6))
    })
    writeFileSync(path('screen.ffconcat'),lines.join('\n')+'\n')
    console.log('Screencast frames',valid.length,'first delay ms',valid[0]?.time*1000-t0)
  }
}finally{await browser.close();server?.close()}
