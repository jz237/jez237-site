import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],frames=[];
try{
const p=await b.newPage({viewport:o.viewport||{width:960,height:580},isMobile:!!o.mobile,hasTouch:!!o.mobile});
p.on('pageerror',e=>{console.log(e.message.slice(-370));errors.push(e.message)});
p.on('console',m=>{if(m.type()==='error'){const s=m.text();errors.push(s);console.log(s.slice(0,500),s.slice(-250))}});
await p.goto((o.url||pathToFileURL(resolve(o.file||'build/index.html')).href)+'?still&clean',{waitUntil:"commit"});
await p.waitForFunction(()=>document.body?.dataset.ready==='yes'||document.body?.dataset.error,undefined,{timeout:120000});
assert(await p.evaluate(()=>document.body.dataset.ready==='yes'));
console.log(await p.evaluate(()=>[reef.version,performance.now(),reef.gpu]));
for(const id of o.list||['mandarin','achilles','idol','gramma','flame','jawfish']){
 const {png,icon,...d}=await p.evaluate(id=>{
 const {app:a,engine:w}=reef;
 if(typeof id==='number')reef.seek(id);else if(!a.visit(id,true))throw Error(id);
 w.U.dissolve.value=0;reef.draw();reef.draw();
 const q=a.pose.pos;
 const small=document.createElement('canvas');small.width=164;small.height=108;
 const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(w.renderer.domElement,0,0,164,108);
 return {icon:small.toDataURL('image/webp',.82),id,eye:q.toArray(),gap:w.gap(q),rock:w.reef.distance(q.x,q.y,q.z),sand:w.reef.sandGap(q.x,q.y,q.z),fish:w.life[id]?.p.toArray(),tri:w.renderer.info.render.triangles,png:w.renderer.domElement.toDataURL()};
 },id);
 fs.writeFileSync(dir+'/'+id+'.png',Buffer.from(png.split(',')[1],'base64'));
 if(o.notes&&typeof id==='string'&&/^[a-z]+$/.test(id))fs.writeFileSync('src/data/note-'+id+'.webp',Buffer.from(icon.split(',')[1],'base64'));
 frames.push(d);console.log(id,d.gap.toFixed(3),d.rock.toFixed(3),d.sand.toFixed(3),d.tri);
}
assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({errors,frames},null,1));await b.close()}
