// The coda is optional. Check it through the public interaction surface,
// including the exact frame that gives up control at the end of the film.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/pilot');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const viewport=o.viewport||{width:1440,height:900};
const log={viewport,browser:b.version(),samples:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const touch=!!o.touch;
 const p=await b.newPage({viewport,reducedMotion:o.reduced?'reduce':'no-preference',hasTouch:touch,isMobile:touch});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,460))});
 await p.goto(url+(o.query||'?t=598'),{timeout:45000,waitUntil:'domcontentloaded'});
 await p.waitForSelector('[data-ready=yes]',{timeout:36000});
 await p.waitForFunction(()=>reef.app.after!=null&&reef.app.guide.active,null,{timeout:17000});
 await p.evaluate(rate=>{
    if(rate)reef.speed(rate);
    const {app:a,engine:w}=reef,c=w.camera,f=w.life.young,old=f.p.clone(),q=c.quaternion.clone(),last=c.position.clone(),young=f.q.clone();
    const z=window.track={at:performance.now(),when:0,dt:[],turn:0,speed:0,fish:0,spin:0,high:0,rock:9,sand:9,eyeRock:9,eyeSand:9,
     first:c.position.clone(),still:0,moves:0,water:[],wet:c.position.length()<6,view:0,frames:0,inView:0,programs:[],least:10};
    const local=old.clone();
    function frame(now){
      const prev=z.when;z.when=now;
      const where=c.position,stamp=a.e-a.after,act=a.guide;
      if(prev>0&&now>prev){
        const dt=(now-prev)/1000;
        z.dt.push(dt*1000);
        const k=+!!act.locked;
        if(!k&&act.state==='wait')z.still=Math.max(z.still,z.first.distanceTo(where));
        if(k){
          z.moves++;
          const angle=q.angleTo(c.quaternion)*180/Math.PI;
          if(w.U.dissolve.value<.992&&angle>z.turn){z.turn=angle;z.turnAt=stamp}
          const distance=last.distanceTo(where)/dt;
          if(w.U.dissolve.value<.992&&distance>z.speed){z.speed=distance;z.moveAt=stamp}
          const wet=c.position.length()<6;
          if(wet!==z.wet){z.wet=wet;z.water.push([stamp,where.toArray()])}
          z.eyeRock=Math.min(z.eyeRock,w.reef.distance(where.x,where.y,where.z));
          z.eyeSand=Math.min(z.eyeSand,w.reef.sandGap(where.x,where.y,where.z));
          if(act.age<23.21){
            z.least=Math.min(z.least,f.p.distanceTo(where));
            local.copy(f.p).project(c);z.view++;
            if(Math.abs(local.x)<1&&Math.abs(local.y)<1&&local.z<1)z.inView++;
          }
        }
        let speed=old.distanceTo(f.p)/dt;
        if(speed>z.fish){z.fish=speed;z.fishAt=stamp}
        let spin=young.angleTo(f.q)*180/Math.PI;
        if(spin>z.spin){z.spin=spin;z.spinAt=stamp}
        z.high=Math.max(f.p.length(),z.high);
        z.rock=Math.min(z.rock,w.reef.distance(f.p.x,f.p.y,f.p.z));z.sand=Math.min(z.sand,w.reef.sandGap(f.p.x,f.p.y,f.p.z));
        z.frames++;
      }
      if(z.programs.at(-1)!==w.renderer.info.programs.length)z.programs.push(w.renderer.info.programs.length);
      last.copy(where);q.copy(c.quaternion);young.copy(f.q);old.copy(f.p);
      if(!z.stop)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
 },o.rate);
 async function mark(id){
    const info=await p.evaluate(()=>{
     const {app:a,engine:w}=reef,g=a.guide,f=w.life.young,c=w.camera;
     return {e:a.e,t:a.t,elapsed:a.e-a.after,age:g.age,locked:g.locked,mode:a.mode,go:g.state,invited:g.offering,
       xyz:f.p.toArray(),heading:f.heading.toArray(),pos:c.position.toArray(),aim:a.pose.aim.toArray(),fov:c.fov,stats:reef.stats,
       hair:w.encounters.den.watch,reveal:w.encounters.den.opened,fade:w.U.dissolve.value};
    });
    await p.screenshot({path:dir+'/'+id+'.jpg',quality:93});
    log.samples.push({id,...info});save();
 }
 const waitUntil=async v=>p.waitForFunction(v=>reef.app.e-reef.app.after>=v,v,{timeout:41000,polling:32});
 for(let t of [1.23,3.4,5.4,6.06,7.94]){
    await waitUntil(t);await mark('in-'+t);
 }
 if(!o.auto){
   if(o.button)await p[touch?'tap':'click']('#invitation',{timeout:3000});
   else if(o.tap){
     const xy=await p.evaluate(()=>{
       const {engine:w,app:a}=reef,f=w.life.young;
       const c=f.p.clone().project(w.camera);
       let x=(1+c.x)*innerWidth/2,y=(1-c.y)*innerHeight/2;
       for(let r=0;r<=120;r+=1){
         for(let k=0;k<8;k++){
           const u=x+Math.cos(k*Math.PI/4)*r,v=y+Math.sin(k*Math.PI/4)*r;
           if(a.nav.selection(u,v)===f)return [u,v];
         }
       }
       return null;
     });
     assert(xy);log.target=xy;
     if(touch)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy);
   }else await p.keyboard.press('g');
 }
 await p.waitForFunction(()=>reef.app.guide.locked,null,{timeout:5100});
 const left=await p.evaluate(()=>reef.app.e-reef.app.after-reef.app.guide.age);log.departure=left;
 for(let t of [1.34,2.1,3.12,3.9,4.43,4.68,4.81,5.12,6.14,7.6,8.85,9.91,10.6,11.8,12.44,13.39,14.65,15.98,17.86,19.34,21,22.9,24.78,26.54,28.61,30.86,34,39,44.83,49.91,53.96,57.08]){
    await waitUntil(t+left);await mark('at-'+t);
 }
 const stats=log.summary=await p.evaluate(()=>{
    const z=track;z.stop=true;
    const l=z.dt.sort((a,b)=>a-b),rank=f=>l[Math.floor(l.length*f)];
    const {dt,...summary}=z;
    return {...summary,version:reef.version,gpu:reef.gpu,fps:1000*z.frames/(performance.now()-z.at),median:rank(.5),p95:rank(.95),p99:rank(.99)};
 });
 console.log(stats);save();
 assert(stats.moves>27&&stats.high<5.99&&stats.rock>.064&&stats.sand>.046&&stats.eyeRock>.05&&stats.eyeSand>.04&&stats.still<.001);
 assert(stats.water.length===1&&stats.inView/stats.view>.982);
 if(o.reduced)assert(stats.turn<.1&&stats.speed<.01);
 assert(log.samples.at(-1).reveal>.89);
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await b.close()}
