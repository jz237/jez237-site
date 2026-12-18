import {build} from 'esbuild';
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],results=[];
try{
 const p=await b.newPage({viewport:{width:1200,height:750}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID')){errors.push(m.text());console.log(m.text().slice(-240))}});
 await p.addInitScript(()=>{
   const Native=Worker;
   window.samples={};
   window.Worker=class extends Native{
     postMessage(data,...rest){
       if(data.section==='beach')samples.input=structuredClone(data);
       if(!this.observed){
         this.observed=true;
         this.addEventListener('message',({data:r})=>{
           if(data.section==='beach')samples.beach=r;
           if(data.section==='tiles')samples.tiles=r;
           if(data.members&&r.data&&!samples.lanes)samples.lanes=structuredClone(r);
           if(r.scan&&!samples.scan)samples.scan=structuredClone(r.scan);
         });
       }
       return super.postMessage(data,...rest);
     }
   };
 });
 await p.goto('file://'+resolve(o.file||'build/index.html')+'?view=endless&clean',{waitUntil:'commit'});
 await p.waitForFunction(()=>document.body.dataset.ready==='yes',undefined,{timeout:150000});
 const test=await build({stdin:{contents:"import {maxima} from './src/maxima.js';import {diadema} from './src/diadema.js';window.exact=[maxima(true),diadema(true)];",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',minify:true});
 await p.addScriptTag({content:test.outputFiles[0].text});
 await p.waitForFunction(()=>window.samples.lanes&&window.samples.scan,undefined,{timeout:12000});
 const proof=await build({stdin:{contents:`
   import * as T from 'three';
   import {scatterGeometry,packBeach} from './src/fragments.js';
   import {aragonite} from './src/calcium.js';
   import {skeleton} from './src/coquina.js';
   import {lattice} from './src/ridges.js';
   import {grainMap} from './src/sclerites.js';
   import {silverLane} from './src/lanes.js';
   import {smooth} from './src/base.js';
   const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
   const maps=[skeleton(),aragonite(),aragonite(true),grainMap(),lattice()];
   const tiles=maps.every((m,i)=>same(m.image.data,samples.tiles.rows[i].data));
   const w=reef.engine,{stone:{high},layout}=samples.input;
   const display={nearIndex:{array:high.nearIndex},attributes:{
     position:new T.BufferAttribute(high.position,3),rounded:new T.BufferAttribute(high.rounded,3)}};
   const stone={...w.reef,display,sand:{geometry:w.reef.sand.geometry,material:{uniforms:{}}}};
   const ref=packBeach(stone,scatterGeometry(w,stone,layout),'');
   const contacts=same(ref.contacts,samples.beach.contacts);
   const sites=ref.rows.every(({attributes:a,near,far},i)=>{
     const row=samples.beach.rows[i];
     return same(near,row.near)&&same(far,row.far)&&Object.keys(a).every(k=>same(a[k],row.attributes[k]));
   });
   const {base,data}=samples.lanes,out=new T.Vector3();
   let j=0,lanes=true;
   for(let k=-1;k<69;k++)for(const f of w.life.groups[0].swimmers){
     silverLane(out,f,base+k/32,smooth);
     for(const x of out.toArray())if(Math.fround(x)!==data[j++])lanes=false;
   }
   const {points,bits}=samples.scan,n=points.length/3,stride=(n+31)>>5;
   let candidates=true;
   for(let i=0;i<n;i++)for(let k=0;k<n;k++){
     const dist2=(points[3*i]-points[3*k])**2+(points[3*i+1]-points[3*k+1])**2+(points[3*i+2]-points[3*k+2])**2;
     if(!!(bits[i*stride+(k>>5)]&(1<<(k&31)))!==(i!==k&&dist2<=.71*.71))candidates=false;
   }
   window.proof={tiles,contacts,sites,lanes,candidates};
 `,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',loader:{'.gz':'empty','.webp':'empty'}});
 await p.addScriptTag({content:proof.outputFiles[0].text});
 const check=await p.evaluate(()=>window.proof);assert.equal(typeof check?.lanes,'boolean');
 console.log('Worker comparisons',check);
 assert(Object.values(check).every(Boolean));
 const identical=await p.evaluate(()=>{
   const w=reef.engine;
   const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
   const valid=[w.benthos.clam,w.benthos.urchin].map(({near:g},i)=>{
     const r=window.exact[i];
     return same(g.index.array,r.index.array)&&Object.keys(r.attributes).every(k=>same(g.attributes[k].array,r.attributes[k].array))&&g.boundingSphere.radius===r.boundingSphere.radius&&g.drawRange.count===Infinity;
   });
   return [w.ledgeWorker,...valid];
 });
 console.log('Worker, clam and urchin exact',identical);assert(identical.every(Boolean));
 for(const [t,key] of [[112,'moult'],[239,'moray'],[244,'den'],[93,'flyby'],[79,'clam'],[80,'urchin'],[57,'shoal'],[137.8,'cleaner'],[212,'release'],[17,'pods'],[18,'tentacles'],[19,'branches'],[57,'shelves'],[67,'goby']]){
    await p.evaluate(({t,key})=>{
      const {app:a,engine:w}=reef;reef.freeze();
      a.e=t;const macro=['pods','tentacles','branches','shelves','clam'].includes(key);
      a.visit(macro?'tiny':'endless');a.leavePassage();
      const s=a.study,cut=a.slowCut;a.slowCut=()=>{};
      for(let j=0;j<s.size+1&&s.subject!==key;j++){s.next();s.cue(t)}
      if(s.subject!==key)throw Error('No '+key);
      a.slowCut=cut;
      if(['moult','flyby','moray','den'].includes(key)){
        a.e+=key==='flyby'?13:11;
        if(key==='flyby')w.encounters.ray.pose(16);
        if(key==='den')w.encounters.den.setWatch(157);
      }
      a.ui.clean(true);
      reef.freeze(false)
    },{t,key});
    await p.waitForTimeout(1550);
    const stats=await p.evaluate(()=>{
      const {app:a,engine:w}=reef,l=w.life;
      reef.freeze();reef.draw();
      const valid=l.all.every(f=>[f.p.length(),f.q.length(),f.vel.length()].every(Number.isFinite));
      return {cast:w.station.cast.husk.visible,ray:w.encounters.ray.age,moray:w.pools.eel.group.visible,filaments:w.filaments?.count,valid,version:reef.version,subject:a.study.subject,time:a.e,age:w.encounters.spawn.age,clean:w.station.cleaner.uniforms.busy.value,count:l.all.length,grip:l.tang.uniforms.care.value,brightness:w.U.day.value,casts:w.renderer.info.render.calls};
    });
    console.log(JSON.stringify(stats));results.push(stats);
    await p.screenshot({path:dir+'/'+key+'.png'});
    assert(stats.valid);
    if(key==='moult')assert(stats.cast);
    if(key==='flyby')assert(stats.ray>10);
    if(key==='moray')assert(stats.moray);
    if(key==='release')assert(stats.age>15&&stats.brightness>.29&&stats.brightness<.44);
    if(key==='cleaner')assert(stats.clean>.5);
 }
 assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({results,errors}));await b.close()}
