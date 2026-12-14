// Survey the feature with either direct seeks or the player's actual
// frame callbacks. Only the requested photographs go through WebGL.
import fs from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const fromDisk=pathToFileURL(resolve(o.file||'build/index.html')).href;
const {shots}=await import(pathToFileURL(resolve(o.src||'src','programme.js')));
const dir=resolve(o.dir||'qa/screening');
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling',
 '--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:b.version(),options:o,shots:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:o.viewport||{width:960,height:540},deviceScaleFactor:o.scale||1,
   isMobile:!!o.touch,hasTouch:!!o.touch,reducedMotion:o.reduced?'reduce':'no-preference'});
 p.on('pageerror',e=>log.errors.push(e.stack));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1100))});
 await p.addInitScript(()=>{
   let q=new Map(),seq=0;
   window.requestAnimationFrame=cb=>{q.set(++seq,cb);return seq};
   window.cancelAnimationFrame=id=>q.delete(id);
   window.step=ms=>{const list=q;q=new Map();for(const fn of list.values())fn(ms)};
 });
 await p.goto((o.url||fromDisk)+'?still&clean',{waitUntil:'domcontentloaded',timeout:65000});
 await p.waitForFunction(()=>window.reef&&document.body.dataset.ready==='yes',null,{polling:147,timeout:59000});
 log.details=await p.evaluate(o=>{
   const {engine:w,app:a}=reef;
   let now=performance.now();
   Object.defineProperty(performance,'now',{value:()=>now,configurable:true});
   const run=w.render;
   a.quality('high');
   const round=n=>+n.toFixed(6),coords=p=>p.toArray().map(round);
   const eye=w.camera.position,dir=eye.clone(),last=dir.clone(),prev=dir.clone();
   let present=false;
   const fps=o.fps||15;
   const noRender=()=>{
     if(a.t>=630&&a.t<669)w.doris.detail(w.camera,false);
   };
   window.take=({id,at,until,marks,start,timing})=>{
     const file=[],samples=[];
     const data={id,at,until,samples,cross:[],max:{},min:{},frames:0};
     const observe=(k,shot)=>{
       const t=round(a.t);
       const {x,y,z}=eye;
       w.camera.getWorldDirection(dir);
       const check={rock:w.reef.distance(x,y,z),sand:w.reef.sandGap(x,y,z),water:w.gap(eye),fov:w.camera.fov,
         focus:a.pose.focus,length:eye.distanceTo(a.pose.aim)};
       if(id==='school'&&t<until){
         const test=eye.clone();
         let visible=0,nearest=100;
         for(const fish of w.life.groups.find(g=>g.kind===0).swimmers){
           if(fish.hidden)continue;
           nearest=Math.min(nearest,fish.p.distanceTo(eye)-fish.size*.5);
           test.copy(fish.p).project(w.camera);
           if(Math.max(Math.abs(test.x),Math.abs(test.y),Math.abs(test.z))<=1)visible++;
         }
         check.visible=visible;check.clearance=nearest;
       }
       if(present&&w.U.dissolve.value<.998){
         check.speed=eye.distanceTo(last)*fps;
         check.turn=prev.angleTo(dir)*fps*180/Math.PI;
       }
       if(shot||o.move){
         for(const [key,value] of Object.entries(check)){
            if(!Number.isFinite(value))throw Error(id+' '+key+' is invalid at '+t);
            if(data.min[key]==null||value<data.min[key][0])data.min[key]=[round(value),t];
            if(data.max[key]==null||value>data.max[key][0])data.max[key]=[round(value),t];
         }
       }
       last.copy(eye);prev.copy(dir);present=true;data.frames++;
       if(w.U.dissolve.value>0)data.cross.push([t,round(w.U.dissolve.value)]);
       if(!shot)return;
       const {den,ray,spawn}=w.encounters;
       const {grab,grip,release,missed,carry,fold}=w.hosts.meal.state;
       const actor={silver:'silver',rostrum:'black',graze:'lemon',yellow:'lemon',probe:'copper',shoulder:'copper',goby:'goby',sieve:'goby'}[id];
       const fish=w.life[actor]||w.station[actor];
       const screen=p=>coords(p.clone().project(w.camera));
       const row={t,k,e:a.e,story:w.U.film.value,clock:w.U.time.value,day:w.U.day.value,moon:w.U.moon.value,
         pos:coords(eye),aim:coords(a.pose.aim),dir:coords(dir),fov:check.fov,focus:check.focus,iris:a.pose.iris,
         mantle:coords(w.doris.drawIn),den:[den.watch,den.opened,den.hue],ray:ray.age,spawn:[spawn.age,spawn.count],
         opening:w.visitors.shy.aperture,food:[grab,grip,release,carry,fold,missed],bursts:w.refreshSurface.drops.count,flare:w.U.flash.value,
         dissolve:w.U.dissolve.value,fish:fish&&screen(fish.p)};
       if(id==='offering')row.morsel=screen(w.hosts.meal.state.food.position);
       samples.push(row);
       if(!o.skip)file.push({k,image:w.renderer.domElement.toDataURL('image/jpeg',.958)});
     };
     present=false;
     if(!o.move){
       for(let k=0;k<marks.length;k++){
         reef.seek(marks[k]);
         present=false;observe(k,true);
       }
     }else{
       const frame=t=>Math.round(fps*t);
       const first=Math.ceil(fps*at+.000001),lastFrame=Math.ceil(fps*until+.000001);
       const mapping=new Map(marks.map((t,k)=>[Math.min(lastFrame-1,Math.max(first,frame(t))),k]));
       const init=start&&o.lead?Math.floor(fps*o.lead):0;
       if(start){
          reef.play((first-init)/fps,true);
       }
       for(let n=first-init;n<lastFrame;n++){
          const k=mapping.get(n),capture=k!=null;
          if(!start||n>first-init){
             now+=1000/fps;w.render=capture&&!o.skip?run:noRender;step(now);w.render=run;
          }
          if(n<first)continue;
          const delta=Math.abs(a.t-n/fps);
          if(delta>.00001)throw Error(id+' time error '+a.t+' vs '+n/fps);
          observe(k,capture);
       }
     }
     return {file,data};
   };
   return {release:reef.version,duration:reef.end,chapters:reef.chapters,gpu:reef.gpu,reduced:a.reduced};
 },o);
 assert.equal(log.details.duration,1800);
 let last;
 for(const part of shots){
   const {id,at,until}=part;
   if(!id||o.only&&!o.only.includes(id)||at<(o.from??0)||at>=(o.to??1800))continue;
   const marks=(o.times?.[id]||o.marks?.map(f=>Math.min(until-.039,at+f*(until-at)))||[at+.92,(at+until)/2,until-.54]);
   const {data,file}=await p.evaluate(s=>take(s),{id,at,until,marks,start:last!==at});
   for(const {k,image} of file){
     const name=String(at).padStart(4,'0')+'-'+id+'-'+k+'.jpg';
     fs.writeFileSync(dir+'/'+name,Buffer.from(image.split(',')[1],'base64'));
   }
   log.shots.push(data);last=until;
   save();assert.deepEqual(log.errors,[]);
   if(log.shots.length%15===0)console.log(log.shots.length,id,data.until);
 }
 console.log(log.details.release,log.shots.length,'shots',log.shots.reduce((s,q)=>s+q.frames,0),'positions',log.errors.length,'errors');
}finally{save();await b.close()}
