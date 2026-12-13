import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/den');fs.mkdirSync(dir,{recursive:true});
const url=opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const short=opts.short===true,duration=opts.duration||(short?37:300);
const stats={browser:b.version(),duration,errors:[],samples:[],viewport:opts.viewport||{width:1440,height:900}};
async function save(){fs.writeFileSync(dir+'/results.json',JSON.stringify(stats,null,2))}
try{
 const p=await b.newPage({viewport:stats.viewport,deviceScaleFactor:1,hasTouch:!!opts.touch,isMobile:!!opts.touch});
 p.on('pageerror',e=>stats.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')stats.errors.push(c.text().slice(0,500))});
 await p.goto(url+'?view='+(short?'octopus':'den')+'&clean',{waitUntil:'domcontentloaded',timeout:35000});
 await p.waitForSelector('[data-ready="yes"]',{timeout:35000});
 await p.evaluate(()=>{
   const {app,engine:w}=reef;
   let eye=w.encounters.den.eyes[1];
   const pit=window.pit={start:performance.now(),stamp:0,dropped:[],delta:[],frames:0,opening:-1,full:-1,hidden:-1,error:0,
     pos:w.camera.position.clone(),q:w.camera.quaternion.clone(),world:app.e,firstEye:eye.gaze.clone(),glance:0,fullCount:0};
   app.sound.levels.score=0;app.sound.start();
   function frame(now){
    const animal=w.encounters.den,k=animal.opened,t=(now-pit.start)/1000;
    if(pit.stamp>0){
      let d=now-pit.stamp;
      pit.delta.push(d);if(d>100)pit.dropped.push([t,d]);
    }
    pit.frames++;pit.stamp=now;
    pit.error=Math.max(pit.error,w.camera.position.distanceTo(pit.pos),w.camera.quaternion.angleTo(pit.q));
    pit.glance=Math.max(pit.glance,eye.gaze.distanceTo(pit.firstEye));
    if(k>.05&&pit.opening<0)pit.opening=t;
    if(k>.98){pit.fullCount++;if(pit.full<0)pit.full=t}
    if(pit.full>0&&pit.hidden<0&&k<.03)pit.hidden=t;
    if(!pit.stop)requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
 });
 const marks=short?[1.4,5,11,15,19,24,28,33,37]:[2,18,36,53,76,93,116,135,156,166,171,176,180,184,188,192,197,203,210,222,234,245,256,267,279,286,300];
 for(const t of [...new Set([...marks.filter(x=>x<duration),duration])]){
   await p.waitForFunction(t=>performance.now()-pit.start>=t*1000,t,{timeout:55000,polling:110});
   const checkpoint=await p.evaluate(()=>{
     const {app,engine:w}=reef,{den}=w.encounters;
     return {elapsed:(performance.now()-pit.start)/1e3,world:app.e-pit.world,frame:pit.frames,watch:den.watch,open:den.opened,hue:den.hue,still:pit.error,angle:den.eyes[1].gaze.toArray(),
       e:app.e,t:app.t,scale:w.scale,fps:reef.stats.fps,programs:w.renderer.info.programs.length,...w.renderer.info.memory,score:app.sound.levels.score,
       hidden:document.body.classList.contains('clean'),audio:app.sound.context?.state};
   });
   stats.samples.push(checkpoint);
   await p.screenshot({path:dir+'/den-'+t+'.jpg',quality:92});
   await save();
   console.log(t,checkpoint.open.toFixed(3),checkpoint.fps?.toFixed(1),checkpoint.still);
 }
 stats.summary=await p.evaluate(()=>{
   pit.stop=true;
   const {glance,frames,opening,full,hidden,fullCount,error,dropped}=pit;
   const times=pit.delta.sort((a,b)=>a-b),p=x=>times[Math.floor(x*times.length)];
   return {version:reef.version,gpu:reef.gpu,frames,glance,opening,full,hidden,fullCount,error,dropped,median:p(.5),p95:p(.95),p99:p(.99),
    fps:1000*frames/(performance.now()-pit.start)};
 });
 await save();
 const s=stats.summary;
 assert(s.glance>.076&&s.error<.0001&&s.fullCount>10);
 assert(stats.samples.every(s=>s.hidden&&s.score===0&&s.t===156));
 if(!short)assert(s.opening>150&&s.opening<209&&s.full>187&&s.hidden>251);
 if(short){
   await p.keyboard.press('p');
   const link=await p.evaluate(()=>reef.app.photo.link());
   stats.code=link;await p.keyboard.press('h');
   await p.screenshot({path:dir+'/photo.jpg',quality:94});
   await p.keyboard.press('Escape');await p.keyboard.press('Escape');
   const {width:W,height:H}=stats.viewport;
   await p.mouse.move(W*.5,H*.49);await p.mouse.down();await p.mouse.move(W*.8,H*.26,{steps:4});await p.mouse.up();
   await p.waitForTimeout(2310);
   stats.retreat=await p.evaluate(()=>reef.engine.encounters.den.opened);
   assert(stats.retreat<.17);
   await p.goto(url+new URL(link).hash,{waitUntil:'domcontentloaded',timeout:35000});
   await p.waitForSelector('[data-ready="yes"]',{timeout:35000});await p.waitForTimeout(1430);
   await p.screenshot({path:dir+'/restored.jpg',quality:94});
   const awake=await p.evaluate(()=>reef.app.photo.active&&reef.engine.encounters.den.opened>.94);
   assert(awake);
 }
 console.log(stats.summary);
 assert.deepEqual(stats.errors,[]);stats.pass=true;
}finally{await save();await b.close()}
