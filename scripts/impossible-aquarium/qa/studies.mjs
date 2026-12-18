// Inspect every live camera, including very narrow screens. The short
// run captures first frames. Specify duration to sample moving animals.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/studies');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const all=['surface','drop','silver','copperband','probe','goby','tang','cleaner','black','yellow','graze','glass','polyps','wall','torch','anemone','fan','lace','pair','spirals','shelves','offering','mantle','clam','urchin','comb'];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1264,height:790},hasTouch:o.touch||false,isMobile:o.touch||false,
  reducedMotion:o.reduced?'reduce':'no-preference'});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1040))});
 const open=async name=>{
   await p.goto(url+'?still&clean'+(name?'&view='+name:'')+(o.clock?'&clock='+o.clock:''),{timeout:47000});
   await p.waitForSelector('[data-ready=yes]',{timeout:46000});
   log.version=await p.evaluate(()=>reef.version);
 };
 if(!o.direct)await open();
 function shot(label){
   return p.evaluate(strict=>{
     const {app:a,engine:w}=reef;
     const {study,pose}=a;
     const {pos,aim}=pose;
     const {x,y,z}=pos;
     const actor={silver:'silver',tang:'tang',black:'black',yellow:'lemon',copperband:'copper',goby:'goby',glass:'tenant',cleaner:'cleaner'}[study.id];
     const fish=w.life[actor]||w.station[actor];
     const size=fish&&(fish.size??fish.root.scale.x);
     const dist=pos.distanceTo(aim);
     const depth=pos.distanceTo(fish?.p||aim);
     const crop=fish?Array.from({length:3},(_,i)=>fish.p.clone().set((i-1)*size*.49,0,0).applyQuaternion(fish.q).add(fish.p).project(w.camera).toArray()):null;
     const gap=[w.reef.distance(x,y,z),w.reef.sandGap(x,y,z),w.gap(pos)];
     if(strict&&(gap[0]<=0||gap[1]<=0||(study.dry?gap[2]<.1:gap[2]>-.07)))throw Error(study.id+' unsafe camera '+gap);
     w.U.dissolve.value=0;reef.draw();
     return {t:a.t,e:a.e,story:a.note,id:study.id,start:study.start,mode:a.mode,roam:w.roam,gap,dist,depth,size,crop,pose,
       active:w.U.releasing.value,bridges:w.refreshSurface.flow.mesh.count,drops:w.refreshSurface.drops.count,
       image:w.renderer.domElement.toDataURL('image/jpeg',.97)};
   },!o.preview).then(data=>{
     fs.writeFileSync(dir+'/'+label+'.jpg',Buffer.from(data.image.split(',')[1],'base64'));
     delete data.image;log.views[label]=data;save();
     assert.equal(data.mode,'pause');assert.deepEqual(log.errors,[]);
     return data;
   });
 }
 for(const name of o.only||all){
   if(o.direct)await open(name);
   else await p.evaluate(({name,o})=>{
     reef.seek(o.playhead??86.44);
     if(!o.continue){
       reef.app.visit(name);const second=reef.app.note;
       reef.seek(o.at??second);
     }
     reef.app.visit(name);reef.freeze();
     if(o.ambient!==undefined)reef.engine.U.day.value=o.ambient;
   },{name,o});
   await shot(name);
   if(!o.duration)continue;
   await p.evaluate(speed=>{reef.speed(speed);reef.freeze(false)},o.speed||2.8);
   const n=Math.ceil(o.duration/(o.every||2));
   for(let i=1;i<=n;i++){
     const t=i*o.duration/n;
     await p.waitForFunction(t=>reef.app.e-reef.app.study.start>=t,t,{timeout:45000});
     await shot(name+'-'+String(i).padStart(2,'0'));
   }
   await p.evaluate(()=>reef.freeze());
 }
 console.log(log.version,Object.keys(log.views).length,'views,',log.errors.length,'WebGL or JS errors');log.pass=true;
}finally{save();await b.close()}
