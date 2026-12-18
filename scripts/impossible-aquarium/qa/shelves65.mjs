import {chromium} from 'playwright';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+resolve('build/index.html')+'?view=tiny&clean');
 await p.waitForFunction(()=>document.body.dataset.ready==='yes',undefined,{timeout:150000});
 const r=await p.evaluate(()=>{
   reef.freeze();
   const w=reef.engine,{rows,detail,levels,model}=w.garden.shelves,cam=w.camera.clone();
   const sphere=rows.flatMap(r=>r.blocks),radii=sphere.map(s=>s.radius);
   const list=()=>levels.flatMap(l=>Array.from(l.ids.subarray(0,l.m.count))).sort((a,b)=>a-b);
   let count=0,tests=0;
   for(let i=0;i<120;i++){
     const index=(i*631)%model.n;
     const p=cam.position.clone().fromArray(model.matrix,index*16+12);
     const d=.032+(i%17)*.029;
     cam.position.copy(p);
     cam.position.x+=d*Math.sin(i*1.32);
     cam.position.y+=d*.73;
     cam.position.z+=d*Math.cos(i*1.32);
     cam.aspect=[.58,1.6,2.4][i%3];cam.fov=17+i%67;
     cam.lookAt(p);cam.updateProjectionMatrix();cam.updateMatrixWorld();
     detail(cam,1080,false,false,false);
     const a=list();
     sphere.forEach(s=>s.radius=1e4);
     detail(cam,1080,false,false,false);
     const b=list();
     sphere.forEach((s,k)=>s.radius=radii[k]);
     if(a.length!==b.length||a.some((v,j)=>b[j]!==v))throw Error('Missed an animal in view '+i);
     count+=a.length;tests++;
   }
   return {version:reef.version,tests,count,groups:sphere.length}
 });
 assert(r.count>500);assert.deepEqual(errors,[]);
 console.log(r);fs.writeFileSync(dir+'/results.json',JSON.stringify({...r,errors}));
}finally{await b.close()}
