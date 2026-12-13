// Long-range behaviour of the silverside, including a missed invitation,
// a return to a moved camera, multiple sites and intentional interruptions.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/repeat');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),trips:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const wait=75000;
try{
 const touch=!!o.touch;
 const p=await b.newPage({viewport:o.viewport||{width:1344,height:840},hasTouch:touch,isMobile:touch,reducedMotion:o.reduced?'reduce':'no-preference'});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,440))});
 await p.goto(url+(o.query||'?view=guide'),{timeout:45000,waitUntil:'domcontentloaded'});
 await p.waitForSelector('[data-ready=yes]',{timeout:42000});
 log.version=await p.evaluate(rate=>{
   reef.speed(rate);
   const {app:a,engine:w}=reef,c=w.camera,g=a.guide,f=w.life.young,old=f.p.clone(),eye=c.position.clone(),last=c.quaternion.clone();
   const hist=window.hist={start:a.e,change:[],time:0,at:a.e,stop:false,frames:0,free:0,spin:0,leap:0,top:0,
      rock:7,sand:7,closest:7,eyeRock:7,eyeSand:7,high:0,camSpeed:0,seen:0,visits:0,mem:[]};
   let prev=0,trip='',locked=false;
   function frame(){
      const state=g.state+' '+(g.where||'')+' '+g.locked+' '+g.offering;
      if(trip!==state){
         trip=state;hist.change.push([+(a.e-hist.start).toFixed(2),state,g.visits,c.position.toArray(),f.p.toArray()]);
      }
      hist.frames++;
      const dt=a.e-hist.at;
      if(dt>0){
        const fp=f.p,h=fp.distanceTo(old),offset=eye.distanceTo(c.position);
        if(h/dt>hist.leap){hist.leap=h/dt;hist.jump=[a.e-hist.start,h,dt,trip]}
        hist.rock=Math.min(hist.rock,w.reef.distance(fp.x,fp.y,fp.z));hist.sand=Math.min(hist.sand,w.reef.sandGap(fp.x,fp.y,fp.z));
        hist.high=Math.max(hist.high,fp.length());
        if(!g.locked&&!locked&&a.mode==='free'&&!hist.moveByHand)hist.free=Math.max(hist.free,offset);
        if(g.locked&&locked){
          const e=c.position;
          hist.closest=Math.min(hist.closest,fp.distanceTo(e));
          hist.eyeRock=Math.min(hist.eyeRock,w.reef.distance(e.x,e.y,e.z));hist.eyeSand=Math.min(hist.eyeSand,w.reef.sandGap(e.x,e.y,e.z));
          const rotation=last.angleTo(c.quaternion)*180/Math.PI/dt;
          if(w.U.dissolve.value<.992&&rotation>hist.spin){hist.deg=[a.e-hist.start,g.age,trip,e.toArray()];hist.spin=rotation}
          if(w.U.dissolve.value<.992&&offset/dt>hist.camSpeed){hist.fast=[a.e-hist.start,g.age,trip,e.toArray()];hist.camSpeed=offset/dt}
          if(g.state==='trip'){
            hist.visits++;
            const q=fp.clone().project(c);
            if(Math.abs(q.x)<=1&&Math.abs(q.y)<=1&&q.z<=1)hist.seen++;
          }
        }
        locked=g.locked;
        last.copy(c.quaternion);eye.copy(c.position);old.copy(fp);hist.at=a.e;
      }
      hist.time=a.e-hist.start;
      if(hist.frames%1800===0)hist.mem.push({...w.renderer.info.memory,programs:w.renderer.info.programs.length,js:performance.memory?.usedJSHeapSize});
      if(!hist.stop)requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);return reef.version;
 },o.speed||3);
 async function check(id){
   log.state=await p.evaluate(()=>hist);save();
   if(id)await p.screenshot({path:dir+'/'+id+'.jpg',quality:91});
 }
 const until=async (fun,arg=null,timeout=wait)=>{
   try{await p.waitForFunction(fun,arg,{timeout,polling:93})}
   catch(e){await check('failed');throw e}
 };
 const accept=async()=>await p[touch?'tap':'click']('#invitation',{timeout:3800});
 await until(()=>reef.app.guide.offering);await check('first');
 if(!o.ignore){
   await accept();await until(()=>reef.app.guide.visits>0);await p.waitForTimeout(650);await check('arrived');
   if(o.move){
     await p.evaluate(()=>hist.moveByHand=true);
     await p.keyboard.down('ArrowRight');await p.waitForTimeout(194);await p.keyboard.up('ArrowRight');
     await p.keyboard.down('s');await p.waitForTimeout(221);await p.keyboard.up('s');await p.waitForTimeout(550);
     await p.evaluate(()=>hist.moveByHand=false);await check('elsewhere');
   }
 }else{
   await until(()=>reef.app.guide.state==='rest');await check('unchanged');
 }
 for(let i=0;i<(o.count||3);i++){
    await until(()=>reef.app.guide.offering&&reef.app.guide.state==='beckon');
    const a=await p.evaluate(()=>[reef.app.e,reef.app.guide.visits]);await check('offer-'+i);
    await accept();
    await until(()=>reef.app.guide.state==='trip'&&reef.app.guide.locked);
    const goal=await p.evaluate(()=>reef.app.guide.where);console.log(i,goal,a);log.trips.push(goal);save();
    for(let k=0;k<24;k++){
      await p.waitForTimeout(547);await check('swim-'+i+'-'+k);
      if(!(await p.evaluate(()=>reef.app.guide.locked)))break;
    }
    await until(n=>reef.app.guide.visits>n,a[1]);await p.waitForTimeout(1405);await check('arrived-'+i);
 }
 await check();await p.evaluate(()=>hist.stop=true);const {change,...summary}=log.state;
 console.log(summary);console.log(change.map(x=>x.slice(0,2)));
 assert(log.state.eyeRock>.04&&log.state.eyeSand>.03&&log.state.sand>.025&&log.state.rock>.05);
 assert(log.state.free<.008&&log.state.seen/log.state.visits>.96);
 assert(log.state.high<5.98&&log.state.leap<.72);
 if(!o.reduced)assert(log.state.spin<59&&log.state.camSpeed<1.15);assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await b.close()}
