// Playback at deliberately demanding views, with no browser screencast.
// RAF measures the presentation interval, not isolated shader execution time.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const w=Number(process.argv[2]||1920),h=Math.round(w*9/16)
const srv=serve(0)
if(!srv.listening)await new Promise(r=>srv.once('listening',r))
const {browser,page,errors}=await openBrowser({w,h})
try{
  await page.goto('http://127.0.0.1:'+srv.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:60000})
  const data=await page.evaluate(w=>{
    const p=player
    p.controls.sound(false)
    p.controls.run('film',360,false)
    p.quality=w===3840?'ultra':'hd'
    p.rescale()
    p.controls.hidden=true
    document.body.classList.add('quiet')
    return {build:p.build,device:p.device,resolution:[p.w,p.h],quality:p.quality}
  },w)
  assert.deepEqual(data.resolution,[w,h])
  assert(!/swiftshader|llvmpipe|software/i.test(data.device))
  console.log(data)
  data.version=browser.version()
  data.views=[]
  for(const [name,t,v] of [['wide',116],['disk',169],['in',418,'in'],['around',418,'around'],
     ['out',418,'out'],['rim',418,'rim'],['meeting',418],['lantern',568],
     ['underside',610.5838351137936,[-126.4508406445384,-48.45782651757175,66,0]],['inside',651,'in']]){
    const trial=await page.evaluate(([t,view])=>new Promise(resolve=>{
      const a=player,v=a.v
      a.controls.run('film',t,false)
      a.controls.hidden=true
      if(Array.isArray(view)){
        const [y,p,fov,r]=view,rad=Math.PI/180
        v.target({yaw:y*rad,pitch:p*rad,fov,roll:r*rad},true)
      }else if(view)v.view(view)
      v.updateLook(10)
      a.draw(v.scene())
      a.flush()
      v.playing=true
      let frame=0,start
      const collect=now=>{
        if(++frame===15){a.stats=[];start=now}
        if(frame<165){requestAnimationFrame(collect);return}
        v.playing=false
        const samples=a.stats.slice().sort((a,b)=>a-b)
        resolve({p50:samples[75],p95:samples[142],max:samples.at(-1),seconds:(now-start)*.001,
          frames:samples.length,fps:150000/(now-start),stalls50:samples.filter(s=>s>50.1).length,
          memory:performance.memory?.usedJSHeapSize,tex:a.gpu.renderer.info.memory.textures,
          end:v.t,gl:a.gpu.gl.getError()})
      }
      requestAnimationFrame(collect)
    }),[t,v])
    console.log(name,trial.fps.toFixed(1),trial.p50.toFixed(2),trial.p95.toFixed(2),trial.max.toFixed(2),trial.stalls50)
    data.views.push({name,t,...trial})
    assert.equal(trial.frames,150)
    assert.equal(trial.gl,0)
    assert.deepEqual(errors,[])
  }
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'frames-'+w+'.json'),JSON.stringify(data,null,2))
}finally{await browser.close();srv.close()}
