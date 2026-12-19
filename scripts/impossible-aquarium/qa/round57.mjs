// Check two complete rounds and the predictive phase at each view. The
// simulated clock jumps, so these images are coverage tests only.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],checks=[];
try{
 const p=await b.newPage({viewport:{width:800,height:480}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,150))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-230))}});
 await p.goto('file://'+resolve('build/index.html')+'?still&clean',{waitUntil:'commit'});
 await p.waitForFunction(()=>document.body.dataset.ready==='yes',undefined,{timeout:240000});
 for(const id of ['tiny','endless','night']){
   const n=await p.evaluate(id=>{reef.app.visit(id);reef.freeze();return reef.app.study.size},id);
   const previous=[];
   for(let i=0;i<2*n;i++){
     const {img,...result}=await p.evaluate(({i,id,n})=>{
       const {app:a,engine:w}=reef,s=a.study,t=a.e;
       w.U.dissolve.value=0;
       let photo;
       const key=s.subject,clear=[];
       const dt=id==='tiny'?24:id==='night'?28:50;
       const pos=eye=>{if(!Number.isFinite(eye.length()))throw Error('Bad pose');clear.push(w.reef.distance(eye.x,eye.y,eye.z))};
       for(const offset of [0,5,11,17,21]){
          const e=t+offset;
          if(id==='endless'){
            w.endless=true;w.ambient=1;w.roam=1;
            w.morayVisit=key==='moray'?offset:-1;
            w.moult=key==='moult'?offset:-1;
            if(key==='moult')w.station.update(189.43,e,.033,false);
            w.encounters.ray.pose(key==='flyby'?3+offset:-83);
            w.pools.update(e,true);
          }
          const pose=s.view(w.camera.aspect,e,.03,false);pos(pose.pos);
          if(i<n&&offset===11){
            a.pose=pose;
            w.view(pose);w.pools.small.update(e,false);
            w.encounters.update(a.t,e,.03,true,true);
            if(s.subject==='den')w.encounters.den.setWatch(159);
            if(s.beam)s.beam(pose,0,true);
            reef.draw();
            photo=w.renderer.domElement.toDataURL('image/webp',.8).split(',')[1];
          }
       }
       for(let k=dt===50?27:dt-5;k<=dt+.5;k+=.373){
         a.e=t+k;s.cue(a.e);if(s.subject!==key)break;
       }
       if(s.subject===key)throw Error('No transition from '+key);
       return {key,i,id,clear,img:photo};
     },{i,id,n});
     if(img)fs.writeFileSync(dir+'/'+id+'-'+result.key+'.webp',Buffer.from(img,'base64'));
     if(i===n)assert.equal(new Set(previous).size,n);
     if(id==='endless')assert(!previous.slice(-18).includes(result.key));
     previous.push(result.key);checks.push(result);
   }
   assert.equal(new Set(previous.slice(n)).size,n);
   console.log(id,n,'checked twice. Negative stone distances',checks.filter(r=>r.id===id&&Math.min(...r.clear)<0).map(r=>r.key).join(' '));
 }
 assert.deepEqual(errors,[]);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors}));await b.close()}
