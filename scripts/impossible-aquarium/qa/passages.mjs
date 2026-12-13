import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/passage');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:o.viewport||{width:1440,height:900},reducedMotion:o.reduced?'reduce':'no-preference',hasTouch:!!o.touch,isMobile:!!o.touch});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,520))});
 const still=id=>p.screenshot({path:dir+'/'+id+'.jpg',quality:94});
 const open=async query=>{
   await p.goto(url+query,{timeout:50000,waitUntil:'domcontentloaded'});
   await p.waitForSelector('[data-ready="yes"]',{timeout:42000});
 };
 for(const name of o.names||['manta','spawn']){
   await open('?view='+name+'&clean');
   await p.evaluate(name=>{
     const {app:a,engine:w}=reef;
     const test=window.test={name,start:performance.now(),at:0,dt:[],last:w.camera.quaternion.clone(),pos:w.camera.position.clone(),
       old:null,angle:0,velocity:0,rock:9,sand:9,high:0,vis:0,pauses:0,stop:false};
     function frame(time){
       const c=w.camera,{x,y,z}=c.position;
       if(test.at>0){
          const d=time-test.at;
          if(d>0){
            const angle=test.last.angleTo(c.quaternion)*180/Math.PI,speed=c.position.distanceTo(test.pos);
            test.angle=Math.max(test.angle,angle);
            test.velocity=Math.max(test.velocity,speed*1000/d);
            test.dt.push(d);
            if(d>100)test.pauses++;
          }
       }
       const age=w.encounters.ray.age;
       if(age>=0&&w.encounters.ray.fish.visible){
         const proj=w.encounters.ray.center.clone().project(c);
         if(Math.max(Math.abs(proj.x),Math.abs(proj.y),Math.abs(proj.z))<=1)test.vis++;
       }
       test.at=time;test.last.copy(c.quaternion);test.pos.copy(c.position);
       test.rock=Math.min(test.rock,w.reef.distance(x,y,z));test.sand=Math.min(test.sand,w.reef.sandGap(x,y,z));
       test.high=Math.max(test.high,c.position.length());
       if(!test.stop)requestAnimationFrame(frame);
     }
     requestAnimationFrame(frame);
   },name);
   const item=log.views[name]={checks:[]};
   const times=name==='manta'?[1.46,2.48,3.17,3.56,4.16,5.67,7.56,9.82,11.65,13.71,15.33,16.54]:[1.51,5.53,9.43,12.58,14.61,16.04];
   for(const t of times){
     await p.waitForFunction(t=>performance.now()-test.start>t*1000,t,{polling:37,timeout:24000});
     const check=await p.evaluate(()=>{
       const {app:a,engine:w}=reef,{ray,spawn}=w.encounters;
       const xyz=ray.center.clone().project(w.camera);
       return {elapsed:(performance.now()-test.start)/1000,ray:ray.age,born:spawn.age,shown:[ray.fish.visible,spawn.cloud.visible],
         pos:w.camera.position.toArray(),light:w.U.sun.value.toArray(),aim:a.pose.aim.toArray(),xyz:xyz.toArray(),t:a.t,e:a.e,
         sky:a.sky.mode,version:reef.version,stats:reef.stats,programs:w.renderer.info.programs.length,...w.renderer.info.memory};
     });
     item.checks.push(check);await still(name+'-'+item.checks.length);save();
   }
   item.summary=await p.evaluate(()=>{
     test.stop=true;const {dt,start,angle,velocity,rock,sand,high,vis,pauses}=test;
     dt.sort((a,b)=>a-b);const rank=f=>dt[Math.floor(dt.length*f)];
     return {angle,velocity,rock,sand,high,vis,pauses,gpu:reef.gpu,fps:1000*dt.length/(performance.now()-start),p50:rank(.5),p95:rank(.95),p99:rank(.99)};
   });
   const s=item.summary;console.log(name,s);save();
   assert(s.rock>.1&&s.sand>.1&&s.high<5.84);
   if(!o.reduced)assert(s.angle<10&&s.velocity<2.03);
   if(name==='manta')assert(s.vis>14);else assert(s.angle<.001);
   await p.keyboard.press('p');await p.waitForTimeout(210);await p.keyboard.press('h');
   const copy=await p.evaluate(()=>{
     const {app,engine:w}=reef;
     return {link:app.photo.link(),ray:w.encounters.ray.age,spawn:w.encounters.spawn.age,eye:w.camera.position.toArray(),fov:w.camera.fov};
   });
   await still(name+'-photo');
   await p.keyboard.press('Escape');await p.keyboard.press('Escape');
   if(name==='manta'){
      await p.waitForTimeout(8250);await still('manta-exit');
      await p.waitForTimeout(4140);await still('manta-finished');
      assert(await p.evaluate(()=>!reef.engine.encounters.ray.fish.visible));
   }
   item.copy=copy;
   await open(new URL(copy.link).hash);await p.waitForTimeout(1290);
   const recall=await p.evaluate(()=>{
     const {app,engine:w}=reef;
     return {active:app.photo.active,ray:w.encounters.ray.age,spawn:w.encounters.spawn.age,eye:w.camera.position.toArray(),fov:w.camera.fov};
   });
   await still(name+'-link');item.recall=recall;save();
   const k=name==='manta'?'ray':'spawn';
   assert(recall.active&&Math.abs(copy[k]-recall[k])<.01);
   assert(recall.eye.every((x,i)=>Math.abs(x-copy.eye[i])<1e-6)&&Math.abs(recall.fov-copy.fov)<1.e-5);
   await p.keyboard.press('Escape');await p.waitForTimeout(1110);
   const live=await p.evaluate(k=>reef.engine.encounters[k].age,k);
   assert(live>copy[k]&&live<copy[k]+3.8);
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await b.close()}
