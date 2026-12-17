// Uninterrupted tour tests with no screenshot or image readback.
// For an uninterrupted run of the entire film, see journey.mjs.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/pacing');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-background-timer-throttling',
 '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--mute-audio']});
const log={intervals:[],browser:b.version(),errors:[],viewport:o.viewport||{width:1920,height:1080}};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:log.viewport,deviceScaleFactor:o.dpr||1,hasTouch:!!o.mobile,isMobile:!!o.mobile});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(['error','warning'].includes(c.type()))log.errors.push(c.text().slice(0,860))});
 const begin=Date.now();
 await p.goto(url,{waitUntil:'commit'});await p.waitForSelector('[data-ready=yes]',{timeout:120000});
 log.load=Date.now()-begin;
 await p.locator('#watch').click();
 Object.assign(log,await p.evaluate(()=>({renderer:reef.gpu,version:reef.version,end:reef.end,handheld:reef.engine.mobile})));
 console.log(log.renderer,log.version,log.load+' ms');
 if(o.quality)await p.evaluate(q=>{
    const element=document.getElementById('quality');element.value=q;
    element.dispatchEvent(new Event('change'));
 },o.quality);
 await p.keyboard.press('h');
 const stops=log.end>600?[15,96,184,249,363,496,557,1022,1276,1530,1749]:[15,46,96,149,184,249,330,345,518,549,575];
 for(const at of o.times||stops){
   if(typeof at!=='string'&&!(Number.isFinite(at)&&at>=0&&at<log.end))throw new RangeError('Choose a time within the current film.');
   const record=await p.evaluate(async({at,duration})=>{
     const w=reef.engine;
     const study=typeof at==='string';
     if(study){
       reef.play(87.61,true);
       reef.app.visit(at);
       if(!reef.app.study)throw new RangeError('Expected a close-up name.');
     }else reef.play(Math.max(0,at-1.05),true);
     return await new Promise(done=>{
       let shots=[],rows=[],old=0,first=0,peak=0,detail,lateFrames=[];
       function step(ms){
         if(study?first||reef.app.e>reef.app.study.start+.883:reef.app.t>=at){
           if(study&&shots.at(-1)?.subject!==reef.app.study?.subject)shots.push({subject:reef.app.study?.subject,at:first?(ms-first)*.001:0});
           const info=w.renderer.info.render;
           if(!first)first=ms;
           const since=reef.app.e-(reef.app.study?.start||0);
           if(ms-old>24&&old)lateFrames.push([+since.toFixed(4),+(ms-old).toFixed(2),info.triangles,info.calls,w.renderer.info.programs.length]);
           if(info.triangles>peak){
             peak=info.triangles;
             detail=w.garden.patches.map(p=>{
                let count=0,triangles=0;
                for(const {m} of p.levels){
                   count+=m.count;triangles+=m.count*m.geometry.index.count/3;
                }
                return [count,triangles];
             });
           }
           if(old>0)rows.push([+(ms-old).toFixed(2),w.scale,info.triangles,info.calls,w.U.low.value,w.U.contactDetail?.value||0]);
           if(rows.length&&(ms-first>=1000*duration||(!study&&reef.app.t>=reef.end))){
             const data=rows.map(a=>a[0]).sort((a,b)=>a-b);
             const pct=f=>data[Math.floor(f*(data.length-1))];
             done({at,shots,seconds:(ms-first)/1000,frames:data.length,fps:data.length*1000/(ms-first),
               median:pct(.5),p95:pct(.95),p99:pct(.99),max:pct(1),late:data.filter(t=>t>25).length,
               scale:Math.min(...rows.map(a=>a[1])),triangles:Math.max(...rows.map(a=>a[2])),
               draws:Math.max(...rows.map(a=>a[3])),low:rows.filter(a=>a[4]).length,
               detail,lateFrames,
               contacts:rows.filter(a=>a[5]>.999).length,
               heap:performance.memory?.usedJSHeapSize,textures:w.renderer.info.memory.textures,programs:w.renderer.info.programs.length});return;
           }
           old=ms;
         }
         requestAnimationFrame(step);
       }
       requestAnimationFrame(step);
     });
   },{at,duration:o.duration||6});
   const {fps,p95,max,late,scale,low,triangles}=record;
   console.log(at,fps.toFixed(2)+' fps','p95',p95,'peak',max,'late',late,'scale',scale,'low',low,'triangles',triangles);
   log.intervals.push(record);save();if(log.errors.length)throw Error(log.errors[0]);
 }
 log.pass=!log.errors.length;
}finally{save();await b.close()}
