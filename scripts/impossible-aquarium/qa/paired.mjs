// Alternate the two local releases in one Chrome session, reversing
// the order on the second pass. Use the same lens, camera clock and pixel
// count. The idle page remains frozen. No screenshot or readback in a run.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const o=JSON.parse(process.argv[2]);
fs.mkdirSync(o.dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
const pages=[],rows=[],loads=[],errors=[],viewport=o.viewport||{width:1920,height:1080};
const save=()=>fs.writeFileSync(o.dir+'/results.json',JSON.stringify({rows,loads,errors,viewport},null,1));
try{
 const ctx=await b.newContext({viewport});
 for(const file of [o.before,o.after||'build/index.html']){
   const p=await ctx.newPage();
   pages.push(p);
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,150))});
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))});
   const url=pathToFileURL(resolve(file)).href;
   await p.goto(url+'?clean&still',{waitUntil:'commit'});
   await p.waitForSelector('[data-ready=yes]',{timeout:155000});
   const load=await p.evaluate(()=>({ms:Math.round(performance.now()),version:reef.version,gpu:reef.gpu}));
   loads.push(load);save();console.log(load.version,load.ms);
   await p.evaluate(()=>{reef.app.quality('high');reef.freeze()});
 }
 const visits=o.times||['tiny','branches','tentacles','endless'];
 for(const subject of visits)for(const k of [0,1,1,0]){
   const p=pages[k];await p.bringToFront();
   const row=await p.evaluate(async({subject,duration})=>{
     const {app:a,engine:w}=reef;
     reef.seek(0);
     const original=Math.random;let seed=2903;
     Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
     try{
       a.visit(subject==='endless'?'endless':'tiny');
       if(subject==='branches'||subject==='tentacles'){
         a.study.next();a.study.cue(a.e);
         if(subject==='tentacles'){a.study.next();a.study.cue(a.e)}
       }
     }finally{Math.random=original}
     reef.freeze(false);
     return new Promise(done=>{
       let start=0,prev=0,steps=[],tri=0;
       function sample(ms){
         if(a.e-a.study.start>1.1){
           if(!start)start=ms;
           if(prev){steps.push(ms-prev);tri+=w.renderer.info.render.triangles}
           prev=ms;
           if(ms-start>=duration){
             reef.freeze();
             steps.sort((a,b)=>a-b);
             done({subject,lens:a.study.subject,version:reef.version,scale:w.scale,fps:+(1000*steps.length/(ms-start)).toFixed(2),p95:+steps[Math.floor(.95*steps.length)].toFixed(2),frames:steps.length,triangles:Math.round(tri/steps.length)});return;
           }
         }
         requestAnimationFrame(sample);
       }
       requestAnimationFrame(sample);
     });
   },{subject,duration:o.duration||2450});
   rows.push(row);save();console.log(subject,row.version,row.lens,row.fps,row.p95,row.triangles);
   if(errors.length)throw Error(errors[0]);
 }
}finally{save();await b.close()}
