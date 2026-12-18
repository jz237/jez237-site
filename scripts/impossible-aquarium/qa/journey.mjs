// Complete uninterrupted playback. One real-time run per invocation.
// Run from the source folder after npm run build, with Chrome installed.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/run');fs.mkdirSync(dir,{recursive:true});
const viewport={width:opts.width||1440,height:opts.height||900};
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,
  args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio','--enable-precise-memory-info']});
const page=await browser.newPage({viewport,deviceScaleFactor:1});
let issues=[],sample=[],tracking=null;
const record=e=>fs.appendFileSync(dir+'/events.log',new Date().toISOString()+' '+e+'\n');
page.on('crash',()=>record('page crash'));page.on('close',()=>record('page closed'));browser.on('disconnected',()=>record('disconnected'));
const persist=data=>fs.writeFileSync(dir+'/playback.json',JSON.stringify({...data,sample,issues,browser:browser.version(),viewport},null,2));
page.on('pageerror',e=>{console.error(e.message);issues.push(e.message)});
page.on('console',e=>{if(['error','warning'].includes(e.type()))issues.push(e.text().slice(-245))});
try{
 const start=Date.now();
 await page.goto(opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href);
 await page.waitForSelector('[data-ready="yes"]',{timeout:30000});
 const details=await page.evaluate(()=>({gpu:reef.gpu,release:reef.version,duration:Number(document.getElementById('seek').max),chapters:reef.chapters}));
 console.log(details,'Load',Date.now()-start,'ms');record('begin '+details.release);
 await page.waitForTimeout(1550);
 await page.evaluate(()=>{
  window.liveStats={start:null,stop:null,frames:[],states:[],motion:[],samples:[],slow:[],warnings:[],minimum:Infinity,minimumSand:Infinity,skipped:0,bounds:{minScale:2,maxTri:0,minTri:1e8,maxDraws:0}};
  const S=liveStats,a=reef.app,w=a.w;
  let last=0,prior,v0,prevDir,next=0;
  let abc=new Float32Array(512);let an;
  let previousTime=-1,mode;
  function track(ms){
    if(a.mode==='play'){
      if(!S.start){S.start=ms;last=ms;mode=a.mode}
      if(a.t<previousTime-.001||a.t-previousTime>.35&&previousTime>=0)S.skipped++;
      previousTime=a.t;
      const dt=ms-last;
      if(dt>0)S.frames.push([a.t,dt]);
      if(dt>38)S.slow.push([a.t,dt]);
      const pos=a.pose.pos,dir=w.camera.getWorldDirection(pos.clone());
      const d=w.reef.distance(pos.x,pos.y,pos.z);
      const sand=w.reef.sandGap(pos.x,pos.y,pos.z);
      let under=sand<-.003;
      if(sand<S.minimumSand)S.minimumSand=sand;
      const calls=w.renderer.info.render;
      S.bounds.minScale=Math.min(S.bounds.minScale,w.scale);
      S.bounds.maxTri=Math.max(S.bounds.maxTri,calls.triangles);
      S.bounds.minTri=Math.min(S.bounds.minTri,calls.triangles);
      S.bounds.maxDraws=Math.max(S.bounds.maxDraws,calls.calls);
      if(w.gap(pos)<-.02&&d<S.minimum)S.minimum=d;
      if((d<-.005||under)&&S.warnings.length<100&&a.t>(S.warnings.at(-1)?.[0]??-2)+.24)S.warnings.push([a.t,d,under,pos.toArray()]);
      if(prior&&dt>0&&w.U.dissolve.value<.99){
        const speed=pos.distanceTo(prior)*1000/dt,turn=dir.angleTo(prevDir)*57295.78/dt;
        if(turn>51||speed>5)S.motion.push([a.t,speed,turn]);
      }
      prior=pos.clone();prevDir=dir;last=ms;
      if(a.t>next){
       if(!an&&a.sound.space){
        an=a.sound.context.createAnalyser();an.fftSize=512;a.sound.space.master.connect(an);
       }
       if(an)an.getFloatTimeDomainData(abc);
       let sum=0,peak=0;
       for(let k of abc){sum+=k*k;peak=Math.max(peak,Math.abs(k))}
       const u=w.renderer.info.memory;
       S.samples.push([a.t,+((performance.memory?.usedJSHeapSize||0)/1048576).toFixed(1),u.geometries,u.textures,w.renderer.info.programs.length,a.sound.space?.activeNotes.size||0,
       +Math.sqrt(sum/512).toFixed(4),+peak.toFixed(4),w.scale,w.plankton.history.length]);
       next+=1;
      }
    }else if(S.start&&!S.stop){S.stop=ms;S.end=a.t;S.mode=a.mode;return}
    requestAnimationFrame(track);
  }requestAnimationFrame(track);
 });
 await page.locator('#watch').click();
 if(!opts.ui)await page.keyboard.press('h');
 const moments=opts.times||[];
 let stopped=false;
 function current(){return page.evaluate(()=>[reef.app.t,reef.app.mode,liveStats.stop,reef.stats.fps])}
 let next=0,last=-10;
 while(!stopped&&Date.now()-start<1000*(details.duration*1.6+90)){
   const [t,mode,done,fps]=await current();
   if(t>last+20||t>details.duration-5&&t-last>.92){
      const old=tracking?.frames.length||0;
      const more=await page.evaluate(old=>({...liveStats,frames:liveStats.frames.slice(old)}),old);
      if(tracking)more.frames=tracking.frames.concat(more.frames);
      tracking=more;
      persist({...details,...more});
      record('time '+t+' - '+more.frames.length+' frames');
     console.log(t.toFixed(2),mode,Math.round(fps),'fps');last=t;
   }
   if(next<moments.length&&t>=moments[next]){
     const stamp=moments[next++];
     await page.screenshot({path:dir+'/frame-'+stamp+'.jpg',type:'jpeg',quality:95});
     sample.push([stamp,t]);
   }
   stopped=!!done;
   if(!stopped)await page.waitForTimeout(next<moments.length&&moments[next]-t<.9?100:530);
 }
 const data=await page.evaluate(()=>liveStats);record('complete '+data.end+' mode '+data.mode);
 const bounds=[...details.chapters.map(r=>r[0]),details.duration+.01];
 function stats(pairs){
   let d=pairs.map(p=>p[1]).sort((x,y)=>x-y);
   let q=f=>+d[Math.floor(f*(d.length-1))]?.toFixed(2);
   return {frames:d.length,fps:+(1000*d.length/d.reduce((x,y)=>x+y,0)).toFixed(2),median:q(.5),p95:q(.95),p99:q(.99),max:q(1),over25:d.filter(t=>t>25).length,over50:d.filter(t=>t>50).length};
 }
 const acts=bounds.slice(1).map((t,i)=>stats(data.frames.filter(f=>f[0]>=bounds[i]&&f[0]<t)));
 const result={...details,...data,stats:stats(data.frames),acts,wallSeconds:(data.stop-data.start)/1000,started:start};
 persist(result);console.log('Time',result.wallSeconds,'s. Issues',issues.length,'Camera',data.warnings.length,'Fast movement',data.motion.length,'Jumps',data.skipped,'End',data.end,data.mode,result.stats);
 if(!stopped||issues.length||data.skipped||data.warnings.length||data.mode!=='free'||data.end!==details.duration)process.exitCode=1;
}catch(e){record(e.message);throw e}finally{record('closing');await browser.close()}
