// Plays selected sequences from a short lead-in at production speed or in slow motion.
// The clip list is [start, finish, rate, interval between recorded frames in film seconds].
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const opt=JSON.parse(process.argv[2]||'{}');
const dest=resolve(opt.dir||'qa/motion');
fs.mkdirSync(dest,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
let page=await browser.newPage({viewport:{width:opt.w||1024,height:opt.h||640},deviceScaleFactor:1});
const errors=[],shots=[];
page.on('pageerror',err=>errors.push(err.message));
page.on('console',msg=>{if(['error','warning'].includes(msg.type()))errors.push(msg.text().slice(0,320))});
const clips=opt.clips||[[80,137,1,1.5],[179,205,1,1.5],[323,355,1,1.5],[98.5,101.9,.25,.122],[181,185,.331,.23],[336,342,.31,.27],[549,553,.253,.144],[583,588,.25,.156]];
const rates=[];
try{
 await page.goto(opt.url||pathToFileURL(resolve(opt.file||'build/index.html')).href);
 await page.waitForSelector('[data-ready="yes"]',{timeout:35000});
 await page.locator('#watch').click();
 await page.keyboard.press('h');
 await page.evaluate(()=>{
   let w=reef.engine,app=reef.app,last=0;
   window.rec={rows:[],at:0,end:0,prior:null};
   let center=w.camera.position.clone(),next=center.clone(),head=center.clone(),axis=center.clone();
   function follow(ms){
     let dt=(ms-last)/1000;last=ms;
     let t=app.t;
     if(t>=rec.at&&t<rec.end&&app.mode==='play'){
       let p=app.pose.pos,dir=w.camera.getWorldDirection(next);
       let x=rec.prior,ang=x?dir.angleTo(x.dir)*57.296/dt:0,move=x?p.distanceTo(x.p)/dt:0;
       let floor=w.reef.distance(p.x,p.y,p.z),hits=0,out=0,near=0;
       let fns=[];
       for(const f of w.life.actors){
         let eye=head.copy(f.p).addScaledVector(f.heading,.45*f.size),sp=+f.vel.length().toFixed(3);
         let gap=Math.min(w.reef.distance(f.p.x,f.p.y,f.p.z)-.16*f.size,w.reef.distance(eye.x,eye.y,eye.z)-.035*f.size);
         if(gap<-.001)hits++;
         if(Math.max(f.p.length(),eye.length())>6)out++;
         let slip=sp>.065?f.heading.angleTo(f.vel)*57.296:0;
         fns.push([sp,+slip.toFixed(2),+gap.toFixed(3),+f.p.distanceTo(p).toFixed(3)]);
       }
       for(const f of w.life.groups[0].swimmers){
         if(f.p.distanceToSquared(p)<.01)near++;
       }
       const cleaner=w.station.cleaner.p,tang=w.life.tang;
       const local=center.copy(cleaner).sub(tang.p).applyQuaternion(tang.q.clone().invert());
       let contact=local.z-.071*tang.size*Math.sqrt(Math.max(0,1-(local.y/(tang.size*.209))**2));
       const inOut=Math.sign(p.length()-6);
       rec.rows.push([+t.toFixed(4),+(1000*dt).toFixed(2),+ang.toFixed(2),+move.toFixed(3),+floor.toFixed(3),hits,out,near,fns,+contact.toFixed(5),inOut]);
       rec.prior={p:p.clone(),dir:dir.clone()};
     }
     requestAnimationFrame(follow);
   }
   requestAnimationFrame(follow);
 });
 for(const [at,end,rate=1,interval=.5] of clips){
   await page.evaluate(({at,end,rate})=>{
     rec={at,end,rows:[],prior:null};reef.speed(rate);reef.play(Math.max(0,at-Math.max(.75,.9*rate)),true);
   },{at,end,rate});
   let i=0,goal=at,t=at-1;
   while(t<end){
     t=await page.evaluate(()=>reef.app.t);
     if(t>=goal&&goal<end){
       const name='at-'+at+'-'+i;
       await page.screenshot({path:dest+'/'+name+'.jpg',type:'jpeg',quality:94});
       shots.push([name,t]);i++;goal=at+interval*i;
     }
     if(t>=end)break;
     await page.waitForTimeout(Math.min(196,Math.max(12,(goal-t)/rate*649)));
   }
   let rows=await page.evaluate(()=>rec.rows);
   let roll=rows.map(v=>v[2]).sort((a,b)=>b-a);
   const peak=rows.filter(a=>a[2]===roll[0])?.[0];
   const stats={at,end,rate,frames:rows.length,shots:i,peakTurn:roll[0],peakAt:peak?.[0],cutNear:rows.filter(a=>a[7]>0).length,
     hits:rows.filter(a=>a[5]||a[6]).length,issues:errors.length};
   fs.writeFileSync(dest+'/at-'+at+'.json',JSON.stringify({stats,rows}));
   rates.push(stats);console.log(JSON.stringify(stats));
   fs.writeFileSync(dest+'/shots.json',JSON.stringify({rates,shots,errors},null,2));
 }
 if(errors.length||rates.some(r=>r.hits))process.exitCode=1;
}finally{await browser.close()}
