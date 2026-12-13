// Run the landing composition for a full cycle, then play the film
// after different dwell times to check the first water break.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/title');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
try{
 const p=await b.newPage({viewport:o.viewport||{width:1360,height:850}});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,944))});
 await p.goto(url+'?still');
 await p.waitForSelector('[data-ready=yes]',{timeout:47000});
 await p.addStyleTag({content:'*{transition:none!important}#loading{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 const series=o.times||[0,.5,1.2,1.8,2.5,3.1,4.1,5.4,6.9,7.5,8.,8.6,10,12.3,13.6,14.2,15.4,16.1,16.5,17.1,17.65,18.21,18.75,19.3,20.,21.1];
 for(const e of series)for(const play of o.both?[false,true]:[false]){
   const name=(play?'watch':'cover')+Math.round(e*100);
   const info=await p.evaluate(({e,play,o})=>{
     const {app:a,engine:w}=reef;
     a.e=e;reef.cover();
     if(play){
       reef.play();
       if(a.e!==0||a.mode!=='play'||a.t!==0)throw Error('Watch has the wrong start clock');
     }
     reef.freeze();
     const q=w.refreshSurface;
     return {t:a.t,e:a.e,mode:a.mode,eye:a.pose.pos,h:w.U.time.value,bridges:q.flow.mesh.count,spray:q.drops.count};
   },{e,play,o});
   log.views[name]=info;
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:96});
 }
 console.log(log.version,Object.keys(log.views).length,'views,',log.errors.length,'errors');
 log.pass=!log.errors.length;
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));await b.close()}
