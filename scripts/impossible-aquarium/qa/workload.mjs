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
p.on('pageerror',e=>errors.push(e.message));
await p.goto(url+'?still&clean');await p.waitForSelector('[data-ready=yes]',{timeout:46000});
for(const t of o.times||[0,17.6,70,96,154,324,427,496,779,1009,1320,1530,1770]){
let v=await p.evaluate(t=>{
 reef.seek(t);let w=reef.engine,r=w.renderer,orig=r.renderBufferDirect,sub={},gl=r.getContext(),buf=new Uint8Array(4);
 const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 r.renderBufferDirect=function(cam,s,g,mat,ob,...rest){let key=ob.name||ob.parent?.name||'misc';let target=r.getRenderTarget();key=(target?.width??0)+' '+key;let start=r.info.render.triangles;let z=orig.call(r,cam,s,g,mat,ob,...rest);sub[key]=(sub[key]||0)+r.info.render.triangles-start;return z};
 w.render();r.renderBufferDirect=orig;
 w.render();sync();let timing=[];
 for(let q=0;q<3;q++){let a=performance.now();for(let i=0;i<16;i++)w.render();sync();timing.push(+((performance.now()-a)/16).toFixed(2))}
 return {t,version:reef.version,tri:r.info.render.triangles,draw:r.info.render.calls,timing,top:Object.entries(sub).sort((a,b)=>b[1]-a[1]).slice(0,20)};
},t);
visits.push(v);console.log(t,v.tri,v.draw,v.timing);await p.screenshot({path:o.dir+'/'+t+'.png',type:'png'});
fs.writeFileSync(o.dir+'/results.json',JSON.stringify({visits,errors}));
}
}finally{await b.close()}
