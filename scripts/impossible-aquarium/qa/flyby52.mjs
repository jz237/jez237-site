// Visit public deep links directly without running the film first.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]),dir=o.dir,shots=[],errors=[];
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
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
 const url=o.url||pathToFileURL(resolve('build/index.html')).href;
 for(const name of o.views||['tiny','endless','night','saver']){
   await p.goto(url+'?view='+name+'&clean',{waitUntil:'commit'});
   await p.waitForFunction(()=>window.usable>0,undefined,{timeout:150000});
   // Jump the tour clock to just before the ray arrives. Do not skip
   // any of the encounter itself or alter its speed.
   await p.evaluate(()=>{
     const {app:a,engine:w}=reef;
     a.e=72;
     for(let i=0;i<3;i++){a.study.next();a.study.cue(72)}
     if(a.study.subject!=='lace')throw Error('Incorrect tour step');
     w.encounters.ray.pose(-11);
   });
   const row=await p.evaluate(async({name,duration})=>{
     const {engine:w,app:a}=reef;
     if(a.study?.id!==name||!reef.version.startsWith('1.'))throw Error('Unexpected version or tour '+reef.version);
     const navigation=performance.getEntriesByType('navigation')[0];
     const resources=performance.getEntriesByType('resource').filter(x=>x.name.startsWith(location.origin));
     const transfer=resources.reduce((s,r)=>s+r.transferSize,navigation.transferSize);
     const d={duration:0,name,ready:window.usable,version:reef.version,transfer,rock:!!w.rockCache,coral:!!w.coralCache,gpu:reef.gpu,fps:0,subjects:[],scales:[],photograph:false,frames:0,stalls:0,p95:0,worst:0,t:a.t};
     await new Promise((resolve,reject)=>{
       let start=0,prev=0,times=[];
       function step(ms){
         if(!start)start=ms;
         const age=(ms-start)/1000;
         if(!a.study||a.study.id!==name||a.t!==d.t||!Number.isFinite(a.pose.pos.length()+a.pose.aim.length()+a.pose.fov)){reject(new Error('Lost tour'));return}
         if(a.study.subject!==d.subjects.at(-1)?.key)d.subjects.push({at:+age.toFixed(2),key:a.study.subject});
         if(w.scale!==d.scales.at(-1)?.value)d.scales.push({at:+age.toFixed(2),value:w.scale});
         if(prev){times.push(ms-prev);if(ms-prev>50.1){d.stalls++;(d.late??=[]).push([age,ms-prev,a.study.subject])}}
         prev=ms;
         if(age<duration){
           if(times.length%900===0&&times.length>0){
             const sorted=times.slice().sort((a,b)=>a-b);
             window.checkpoint({...d,duration:age,frames:times.length,fps:times.length/age,p95:sorted[Math.floor(.95*sorted.length)],worst:sorted.at(-1)});
           }
           requestAnimationFrame(step);return
         }
         times.sort((x,y)=>x-y);
         Object.assign(d,{duration:age,frames:times.length,fps:times.length/age,p95:times[Math.floor(.95*times.length)],worst:times.at(-1)});
         resolve();
       }
       requestAnimationFrame(step);
     });
     d.rayAge=w.encounters.ray.age;return d;
   },{name,duration:o.duration||60});
   shots.push(row);save();assert(row.rayAge>5||row.rayAge< -100);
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
}finally{save();await b.close()}
