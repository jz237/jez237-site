import {chromium} from 'playwright';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]);
fs.mkdirSync(o.dir,{recursive:true})
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio','--enable-precise-memory-info']});
try{
const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-500))});p.on('pageerror',e=>console.log(e.stack));
await p.addInitScript(()=>{
 const start=performance.now(),data=window.data=[],events=window.events=[];
 let calls=0,bytes=0,shaders=0,cost=0,begin=0;
 const gl=WebGL2RenderingContext.prototype;
 for(const k of ['createProgram','bufferData','texImage2D','texStorage2D','texSubImage2D','bufferSubData','getProgramParameter','linkProgram','compileShader','getShaderParameter','getUniformLocation','drawElements','drawArrays','drawElementsInstanced']){
   const method=gl[k];gl[k]=function(...args){
     let t=performance.now();const result=method.apply(this,args);const d=performance.now()-t;
     if(k==='bufferData'||k==='bufferSubData')bytes+=args[k==='bufferData'?1:2]?.byteLength||0;
     if(k==='createProgram')shaders++;
     if(d>2)events.push([Math.round(t),k,+d.toFixed(1)]);
     return result;
   }
 }
 const raf=requestAnimationFrame;window.requestAnimationFrame=function(fn){return raf(t=>{const a=performance.now();fn(t);const d=performance.now()-a; if(d>cost)cost=d})}
 function step(t){
   const w=window.reef?.engine;
   const v=w?.renderer.info.render;
   if(w&&document.body?.dataset.ready==='yes'){
     const g=w.renderer.getContext(),q=g.getExtension('EXT_disjoint_timer_query_webgl2');
     if(q){
       const list=window.list??=[];
       if(list.length)g.endQuery(q.TIME_ELAPSED_EXT);
       while(list.length&&g.getQueryParameter(list[0][1],g.QUERY_RESULT_AVAILABLE)){
          const [s,r]=list.shift();
          events.push([s,'GPU',Math.round(g.getQueryParameter(r,g.QUERY_RESULT)/1e5)/10]);
          g.deleteQuery(r);
       }
       const r=g.createQuery();g.beginQuery(q.TIME_ELAPSED_EXT,r);list.push([Math.round(t),r])
     }
   }
   const row=[Math.round(t),Math.round(performance.now()-t),+cost.toFixed(1),Math.round(bytes/1024),shaders,Math.round(performance.memory.usedJSHeapSize/1e6),window.reef?.app.study?.subject,v?.calls,Math.round(v?.triangles/1e3),w?.scale,document.body?.dataset.ready];
   if(t-begin>27||cost>23)events.push(row);begin=t;data.push(row);bytes=shaders=cost=0;raf(step)
 }
 raf(step)
 new PerformanceObserver(list=>{for(const t of list.getEntries())events.push([Math.round(t.startTime),'long',Math.round(t.duration),t.scripts?.map(s=>[s.invoker,s.sourceFunctionName,s.duration])])}).observe({type:'long-animation-frame',buffered:true})
})
for(const name of o.views||['tiny','endless']){
 await p.goto((o.url||pathToFileURL('build/index.html').href)+'?view='+name+'&clean',{waitUntil:'commit'});
 await p.waitForFunction(()=>document.body?.dataset.ready==='yes',undefined,{timeout:120000});
 if(o.branch&&name==='tiny'){
   await p.evaluate(()=>{
     const w=reef.engine;
     for(const x of [w,w.garden,w.hosts.arms,w.hosts.arms.cover,w.renderer,w.life,w.plants,w.garden.shelves,w.pools,reef.app.study]){
       for(const key of ['detail','apply','update','view','cue','render','remember','warmNext','anticipate']){
         if(typeof x?.[key]!=='function')continue;
         const orig=x[key];x[key]=function(...args){const s=performance.now();const r=orig.apply(this,args),dt=performance.now()-s;if(dt>2.5)events.push([Math.round(s),[w,w.garden,w.hosts.arms,w.hosts.arms.cover,w.renderer,w.life,w.plants,w.garden.shelves,w.pools,reef.app.study].indexOf(x)+'-'+key,+dt.toFixed(2)]);return r}
       }
     }
     reef.app.study.next();
   });
   await p.waitForFunction(()=>reef.app.study.subject==='branches');
   await p.evaluate(()=>{reef.app.e+=15});
 }
 console.log(await p.evaluate(()=>[reef.version,reef.gpu,performance.now()]));
 await p.waitForTimeout((o.duration||32)*1000);
 const report=await p.evaluate(()=>({data,events}));
 fs.writeFileSync(o.dir+'/'+name+'.json',JSON.stringify(report));
 console.log(name,JSON.stringify(report.events.slice(-12)).slice(-800))
}
}finally{await b.close()}
