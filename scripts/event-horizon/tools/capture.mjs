import {openBrowser,evidence,dist} from './browser.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
const cfg=JSON.parse(process.argv[2]||'{}')
const {w=1920,h=1080,name='crossing',clip=false,record=false,audio=true,mode='crossing',stop=clip?450:mode==='film'?720:480,start=clip?390:mode==='film'?0:360}=cfg
const root=resolve(evidence,name),path=x=>resolve(root,x)
mkdirSync(root,{recursive:true})
const server=cfg.url?null:serve(0)
if(server&&!server.listening)await new Promise(resolve=>server.once('listening',resolve))
const base=cfg.url||'http://127.0.0.1:'+server.address().port+'/'
const {browser,page,errors}=await openBrowser({w,h,extra:['--autoplay-policy=no-user-gesture-required']})
const bootTime=Date.now()
try{
  const client=await page.context().newCDPSession(page)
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
  await page.evaluate(async audio=>{
    player.frozen=true
    player.controls.sound(audio)
    if(audio){
      await player.audio.start()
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
  },audio)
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
  const t0=await page.evaluate(({mode,start,stop,clip,cfg})=>{
    const a=player,v=a.v
    a.controls.run(mode,start,false)
    a.quality=cfg.quality||'hd'
    a.rescale()
    v.readout=cfg.readout??clip
    v.glow=cfg.glow!==false
    v.comfort=false
    a.stats=[]
    a.controls.hidden=true
    document.body.classList.add('quiet')
    a.last=null
    const marks=window.marks=[]
    if(clip){
      const timeline=[[390,-1,1,104,-6],[392,-7,2,98,-5],[397,-87,6,81,-2],[402,-176,3,67,0],[404,-180,3,65,0],[410,-92,5,78,-2],[415,-31,2,43,0],[418,-20,-1.3,19,0],[421,-19,-1.4,16,0],[427,-16,-1,23,0],[433,-12,-1.5,30,0],[442,-43,4,63,-3],[450,-71,4,74,-4]]
      v.guide=()=>{
        const t=v.t
        let i=0
        while(i<timeline.length-2&&t>timeline[i+1][0])i++
        const a=timeline[i],b=timeline[i+1],x=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])))
        const [yaw,pitch,fov,roll]=a.slice(1).map((v,j)=>{
          const m=j+1,p=timeline[i-1]||a,q=timeline[i+2]||b,h=b[0]-a[0]
          const da=h*(b[m]-p[m])/(b[0]-p[0]),db=h*(q[m]-a[m])/(q[0]-a[0])
          return v+(b[m]-v)*x*x*(3-2*x)+x*(1-x)*((1-x)*da-x*db)
        })
        return {yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180,fov,roll:roll*Math.PI/180}
      }
    }
    v.updateLook(0)
    a.draw(v.scene())
    a.controls.update(v.scene(),performance.now())
    const gl=a.gpu.gl
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return new Promise(resolve=>{
      requestAnimationFrame(now=>{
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
      })
    })
  },{mode,start,stop,clip,cfg})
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
    webgl:player.gpu.gl.getError(),drawBuffer:[player.gpu.gl.drawingBufferWidth,player.gpu.gl.drawingBufferHeight]}))
  const stats=values=>{
    const v=values.slice().sort((a,b)=>a-b)
    return {count:v.length,p50:v[Math.floor(v.length*.5)],p95:v[Math.floor(v.length*.95)],p99:v[Math.floor(v.length*.99)],stalls50:v.filter(x=>x>50.1).length,stalls100:v.filter(x=>x>100.1).length,max:v.at(-1)}
  }
  const result={...data,version:browser.version(),config:cfg,source:base,start,stop,load,t0,wall:details.endTime-t0,stats:stats(details.samples),readings,errors,...details}
  writeFileSync(path('run.json'),JSON.stringify(result,null,2))
  console.log('Complete',result.wall,result.stats,errors)
  if(record){
    writeFileSync(path('frames.json'),JSON.stringify(frames))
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
