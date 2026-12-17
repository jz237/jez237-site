import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const o=JSON.parse(process.argv[2]);fs.mkdirSync(o.dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],visits=[];
try{
const p=await b.newPage({viewport:o.viewport||{width:1920,height:1080},isMobile:!!o.mobile,hasTouch:!!o.mobile,deviceScaleFactor:o.dpr||1});
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))});
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,300))});
await p.addInitScript(cores=>{
 if(cores)Object.defineProperty(navigator,'hardwareConcurrency',{value:cores});
 window.transfers=[];
 const Native=Worker;
 window.Worker=class extends Native{
   constructor(...args){
     super(...args);
     this.addEventListener('error',e=>window.transfers.push('Error '+e.message));
     this.addEventListener('message',e=>window.transfers.push([e.data.rows?.length,Math.round(performance.now())]));
   }
 };
},o.cores);
const begin=Date.now();
await p.goto(url+'?still&clean',{waitUntil:'commit'});
await p.waitForFunction(()=>document.body?.dataset.ready==='yes'||document.body?.dataset.error,undefined,{timeout:150000});
if(await p.evaluate(()=>!!document.body.dataset.error))throw Error(await p.locator('#notice').innerText());
const load=Date.now()-begin;
const transfers=await p.evaluate(()=>window.transfers);
console.log('Ready',load,await p.evaluate(()=>[reef.version,reef.gpu,navigator.hardwareConcurrency]),transfers);
if(o.workers&&transfers.filter(x=>Array.isArray(x)&&x[0]).length!==o.workers)throw Error('Unexpected worker count');
for(const t of o.times||['tiny','branches','tentacles','lace','endless','eels','mandarin','pair','wall',105]){
 const {png,...row}=await p.evaluate(({t,n})=>{
 const {app:a,engine:w}=reef;
 const {renderer:r,U}=w;
 if(!visiting())throw Error('No subject '+t);
 function visiting(){
   if(typeof t==='number'){reef.seek(t);return true}
   if(['branches','tentacles','lace'].includes(t)){
     a.study.next();a.study.cue(a.e);a.pose=a.study.view(w.camera.aspect,a.e,0,false);return a.study.subject===t;
   }
   const random=Math.random;let seed=2903;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
   try{return a.visit(t)}finally{Math.random=random;reef.freeze()}
 }
 U.dissolve.value=0;reef.draw();
 const gl=r.getContext(),buf=new Uint8Array(4),sub={},orig=r.renderBufferDirect;
 const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 r.renderBufferDirect=function(cam,s,g,mat,ob,...rest){
   let key=(cam===w.camera?'eye':cam.isOrthographicCamera?'light':'pass')+' '+(ob.name||ob.parent?.name||'misc');
   let start=r.info.render.triangles;
   let z=orig.call(r,cam,s,g,mat,ob,...rest);
   sub[key]=(sub[key]||0)+r.info.render.triangles-start;
   return z
 };
 reef.draw();r.renderBufferDirect=orig;sync();
 let ms=[];
 for(let j=0;j<3;j++){
   const mark=performance.now();for(let i=0;i<n;i++)w.render();sync();
   ms.push(+((performance.now()-mark)/n).toFixed(2));
 }
 return {png:r.domElement.toDataURL(),subject:a.study?.subject||t,t,ms,tri:r.info.render.triangles,calls:r.info.render.calls,top:Object.entries(sub).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>5000)};
 },{t,n:o.frames||6});
 fs.writeFileSync(o.dir+'/'+t+'.png',Buffer.from(png.split(',')[1],'base64'));
 visits.push(row);console.log(row.t,row.subject,row.tri,row.calls,row.ms);
 fs.writeFileSync(o.dir+'/results.json',JSON.stringify({visits,errors,load,transfers}));
}
if(errors.length)throw Error(errors[0])
}finally{await b.close()}
