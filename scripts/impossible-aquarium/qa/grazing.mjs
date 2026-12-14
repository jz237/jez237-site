// Look closely at both the placement and the closure of the jaws,
// including the visit of the regal tang in undirected daylight.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/grazing');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({isMobile:!!o.mobile,hasTouch:!!o.mobile,viewport:o.viewport||{width:1264,height:790}});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1400))});

 const ages=o.times||[-.54,-.31,-.169,-.0667,0,.056,.1,.145,.181,.261,.5,.889,1.19];
 for(const id of o.only||['probe','graze','regal']){
   await p.goto(url+'?still&clean&view='+(id==='regal'?'graze':id),{timeout:54000});
   await p.waitForSelector('[data-ready=yes]',{timeout:55000});
   log.version=await p.evaluate(()=>reef.version);
   for(let j=0;j<ages.length;j++){
     const age=ages[j],name=id+'-'+String(j).padStart(2,'0');
     const res=await p.evaluate(({age,id,o,j})=>{
       const {engine:w,app}=reef;
       const f=w.life[id==='regal'?'tang':id==='probe'?'copper':'lemon'];
       const {patch,info}=f.browse;
       const {table,centre,across,high,N,dir}=patch;
       const e=table.first+table.beats[o.bite||0]+age;
       const t=app.note;
       const dt=j===0?0:Math.max(1/240,Math.min(1/60,e-app.e));
       if(id==='regal'){w.roam=1;w.foodStudy=0}
       w.U.time.value=app.e=e;
       w.life.update(t,e,dt,j===0,false);
       const lens=app.pose;
       const zoom=o.scale??.43;
       const aim=info.point.clone().addScaledVector(N,.007);
       const offset=lens.pos.clone().sub(lens.aim);
       if(id==='regal')offset.copy(across).multiplyScalar(.372).addScaledVector(high,.063).addScaledVector(N,.14);
       if(o.angle)offset.applyAxisAngle(N,o.angle);
       if(o.bias)offset.addScaledVector(N,o.bias);
       const pos=offset.multiplyScalar(zoom).add(aim);
       const pose=o.direct&&id!=='regal'?lens:{aim,pos,iris:o.iris??.014,fov:o.fov||40,focus:pos.distanceTo(aim)};
       w.view(pose);w.render();
       return {
         age,e,kind:f.kind,site:info.site,hits:[...info.history.value],tip:info.tip.toArray(),focus:pose.focus,
         grip:info.grip,delta:info.offset.length(),weight:info.weight,phase:info.time,
         jaw:f.uniforms.nibble.value.toArray(),draws:w.renderer.info.render.calls,mobile:w.mobile,
         triangles:w.renderer.info.render.triangles,
         image:w.renderer.domElement.toDataURL('image/jpeg',.988)
       };
     },{age,id,o,j});
     fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(res.image.split(',')[1],'base64'));delete res.image;
     log.views[name]=res;
     if(log.errors.length)throw Error(log.errors[0]);
     if(age===0&&(res.weight<.99||res.delta>.00015||res.grip<.65))throw Error('Missed contact '+name+' '+JSON.stringify(res));
   }
 }
 console.log(log.version,Object.keys(log.views).length,'feeding views,',log.errors.length,'errors');log.pass=true;
}finally{save();await b.close()}
