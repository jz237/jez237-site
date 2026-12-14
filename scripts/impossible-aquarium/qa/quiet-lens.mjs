// Short, isolated stress tests with no screenshot or image readback.
// For an uninterrupted run of the entire film, see journey.mjs.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/lens');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-background-timer-throttling',
 '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--mute-audio']});
const log={profile:o.view||'offering',browser:b.version(),errors:[],viewport:o.viewport||{width:1920,height:1080}};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:log.viewport});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(-640))});
 await p.addInitScript(()=>{
    const list=[];
    new PerformanceObserver(e=>{for(const t of e.getEntries())list.push([t.startTime,t.duration])}).observe({entryTypes:['longtask']});
    window.long=list;
 });
 const view=o.view||'offering',link=o.warm?'?still&clean':'?view='+view+'&still&clean';
 const begin=Date.now();
 await p.goto(url+link);await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 log.load=Date.now()-begin;
 const run=await p.evaluate(async({o,view})=>{
    const {engine:w,app}=reef,costs={};
    const stats=w.renderer.info,newcomers=[];
    const clock=()=>performance.now();
    const draw=w.renderer.renderBufferDirect,seen=new Set();
    w.renderer.renderBufferDirect=function(cam,scene,g,m,obj,group){
      const textures=stats.memory.textures,start=clock();
      const value=draw.call(this,cam,scene,g,m,obj,group);
      const t=app.study?app.e-app.study.start:0;
      const cost=clock()-start;
      if(cost>1.4||textures!==stats.memory.textures||t>.04&&!seen.has(g.id)){
         newcomers.push([+t.toFixed(3),obj.name,obj.parent?.name,m.name,g.id,g.index?.count,g.attributes.position?.count,+cost.toFixed(3),stats.memory.textures-textures]);
      }
      seen.add(g.id);
      return value;
    };
    const wrap=(obj,key)=>{
       const fn=obj[key];if(!fn)return;
       obj[key]=function(...args){
          const start=clock();
          const q=fn.apply(this,args);
          costs[key]=(costs[key]||0)+clock()-start;
          return q;
       };
    };
    wrap(w,'render');wrap(w.life,'update');wrap(w.hosts.arms,'detail');
    wrap(w.renderer,'renderBufferDirect');
    const measurements=[];
    let latest;
    if(o.warm){
       reef.play(87.61,true);
       app.visit(o.warm);
       reef.freeze(false);
       await new Promise(r=>setTimeout(r,o.pre||5210));
       reef.play(87.61,true);
       app.visit(view);
    }
    reef.freeze(false);
    for(const k in costs)costs[k]=0;
    const init=clock();
    const round=x=>+x.toFixed(3);
    await new Promise(done=>{
       const tick=(ms)=>{
          const t=app.e-app.study.start;
          const lag=clock()-ms;
          measurements.push([round(ms-init),round(t),round(ms-(latest||ms)),round(lag),
             ...['render','update','detail','renderBufferDirect'].map(k=>round(costs[k]||0)),
             stats.render.triangles,stats.render.calls,stats.programs.length,stats.memory.geometries,stats.memory.textures,round(app.pose.fov)]);
          for(const k in costs)costs[k]=0;
          latest=ms;
          if(t>(o.duration||8.7))done();else requestAnimationFrame(tick);
       };
       requestAnimationFrame(tick);
    });
    return {version:reef.version,measurements,newcomers,long:window.long.filter(t=>t[0]>init-27).map(t=>[round(t[0]-init),t[1]])};
 },{o,view});
 Object.assign(log,run);
 const slow=run.measurements.filter(x=>x[2]>25||x[4]>17);
 console.log(log.version,run.measurements.length,'frames',slow.length,'late or expensive',run.long,log.errors.length,'errors');
 console.log(slow.slice(0,6));
 log.pass=!log.errors.length;
 if(!log.pass)throw Error(log.errors[0]);
}finally{save();await b.close()}
