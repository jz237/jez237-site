// Observe free-running aquarium mode with no interventions after entry.
// Audio is active in the page, with system speaker output disabled in Chrome.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/drift'),seconds=o.duration||580;
const viewport={width:o.w||1088,height:o.h||680};
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage',
 '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--mute-audio']});
const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'no-preference',timezoneId:o.timezone});
const issues=[];
const log=(...a)=>{const msg=new Date().toISOString()+' '+a.join(' ');console.log(msg);fs.appendFileSync(dir+'/events.log',msg+'\n')};
page.on('pageerror',e=>issues.push(e.message));
page.on('console',e=>{if(['error','warning'].includes(e.type())&&issues.length<50)issues.push(e.text().slice(-250))});
page.on('crash',()=>log('Page crashed'));
const version=browser.version();
try{
 await page.goto(o.url||pathToFileURL(resolve(o.file||'build/index.html')).href);
 await page.waitForSelector('[data-ready="yes"]',{timeout:35000});
 await page.locator('#enter').click();await page.keyboard.press('r');
 await page.keyboard.press('h');
 await page.waitForFunction(()=>reef.app.mode==='drift'&&reef.app.sound.context?.state==='running'&&reef.app.sound.space);
 await page.waitForTimeout(2450);
 await page.evaluate(rate=>{
   if(rate!==1)reef.speed(rate);
   const w=reef.engine,a=reef.app,c=w.camera;
   const s=window.driftState={version:reef.version,gpu:w.gpu,rate,samples:[],frames:0,elapsed:0,world:0,
    initialTime:a.t,maxSpeed:0,maxTurn:0,minRock:100,minSand:100,over25:0,over50:0,peak:0,waterlines:0,
    timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,arrivals:[],releases:[],mistakes:[],spectrum:Array(1001).fill(0)};
   const an=a.sound.context.createAnalyser();an.fftSize=512;a.sound.space.master.connect(an);
   const wave=new Float32Array(an.fftSize);
   const prior=c.position.clone(),dir=c.getWorldDirection(prior.clone()),next=dir.clone();
   const lantern=w.life.groups.find(g=>g.kind===8);
   let lastGap=w.gap(c.position),start=null,prev=0,begin=a.e,sample=0,raySeen=false,bloom=false;
   const round=(x,n=3)=>+x.toFixed(n);
   const note=(label)=>{if(s.mistakes.length<14)s.mistakes.push([label,s.elapsed,c.position.toArray()])};
   function sampleFrame(ts){
     if(start===null)start=ts;
     const t=(ts-start)/1000,p=c.position,dt=ts-prev;
     const clearance=w.gap(p),d=6+clearance,depth=w.reef.distance(p.x,p.y,p.z),gap=w.reef.sandGap(p.x,p.y,p.z);
     s.elapsed=t;s.world=a.e-begin;
     const {ray,spawn}=w.encounters;
     if(ray.age>=0&&!raySeen)s.arrivals.push([round(t),round(a.sky.minutes,4)]);
     raySeen=ray.age>=0;
     const tide=(a.sky.minutes-1230)*60,open=spawn.age>=0;
     if(open!==(tide>=0&&tide<156)||open&&Math.abs(spawn.age-tide)>.03)note('Clock and spawn differ');
     if(open!==spawn.cloud.visible)note('Release and colony visibility differ');
     if(ray.age>5&&ray.age<26&&(!ray.fish.visible||w.U.visitor.value.w<.99))note('Missing manta mesh');
     if(open!==bloom)s.releases.push([open?'start':'end',round(t),round(a.sky.minutes,6),round(spawn.age)]);
     bloom=open;
     if(d<5.998){s.minRock=Math.min(s.minRock,depth);s.minSand=Math.min(s.minSand,gap)}
     if(prev&&dt>0){
       const meter=p.distanceTo(prior)*1000/dt,angle=dir.angleTo(c.getWorldDirection(next))*57295.78/dt;
       if(!Number.isFinite(angle+meter+depth+d+gap))note('Non-finite camera');
       if(meter>1.69*rate||angle>20*rate)note('Unexpected movement');
       if(clearance*lastGap<0)s.waterlines++;
       s.maxSpeed=Math.max(s.maxSpeed,meter);s.maxTurn=Math.max(s.maxTurn,angle);
       s.frames++;s.peak=Math.max(s.peak,dt);s.spectrum[Math.min(1000,Math.round(10*dt))]++;
       if(dt>25)s.over25++;if(dt>50)s.over50++;
       dir.copy(next);
     }
     prev=ts;lastGap=clearance;prior.copy(p);
     if(d<6&&(depth<0||gap<0))note('Camera in substrate');
     if(t>=sample){
       const {geometries,textures}=w.renderer.info.memory;
       const notes=a.sound.space.activeNotes.size,history=w.plankton.history.length;
       const lights=lantern.swimmers.filter(f=>!f.hidden).length,disc=+ray.fish.visible,bundles=spawn.cloud.visible?spawn.count:0;
       if(w.U.moon.value>.04&&(!lantern.body.visible||lights!==lantern.swimmers.length))note('Night shoal missing');
       if(w.U.moon.value===0&&lights!==0)note('Night shoal early');
       if(spawn.cloud.visible&&bundles<=0)note('No coral bundles');
       const programs=w.renderer.info.programs.length;
       if(history>600||notes>200||!document.body.matches('.clean')||a.sound.context.state!=='running'||a.mode!=='drift'||a.sky.mode!=='local'||a.t!==s.initialTime)note('Mode or resources');
       if(w.life.all.some(f=>!Number.isFinite(f.p.lengthSq())||f.p.lengthSq()>36.2))note('Invalid fish position');
       an.getFloatTimeDomainData(wave);
       let rms=0;for(let x of wave)rms+=x*x;
       s.samples.push({seconds:round(t),world:round(s.world),heap:round((performance.memory?.usedJSHeapSize||0)/1048576,1),
         textures,geometries,programs,notes,history,scale:w.scale,depth:round(d),localMinute:round(a.sky.minutes,5),day:round(w.U.day.value),moon:round(w.U.moon.value),manta:round(ray.age),spawn:round(spawn.age),disc,lights,bundles,rms:round(Math.sqrt(rms/wave.length),5)});
       sample+=5;
     }
     requestAnimationFrame(sampleFrame);
   }
   requestAnimationFrame(sampleFrame);
 },o.rate||1);
 const marks=o.marks||[1,98,159,236,319,421,547,566];
 let j=0,last=-60,done=false,summary,tideMark=0;
 const started=Date.now();
 while(!done&&Date.now()-started<1000*(seconds+90)){
   const [t,row]=await page.evaluate(()=>[driftState.elapsed,driftState.samples.at(-1)]);
   if(j<marks.length&&t>=marks[j]){
     await page.screenshot({path:dir+'/frame-'+marks[j]+'.jpg',type:'jpeg',quality:92});j++;
   }
   if(row&&row.spawn>=tideMark){
     await page.screenshot({path:dir+'/tide-'+tideMark+'.jpg',type:'jpeg',quality:91});tideMark+=15;
   }
   done=t>=seconds;
   if(t>=last+60||done){
     last=t;
     const s=await page.evaluate(()=>driftState);
     const {spectrum,samples,...rest}=s;
     function quantile(q){
       let n=0;
       for(let i=0;i<spectrum.length;i++)if((n+=spectrum[i])>q*(s.frames-1))return i*.1;
       return 0;
     }
     function span(key){const a=samples.map(b=>b[key]);return [Math.min(...a),Math.max(...a),a.at(-1)]}
     summary={...rest,browser:version,viewport,fps:s.frames/(s.elapsed||1),median:quantile(.5),p95:quantile(.95),p99:quantile(.99),issues,
       heap:span('heap'),notes:span('notes'),textures:span('textures'),geometries:span('geometries'),programs:span('programs'),rms:span('rms'),scale:span('scale')};
     fs.writeFileSync(dir+'/drift.json',JSON.stringify({...summary,samples},null,2));
     log('seconds',t.toFixed(2),'fps',summary.fps.toFixed(2),'heap',row?.heap,'MiB, surface crossings',s.waterlines,'problems',s.mistakes.length+issues.length);
   }
   if(!done)await page.waitForTimeout(850);
 }
 console.log(summary);
 assert(done&&summary.mistakes.length===0&&!issues.length&&summary.rms[1]>.001);
 if(seconds>560)assert(summary.waterlines>=2);
 if(o.expectRelease){
   assert.deepEqual(summary.releases.map(x=>x[0]),['start','end']);
   assert(Math.abs(summary.releases[1][1]-summary.releases[0][1]-156)<.5);
 }
}finally{await browser.close()}
