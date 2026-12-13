// Scene-wide and in-situ views of the reef, with an optional second pass
// in neutral light. Keep the exact same cameras for both.
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const o=JSON.parse(process.argv[2]||'{}');
const dest=resolve(o.dir||'qa/rock');fs.mkdirSync(dest,{recursive:true});
const sites=JSON.parse(execFileSync(process.execPath,['qa/sim.mjs','qa/sites.js'],{encoding:'utf8'}));
const scenes={...sites,
  whole:[[0,.49,5.34],[-.22,-1.05,.07],62,157.2,0],
  other:[[.2,.47,-5.27],[-.32,-1.05,-.1],62,157.2,0],
  top:[[-2.27,2.5,1.28],[-2.09,.09,-.2],51,157.2,0],
  shaft:[[-.376,-2.38,3.72],[-2.16,-1.32,.231],47,157.2,0],
  den:'den',vault:'vault',crown:'crown',carrier:'carrier'
};
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={views:[],browser:b.version(),errors:[]};
try{
 const p=await b.newPage({viewport:o.viewport||{width:1232,height:770}});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1400))});
 await p.goto(url+'?still&clean');
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 await p.addStyleTag({content:'*{transition:none!important}#loading{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 for(const [name,row] of Object.entries(o.shots||scenes)){
   if(o.only&&!o.only.includes(name))continue;
   for(const mono of o.modes||[false,true]){
     const info=await p.evaluate(({row,mono})=>{
        if(Array.isArray(row))reef.inspect(...row);
        else if(typeof row==='number')reef.seek(row);
        else{
           reef.seek(156);reef.app.visit(row);reef.freeze();document.body.classList.add('clean');
           reef.engine.U.dissolve.value=0;
        }
        const w=reef.engine;
        w.U.uMono.value=+mono;w.render();
        return {pose:reef.pose(),triangles:w.renderer.info.render.triangles,scale:w.scale};
     },{row,mono});
     const file=name+(mono?'-mono':'')+'.jpg';
     log.views.push({file,...info});if(log.errors.length)throw Error(log.errors[0]);
     await p.screenshot({path:dest+'/'+file,quality:97});
   }
 }
 console.log(log.version,log.views.length,'views',log.errors.length,'errors');
 log.pass=!log.errors.length;
}finally{fs.writeFileSync(dest+'/results.json',JSON.stringify(log,null,2));await b.close()}
