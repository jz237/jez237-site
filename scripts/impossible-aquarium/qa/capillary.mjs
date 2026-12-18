// Hold a tangent camera beside the right shoulder of the water. Images
// are taken from the running renderer, with the gallery still visible.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/capillary');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:o.viewport||{width:1264,height:790}});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1400))});
 await p.goto(url+'?still&clean',{timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 log.version=await p.evaluate(()=>reef.version);
 const series=o.times||[.08,.112,.149,.18,.202,.22,.24,.259,.282,.316,.363,.424,.5,.55,.6,.657,.68,.7,.73,.75,.783,.82,.865,.91,.95];
 for(let j=0;j<series.length;j++){
   const age=series[j],name='a'+Math.round(age*10000);
   const res=await p.evaluate(({age,o})=>{
     const {engine:w,app}=reef;
     const n=w.camera.position.clone().fromArray(o.axis||[.94,.273,.167]).normalize();
     const t=(o.start||15.34)+age*(o.period||5.381);
     reef.seek(t);
     const up=n.clone().set(0,1,0),a=n.clone().crossVectors(up,n).normalize(),b=n.clone().cross(a).normalize();
     if(o.stroke){
       w.waves.clear();
       w.waves.strike(n,o.stroke,w.U.pulseTime.value-2.681*age);
     }
     w.refreshSurface();
     const camera=(p)=>n.clone().multiplyScalar(6+p[0]).addScaledVector(a,p[1]).addScaledVector(b,p[2]);
     const pos=camera(o.eye||[.74,-1.89,.094]);
     const aim=camera(o.aim||[.421,0,.0]);
     const pose={pos,aim,iris:o.iris??.047,fov:o.fov||38,focus:pos.distanceTo(aim)};
     if(!o.direct)app.pose=pose;
     if(o.limit)w.U.low.value=o.limit;
     if(o.mono)w.U.uMono.value=1;
     w.view(app.pose);w.render();
     const centre=n.clone().multiplyScalar(6);
     const state={t,age,radius:6-w.gap(centre),eye:w.gap(pos),axis:n.toArray(),pose:app.pose,draws:w.renderer.info.render.calls,
         triangles:w.renderer.info.render.triangles,active:w.U.releasing.value,
         bridges:w.refreshSurface.flow?.mesh.count,drops:(w.spray||w.air).getObjectByName('Beads of suspended water')?.count};
     return {...state,image:w.renderer.domElement.toDataURL('image/jpeg',.985)};
   },{age,o});
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(res.image.split(',')[1],'base64'));delete res.image;
   log.views[name]=res;
   if(log.errors.length)throw Error(log.errors[0]);
 }
 console.log(log.version,Object.keys(log.views).length,'surface views,',log.errors.length,'errors');log.pass=true;
}finally{save();await b.close()}
