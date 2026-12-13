// Inspect the night shift and the animals off the film path.
// Each optional eye and aim position uses metres in the animal's own frame.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/tidelife');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const tiles=[
 ['first','star',411.84],['reach','star',416.36],['crawl','star',421.72],['tips','star',426.44],['close','star',431.11],['fading','star',439.33],
 ['whole','star',420,[.652,.029,.071],[0,0,0],48,.051],
 ['shields','star',423.24,[.139,.014,.017],[.01,.003,.002],42,.046,.171],
 ['spines','star',423.24,[.112,-.031,.08],[.004,.024,.052],34,.058,.171],
 ['arm','star',427.92,[.218,.069,.156],[.004,.066,.131],38,.053,.13],
 ['feeding','star',443.3],
 ['walk','carrier',156],['rest','carrier',197],
 ['scuttle','carrier',156,[.193,.128,-.246],[.006,.009,-.01],41,.087],
 ['crab','carrier',161,[.203,.043,-.117],[.019,.014,.002],39,.085],
 ['top','carrier',164,[.013,.328,-.001],[-.007,.022,0],43,.053],
 ['pincers','carrier',159,[.135,.03,.063],[.051,.009,.019],36,.049],
 ['grip','carrier',198,[-.195,.067,-.121],[-.025,.021,0],39,.04],
 ['vault','vault',459],['open','vault',468],['clap','vault',463],
 ['valve','vault',466,[.022,.24,.154],[.002,.074,.0],48,.081],
 ['fingers','vault',466,[.045,.201,-.019],[.01,.103,.001],51,.065],
 ['pecten','vault',469,[-.05,.114,.169],[0,.076,.004],49,.052,.366],
 ['shy','crown',158],['ruff','crown',172.29],['tip','crown',173.04,[.074,.16,.091],[0,.064,0],43,.033],
 ['lair','octopus',156],['eyes','octopus',161.9],['mantle','octopus',169.5],
 ['approach','manta',11.9],['wings','manta',18.31],['dive','manta',23.4],
 ['spawn','spawn',17.39]
];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1344,height:838}});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1850))});
 await p.goto(url+'?still&clean',{waitUntil:'domcontentloaded',timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 await p.addStyleTag({content:'*{transition:none!important}body>*:not(canvas):not(#world),#loading,#curtain,#info,.hud{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 const shots=o.shots||tiles.filter(([name,actor])=>(!o.only||o.only.includes(name))&&(!o.cast||o.cast.includes(actor)));
 for(const row of shots){
   const [name]=row;
   log.views[name]=await p.evaluate(({row,o})=>{
     const [name,actor,e,eye,aim,fov,iris=0,light]=row;
     const {app,engine:w}=reef;
     w.camera.up.set(0,1,0);
     const time=actor==='star'?e:actor==='vault'?459:actor==='crown'?158:156;
     reef.seek(time);
     if(actor!=='star')app.visit(actor);
     reef.freeze();
     w.U.dissolve.value=0;
     if(actor!=='manta'&&actor!=='spawn')w.U.time.value=e;
     const {den,ray,spawn}=w.encounters,{flame,carrier,shy}=w.visitors;
     if(actor==='carrier'||actor==='vault')w.visitors.update(time,e,0,true);
     if(actor==='manta'){ray.pose(e);app.pose=ray.view(e,innerWidth/innerHeight)}
     if(actor==='octopus')den.setWatch(e);
     if(actor==='spawn')spawn.set(e);
     if(actor==='crown'&&e>158)shy.update(time,e,e-time,false);
     let target=({star:w.night.star.disc,carrier:carrier.body,vault:flame.root,crown:shy.crown,manta:ray.fish,octopus:den.animal,spawn:spawn.cloud})[actor];
     const world=offset=>target.localToWorld(target.position.clone().fromArray(offset));
     if(eye){
       const pos=world(eye),aimed=world(aim);
       app.pose={pos,aim:aimed,fov,iris,focus:pos.distanceTo(aimed),shift:0};
       if(o.align)w.camera.up.set(0,1,0).applyQuaternion(target.getWorldQuaternion(target.quaternion.clone()));
     }
     w.view(app.pose);
     if(actor==='star')w.night.update(time,e);
     if(light!==undefined||o.light!==undefined)w.U.day.value=o.light??light;
     if(o.mono)w.U.uMono.value=1;
     w.render();
     return {pos:w.camera.position.toArray(),target:target?.position.toArray(),frame:app.pose,day:w.U.day.value,draws:w.renderer.info.render.calls,triangles:w.renderer.info.render.triangles};
   },{row,o:{...o,shots:undefined}});
   if(log.errors.length)throw new Error(log.errors[0]);
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:97});
 }
 console.log(log.version,Object.keys(log.views).length,'photos,',log.errors.length,'WebGL or JS errors');log.pass=true;
}finally{save();await b.close()}
