import {chromium} from 'playwright'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
import {serve} from './server.mjs'
const [track='09-detail',mode='desktop']=process.argv.slice(2)
const mobile=mode!=='desktop',lite=mode==='light'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const web=serve('build',0)
const base='qa/rounds/'+track+'/cost-'+mode
mkdirSync(base,{recursive:true})
try{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1680,height:1050},hasTouch:mobile,deviceScaleFactor:mobile?3:1})
 p.on('pageerror',e=>console.error(e))
 await p.route('**/bench.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="margin:0"></body></html>'}))
 await p.goto('http://127.0.0.1:'+web.address().port+'/bench.html')
 const bundle=await build({bundle:true,write:false,loader:{'.glsl':'text'},stdin:{contents:`
 import {Director} from './source/view.js'
 import {Journey,terrain} from './source/world.js'
 const c=document.createElement('canvas')
 document.body.append(c)
 const s=new Journey(),d=new Director(c,${mobile})
 d.quality='${lite?'light':'auto'}'
 d.size(innerWidth,innerHeight)
 c.style='width:100vw;height:100vh'
 window.ready=d.load(s)
 window.take=async (x)=>{
   const r=d.r
   s.time=10;s.t=x===5.5?15:0;s.phase=s.t?'reveal':'out'
   s.hero.x=x;s.hero.y=terrain(x,s.time);s.hero.walk=2.6;s.hero.vx=6;s.era=4;s.goal=4;s.hero.feet=0
   if(s.t)s.tick(1/120)
   r.info.autoReset=false
   const frames=[]
   for(let i=0;i<30;i++){
      const ts=await new Promise(requestAnimationFrame)
      r.info.reset();s.time+=1/60
      const t=performance.now()
      d.draw(s,.016,true)
      let elapsed=performance.now()-t
      frames.push([ts,elapsed,r.info.render.triangles,r.info.render.calls])
   }
   const sort=a=>a.sort((x,y)=>x-y)
   const series=sort(frames.slice(2).map((a,i)=>a[0]-frames[i+1][0]))
   const cpu=sort(frames.slice(2).map(a=>a[1]))
   const maps=Object.values(d.stages[4].tex).filter(t=>t.isTexture&&t.name&&t.image?.height&&t.image?.width)
   const colorMiB=+(maps.reduce((v,t)=>v+t.image.width*t.image.height,0)*16/3/1048576).toFixed(2)
   return {x,colorMiB,px:[d.modernRT.width,d.modernRT.height],p50:+series[13].toFixed(1),p95:+series[26].toFixed(1),cpu:+cpu[13].toFixed(2),calls:frames[4][3],triangles:frames[4][2],meshes:r.info.memory.geometries,frames}
 }
 `,resolveDir:process.cwd()}})
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 await p.evaluate(()=>window.ready)
 const results=[]
 for(const x of [1,49,106.5,175,202,247,290.2,5.5]){
   let a=await p.evaluate(x=>window.take(x),x)
   let {frames,...row}=a
   results.push(a)
   console.log(JSON.stringify(row))
   if([1,106.5,5.5].includes(x))await p.screenshot({path:base+'/'+x+'.jpg',quality:88})
 }
 writeFileSync(base+'/result.json',JSON.stringify(results))
}finally{await browser.close();web.close()}
