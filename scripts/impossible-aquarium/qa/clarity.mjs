// Fixed frames and sight lines across the actual moving water surface.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}'),dir=o.dir||'qa/clarity';
fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],visits=[];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1248,height:702},isMobile:!!o.mobile,hasTouch:!!o.mobile});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,720));console.log(errors.at(-1))}});
 await p.goto(url+'?still&clean');
 await p.waitForSelector('[data-ready=yes]',{timeout:46000});
 const frames=o.times||[31,70,84,88,90,92,96,105,125,260,427,1320,1530];
 const path=[['air',.34],['approach',.052],['line',0],['through',-.056],['wide',-.8],['across',-1.5],['room',-.43],['window',-1.7],['lookup',-2.9]];
 for(const [name,h] of [...frames.map(t=>[t,null]),...path,...path.slice(0,5).reverse().map(([name,h])=>[name+'Back',h])]){
  const {image,...row}=await p.evaluate(({name,h})=>{
   reef.seek(h===null?name:96);
   const w=reef.engine,U=w.U,pose=reef.app.pose;
   if(h!==null){
    const n=pose.pos.clone().set(.195,.14,1).normalize();
    pose.pos.copy(n).multiplyScalar(6-w.gap(n.clone().multiplyScalar(6))+h);
    pose.aim.set(-.6,-.6,.15);
    if(name==='room'||name==='window')pose.aim.set(1.5,.16,10);
    if(name==='lookup')pose.aim.set(1,8,6);
    pose.fov=67;pose.iris=0;pose.shift=0;
   }
   reef.draw();reef.draw();
   return {name,version:reef.version,gap:w.gap(pose.pos),inside:U.immersed?.value,day:U.day.value,image:w.renderer.domElement.toDataURL('image/png')};
  },{name,h});
  fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(image.split(',')[1],'base64'));
  visits.push(row);console.log(name,row.gap.toFixed(3),row.inside);
  if(o.check)assert(row.gap>0?row.inside===0:row.gap>-.04||row.inside===1);
 }
 // The renderer keeps a small hysteresis band for coral geometry.
 // Require identical clearance and optical state rather than triangle order.
 for(const [name] of path.slice(0,5)){
   const a=visits.find(v=>v.name===name),b=visits.find(v=>v.name===name+'Back');
   assert(a.gap===b.gap&&a.inside===b.inside,name+' differs on return');
 }
 assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({visits,errors},null,2));await b.close()}
