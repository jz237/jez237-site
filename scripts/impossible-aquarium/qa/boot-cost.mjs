import {chromium} from 'playwright';
import {build} from 'esbuild';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}'),dir=resolve(o.dir||'qa/cost');
mkdirSync(dir,{recursive:true});
const root=resolve(o.root||'.');
let s=read(root+'/src/main.js','utf8');
const marks=[...(s.includes('w.reef=reef;')?[["w.reef=reef;","all maps"],["w.U.coats={value:coats};","textures to device"],["w.encounters=encounters(w,den);","animals on the reef"],["piloting(app,lanes);","piloting"]]:[]),["const w=stage(canvas);","stage"],["const charts=makeStudies();","read textures"],["w.reef=await geology(w);","sediment"],["w.U.coats={value:await charts};","decoded"],
["w.plants=transplant(w,await colonies);","transplant"],["await charts;","charts"],["w.plants=plant(w,w.reef);","plants"],["const pieces=scatterGeometry(w,w.reef,reservations(w));","fragments"],["w.fragments=scatter(w,w.reef);","fragments"],["w.loose=looseSand(w);","grit"],["w.life=residents(w);","animals"],["w.station=station(w);","shrimp"],["w.forest=forest(w);","forest"],["w.night=nocturne(w);","night"],["w.plankton=plankton(w);","plankton"],["w.memory=remembering(w);","memory"],["w.pearl=pearl(w);","egg"],["w.sift=sift(w);","sift"],["w.visitors=visitors(w);","visitors"],["w.encounters=await encounters(w);","encounters"],["piloting(app,await passages());","passages"],["w.bake();","cubemaps"],["resize(true);render(0,true,false);","initial simulation"],["resize();render(0,true);","first render"],["U.time.value=app.e;w.refreshSurface();w.view(app.pose);w.render();","warm"],["\n ready();","ready"]];
for(const [key,label] of marks){
 if(!s.includes(key))continue;
 s=s.replace(key,x=>x+'window.cost('+JSON.stringify(label)+');');
}
s=s.replace('async function boot(){','async function boot(){window.cost("parsed");');
const plugins=[{name:'probe',setup(b){
 b.onLoad({filter:/src\/renderer\.js$/},({path})=>{
 let a=read(path,'utf8');
 for(const [key,t] of [['renderer.compile(scene,camera);','programs'],['U.shOn.value=1;','shadows'],['bounce?.();','bounce'],['U.room.value=chamber.texture;','chamber']]){
   a=a.replace(key,x=>x+'window.cost('+JSON.stringify(t)+');');
 }
 return {contents:a,loader:'js'};
 });
}}];
const worker=read(root+'/src/main.js','utf8').includes('transplant(w,')?(await build({absWorkingDir:root,entryPoints:['src/nursery-worker.js'],alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,minify:true,format:'iife',target:'es2021',loader:{'.gz':'empty','.webp':'empty'}})).outputFiles[0].text:'';
const {outputFiles:[src]}=await build({absWorkingDir:root,stdin:{contents:s,resolveDir:root+'/src'},plugins,bundle:true,minify:!o.profile,
 target:'es2021',write:false,format:'iife',loader:{'.bin':'base64','.webp':'dataurl','.woff2':'dataurl','.gz':'base64'},define:{DEV:"false",...(worker?{REEF_WORKER:JSON.stringify(worker)}:{})}});
const template=read(root+'/build/index.html','utf8');
const head=template.indexOf('<script>')+8,tail=template.lastIndexOf('</script>');
if(head<8||tail<=head)throw Error('template');
write(dir+'/cost.html',template.slice(0,head)+src.text.replace(/<\/script/gi,'<\\/script')+template.slice(tail));
const url=o.url||pathToFileURL(resolve(o.file||dir+'/cost.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--enable-precise-memory-info','--mute-audio']});
const results=[];
try{
 const p=await browser.newPage({viewport:o.viewport||{width:1440,height:900},isMobile:!!o.mobile,hasTouch:!!o.mobile});
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Performance.enable');
 p.on('pageerror',e=>console.error(e.message));
 await p.addInitScript(()=>{
   window.stamps=[];
   const WorkerBase=Worker;
   window.Worker=class extends WorkerBase{
     constructor(...args){
       super(...args);
       this.addEventListener('error',e=>window.cost('Worker error '+e.message));
       this.addEventListener('message',e=>window.cost('Received '+e.data.rows?.length+' rows'));
     }
   };
   let old=performance.now();
   window.cost=label=>{
     const now=performance.now();
     window.stamps.push([label,+(now-old).toFixed(2),+(performance.memory.usedJSHeapSize/1048576).toFixed(2),+now.toFixed(2)]);
     old=now;
   };
   window.cost('start');
 });
 for(let i=0;i<(o.n||2);i++){
   if(o.profile){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
   await p.goto(url+'?still&clean',{timeout:63000,waitUntil:'domcontentloaded'});
   await p.waitForSelector('[data-ready=yes]',{timeout:140000});
   const first=await p.evaluate(()=>{
     cost('shown');
     return {gpu:reef.gpu,version:reef.version,stamps};
   });
   if(o.profile){
     const {profile}=await cdp.send('Profiler.stop');
     write(dir+'/profile'+i+'.json',JSON.stringify(profile));
     await cdp.send('Profiler.disable');
   }
   await cdp.send('HeapProfiler.collectGarbage');
   const retained=await cdp.send('Runtime.getHeapUsage');
   const data=await p.evaluate(()=>{
     const w=reef.engine,seen=new Set(),byMesh=[],byKey={},types={};
     w.scene.traverse(m=>{
       const g=m.geometry;
       if(!g)return;
       let n=0;
       const list={index:g.index,nearIndex:g.nearIndex,midIndex:g.midIndex,farIndex:g.farIndex,...g.attributes,matrices:m.instanceMatrix,colours:m.instanceColor};
       for(const [k,v] of Object.entries(list)){
         const a=v?.array||v?.data?.array,b=a?.buffer;
         if(!b||seen.has(b))continue;
         seen.add(b);
         n+=b.byteLength;
         types[k]=(types[k]||0)+b.byteLength;
       }
       if(!n)return;
       const key=m.name||m.parent?.name||m.type;
       const family=key.split(' ')[0];
       byKey[family]=(byKey[family]||0)+n;
       byMesh.push([key,n,g.attributes.position?.count,m.count||1]);
     });
     const size=a=>Object.entries(a).sort((a,b)=>b[1]-a[1]).map(([name,n])=>[name,+(n/1048576).toFixed(2)]);
     const nav=performance.getEntriesByType('navigation')[0];
     return {textures:w.renderer.info.memory.textures,heapsize:performance.memory.usedJSHeapSize,meshBytes:byMesh.reduce((n,a)=>n+a[1],0),meshes:byMesh.length,byKey:size(byKey),byMesh:byMesh.sort((a,b)=>b[1]-a[1]).slice(0,80),types:size(types),dcl:nav.domContentLoadedEventEnd,received:nav.responseEnd};
   });
   results.push({...first,...data,retained});
   console.log(first.version,first.stamps.at(-1),'mesh',data.meshBytes,'heap',retained.usedSize,'external',retained.backingStorageSize);
   write(dir+'/results.json',JSON.stringify(results,null,2));
 }
}finally{await browser.close()}
