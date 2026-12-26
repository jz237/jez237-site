import {chromium} from 'playwright'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
import {serve} from './server.mjs'
const [track='09-detail',mode='desktop']=process.argv.slice(2)
const mobile=mode==='phone',lite=mode==='light'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const web=serve('build',0)
const base='qa/rounds/'+track+'/workload-'+mode
mkdirSync(base,{recursive:true})
try{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:mode==='uhd'?{width:3840,height:2160}:{width:1920,height:1080},hasTouch:mobile,deviceScaleFactor:mobile?3:1})
 p.on('pageerror',e=>console.error(e))
 await p.route('**/bench.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="margin:0"></body></html>'}))
 await p.goto('http://127.0.0.1:'+web.address().port+'/bench.html')
 const bundle=await build({bundle:true,write:false,loader:{'.glsl':'text'},stdin:{contents:`
 import {Director} from './source/view.js'
 import {Journey,terrain} from './source/world.js'
 const c=document.createElement('canvas')
 document.body.append(c)
 const s=new Journey(),d=new Director(c,${mobile})
 d.quality='${lite?'light':mode==='fine'?'fine':'auto'}'
 d.size(innerWidth,innerHeight)
 c.style='width:100vw;height:100vh'
 window.ready=d.load(s)
 window.take=async (x)=>{
   const r=d.r
   s.time=10;s.t=x===5.5?15:0;s.phase=s.t?'reveal':'out'
   s.hero.x=x;s.hero.y=terrain(x,s.time);s.hero.walk=2.6;s.hero.vx=6;s.era=4;s.goal=4;s.hero.feet=0
   if(s.t)s.tick(1/120)
   r.info.autoReset=false
   const stage=d.stages[4],gl=r.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
   const group=new Map([[stage.lantern.root,'beacon'],[stage.keeper.rig,'keeper'],[stage.animal.root,'animal'],[stage.sea.ocean,'water']])
   for(let {p,g} of stage.islands)group.set(g,p.i?'platform':'shore')
   for(let g of stage.stacks)group.set(g,'distance')
   for(let g of stage.marks)group.set(g,'landmark')
   const names=new Map(Object.entries(stage.m).map(([k,v])=>[v,k]))
   const orig=r.renderBufferDirect,stacks={},mats={},views={},queries=[],gpu=[]
   const update=(obj,name,n)=>{
      const a=obj[name]??=[0,0];a[0]++;a[1]+=n
   }
   const register=function(cam,scene,geom,mat,m,...args){
      const before=r.info.render.triangles
      const result=orig.call(this,cam,scene,geom,mat,m,...args)
      const n=r.info.render.triangles-before
      let parent=m
      while(parent&&!group.has(parent))parent=parent.parent
      update(stacks,group.get(parent)||'world',n)
      update(mats,m.name||names.get(m.material)||m.type,n)
      update(views,cam===stage.camera?'Main':cam===d.mirror.camera?'Reflection':cam.isOrthographicCamera&&cam!==d.ortho?'Shadow':'Other',n)
      return result
   }
   const frames=[]
   for(let i=0;i<30;i++){
      const ts=await new Promise(requestAnimationFrame)
      r.info.reset();s.time+=1/60
      const t=performance.now()
      if(i===4)r.renderBufferDirect=register
      if(timer&&i>5&&i<25){
        const q=gl.createQuery()
        gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
        d.draw(s,.016,true)
        gl.endQuery(timer.TIME_ELAPSED_EXT)
        queries.push(q)
      }else d.draw(s,.016,true)
      if(i===4)r.renderBufferDirect=orig
      if(queries.length&&gl.getQueryParameter(queries[0],gl.QUERY_RESULT_AVAILABLE)){
        const q=queries.shift()
        const value=gl.getQueryParameter(q,gl.QUERY_RESULT)
        if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push(value/1000000)
        gl.deleteQuery(q)
      }
      let elapsed=performance.now()-t
      frames.push([ts,elapsed,r.info.render.triangles,r.info.render.calls])
   }
   const sort=a=>a.sort((x,y)=>x-y)
   const series=sort(frames.slice(2).map((a,i)=>a[0]-frames[i+1][0]))
   const cpu=sort(frames.slice(2).map(a=>a[1]))
   const maps=Object.values(d.stages[4].tex).filter(t=>t.isTexture&&t.name&&t.image?.height&&t.image?.width)
   const colorMiB=+(maps.reduce((v,t)=>v+t.image.width*t.image.height,0)*16/3/1048576).toFixed(2)
   for(const q of queries)gl.deleteQuery(q)
   sort(gpu)
   return {x,cost:timer?gpu.length:'unknown',gpuMedian:+(gpu[Math.floor(gpu.length*.5)]||0).toFixed(2),gpuPeak:+(gpu.at(-1)||0).toFixed(2),stacks,views,mats,colorMiB,px:[d.modernRT.width,d.modernRT.height],p50:+series[13].toFixed(1),p95:+series[26].toFixed(1),cpu:+cpu[13].toFixed(2),calls:frames[4][3],triangles:frames[4][2],meshes:r.info.memory.geometries,frames}
 }
 `,resolveDir:process.cwd()}})
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 await p.evaluate(()=>window.ready)
 const results=[]
 for(const x of [1,49,106.5,156,175,202,221.4,247,290.2,5.5]){
   let a=await p.evaluate(x=>window.take(x),x)
   let {frames,mats,...row}=a
   results.push(a)
   console.log(JSON.stringify(row))
   if([1,106.5,202,5.5].includes(x))await p.screenshot({path:base+'/'+x+'.jpg',quality:88})
 }
 writeFileSync(base+'/result.json',JSON.stringify(results))
}finally{await browser.close();web.close()}
