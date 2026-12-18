// Verify embedded field notes, time-preserving detours, perches, mobile
// layout and the local evening window in a real, unmodified renderer.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/notes');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),devices:[],errors:[]};
function save(){fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2))}
try{
 for(const touch of [false,true]){
   const sizes=touch?[[390,844],[320,568],[360,740],[740,360],[412,855]]:[[1366,768],[1024,608],[850,699],[1440,900]];
   const p=await b.newPage({viewport:{width:sizes[0][0],height:sizes[0][1]},deviceScaleFactor:touch?1.35:1,hasTouch:touch,isMobile:touch,timezoneId:'America/New_York'});
   p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,460))});
   const data={touch,layout:[],visits:[],clock:[]};log.devices.push(data);
   const time=(t,day=12)=>p.clock.setFixedTime(new Date('2026-12-'+day+'T'+t+'-05:00'));
   const snap=id=>p.screenshot({path:dir+'/'+(touch?'touch':'desk')+'-'+id+'.jpg',quality:92});
   function click(selector){return p[touch?'tap':'click'](selector,{timeout:4500})}
   async function load(query){
     await p.goto(url+query,{waitUntil:'domcontentloaded',timeout:44000});
     await p.waitForSelector('[data-ready=yes]',{timeout:43000});
     await p.waitForTimeout(1130);
   }
   await time('20:29:52');await load('');
   data.version=await p.evaluate(()=>reef.version);
   await snap('cover');
   await click('#notes');await p.waitForTimeout(231);
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height});await p.waitForTimeout(280);
     const checks=await p.evaluate(()=>{
       let panel=document.querySelector('#observations'),qa=s=>[...document.querySelectorAll(s)];
       const r=x=>x.getBoundingClientRect(),bounds=qa('header .brand,nav>button').map(x=>r(x)).filter(rc=>rc.width>0);
       const bad=bounds.some((rc,i)=>rc.left<0||rc.right>innerWidth||(i>0&&rc.left<bounds[i-1].right));
       const images=qa('#pages img').map(x=>x.complete&&x.naturalWidth);
       return {visible:!panel.hidden,bad,images,x:panel.scrollWidth-panel.clientWidth,y:[r(panel).top,r(panel).bottom,innerHeight],
          overflow:qa('#pages button').filter(x=>x.scrollWidth>x.clientWidth+1).length};
     });
     data.layout.push({width,height,...checks});await snap('book-'+width);save();
     assert(checks.visible&&!checks.bad&&checks.images.every(x=>x>0)&&checks.images.length>=8&&checks.overflow===0&&checks.x<=1);
     assert(checks.y[0]>=0&&checks.y[1]<=height+1);
   }
   await click('#observations [data-close]');
   await p.evaluate(()=>reef.play(86.5,true));await p.waitForTimeout(970);
   if(!touch)await p.keyboard.press('n');else await click('#notes');
   const names=touch?['octopus','spawn','carrier','vault','den']:['manta','octopus','spawn','lanterns','carrier','crown','vault','den'];
   for(let i=0;i<names.length;i++){
     let name=names[i];
     if(i)await click('#notes');
     await click(name==='den'?'#stay':'[data-visit="'+name+'"]');await p.waitForTimeout(985);
     let check=await p.evaluate(()=>{
       const {app:a,engine:w}=reef,eye=a.pose.pos,{den,ray,spawn}=w.encounters;
       const {x,y,z}=eye;
       return {t:a.t,mode:a.mode,story:a.note,sun:a.sky.mode,dissolve:w.U.dissolve.value,
         panel:a.ui.panel,gap:[w.reef.distance(x,y,z),w.reef.sandGap(x,y,z)],den:den.watch,ray:ray.age,spawn:spawn.age,
         count:spawn.count,colonies:spawn.colonies.length,sky:a.sky.minutes};
     });
     data.visits.push({name,...check});await snap(name);save();
     assert(check.mode==='pause'&&check.t>86&&check.t<93&&check.t===data.visits[0].t&&check.panel==null);
     assert(check.dissolve<.05&&check.gap.every(x=>x>0));
     if(name==='manta')assert(check.ray>3.39&&check.sky===645);
     if(name==='octopus')assert(check.den>130&&check.den<135);
     if(name==='spawn'){
       assert(check.colonies>=22&&check.count>3000&&check.spawn>8&&check.spawn<15);
       await p.waitForTimeout(11930);await snap('release');
       if(touch)await p.touchscreen.tap(17,200);else await p.mouse.move(89,131);
       await p.waitForTimeout(216);
     }
     if(name==='den')assert(check.den<0);
   }
   await click('#play');await p.waitForTimeout(1890);await snap('returned');
   const back=await p.evaluate(()=>[reef.app.t,reef.app.mode,reef.app.sky.mode,reef.app.note,reef.engine.U.dissolve.value]);
   data.back=back;console.log('After notes',back);
   assert(back[1]==='play'&&back[0]>data.visits[0].t+1.2&&back[0]<data.visits[0].t+3.7&&back[2]==='film'&&back[3]===null&&back[4]===0);
   await click('#help');await click('#guideNotes');await p.waitForSelector('#observations:not([hidden])',{timeout:1200});
   await click('#observations [data-close]');await click('#acts');await click('#chapterNotes');await click('#observations [data-close]');
   if(!touch){
     await load('?view=spawn&clock=local&clean');
     for(const [day,timecode,expected] of [[12,'20:29:59',-1],[12,'20:30:02',2],[12,'20:30:22',22],[12,'20:31:01',61],[12,'20:32:32',152],[12,'20:32:37',-1],[12,'20:56:34',-1],[13,'00:00:02',-1],[13,'20:30:03',3]]){
       await time(timecode,day);await p.waitForTimeout(253);
       const state=await p.evaluate(()=>{let r=reef.engine.encounters.spawn;return [r.age,r.cloud.visible,reef.app.sky.mode]});
       data.clock.push({day,timecode,state});save();
       assert(Math.abs(state[0]-expected)<.002&&state[1]===(expected>=0)&&state[2]==='local');
       if(expected===22||expected===61)await snap('evening'+expected);
     }
   }
   await p.close();save();
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await b.close()}
