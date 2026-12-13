// Move the lens in fish-local space while leaving the animal in its own
// scene. Rows are name, actor, story second, eye offset, aim point, fov.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/portraits');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const tiles=[
 ['silver',0,52.4,[.398,.125,1.02],[.026,0,0],39],
 ['silverside',0,3.94,[.13,-.017,.838],[0,.012,0],43],
 ['silverEye',0,3.92,[.43,.029,.196],[.36,.018,.051],39],
 ['silverFins',0,46.2,[-.161,.033,.431],[-.19,.0,0],38],
 ['copper',1,113.5,[.184,.127,1.19],[-.014,.041,0],41],
 ['copperEye',1,113.5,[.355,.049,.193],[.31,.046,.031],36],
 ['copperFace',1,113.5,[.538,.099,.413],[.263,.023,0],46],
 ['copperFin',1,113.5,[.021,.004,.393],[.058,-.053,.095],43],
 ['snout',1,113.5,[.917,.048,.117],[.29,.011,0],56],
 ['gill',1,113.5,[.005,.053,.271],[.216,-.004,.053],45],
 ['sail',1,113.5,[-.405,.406,.446],[-.14,.279,.006],43],
 ['tang',2,180,[.204,.133,1.053],[.051,.025,0],37],
 ['tangEye',2,181,[.404,.088,.218],[.338,.067,.063],38],
 ['tangFace',2,206.7,[.561,.15,.419],[.261,.039,.045],45],
 ['tangGills',2,221,[.024,.079,.298],[.23,.04,.057],39],
 ['top',2,155,[.233,.703,.052],[.041,.02,0],48],
 ['goby',3,173.68,[.368,.16,-.859],[.046,.017,0],42],
 ['gobyFace',3,173.68,[.693,.179,-.31],[.322,.016,0],41],
 ['gobyEye',3,173.68,[.386,.191,-.199],[.341,.081,-.052],39],
 ['lemon',4,168.6,[.384,.142,-1.046],[0,0,0],39],
 ['lemonFace',4,172.77,[.683,.024,-.374],[.268,.016,0],38],
 ['junior',5,599.84,[.021,.012,1.015],[.014,.007,0],38],
 ['night',1,475,[.704,-.129,-.742],[.066,.034,0],46],
 ['butterfly',1,74.96,[.189,.037,1.16],[.018,.031,0],43],
 ["stripe","cleaner",188.51,[0.32,0.22,0.965],[0.024,0.002,0],39],
 ["armour","cleaner",189.2,[-0.14,0.85,0.484],[0.032,0.001,0],41],
 ["brushes","cleaner",187.43,[0.624,0.062,-0.317],[0.306,0.008,0],40],
 ["glass","tenant",273,[0.17,0.148,-0.967],[0.057,-0.01,0],39],
 ["peduncle","tenant",274,[0.627,0.127,0.439],[0.26,0.015,0],37],
 ["tailfan","cleaner",191,[-0.837,0.523,0.246],[-0.24,-0.058,0],42],
 ['glassEye','tenant',273.83],
 ['reef',1,84.33],['cleaning',2,191.32],['silverAct',0,3.718],['turn',0,349.34],['reunion',1,471.59]
];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1104,height:720}});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1400))});
 await p.goto(url+'?still&clean',{waitUntil:'domcontentloaded',timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 await p.addStyleTag({content:'*{transition:none!important}#loading{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 const shots=o.shots||tiles.filter(a=>!o.only||o.only.includes(a[0]));
 for(const row of shots){
   const [name]=row;
   const state=await p.evaluate(({row,o})=>{
     const [name,index,t,eye,aim,fov,iris=0,shift=0,extra=0]=row;
     reef.engine.camera.up.set(0,1,0);
     reef.seek(t);
     const {app,engine:w}=reef,f=w.life.actors[index]||w.station[index];
     const size=f.size??f.root.scale.x;
     const point=xyz=>f.p.clone().fromArray(xyz).multiplyScalar(size).applyQuaternion(f.q).add(f.p);
     if(eye){
       const pos=point(eye),target=point(aim);
       app.pose={pos,aim:target,iris,fov,focus:target.distanceTo(pos),shift};
     }
     if(o.light!==undefined)w.U.day.value=o.light;
     if(o.mono)w.U.uMono.value=1;
     if(o.time!==undefined||extra)w.U.time.value=(o.time??w.U.time.value)+extra;
     if(o.sun)w.U.sun.value.fromArray(o.sun).normalize();
     if(o.align&&eye)w.camera.up.set(0,1,0).applyQuaternion(f.q);
     w.view(app.pose);w.render();
     const eyePos=w.camera.position;
     return {pos:eyePos.toArray(),air:eyePos.length()>6,p:f.p.toArray(),size,heading:f.heading?.toArray(),
       frame:app.pose,quaternion:f.q.toArray(),draws:w.renderer.info.render.calls,triangles:w.renderer.info.render.triangles};
   },{row,o:{...o,shots:undefined}});
   log.views[name]=state;
   if(log.errors.length)throw new Error(log.errors[0]);
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:97});
 }
 console.log(log.version,Object.keys(log.views).length,'photos,',log.errors.length,'WebGL or JS errors');log.pass=true;
}finally{save();await b.close()}
