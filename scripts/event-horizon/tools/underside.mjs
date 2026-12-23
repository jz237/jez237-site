// Playback regression for the low, grazing views from the first two
// blind draws. Select the gas by its first equatorial crossing so the
// stars and sky cannot account for a change in disk brightness.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const w=1920,h=1080
const cases={
  "film": {
    "mode": "film",
    "t": 610.5838351137936,
    "view": [
      -126.4508406445384,
      -48.45782651757175,
      66,
      0
    ]
  },
  "prior": {
    "mode": "film",
    "t": 623.198974058032,
    "view": [
      -129.4740701559931,
      -32.36831424253624,
      66,
      0
    ]
  },
  "zoom": {
    "mode": "film",
    "t": 610.5838351137936,
    "view": [
      -126.45,
      -26,
      22,
      0
    ]
  },
  "early": {
    "mode": "film",
    "t": 455,
    "view": [
      -126.4508406445384,
      -48.45782651757175,
      66,
      0
    ]
  }
}
const server=serve(0)
const {browser,page,errors}=await openBrowser({w,h})
try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:90000})
  const info=await page.evaluate(()=>{
    const a=player
    a.frozen=true
    a.quality='hd'
    a.rescale()
    window.underPass=(q,opt={})=>{
      const {quality='hd',i=0,pan=0,first=false,glow=true}=opt
      const v=a.v,gpu=a.gpu,gl=gpu.gl,w=a.w,h=a.h
      a.quality=quality
      if(first)v.start('film',q.t)
      v.t=q.t+i/60
      v.trueLight=false
      v.glow=glow
      v.aspect=w/h
      const rad=Math.PI/180
      const [y,p,fov,roll]=q.view
      v.target({yaw:(y+pan)*rad,pitch:p*rad,fov,roll:roll*rad},true)
      v.updateLook(10)
      a.draw(v.scene())
      if(first){
        const rt=gpu.map,nodes=gpu.read(rt,1)
        const stride=rt.width===w?1:2
        const selected=[]
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const k=(Math.round(y/stride)*rt.width+Math.round(x/stride))*4
          const r=nodes[k]*nodes[k]+nodes[k+1]*nodes[k+1]
          if(r>3.12**2&&r<16**2)selected.push(4*(y*w+x))
        }
        window.region=selected
        window.last=null
      }
      const buf=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      const hist=new Uint32Array(256),last=window.last
      let total=0,delta=0,large=0,clipped=0
      for(const k of region){
        const y=.2126*buf[k]+.7152*buf[k+1]+.0722*buf[k+2]
        hist[Math.round(y)]++
        total+=y
        if(y>=250)clipped++
        if(last){
          const d=(Math.abs(buf[k]-last[k])+Math.abs(buf[k+1]-last[k+1])+Math.abs(buf[k+2]-last[k+2]))/3
          delta+=d
          if(d>24)large++
        }
      }
      window.last=buf
      const n=region.length
      const pct=f=>{
        let cut=n*f,k=0
        while(k<256 && cut>0)cut-=hist[k++]
        return k-1
      }
      return {i,pan,n,mean:total/n,p10:pct(.1),median:pct(.5),p90:pct(.9),
        clip:clipped/n,change:delta/n,large:large/n,gl:gl.getError()}
    }
    return {build:a.build,gpu:a.device,browser:navigator.userAgent,w:a.w,h:a.h}
  })
  const tests=[]
  for(const [key,q] of Object.entries(cases)){
    for(const scenario of ['time','pan','lite','flat']){
      const trial=await page.evaluate(([q,scenario])=>{
        const mode={quality:scenario==='lite'?'lite':'hd',glow:scenario!=='flat'}
        const still=underPass(q,{first:true,...mode})
        const repeat=underPass(q,mode)
        const frames=[]
        if(scenario==='pan'||scenario==='time'){
          for(let i=1;i<=24;i++)frames.push(underPass(q,scenario==='pan'?{pan:i*.008}:{i}))
        }
        return {still,repeat,frames}
      },[q,scenario])
      const peak=Math.max(0,...trial.frames.map(f=>f.change))
      tests.push({key,scenario,q,...trial,peak})
      const t=trial.still
      console.log(key,scenario,t.n,t.p10,t.median,t.p90,t.clip.toFixed(5),peak.toFixed(3),trial.repeat.change)
    }
  }
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'underside.json'),JSON.stringify({...info,tests},null,2))
  assert.deepEqual(errors,[])
  assert.deepEqual([info.w,info.h],[w,h])
  for(const {still:t,repeat,frames,peak} of tests){
    assert.ok([t,repeat,...frames].every(f=>f.n>80000 && f.gl===0 && f.clip<.005))
    assert.ok(t.median>28 && t.p90-t.p10>45)
    assert.ok(repeat.change<.01)
    if(frames.length)assert.ok(peak>.001 && peak<18)
  }
}finally{await browser.close();server.close()}
