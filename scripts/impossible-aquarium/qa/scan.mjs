import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const opt=JSON.parse(process.argv[2]||'{}');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--mute-audio']});
try{
 let page=await b.newPage({viewport:{width:opt.w||1104,height:opt.h||690}});
 page.on('pageerror',e=>console.log('ERR',e.message));
 await page.goto(pathToFileURL(resolve(opt.file||'build/index.html')) .href+(opt.url||'?still'));
 await page.waitForSelector('[data-ready="yes"]');
 let data=await page.evaluate(({start=0,end=reef.end,step=.25})=>{
  let w=reef.engine,a=reef.app,r=w.reef;
  let rows=[],v=()=>w.camera.position.clone().set(0,0,0),d=p=>r.distance(p.x,p.y,p.z);
  w.render=()=>{};
  let last=null;
  const round=n=>Number(n.toFixed(4)),coords=p=>p.toArray().map(round);
  const seg=[325,349.93,355.95,580].map(reef.runningTime).concat(reef.cuts);
  let followers=w.life.actors;
  for(let k=0;k<=(end-start)/step;k++){
   let t=start+k*step;
   reef.seek(t);
   let cam=w.camera,eye=cam.position,dir=cam.getWorldDirection(v()),fov=cam.fov;
   let dist=d(eye),time=t.toFixed(2);
   let floor=Math.min(eye.y+6.19,r.sandGap(eye.x,eye.y,eye.z));
   let flora=2,which='';
   for(const obj of w.plants.items){
     let near=eye.distanceTo(obj.center)-obj.r*.77;
     if(near<flora){flora=near;which=obj.type}
   }
   const [speed,angle,slew]=!last||seg.some(s=>t>=s&&t-step<s)?[0,0,0]:[eye.distanceTo(last.eye)/step,dir.angleTo(last.dir)*180/Math.PI/step,Math.abs(fov-last.fov)/step];
   let fish=followers.map((f,i)=>{
     let pt=f.p,tmp=pt.clone().project(cam),nose=pt.clone().addScaledVector(f.heading,.438*f.size),tail=pt.clone().addScaledVector(f.heading,-.408*f.size);
     let clearance=Math.min(d(pt)-f.size*.16,d(nose)-f.size*.024,d(tail)-f.size*.04);
     let edge=w.gap?-Math.max(w.gap(pt),w.gap(nose),w.gap(tail)):6-Math.max(pt.length(),nose.length(),tail.length());
     let bank=r.sandGap(pt.x,pt.y,pt.z);
     return [coords(pt),coords(tmp),round(clearance),round(edge),round(bank)];
   });
   let members=w.life.groups[0].swimmers;
   let passage=members.filter(f=>f.p.z>-.65&&f.p.z<.65&&f.p.y<0).length;
   let contact=0;
   for(const f of members)if(d(f.p)<.036)contact++;
   rows.push([+time,coords(eye),coords(dir),round(fov),round(dist),round(floor),round(flora),which,round(speed),round(angle),round(slew),fish,passage,contact,round(w.gap?6+w.gap(eye):eye.length())]);
   last={eye:eye.clone(),dir,fov};
  }
  return rows;
 },opt);
 const file='qa/'+(opt.out||'path')+'.json';
 fs.writeFileSync(file,JSON.stringify(data));
 console.log('saved',data.length,'poses to',file);
}finally{await b.close()}
