import {browser,root} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await browser(),errors=[],report={chapters:[],slides:[]}
try{
 const p=await b.newPage({viewport:{width:1360,height:850}});p.setDefaultTimeout(12000)
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,600))})
 const snap=async name=>{await p.waitForTimeout(170);await p.screenshot({path:'production/micro-'+name+'.jpg',quality:92})}
 const go=k=>p.click('#'+k)
 await p.goto((process.env.LIVE||root)+'?qa')
 await p.waitForFunction(()=>window.qa)
 await go('night');await p.waitForFunction(()=>qa.bench.incident?.t>.6)
 await go('abort');await go('foldKit');await go('mode')
 report.transition=await p.evaluate(async()=>{
  const values=[[qa.lab,qa.s.f]]
  for(let i=0;i<3;i++){
   await new Promise(requestAnimationFrame);values.push([qa.lab,qa.s.f])
  }
  return values
 })
 console.log(report.transition)
 assert(await p.evaluate(()=>qa.s.f<2&&!qa.lab))
 await p.evaluate(()=>qa.speed=0)
 for(let [i,f] of [5,84,141,249,323,389,485,584].entries()){
   await p.evaluate(f=>{qa.seek(f);qa.render()},f)
   await go('bench');await p.click('[data-kit="sample"]')
   await p.selectOption('#site',{index:i%4})
   await p.evaluate(()=>{qa.bench.pinAt=qa.s.t-3;qa.render()})
   await snap('from'+i)
   let check=await p.evaluate(()=>({t:qa.s.f,lab:qa.lab,focus:qa.bench.focus,cuff:!!qa.w.eversion.g?.visible,flat:qa.s.flatten,eyes:qa.s.eye}))
   assert(check.lab&&check.focus===i%4&&check.flat===0)
   report.chapters.push(check)
   if(i<4){
    await go('collect')
    await p.evaluate(()=>{for(let t of [1.22,2.25,3.18]){qa.bench.arm.time=t;qa.render()}})
    await p.click('[data-sample="'+i+'"]')
    await p.keyboard.press('i')
    await p.keyboard.press('j')
    await p.evaluate(()=>qa.bench.zoom(55))
    await snap('max'+i)
    let result=await p.evaluate(()=>({range:qa.bench.stage.range,zoom:qa.bench.stage.zoom,scale:document.getElementById('microns').textContent,hits:qa.bench.landmarks.length}))
    result.maxIntensity=await p.evaluate(()=>{
      qa.render()
      const g=qa.w.renderer.getContext(),px=new Uint8Array(36*36*4)
      g.readPixels(g.drawingBufferWidth/2-18,g.drawingBufferHeight/2-18,36,36,g.RGBA,g.UNSIGNED_BYTE,px)
      return Math.max(...px.filter((v,i)=>i%4!==3))
    })
    console.log(i,result);assert(result.zoom===55&&result.maxIntensity>22)
    report.slides.push(result)
    await go('scopeZero');await go('scopeBack')
   }
   await go('foldKit');await go('mode')
   assert(await p.evaluate(f=>Math.abs(qa.s.f-f)<.01&&!qa.lab,f))
 }
 await p.evaluate(()=>qa.speed=1)
 await p.keyboard.press('Home')
 report.errors=errors
 await writeFile('review/instruments.json',JSON.stringify(report,null,2));assert(!errors.length)
}finally{await b.close()}
