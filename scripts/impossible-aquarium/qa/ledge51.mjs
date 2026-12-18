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
 await p.goto('file://'+resolve(o.file||'build/index.html')+'?view=endless&clean',{waitUntil:'commit'});
 await p.waitForFunction(()=>document.body.dataset.ready==='yes',undefined,{timeout:150000});
 const test=await build({stdin:{contents:"import {maxima} from './src/maxima.js';import {diadema} from './src/diadema.js';window.exact=[maxima(true),diadema(true)];",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',minify:true});
 await p.addScriptTag({content:test.outputFiles[0].text});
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
 for(const [t,key] of [[79,'clam'],[80,'urchin'],[57,'shoal'],[137.8,'cleaner'],[212,'release'],[17,'pods'],[18,'tentacles'],[19,'branches'],[57,'shelves'],[67,'goby']]){
    await p.evaluate(({t,key})=>{
      const {app:a,engine:w}=reef;reef.freeze();
      a.e=t;const macro=['pods','tentacles','branches','shelves','clam'].includes(key);
      a.visit(macro?'tiny':'endless');a.leavePassage();
      const s=a.study,cut=a.slowCut;a.slowCut=()=>{};
      for(let j=0;j<40&&s.subject!==key;j++){s.next();s.cue(t)}
      if(s.subject!==key)throw Error('No '+key);
      a.slowCut=cut;
      a.ui.clean(true);
      reef.freeze(false)
    },{t,key});
    await p.waitForTimeout(1550);
    const stats=await p.evaluate(()=>{
      const {app:a,engine:w}=reef,l=w.life;
      reef.freeze();reef.draw();
      const valid=l.all.every(f=>[f.p.length(),f.q.length(),f.vel.length()].every(Number.isFinite));
      return {filaments:w.filaments?.count,valid,version:reef.version,subject:a.study.subject,time:a.e,age:w.encounters.spawn.age,clean:w.station.cleaner.uniforms.busy.value,count:l.all.length,grip:l.tang.uniforms.care.value,brightness:w.U.day.value,casts:w.renderer.info.render.calls};
    });
    console.log(JSON.stringify(stats));results.push(stats);
    await p.screenshot({path:dir+'/'+key+'.png'});
    assert(stats.valid);
    if(key==='release')assert(stats.age>15&&stats.brightness>.29&&stats.brightness<.44);
    if(key==='cleaner')assert(stats.clean>.5);
 }
 assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({results,errors}));await b.close()}
