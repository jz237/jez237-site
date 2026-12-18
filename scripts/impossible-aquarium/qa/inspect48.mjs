import {chromium} from 'playwright';
import {writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]);mkdirSync(o.dir,{recursive:true})
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
try{
const p=await b.newPage({viewport:{width:1920,height:1080}});
const c=await p.context().newCDPSession(p),data=[];
c.on('Tracing.dataCollected',({value})=>data.push(...value));
await p.addInitScript(()=>{new MutationObserver(()=>{if(document.body.dataset.ready==='yes'&&!window.usable){performance.mark('startReef');window.usable=1}}).observe(document,{subtree:true,attributeFilter:['data-ready']})});
await p.goto(pathToFileURL('build/index.html').href+'?view=tiny&clean',{waitUntil:'commit'});
await p.waitForTimeout(5500);
await c.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing,gpu,viz,renderer.scheduler,disabled-by-default-v8.gc,cc,toplevel',options:'record-until-full'});
await p.waitForFunction(()=>window.usable,undefined,{timeout:90000});
await p.waitForTimeout(2300);
const stop=new Promise(res=>c.once('Tracing.tracingComplete',res));await c.send('Tracing.end');await stop;
let mark=data.find(a=>a.name==='startReef');
const frames=data.filter(a=>a.ph==='X'&&a.dur>8700&&a.ts>mark.ts-50000).map(a=>[Math.round((a.ts-mark.ts)/1e3),Math.round(a.dur/100)/10,a.tid,a.name]);
writeFileSync(o.dir+'/times',frames.map(a=>a.join(' ')).join('\n'));console.log(frames.slice(0,10));writeFileSync(o.dir+'/threads',data.filter(a=>a.name==='thread_name').map(a=>a.tid+' '+a.args.name).join('\n'))
}finally{await b.close()}
