// Exercise both rendering paths and compare the released asset formats.
// This simulates the reported WebGL limit on the same hardware so a
// device change cannot hide a difference in the images.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import sharp from 'sharp'
import {serve} from './server.mjs'
import {evidence,openBrowser} from './browser.mjs'

const dir=resolve(evidence,'startup-check')
mkdirSync(dir,{recursive:true})
const server=serve(0)
if(!server.listening)await new Promise(r=>server.once('listening',r))
const base='http://127.0.0.1:'+server.address().port+'/'
const fifth='?mode=lab&r=8&spin=0.8&view=-10.759842079032298,10.437476799841626,0.12,0'
const underside=[-126.4508406445384,-48.45782651757175,66,0]
const tests=[
  ['fifth',1920,1080,null],
  ['odd',615,333,null],
  ['under',1920,1080,610.5838351137936,underside],
  ['portrait',389,845,610.5838351137936,underside],
  ['crossing',1920,1080,420,[0,0,106,0]],
  ['brass',1281,721,409,[-86,4,20,0]],
  ['skimming',1920,1080,169],
  ['wide',2560,1080,116],
  ['inside',640,359,651],
  ['true',1920,1080,610.5838351137936,underside],
  ['ultra',3840,2160,418,[0,0,106,0]]
]
const report={runs:{},pixels:{}}
async function render(name,{limited=false,raw=false}={}){
  const {page,browser,errors}=await openBrowser({w:1920,h:1080})
  try{
    await page.addInitScript(({limited,raw})=>{
      if(raw)Object.defineProperty(window,'DecompressionStream',{value:undefined})
      if(limited){
        const gl=WebGL2RenderingContext.prototype
        const original=gl.getParameter
        gl.getParameter=function(k){
          if(k===this.MAX_DRAW_BUFFERS||k===this.MAX_COLOR_ATTACHMENTS)return 4
          return original.call(this,k)
        }
      }
    },{limited,raw})
    await page.goto(base+fifth+'&inspect=1')
    await page.waitForFunction(()=>window.ready||!document.querySelector('#failure').hidden,null,{timeout:150000})
    const run=await page.evaluate(()=>{
      if(!window.ready)throw Error(document.querySelector('#failure-text').textContent)
      const p=player
      p.frozen=true
      const files=performance.getEntriesByType('resource').map(x=>new URL(x.name).pathname.slice(1))
      return {build:p.build,grouped:!!p.gpu.pipeline,device:p.device,files,mode:p.v.mode,
        gl:p.gpu.gl.getError(),title:p.title,paused:!p.v.playing,audio:!!p.audio.ctx}
    })
    assert.equal(run.grouped,!limited)
    assert.equal(run.files.includes('flight.bin'),!raw)
    assert.ok(!/SwiftShader|llvmpipe/i.test(run.device))
    assert.equal(run.gl,0)
    assert.ok(run.paused&&!run.audio&&!run.title&&run.mode==='lab')
    for(const f of ['approach.f64','station.f64','geodesics.f64','instrument.pcm','spectra.f32']){
      assert.equal(run.files.includes(f),raw,f)
    }
    assert.deepEqual(errors,[])
    report.runs[name]=run
    for(const [id,w,h,t,view] of tests){
      const shot=await page.evaluate(({id,w,h,t,view})=>{
        const p=player,v=p.v
        if(t!==null)v.start('film',t)
        v.aspect=w/h
        v.trueLight=id==='true'
        if(view){
          const [yaw,pitch,fov,roll]=view,r=Math.PI/180
          v.target({yaw:yaw*r,pitch:pitch*r,fov,roll:roll*r},true)
        }
        v.updateLook(10)
        p.gpu.render({...v.scene(),...p.config(),w,h,step:w===3840?.115:.15})
        return {png:document.getElementById('sky').toDataURL(),gl:p.gpu.gl.getError()}
      },{id,w,h,t,view})
      assert.equal(shot.gl,0)
      assert.deepEqual(errors,[])
      const bytes=Buffer.from(shot.png.split(',')[1],'base64')
      writeFileSync(resolve(dir,name+'-'+id+'.png'),bytes)
      if(limited){
        const reference=readFileSync(resolve(dir,'current-'+id+'.png'))
        const [a,b]=await Promise.all([reference,bytes].map(buf=>sharp(buf).removeAlpha().raw().toBuffer()))
        let sum=0,peak=0,changed=0,over=0
        for(let i=0;i<a.length;i++){
          const d=Math.abs(a[i]-b[i])
          sum+=d
          peak=Math.max(d,peak)
          changed+=Number(d!==0)
          over+=Number(d>5)
        }
        const mean=sum/a.length
        report.pixels[id]={w,h,mean,peak,changed,over}
        console.log(id,'mean',mean.toFixed(6),'max',peak,'above 5',over)
      }
    }
  }finally{await browser.close()}
}
try{
  await render('current')
  await render('limited',{limited:true,raw:true})
  writeFileSync(resolve(dir,'check.json'),JSON.stringify(report,null,2)+'\n')
  for(const [id,x] of Object.entries(report.pixels)){
    assert.ok(x.mean<.01&&x.over/(3*x.w*x.h)<.0001,id)
  }
}finally{server.close()}
