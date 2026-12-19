// Visit public deep links directly without running the film first.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]),dir=o.dir,shots=[],errors=[];
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
// Record only CPU time and throttle counters for the benchmark.
let ticker,stream
if(o.cpu){
 let dirName='/sys/fs/cgroup'+fs.readFileSync('/proc/self/cgroup','utf8').trim().split(':').pop()
 while(dirName.startsWith('/sys/fs/cgroup/')){
   if(fs.existsSync(dirName+'/cpu.max')&&!fs.readFileSync(dirName+'/cpu.max','utf8').startsWith('max'))break;
   dirName=resolve(dirName,'..')
 }
 if(!fs.existsSync(dirName+'/cpu.max'))throw Error('A Linux CPU limit was not found')
 console.log('CPU group budget and period in microseconds',fs.readFileSync(dirName+'/cpu.max','utf8').trim())
 stream=fs.createWriteStream(dir+'/quota.tsv')
 const record=()=>{
  const m=Object.fromEntries(fs.readFileSync(dirName+'/cpu.stat','utf8').trim().split('\n').map(x=>x.split(' ')));
  stream.write([Date.now()/1000,m.nr_throttled,m.throttled_usec,m.usage_usec].join(' ')+'\n')
 }
 record();ticker=setInterval(record,250);ticker.unref()
}
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify({shots,errors},null,1));
try{
 const p=await b.newPage({viewport:o.viewport||{width:1920,height:1080},hasTouch:!!o.mobile,isMobile:!!o.mobile,deviceScaleFactor:1});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,530))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-340))}});
 await p.addInitScript(()=>{
   const m=new MutationObserver(()=>{if(document.body.dataset.ready==='yes'){window.usable=performance.now();m.disconnect()}});
   m.observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready']});
 });
 await p.exposeFunction("checkpoint",d=>{fs.writeFileSync(dir+'/partial.json', JSON.stringify({shots:[d],errors},null,1));console.log(d.name,d.duration,d.frames,d.fps,d.stalls,d.worst)});
 const c=await p.context().newCDPSession(p);
 async function trace(name){
   await c.send('Performance.enable');
   const records=[];
   const sample=async()=>records.push({age:Date.now(),metrics:Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(s=>[s.name,s.value]))});
   await sample();
   const timer=setInterval(()=>sample().catch(()=>{}),10000);
   await p.waitForTimeout((o.traceAt||276)*1000);
   const kept=[];
   c.on('Tracing.dataCollected',({value})=>{
     for(const x of value)if(x.ph==='M'||x.dur>=1500||/FireAnimationFrame|GC|V8.GC|TimeStamp|RecalcStyle|Major|Minor|Shader|CompileCode|AnimationFrame::Render/.test(x.name))kept.push(x)
   });
   const done=new Promise(r=>c.once('Tracing.tracingComplete',r));
   await c.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing,gpu,disabled-by-default-v8.gc',transferMode:'ReportEvents'});
   await p.evaluate(()=>console.timeStamp('reef '+reef.app.e));
   await p.waitForTimeout((o.span||31)*1000);
   await c.send('Tracing.end');await done;clearInterval(timer);
   await sample();await c.send('Performance.disable');
   fs.writeFileSync(dir+'/'+name+'-trace.json',JSON.stringify({records,kept}));
   console.log('Trace',name,kept.length);
 }
 const url=o.url||pathToFileURL(resolve('build/index.html')).href;
 for(const name of o.views||['tiny','endless','night','saver']){
   await p.goto(url+'?view='+name+'&clean'+(o.subject?'&subject='+o.subject:'')+(o.seed?'&tourSeed='+o.seed:'')+(o.profile?'&profile':''),{waitUntil:'commit'});
   await p.waitForFunction(()=>window.usable>0,undefined,{timeout:240000});
   const tracing=o.trace&&trace(name);
   const row=await p.evaluate(async({name,duration})=>{
     const {engine:w,app:a}=reef;
     if(a.study?.id!==name||!reef.version.startsWith('1.'))throw Error('Unexpected version or tour '+reef.version);
     const navigation=performance.getEntriesByType('navigation')[0];
     const resources=performance.getEntriesByType('resource').filter(x=>x.name.startsWith(location.origin));
     const transfer=resources.reduce((s,r)=>s+r.transferSize,navigation.transferSize);
     const d={duration:0,name,ready:window.usable,version:reef.version,transfer,rock:!!w.rockCache,coral:!!w.coralCache,gpu:reef.gpu,fps:0,subjects:[],scales:[],photograph:false,frames:0,stalls:0,p95:0,worst:0,t:a.t};
     await new Promise((resolve,reject)=>{
       let start=0,prev=0,times=[];
       let slow=0,over40=0,over50=0,over100=0;
       function bins(){return {over25:slow,over40,over50,over100}}
       function step(ms){
         if(!start){start=ms;d.epoch=performance.timeOrigin+ms}
         const age=(ms-start)/1000;
         if(!a.study||a.study.id!==name||a.t!==d.t||!Number.isFinite(a.pose.pos.length()+a.pose.aim.length()+a.pose.fov)){reject(new Error('Lost tour'));return}
         if(a.study.subject!==d.subjects.at(-1)?.key)d.subjects.push({at:+age.toFixed(2),key:a.study.subject});
         if(w.scale!==d.scales.at(-1)?.value)d.scales.push({at:+age.toFixed(2),value:w.scale});
         if(prev){
           const second=Math.floor(age);
           d.seconds??=[];d.seconds[second]=(d.seconds[second]||0)+1;
           const delta=ms-prev,subject=d.subjects.at(-1);
           subject.frames=(subject.frames||0)+1;
           subject.worst=Math.max(subject.worst||0,delta);
           if(delta>25){slow++;subject.late=(subject.late||0)+1}
           if(delta>40)over40++;
           if(delta>50)over50++;
           if(delta>100)over100++;
           times.push(delta);if(ms-prev>50.1){d.stalls++;(d.late??=[]).push([age,ms-prev,a.study.subject])}}
         prev=ms;
         if(age<duration){
           if(times.length%1800===0&&times.length>0){
             const worst=times.reduce((s,t)=>Math.max(s,t),0);
             window.checkpoint({...d,hitches:reef.stats.hitches,duration:age,frames:times.length,fps:times.length/age,...bins(),worst});
           }
           requestAnimationFrame(step);return
         }
         times.sort((x,y)=>x-y);
         Object.assign(d,{...bins(),p99:times[Math.floor(.99*times.length)],duration:age,frames:times.length,fps:times.length/age,p95:times[Math.floor(.95*times.length)],worst:times.at(-1)});
         resolve();
       }
       requestAnimationFrame(step);
     });
     d.endTime=Date.now();d.hitches=reef.stats.hitches;d.passes=reef.engine.metrics.history;d.gpuTimer=reef.engine.metrics.available;return d;
   },{name,duration:o.duration||60});
   shots.push(row);save();await tracing;
   console.log(name,Math.round(row.ready),row.fps.toFixed(2),row.p95.toFixed(1),row.rock,row.coral,row.subjects.map(x=>x.key).join(' '));
   if(name==='night'){
     const light=()=>p.evaluate(()=>reef.engine.U.diveLight.value.toArray());
     const left=await light();await p.mouse.move(92,130);await p.waitForTimeout(530);
     const right=await light();
     assert(Math.hypot(...right.map((x,i)=>x-left[i]))>.03);
   }
   await p.screenshot({path:dir+'/'+name+'.png'});
 }
 assert(!errors.length);
}finally{clearInterval(ticker);stream?.end();save();await b.close()}
