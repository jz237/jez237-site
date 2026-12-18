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
 const p=await b.newPage({viewport:o.viewport||{width:1920,height:1080}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID')){errors.push(m.text());console.log(m.text().slice(-240))}});
 await p.goto((o.url||'file://'+resolve(o.file||'build/index.html'))+'?view=night&clean',{waitUntil:'commit'});
 await p.waitForFunction(()=>document.body.dataset.ready==='yes',undefined,{timeout:150000});
 console.log(await p.evaluate(()=>[reef.version,reef.gpu]));
 for(const key of o.keys||['moray','lanterns','pods','comb','daycomb']){
   await p.evaluate(key=>{
     const {app:a,engine:w}=reef;
     reef.freeze(); a.e=key==='lanterns'?27:5;
     a.visit(key==='daycomb'?'endless':'night');a.leavePassage();
     const s=a.study,cut=a.slowCut;a.slowCut=()=>{};
     const want=key==='daycomb'?'comb':key;
     for(let j=0;j<s.size+1&&s.subject!==want;j++){s.next();s.cue(a.e)}
     if(s.subject!==want)throw Error('No '+key);
     a.slowCut=cut;a.ui.clean(true);reef.freeze(false)
   },key);
   if(o.seconds){
     const timing=await p.evaluate(duration=>new Promise(resolve=>{
       const a=reef.app,subject=a.study.subject,frames=[],scales=new Set();
       let first=0,last=0;
       function frame(t){
         if(!first)first=t;
         if(last)frames.push(t-last);
         scales.add(reef.engine.scale);
         last=t;
         if(t-first<duration*1000)return requestAnimationFrame(frame);
         frames.sort((x,y)=>x-y);
         resolve({subject,stable:a.study.subject===subject,ms:t-first,fps:frames.length*1000/(t-first),scales:[...scales],worst:frames.at(-1),p95:frames[Math.floor(.95*frames.length)],slow:frames.filter(d=>d>50.1).length})
       }
       requestAnimationFrame(frame);
     }),o.seconds);
     results.push({timing});console.log(JSON.stringify(timing));assert(timing.stable);
   }
   for(let i=0;i<(o.n||1);i++){
     await p.waitForTimeout(i?690:1790);
     const stats=await p.evaluate(()=>{
       const {app:a,engine:w}=reef,s=w.life.groups[6];
       const d={key:a.study.subject,age:a.e,moon:w.U.moon.value,day:w.U.day.value,fish:s.body.visible,jelly:w.jellies.group.visible,lamps:s.swimmers[0].p,scale:w.scale,fps:reef.stats.fps};
       return d;
     });
     console.log(JSON.stringify(stats));results.push(stats);
     if(i===0&&key==='pods'&&!o.seconds){
       const test=await p.evaluate(()=>{
          const walkers=reef.engine.pools.small.colonies[0].walkers;
          const report=[];
          for(const animal of walkers){
            const prev=animal.toes.map(p=>p.clone()),contact=animal.legs.map(()=>false);
            let slip=0,depth=0,air=0,support=14,steps=0,spacing=Infinity;
            for(let k=0;k<=480;k++){
              animal.update(k/30);
              let n=0;
              animal.legs.forEach((l,j)=>{
                const p=l.points[4];
                if(l.contact){
                  if(contact[j])slip=Math.max(slip,p.distanceTo(prev[j]));
                  else steps++;
                  n++;
                }
                contact[j]=l.contact;prev[j].copy(p);
                depth=Math.min(depth,l.gap);
                air=Math.max(air,l.gap);
                for(const q of l.points){
                  const coord=q.clone().applyMatrix4(animal.frame.matrix);
                  for(let a=0;a<5;a++)for(let b=0;b<31;b++){
                    const u=b/30;
                    const phi=2*Math.PI*a/5+(a%2?-1:1)*.467*Math.sin(u*3.65+a);
                    const radius=.00357*(1-.916*u);
                    const dist=Math.hypot(coord.x-.069*u*Math.cos(phi),coord.z+.069*u*Math.sin(phi),coord.y-.005-.002*Math.sin(7*u+a));
                    spacing=Math.min(spacing,dist-radius-.0017*u*u);
                  }
                }
              });
              support=Math.min(n,support);
            }
            report.push({steps,slip,depth,air,support,spacing});
          }
          return report;
       });
       results.push({test});console.log('Foot checks',test);
       for(const t of test)assert(t.steps>100&&t.slip<.00001&&t.depth>-.001&&t.air>.5&&t.support>=4&&t.spacing>0);
     }
     await p.screenshot({path:dir+'/'+key+i+'.png'});
   }
 }
 assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({results,errors}));await b.close()}
