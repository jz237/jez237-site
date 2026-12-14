// Photograph each partner in fish lengths relative to its spine, or
// in metres across, up and out from the disc of its host anemone.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/friends');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const tiles=[["shelter",-1,[0.061,0.012,0.926],[0.01,0,0.249],51,181.13,0.064],
 ["edge",-1,[-0.116,-0.216,0.744],[-0.036,0.029,0.28],39.1,181.04,0.069],
 ["patrol",-1,[0.063,-0.12,0.786],[0,0.051,0.28],42.5,182.066,0.11],
 ["glance",-1,[0.574,-0.039,0.674],[0.051,0,0.302],31.25,180.221,0.08],
 ["female",0,[0.056,0.103,1.64],[0.059,0,0],27.6,180.786,0.163],
 ["other",0,[0.09,0.143,-1.53],[0.051,0,0],27.8,183.424,0.136],
 ["small",1,[0.041,0.13,-1.747],[0,0,0],24.31,180.993,0.157],
 ["face",0,[0.867,0.042,0.46],[0.342,0.024,0],26,181.08,0.116],
 ["back",1,[-1.306,0.681,-0.747],[-0.041,0,0],30,182.436,0.132],
 ["eye",0,[0.489,0.071,0.38],[0.347,0.066,0],31.4,181.06,0.112],
 ["head",1,[0.608,0.101,-0.63],[0.248,0.021,0],29,180.82,0.151],
 ["hide",-1,[0.09,-0.156,0.822],[0.027,0,0.196],43,424.272,0.107]];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1344,height:838},hasTouch:!!o.touch,isMobile:!!o.touch,deviceScaleFactor:o.dpr||1});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1850))});
 await p.goto(url+'?still&clean',{waitUntil:'domcontentloaded',timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:47000});
 await p.addStyleTag({content:'*{transition:none!important}body>*:not(canvas):not(#world),#loading,#curtain,#info,.hud{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 const shots=o.shots||tiles.filter(([name])=>!o.only||o.only.includes(name));
 for(const row of shots){
   const [name]=row;
   log.views[name]=await p.evaluate(({row,o})=>{
     const [name,id,eye,aim,fov,t=116.36,iris=.069]=row;
     const {app,engine:w}=reef;
     reef.seek(o.t??t);
     reef.freeze();
     const {hosts}=w;
     const target=id<0?{p:hosts.root,size:hosts.radius}:hosts.pair[id];
     const offset=(a)=>id<0?hosts.frame(target.p.clone(),...a):target.p.clone().fromArray(a).applyQuaternion(target.q).multiplyScalar(target.size).add(target.p);
     const pos=offset(eye),point=offset(aim);
     app.pose={pos,aim:point,fov,iris,focus:pos.distanceTo(point),shift:0};
     w.U.dissolve.value=0;
     w.view(app.pose);
     if(o.mono)w.U.uMono.value=1;
     if(o.light!=null)w.U.day.value=o.light;
     if(o.surge!=null)w.U.surge.value=o.surge;
     if(o.time!=null)w.U.time.value=o.time;
     w.render();
     const geo=mesh=>mesh.geometry;
     return {pos:pos.toArray(),p:target.p.toArray(),type:target.name||'host',size:target.size,gap:w.reef.distance(...pos.toArray()),draws:w.renderer.info.render.calls,triangles:w.renderer.info.render.triangles,
       details:w.plants.list.filter(x=>geo(x).nearIndex===geo(x).index).length};
   },{row,o:{...o,shots:undefined}});
   if(log.errors.length)throw new Error(log.errors[0]);
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:97});
 }
 console.log(log.version,Object.keys(log.views).length,'photographs,',log.errors.length,'WebGL or JS errors');log.pass=true;
}finally{save();await b.close()}
