import {chromium} from 'playwright'
import * as fs from 'node:fs'
import {build} from 'esbuild'
const [track,shots,W,H,source='now']=process.argv.slice(2)
const base='qa/rounds/'+track+'/views'
fs.mkdirSync(base,{recursive:true})
const original=source==='v2',lib=original?'./qa/v2/':source==='v3'?'./qa/v3/':'./'
 let output=await build({bundle:true,write:false,loader:{'.glsl':'text'},stdin:{contents:`
 import {Director} from '${lib}source/view.js'
 import {Journey,lands,terrain} from '${lib}source/world.js'
 let s=new Journey(),c=document.createElement('canvas')
 document.body.style='background:#000;margin:0;overflow:hidden';document.body.appendChild(c)
 const d=new Director(c);d.size(innerWidth,innerHeight)
 window.ready=d.load(s); d.draw(s,0,true)
 window.paint=(era,x,reveal=0,zoom=1,rot=0,tilt=0,y=0,focus=0,stars=0,left=-1,split=.36,pan=0,face=0,phase=0,fixedTime=0,sail=false,detail='',extreme=0)=>{
   d.view.pin=null
   s.phase=x===0&&!era?'start':reveal?'reveal':'out'
   s.stars=stars;s.night=stars===31?1:0;d.view.subject=focus;d.view.fixed=zoom!==1
   s.time=fixedTime||9.71+reveal;s.hero.x=x;s.t=reveal;s.hero.y=terrain(x,s.time);s.hero.feet=lands.find(p=>x>=p.l&&x<=p.r)?.i??0
   s.hero.vx=phase?4:0;s.hero.walk=phase||0;s.hero.face=face|| (reveal?-1:1);s.hero.vy=0;s.hero.squish=0;s.rise=0;s.tower=0;s.carryHeight=0
   if(reveal){
     s.tick(1/120)
     s.hero.feet=18
   }
   s.hero.glide=!!sail;if(sail){s.hero.y=Number(sail);s.hero.feet=-1}
   s.era=era;d.view.compare=left>=0;d.view.sideL=left;d.view.sideR=4;d.view.divider=split;d.view.peekX=pan
   d.view.zoom=zoom;d.view.orbit=rot;d.view.pitch=tilt;d.view.peekY=y
   for(const st of Object.values(d.stages)){
     st.keeper.angle=s.hero.face===1?-.63:-Math.PI+.63
     st.keeper.run=phase?1:0;st.keeper.spread=sail?1:0
   }
   d.draw(s,1/60,true)
   c.style.width='100vw';c.style.height='100vh'
   let a=performance.now()
   for(let i=0;i<4;i++){s.time+=1/60;d.draw(s,1/60)}
   if(detail){
     const pin=d.view.pin=d.aim(detail,s.hero.face)
     if(!pin)throw Error('Missing focus point '+detail)
     const focus=extreme&&pin.detail?pin.detail:pin
     d.view.zoom=Math.max(25,50.5/d.aspect)/Math.max(focus.height,focus.width/d.aspect)*(extreme||1)
     d.draw(s,1/60,true)
   }
   if(d.view.fixed&&era===4&&left<0)for(let i=0;i<44;i++)d.draw(s,1/60)
   const scene=d.stages[4],bee=scene?.scene.getObjectByName('Pollen visitor')
   const visitor=bee&&[bee.visible,bee.position.clone().setFromMatrixPosition(bee.matrixWorld).project(scene.camera).toArray().map(x=>x.toFixed(3)),bee.position.toArray().map(x=>x.toFixed(3))]
   return [d.loaded,d.error,d.view.x,d.view.y,(performance.now()-a)/4,d.r?.info.memory,d.still?.count,d.stages[4]?.lookout?.camera?.position.toArray(),d.stages[4]?.lookout?.channel?.map(c=>c.value),visitor]
 }
 `,resolveDir:process.cwd()}})
if(source==='study'){
 fs.writeFileSync(base+'/stand.js',output.outputFiles[0].text)
 fs.writeFileSync(base+'/list.json',JSON.stringify({shots:JSON.parse(shots),W:+W,H:+H}))
 process.exit(0)
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
try{
 let p=await browser.newPage({viewport:{width:Number(W)||1280,height:Number(H)||720}})
 let bad=0
 p.on('console',msg=>{if(msg.type()==='error'||msg.text().includes('INVALID_OPERATION')){if(++bad>2)return;process.exitCode=1}console.log(msg.type(),msg.text().slice(0,1750))})
 p.on('pageerror',e=>console.log(e.stack))
 await p.route('http://test.local/**',route=>{
  const l=new URL(route.request().url()).pathname
  if(l.includes('/art/'))return route.fulfill({path:(original?'qa/v2/graphics/':fs.existsSync('assets/graphics')?'assets/graphics/':'../../demos/level-one-forever/art/')+l.split('/').pop()})
  return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'})
 })
 await p.goto('http://test.local/');await p.addScriptTag({content:output.outputFiles[0].text})
 await p.evaluate(()=>window.ready)
 const tests=JSON.parse(shots)
 for(const a of tests){
   const report=await p.evaluate(a=>window.paint(...a),a)
   if(report[1]||report[0]!==5)throw Error(JSON.stringify(report))
   console.log(a.join('_'),report[6],report[7]?.map(t=>t.toFixed(2)),report[8],report[9])
   await p.waitForTimeout(105)
   await p.screenshot({path:base+'/'+a.join('_')+'.jpg',quality:98})
 }
}finally{await browser.close()}
