// Exercise the live wall as a detour during the film and a direct link.
// Use the same canvas for projected map targets and the macro cameras.
import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/chart');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),pass:false,errors:[],devices:[]};
function save(){fs.writeFileSync(dir+'/report.json',JSON.stringify(log,null,2))}
const places=['torch','shelves','offering','lace','spirals','mantle'];
try{
 for(const touch of (o.devices||[false,true])){
   const first=touch?[677,1114]:[1440,900];
   const sizes=o.sizes||(touch?[[677,1114],[390,844],[320,568],[412,896],[430,932],[768,1024],[375,667],[414,664],[844,390],[740,360],[568,320],[360,740]]:[[1440,900],[1920,1080],[1336,768],[1024,768],[874,740],[768,720],[560,680],[480,770],[875,495],[885,590],[1280,600],[1200,820]]);
   const r={touch,frames:[],stops:[],errors:[]};log.devices.push(r);
   const p=await b.newPage({viewport:{width:first[0],height:first[1]},hasTouch:touch,isMobile:touch,deviceScaleFactor:o.scale||1,reducedMotion:touch?'reduce':'no-preference'});
   p.on('pageerror',e=>{log.errors.push(e.message);console.log(e.message)});
   p.on('console',c=>{if(c.type()==='error'){log.errors.push(c.text().slice(0,320));console.log(log.errors.at(-1))}});
   const hit=target=>p[touch?'tap':'click'](target,{timeout:5200});
   const snap=(id)=>p.screenshot({path:dir+'/'+(touch?'m-':'d-')+id+'.jpg',quality:93});
   const info=()=>p.evaluate(()=>{
     const {app:a,engine:w}=reef;
     return {id:a.study?.id,mode:a.mode,t:a.t,e:a.e,chart:!wallChart.hidden,open:!pins.hidden,flags:document.body.className,detail:where.textContent,
         time:w.U.time.value,photo:a.photo.active,ready:document.body.dataset.ready};
   });
   await p.goto(url+(touch?'?map':'?t=72.61'),{timeout:52000,waitUntil:'domcontentloaded'});
   await p.waitForSelector('[data-ready=yes]',{timeout:45000});await p.evaluate(()=>document.fonts.ready);
   log.version=await p.evaluate(()=>reef.version);
   if(!touch){
      await hit('#notes');await p.waitForTimeout(232);await snap('book');await hit('#openWall');
   }
   await p.waitForTimeout(820);
   const start=r.start=await info();assert.equal(start.id,'wall');
   for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      await p.mouse.move(2,height-2);
      await p.waitForTimeout(233);
      const sample=await p.evaluate(()=>{
        const boxes={};
        const names=['#wallStrip','header .brand','header nav','footer'];
        const add=(el,key,dx=0,dy=dx)=>{
          const r=el.getBoundingClientRect();
          if(r.width&&r.height)boxes[key]=[r.x-dx,r.y-dy,r.right+dx,r.bottom+dy].map(a=>+a.toFixed(2));
        };
        for(const n of names)add(document.querySelector(n),n);
        const issues=[];
        for(const q of pins.querySelectorAll('button')){
           const text=q.querySelector('span'),dot=q.querySelector('.spot');
           add(text,q.dataset.lens,0,3);add(dot,q.dataset.lens+'-dot',4);
           for(const part of [text,dot]){
             const r=part.getBoundingClientRect(),el=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
             if(el?.closest('button')!==q)issues.push([q.dataset.lens,part.tagName,el?.tagName,el?.id]);
           }
        }
        const entries=Object.entries(boxes);
        for(let i=0;i<entries.length;i++){
           const [id,a]=entries[i];
           if(a[0]<-.4||a[1]<-.4||a[2]>innerWidth+.4||a[3]>innerHeight+.4)issues.push([id,'outside']);
           for(const [k,b] of entries.slice(0,i)){

              const x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);
              if(x>.99&&y>.99)issues.push([id,k,Math.round(x),Math.round(y)]);
           }
        }
        return {width:innerWidth,height:innerHeight,boxes,issues};
      });
      r.frames.push(sample);await snap(width+'x'+height);
      if(sample.issues.length)console.log(width,height,JSON.stringify(sample.issues));
      save();
   }
   if(o.layout){await p.close();continue}
   await p.setViewportSize({width:first[0],height:first[1]});
   for(let i=0;i<places.length;i++){
       const id=places[i];
       await hit('[data-lens="'+id+'"] span');
       await p.waitForTimeout(920);
       const state=await info();r.stops.push(state);
       await snap(id);save();
       assert(state.id===id&&state.t===start.t&&state.mode==='pause'&&state.chart&&!state.open,id);
       if(i===1||i===3||i===4||i===5){
         await hit('#sea');await p.waitForTimeout(483);
         const after=await info();
         assert(after.id===id&&after.chart&&!after.open,'Tap at '+id);
         await snap(id+'-touch');
       }
       if(i===0){
          await p.keyboard.press('h');assert(!(await p.isVisible('#wallStrip')));
          await p.keyboard.press('Escape');assert(await p.isVisible('#wallStrip'));
          await hit('#photo');await p.waitForTimeout(257);
          assert(!(await p.isVisible('#wallStrip')));await p.keyboard.press('Escape');
          await p.waitForTimeout(281);assert(await p.isVisible('#wallStrip'));
       }
       if(i===2){
          await hit('#earlierLens');assert.equal((await info()).id,'shelves');
          await hit('#laterLens');assert.equal((await info()).id,'offering');
       }
       if(i===3&&!touch)await p.keyboard.press('Escape');else await hit('#showPins');
       await p.waitForTimeout(813);
       const wall=await info();assert(wall.id==='wall'&&wall.t===start.t&&wall.open&&wall.chart);
   }
   await hit('#leaveWall');assert(!(await info()).chart);
   await hit('#notes');await hit('#openWall');await p.waitForTimeout(814);
   await p.locator('#pins button').first().focus();
   await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');
   assert.equal((await info()).id,'mantle');
   await p.keyboard.press('Escape');assert.equal((await info()).id,'wall');
   await p.keyboard.press('Escape');assert(!(await info()).chart);
   await hit('#notes');await hit('#openWall');await p.waitForTimeout(813);
   await hit('#play');await p.waitForTimeout(1870);
   r.end=await info();
   assert(r.end.mode==='play'&&r.end.t-start.t>1&&r.end.t-start.t<3.5&&!r.end.chart);
   console.log(log.version,touch?'touch':'desktop',r.frames.length,'sizes',r.stops.length,'stops',r.end.t-start.t);
   await p.close();
 }
 assert.equal(log.errors.length,0);
 assert.deepEqual(log.devices.flatMap(r=>r.frames.flatMap(x=>x.issues)),[]);
 log.pass=true;
}finally{save();await b.close()}
